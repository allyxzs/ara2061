import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { handler } from "../src/servidor.ts";

async function withServer(fn: (base: string) => Promise<void>): Promise<void> {
  const server = createServer(handler);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address();
  const port = typeof addr === "object" && addr ? addr.port : 0;
  try { await fn(`http://127.0.0.1:${port}`); } finally { server.close(); }
}

test("health endpoint exact shape", async () => {
  await withServer(async (base) => {
    const r = await fetch(`${base}/api/health`);
    assert.equal(r.status, 200);
    assert.deepEqual(await r.json(), { ok: true, agente: "ara2061", porta: 20610 });
  });
});

test("demo and plan endpoints", async () => {
  await withServer(async (base) => {
    const demo = await (await fetch(`${base}/api/demo`)).json() as { ranking: unknown[] };
    assert.equal(demo.ranking.length, 4);
    const body = JSON.stringify({ scenarios: [
      { name: "A", demand_mld: 100, surface_mld: 60, groundwater_mld: 0,
        reuse_mld: 40, desal_mld: 0, rain_mld: 0, leakage_pct: 10 }] });
    const r = await fetch(`${base}/api/plan`, { method: "POST",
      headers: { "Content-Type": "application/json" }, body });
    assert.equal(r.status, 200);
    const data = await r.json() as { ranking: { coverage_pct: number }[] };
    assert.equal(data.ranking[0].coverage_pct, 90);
  });
});

test("bad input is 400 and page serves", async () => {
  await withServer(async (base) => {
    const bad = await fetch(`${base}/api/plan`, { method: "POST", body: "{bad" });
    assert.equal(bad.status, 400);
    const page = await fetch(`${base}/`);
    assert.equal(page.status, 200);
    assert.ok((await page.text()).includes("ara2061-lang"));
  });
});
