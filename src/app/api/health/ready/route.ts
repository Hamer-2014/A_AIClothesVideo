import { Client } from "pg";
import { getRuntimeHealth } from "@/server/ops/health";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const revision = process.env.APP_REVISION ?? "unknown";
  const slot = process.env.DEPLOYMENT_SLOT ?? "unknown";
  const health = getRuntimeHealth();
  let ready = health.environment === "production" && health.ready &&
    process.env.APP_URL === "https://aiclothesvideo.com" &&
    process.env.BETTER_AUTH_URL === process.env.APP_URL &&
    Boolean(process.env.GOOGLE_CLIENT_ID?.trim() && process.env.GOOGLE_CLIENT_SECRET?.trim()) &&
    /^[a-f0-9]{40}$/.test(revision) && ["blue", "green", "spare"].includes(slot);
  if (ready) {
    const client = new Client({
      connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 3500, query_timeout: 1500,
    });
    client.on("error", () => { ready = false; });
    try {
      await client.connect();
      await client.query("SELECT 1");
    } catch {
      ready = false;
    } finally {
      await client.end().catch(() => { ready = false; });
    }
  }
  return Response.json(
    { status: ready ? "ready" : "unavailable", revision, slot },
    { status: ready ? 200 : 503, headers: { "Cache-Control": "no-store" } },
  );
}
