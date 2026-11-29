// Reports AI provider failures as one structured log line each. On Cloud Run that line becomes a log entry
// with jsonPayload.alert = "ai-error", which a Cloud Monitoring log alert turns into an email.
import { errorCode } from "./errors.mjs";

// Not failures of the service: the provider declined the content, or no key is configured.
const QUIET = new Set(["blocked", "noLlm", "noFal"]);

export function reportAiError(provider, operation, error, write = (line) => console.error(line)) {
  const code = errorCode(error);
  if (QUIET.has(code)) return;
  const detail = String(error?.detail ?? error?.message ?? "").replace(/\s+/g, " ").slice(0, 300);
  write(JSON.stringify({
    severity: "ERROR",
    message: `AI error (${provider}, ${operation}): ${code}${detail && detail !== code ? ` — ${detail}` : ""}`,
    alert: "ai-error",
    provider,
    operation,
    code,
    detail,
  }));
}

/** Wrap a provider client so every rejected call to one of `methods` is reported, then rethrown. */
export function withAlerts(client, provider, methods, write) {
  const wrapped = Object.create(client);
  for (const name of methods) {
    if (typeof client[name] !== "function") continue;
    wrapped[name] = async (...args) => {
      try {
        return await client[name](...args);
      } catch (error) {
        reportAiError(provider, name, error, write);
        throw error;
      }
    };
  }
  return wrapped;
}
