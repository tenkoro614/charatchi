// fal.ai queue client running OpenAI GPT Image (image edit + text-to-image).
import { AppError } from "./errors.mjs";

const QUEUE = "https://queue.fal.run/";
const MAX_BODY = 33 * 1024 * 1024;

async function readLimited(response, limit = MAX_BODY) {
  const reader = response.body?.getReader();
  if (!reader) return Buffer.alloc(0);
  const chunks = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > limit) {
      await reader.cancel().catch(() => {});
      throw new AppError("provider", { detail: "response too large" });
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks);
}

function httpError(status, text) {
  if (status === 402) return new AppError("billing");
  if (status === 403 && /exhausted balance/i.test(text)) return new AppError("billing");
  if (status === 401 || status === 403) return new AppError("access");
  if (status === 429) return new AppError("busy", { status: 429 });
  if (status === 422 && /content_policy/i.test(text)) return new AppError("blocked");
  return new AppError("provider", { detail: `fal ${status}: ${text.slice(0, 300)}` });
}

function assertQueueUrl(url) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    throw new AppError("provider", { detail: "bad queue url" });
  }
  if (parsed.protocol !== "https:" || parsed.hostname !== "queue.fal.run") {
    throw new AppError("provider", { detail: "unexpected queue host" });
  }
  return parsed.toString();
}

export function createFal({
  key,
  imageModel = "openai/gpt-image-2.6/flare/edit",
  textModel = "openai/gpt-image-2.6/flare/text-to-image",
  quality = "low",
  log = console,
  fetchImpl = fetch,
  pollMs = 2000,
} = {}) {
  const configured = Boolean(key);
  const headers = { Authorization: `Key ${key}`, "Content-Type": "application/json" };

  async function request(url, init = {}) {
    let response;
    try {
      response = await fetchImpl(url, { ...init, headers, redirect: "error", signal: AbortSignal.timeout(60_000) });
    } catch (error) {
      if (error?.name === "TimeoutError") throw new AppError("timeout");
      throw new AppError("network", { detail: String(error?.message ?? error) });
    }
    const body = await readLimited(response);
    const text = body.toString("utf8");
    if (!response.ok) throw httpError(response.status, text);
    try {
      return JSON.parse(text);
    } catch {
      throw new AppError("provider", { detail: "fal returned non-JSON" });
    }
  }

  async function run(endpoint, input) {
    if (!configured) throw new AppError("noFal");
    const submitted = await request(QUEUE + endpoint, {
      method: "POST",
      body: JSON.stringify({ num_images: 1, sync_mode: true, ...input }),
    });
    const statusUrl = assertQueueUrl(submitted.status_url);
    const responseUrl = assertQueueUrl(submitted.response_url);
    const deadline = Date.now() + 5 * 60_000;
    let failures = 0;
    for (;;) {
      if (Date.now() > deadline) throw new AppError("timeout");
      await new Promise((r) => setTimeout(r, pollMs));
      let status;
      try {
        status = await request(statusUrl, { method: "GET" });
        failures = 0;
      } catch (error) {
        // Never resubmit (the request is paid); retry transient read errors.
        if (["network", "timeout", "busy", "provider"].includes(error.code) && ++failures <= 4) continue;
        throw error;
      }
      if (status.status === "COMPLETED") break;
      if (status.status !== "IN_QUEUE" && status.status !== "IN_PROGRESS") {
        throw new AppError("provider", { detail: `fal status ${status.status}` });
      }
    }
    const result = await request(responseUrl, { method: "GET" });
    const url = result?.images?.[0]?.url;
    if (typeof url !== "string") throw new AppError("output", { detail: "no image in fal result" });
    return downloadImage(url);
  }

  async function downloadImage(url) {
    const dataMatch = /^data:image\/[a-z+]+;base64,(.+)$/i.exec(url);
    if (dataMatch) return Buffer.from(dataMatch[1], "base64");
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" || !(parsed.hostname === "fal.media" || parsed.hostname.endsWith(".fal.media"))) {
      throw new AppError("provider", { detail: "unexpected image host" });
    }
    let response;
    try {
      response = await fetchImpl(parsed, { redirect: "error", signal: AbortSignal.timeout(60_000) });
    } catch {
      throw new AppError("network");
    }
    if (!response.ok) throw httpError(response.status, "");
    return readLimited(response);
  }

  return {
    configured,
    imageModel,
    /** images: Buffers (PNG/JPEG) sent as data URIs. Returns the generated PNG Buffer. */
    async editImage({ prompt, images }) {
      const image_urls = images.map((img) => `data:${img.mediaType};base64,${img.data.toString("base64")}`);
      log.info?.(`fal: drawing with ${imageModel} (quality ${quality})`);
      return run(imageModel, {
        prompt,
        image_urls,
        image_size: { width: 1536, height: 1536 },
        background: "transparent",
        quality,
        reasoning_effort: "medium",
        output_format: "png",
      });
    },
    /** Redraws a room from reference images. Returns an opaque square image Buffer. */
    async editRoom({ prompt, images }) {
      const image_urls = images.map((img) => `data:${img.mediaType};base64,${img.data.toString("base64")}`);
      log.info?.(`fal: drawing a room with ${imageModel} (quality ${quality})`);
      return run(imageModel, {
        prompt,
        image_urls,
        image_size: { width: 1024, height: 1024 },
        background: "opaque",
        quality,
        reasoning_effort: "medium",
        output_format: "jpeg",
      });
    },
    async textToImage({ prompt, quality: q = "medium", size = { width: 1024, height: 768 } }) {
      return run(textModel, {
        prompt,
        image_size: size,
        quality: q,
        reasoning_effort: "medium",
        background: "opaque",
        output_format: "jpeg",
      });
    },
  };
}
