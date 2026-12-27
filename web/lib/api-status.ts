export type ApiStatus = "ok" | "unavailable";

const TIMEOUT_MS = 2000;

/** Ask the API whether it is running. Runs on the Next.js server only. */
export async function getApiStatus(): Promise<ApiStatus> {
  const apiUrl = process.env.API_URL;
  if (!apiUrl) {
    // This is a setup mistake, so fail loudly instead of blaming the API.
    throw new Error("API_URL is not set");
  }

  try {
    const response = await fetch(`${apiUrl}/health`, {
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (response.status !== 200) {
      return "unavailable";
    }
    const body: unknown = await response.json();
    return isHealthy(body) ? "ok" : "unavailable";
  } catch {
    // No connection, a timeout, or a body that isn't JSON.
    return "unavailable";
  }
}

function isHealthy(body: unknown): boolean {
  return (
    typeof body === "object" &&
    body !== null &&
    "status" in body &&
    body.status === "ok"
  );
}
