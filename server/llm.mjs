// Claude (Anthropic API) client: JSON answers via structured outputs, with images. Replaces the spec's Gemini client.
import Anthropic from "@anthropic-ai/sdk";
import { AppError } from "./errors.mjs";

export const DEFAULT_MODEL = "claude-haiku-5-5";

function mapError(error) {
  if (error instanceof AppError) return error;
  if (error instanceof Anthropic.APIConnectionTimeoutError) return new AppError("timeout");
  if (error instanceof Anthropic.APIConnectionError) return new AppError("network");
  if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError) {
    return new AppError("access");
  }
  if (error instanceof Anthropic.RateLimitError || error instanceof Anthropic.OverloadedError) {
    return new AppError("busy", { status: 429 });
  }
  if (error instanceof Anthropic.APIError) {
    return new AppError("provider", { detail: `${error.status ?? ""} ${error.message}`.trim() });
  }
  return new AppError("provider", { detail: String(error?.message ?? error) });
}

function parseJsonText(text) {
  const cleaned = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "").trim();
  return JSON.parse(cleaned);
}

/**
 * createLlm({apiKey, model}) → { configured, model, json({system, images, text, schema, maxTokens, effort, timeoutMs}) }
 * images: [{ mediaType: "image/jpeg"|"image/png", data: Buffer }]
 */
export function createLlm({ apiKey, model = DEFAULT_MODEL, log = console } = {}) {
  const configured = Boolean(apiKey);
  const client = configured ? new Anthropic({ apiKey, maxRetries: 2 }) : null;

  async function json({ system, images = [], text, schema, maxTokens = 4096, effort = "low", timeoutMs = 60_000 }) {
    if (!client) throw new AppError("noLlm");
    const content = [
      ...images.map((img) => ({
        type: "image",
        source: { type: "base64", media_type: img.mediaType, data: img.data.toString("base64") },
      })),
      { type: "text", text },
    ];
    let tokens = maxTokens;
    let lastError = null;
    for (let attempt = 0; attempt < 2; attempt++) {
      let response;
      try {
        response = await client.messages.create(
          {
            model,
            max_tokens: tokens,
            system,
            messages: [{ role: "user", content }],
            output_config: { effort, format: { type: "json_schema", schema } },
          },
          { timeout: timeoutMs },
        );
      } catch (error) {
        throw mapError(error);
      }
      if (response.stop_reason === "refusal") throw new AppError("blocked");
      const outText = response.content.filter((b) => b.type === "text").map((b) => b.text).join("");
      try {
        return parseJsonText(outText);
      } catch (error) {
        lastError = error;
        if (response.stop_reason === "max_tokens") tokens *= 2;
        log.warn?.(`Claude output was not JSON (stop: ${response.stop_reason}); retrying`);
      }
    }
    throw new AppError("output", { detail: String(lastError?.message ?? "") });
  }

  return { configured, model, json };
}
