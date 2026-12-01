import { afterEach, expect, it, vi } from "vitest";
import { GET } from "./route";

const doubles = vi.hoisted(() => ({ query: vi.fn(), health: vi.fn() }));
vi.mock("pg", () => ({ Client: class { query = doubles.query; on() {} async connect() {} async end() {} } }));
vi.mock("@/server/ops/health", () => ({ getRuntimeHealth: doubles.health }));
afterEach(() => { vi.unstubAllEnvs(); vi.clearAllMocks(); });

it("admits only a configured production slot with a reachable database", async () => {
  vi.stubEnv("APP_REVISION", "a".repeat(40));
  vi.stubEnv("DEPLOYMENT_SLOT", "blue");
  vi.stubEnv("DATABASE_URL", "postgresql://localhost/test");
  doubles.health.mockReturnValue({ environment: "production", ready: false });
  expect((await GET()).status).toBe(503);
  expect(doubles.query).not.toHaveBeenCalled();
  doubles.health.mockReturnValue({ environment: "production", ready: true });
  vi.stubEnv("APP_URL", "https://aiclothesvideo.com");
  vi.stubEnv("BETTER_AUTH_URL", "https://aiclothesvideo.com");
  vi.stubEnv("GOOGLE_CLIENT_SECRET", "test-secret");
  vi.stubEnv("GOOGLE_CLIENT_ID", "");
  expect((await GET()).status).toBe(503);
  vi.stubEnv("GOOGLE_CLIENT_ID", "test-client");
  doubles.query.mockRejectedValueOnce(new Error("internal detail"));
  expect((await GET()).status).toBe(503);
  const ready = await GET();
  expect(ready.status).toBe(200);
  expect(await ready.json()).toEqual({ status: "ready", revision: "a".repeat(40), slot: "blue" });
});
