import { createServer, type RequestListener, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, expect, test, vi } from "vitest";
import { getApiStatus } from "./api-status";

// These tests use a real local HTTP server instead of a fake fetch, so the
// timeout and connection failures are real too.
let server: Server | undefined;

async function startApi(handler: RequestListener) {
  const api = createServer(handler);
  server = api;
  await new Promise<void>((resolve) => api.listen(0, "127.0.0.1", resolve));
  const { port } = api.address() as AddressInfo;
  vi.stubEnv("API_URL", `http://127.0.0.1:${port}`);
}

async function stopApi() {
  const api = server;
  server = undefined;
  if (api) {
    api.closeAllConnections();
    await new Promise((resolve) => api.close(resolve));
  }
}

afterEach(async () => {
  vi.unstubAllEnvs();
  await stopApi();
});

test("ok when /health returns 200 and status ok", async () => {
  await startApi((request, response) => {
    response.statusCode = request.url === "/health" ? 200 : 404;
    response.end('{"status": "ok"}');
  });

  expect(await getApiStatus()).toBe("ok");
});

test.each([
  ["a server error", 500, '{"status": "ok"}'],
  ["a different status", 200, '{"status": "starting"}'],
  ["an unexpected JSON shape", 200, "null"],
  ["a body that is not JSON", 200, "<html></html>"],
])("unavailable for %s", async (_name, statusCode, body) => {
  await startApi((_request, response) => {
    response.statusCode = statusCode;
    response.end(body);
  });

  expect(await getApiStatus()).toBe("unavailable");
});

test("unavailable when nothing is listening", async () => {
  await startApi((_request, response) => response.end());
  await stopApi();

  expect(await getApiStatus()).toBe("unavailable");
});

test("unavailable after 2 seconds when the API never answers", async () => {
  await startApi(() => {});
  const start = performance.now();

  expect(await getApiStatus()).toBe("unavailable");

  const elapsed = performance.now() - start;
  expect(elapsed).toBeGreaterThan(1900);
  expect(elapsed).toBeLessThan(3500);
});

test("throws when API_URL is not set", async () => {
  vi.stubEnv("API_URL", "");

  await expect(getApiStatus()).rejects.toThrow("API_URL is not set");
});
