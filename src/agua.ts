// Core of ARA 2061: water futures — reuse, desalination and scarcity
// scenarios. Units: million litres/day (MLD). Diversity is Shannon
// entropy over the five sources, normalised to 0..100.

export interface Scenario {
  name: string;
  demand_mld: number;
  surface_mld: number;
  groundwater_mld: number;
  reuse_mld: number;
  desal_mld: number;
  rain_mld: number;
  leakage_pct: number;
}

export interface Assessment extends Scenario {
  supply_mld: number;
  effective_mld: number;
  coverage_pct: number;
  gap_mld: number;
  alt_share_pct: number;
  diversity_pct: number;
  resilience: number;
  level: string;
  actions: string[];
}

export interface Summary {
  count: number;
  mean_coverage_pct: number;
  best: string;
  worst_gap_mld: number;
  ranking: Assessment[];
}

const SOURCES = ["surface_mld", "groundwater_mld", "reuse_mld", "desal_mld", "rain_mld"] as const;

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

export function validate(s: Scenario): void {
  if (!s.name || !s.name.trim()) throw new Error("scenario name is empty");
  if (!(s.demand_mld > 0) || s.demand_mld > 1e6)
    throw new Error(`${s.name}: demand_mld out of range`);
  for (const k of SOURCES) {
    if (!(s[k] >= 0) || s[k] > 1e6) throw new Error(`${s.name}: ${k} out of range`);
  }
  if (!(s.leakage_pct >= 0 && s.leakage_pct <= 90))
    throw new Error(`${s.name}: leakage_pct must be 0..90`);
}

export function assessOne(s: Scenario): Assessment {
  validate(s);
  const supply = SOURCES.reduce((acc, k) => acc + s[k], 0);
  const effective = supply * (1 - s.leakage_pct / 100);
  const coverage = (effective / s.demand_mld) * 100;
  const gap = Math.max(s.demand_mld - effective, 0);
  const alt = supply > 0 ? ((s.reuse_mld + s.desal_mld + s.rain_mld) / supply) * 100 : 0;
  let entropy = 0;
  if (supply > 0) {
    for (const k of SOURCES) {
      const p = s[k] / supply;
      if (p > 0) entropy -= p * Math.log(p);
    }
  }
  const diversity = (entropy / Math.log(SOURCES.length)) * 100;
  const resilience = clamp(
    Math.min(coverage, 100) * 0.5 + diversity * 0.3 + alt * 0.2 -
      Math.max(s.leakage_pct - 10, 0) * 0.5,
    0, 100);
  const level = coverage >= 100 && resilience >= 65 ? "secure"
    : coverage >= 90 ? "watch"
    : coverage >= 70 ? "stressed" : "critical";
  const actions: string[] = [];
  if (s.leakage_pct >= 20) actions.push("fix_leaks");
  if (supply === 0 || s.reuse_mld / supply < 0.15) actions.push("expand_reuse");
  if (gap > 0 && s.desal_mld === 0) actions.push("desal_backup");
  if (supply === 0 || s.rain_mld / supply < 0.05) actions.push("rain_harvest");
  if (supply > 0 && s.groundwater_mld / supply > 0.3) actions.push("protect_aquifer");
  if (coverage < 100) actions.push("demand_program");
  if (actions.length === 0) actions.push("expand_reuse");
  return {
    ...s, supply_mld: supply, effective_mld: effective, coverage_pct: coverage,
    gap_mld: gap, alt_share_pct: alt, diversity_pct: diversity,
    resilience, level, actions: actions.slice(0, 4),
  };
}

export function assess(scenarios: Scenario[]): Summary {
  if (!Array.isArray(scenarios) || scenarios.length === 0)
    throw new Error("no scenarios");
  const ranking = scenarios.map(assessOne)
    .sort((a, b) => b.resilience - a.resilience || a.name.localeCompare(b.name));
  return {
    count: ranking.length,
    mean_coverage_pct: ranking.reduce((a, r) => a + r.coverage_pct, 0) / ranking.length,
    best: ranking[0].name,
    worst_gap_mld: Math.max(...ranking.map((r) => r.gap_mld)),
    ranking,
  };
}

export function demoScenarios(): Scenario[] {
  return [
    { name: "Coastal City 2040", demand_mld: 420, surface_mld: 150, groundwater_mld: 60, reuse_mld: 120, desal_mld: 90, rain_mld: 35, leakage_pct: 12 },
    { name: "Arid Inland 2040", demand_mld: 260, surface_mld: 40, groundwater_mld: 70, reuse_mld: 80, desal_mld: 0, rain_mld: 15, leakage_pct: 18 },
    { name: "Rainy Metropolis 2035", demand_mld: 680, surface_mld: 420, groundwater_mld: 90, reuse_mld: 90, desal_mld: 0, rain_mld: 110, leakage_pct: 15 },
    { name: "Legacy Network 2026", demand_mld: 500, surface_mld: 330, groundwater_mld: 120, reuse_mld: 10, desal_mld: 0, rain_mld: 5, leakage_pct: 32 },
  ];
}

export function parseScenarios(raw: string): Scenario[] {
  const data = JSON.parse(raw);
  const items = Array.isArray(data) ? data : data.scenarios;
  if (!Array.isArray(items) || items.length === 0)
    throw new Error('expected {"scenarios":[...]}');
  return items.map((it: Record<string, unknown>) => {
    const num = (k: string): number => {
      const v = Number(it[k]);
      if (!Number.isFinite(v)) throw new Error(`missing numeric field ${k}`);
      return v;
    };
    return {
      name: String(it.name ?? ""), demand_mld: num("demand_mld"),
      surface_mld: num("surface_mld"), groundwater_mld: num("groundwater_mld"),
      reuse_mld: num("reuse_mld"), desal_mld: num("desal_mld"),
      rain_mld: num("rain_mld"), leakage_pct: num("leakage_pct"),
    };
  });
}
