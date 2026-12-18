import { test } from "node:test";
import assert from "node:assert/strict";
import { assess, assessOne, demoScenarios, parseScenarios } from "../src/agua.ts";
import { chartSvg } from "../src/grafico.ts";

test("demo ranks legacy last with a gap", () => {
  const s = assess(demoScenarios());
  assert.equal(s.count, 4);
  assert.equal(s.ranking[s.ranking.length - 1].name, "Legacy Network 2026");
  assert.ok(s.worst_gap_mld > 0);
  assert.ok(s.ranking[0].resilience > s.ranking[3].resilience);
});

test("coverage and gap math", () => {
  const a = assessOne({ name: "X", demand_mld: 100, surface_mld: 60, groundwater_mld: 0,
    reuse_mld: 40, desal_mld: 0, rain_mld: 0, leakage_pct: 10 });
  assert.equal(a.supply_mld, 100);
  assert.equal(a.effective_mld, 90);
  assert.equal(a.coverage_pct, 90);
  assert.equal(a.gap_mld, 10);
  assert.equal(a.alt_share_pct, 40);
});

test("diversity rewards many sources", () => {
  const mono = assessOne({ name: "Mono", demand_mld: 100, surface_mld: 100,
    groundwater_mld: 0, reuse_mld: 0, desal_mld: 0, rain_mld: 0, leakage_pct: 0 });
  const mix = assessOne({ name: "Mix", demand_mld: 100, surface_mld: 20,
    groundwater_mld: 20, reuse_mld: 20, desal_mld: 20, rain_mld: 20, leakage_pct: 0 });
  assert.equal(mono.diversity_pct, 0);
  assert.ok(Math.abs(mix.diversity_pct - 100) < 1e-9);
  assert.ok(mix.resilience > mono.resilience);
});

test("leakage hurts coverage and resilience", () => {
  const base = { name: "X", demand_mld: 100, surface_mld: 60, groundwater_mld: 10,
    reuse_mld: 30, desal_mld: 10, rain_mld: 10 };
  const tight = assessOne({ ...base, leakage_pct: 5 });
  const leaky = assessOne({ ...base, leakage_pct: 40 });
  assert.ok(leaky.coverage_pct < tight.coverage_pct);
  assert.ok(leaky.actions.includes("fix_leaks"));
});

test("levels follow coverage", () => {
  const mk = (supply: number) => assessOne({ name: "X", demand_mld: 100,
    surface_mld: supply, groundwater_mld: 0, reuse_mld: 0, desal_mld: 0,
    rain_mld: 0, leakage_pct: 0 });
  assert.equal(mk(95).level, "watch");
  assert.equal(mk(80).level, "stressed");
  assert.equal(mk(50).level, "critical");
});

test("validation rejects bad values", () => {
  const ok = { name: "X", demand_mld: 100, surface_mld: 50, groundwater_mld: 0,
    reuse_mld: 0, desal_mld: 0, rain_mld: 0, leakage_pct: 10 };
  assert.throws(() => assessOne({ ...ok, demand_mld: 0 }));
  assert.throws(() => assessOne({ ...ok, reuse_mld: -1 }));
  assert.throws(() => assessOne({ ...ok, leakage_pct: 95 }));
  assert.throws(() => assess([]));
});

test("parse scenarios and errors", () => {
  const v = parseScenarios(JSON.stringify({ scenarios: [
    { name: "Açude City", demand_mld: 10, surface_mld: 5, groundwater_mld: 1,
      reuse_mld: 3, desal_mld: 0, rain_mld: 2, leakage_pct: 8 }] }));
  assert.equal(v[0].name, "Açude City");
  assert.throws(() => parseScenarios("{}"));
  assert.throws(() => parseScenarios("not json"));
  assert.throws(() => parseScenarios('{"scenarios":[{"name":"A"}]}'));
});

test("chart is deterministic svg", () => {
  assert.equal(chartSvg(), chartSvg());
  assert.ok(chartSvg().startsWith("<svg"));
  assert.ok(chartSvg().includes("Coastal City 2040") || chartSvg().includes("Rainy Metropolis 2035"));
});
