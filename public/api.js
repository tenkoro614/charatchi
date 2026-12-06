// fetch wrapper: JSON in/out, localized errors.
import { t, lang } from "./i18n.js";

export class ApiError extends Error {
  constructor(code, message, status = 0) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

/** GET when body is undefined, else POST JSON. */
export async function api(path, body) {
  let response;
  try {
    response = await fetch(
      path,
      body === undefined
        ? { cache: "no-store", credentials: "same-origin" }
        : {
            method: "POST",
            credentials: "same-origin",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          },
    );
  } catch {
    throw new ApiError("network", t("error.network"));
  }
  let data = null;
  try {
    data = await response.json();
  } catch {
    /* not JSON */
  }
  if (!response.ok) {
    const code = data?.error ?? "generic";
    const error = new ApiError(code, data?.message?.[lang()] ?? data?.message?.ja ?? t("error.generic"), response.status);
    error.data = data; // some errors say more (e.g. the two saves to choose between)
    throw error;
  }
  return data;
}
