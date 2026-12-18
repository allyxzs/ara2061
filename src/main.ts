// ARA 2061 Water Futures Planner — local/private, stdlib only, 127.0.0.1:20610.
import { readFileSync } from "node:fs";
import { assess, demoScenarios, parseScenarios, type Summary } from "./agua.ts";
import { chartSvg } from "./grafico.ts";
import { serve } from "./servidor.ts";

function show(s: Summary, lang: string): void {
  const title = lang === "pt"
    ? "ARA 2061 — Planejador de Futuros da Água (demo, 2026-12-18)"
    : lang === "es"
      ? "ARA 2061 — Planificador de Futuros del Agua (demo, 2026-12-18)"
      : "ARA 2061 — Water Futures Planner (demo, 2026-12-18)";
  console.log(title);
  for (const a of s.ranking) {
    console.log(
      `- ${a.name.padEnd(24)} resilience ${a.resilience.toFixed(1).padStart(5)} ${a.level.padEnd(9)} ` +
      `coverage ${a.coverage_pct.toFixed(0)}% gap ${a.gap_mld.toFixed(1)} MLD ` +
      `alt ${a.alt_share_pct.toFixed(0)}% diversity ${a.diversity_pct.toFixed(0)}% -> ${a.actions.join(", ")}`);
  }
  console.log(`${s.count} scenarios · mean coverage ${s.mean_coverage_pct.toFixed(1)}% · best ${s.best} · worst gap ${s.worst_gap_mld.toFixed(1)} MLD`);
}

const args = process.argv.slice(2);
const langIdx = args.indexOf("--lang");
const lang = langIdx >= 0 ? (args[langIdx + 1] ?? "en") : "en";
const cmd = args[0] ?? "demo";

switch (cmd) {
  case "--version":
  case "version":
    console.log("ara2061 1.0.0");
    break;
  case "demo":
    show(assess(demoScenarios()), lang);
    break;
  case "plan":
  case "planejar": {
    if (!args[1]) { console.error("usage: ara2061 plan exemplo/cenarios.json"); process.exit(2); }
    show(assess(parseScenarios(readFileSync(args[1], "utf-8"))), lang);
    break;
  }
  case "grafico":
    process.stdout.write(chartSvg());
    break;
  case "serve":
    serve();
    break;
  default:
    console.error("commands: demo | plan <file.json> | grafico | serve | --version [--lang en|pt|es]");
    process.exit(2);
}
