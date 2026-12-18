// Deterministic SVG chart: coverage loops/bars per demo scenario.
import { assess, demoScenarios } from "./agua.ts";

export function chartSvg(): string {
  const s = assess(demoScenarios());
  const lines: string[] = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 420" font-family="system-ui,sans-serif">',
    '<rect width="960" height="420" fill="#071207"/>',
    '<text x="40" y="48" font-size="26" font-weight="700" fill="#f8fafc">ARA 2061 — Water coverage by scenario</text>',
  ];
  s.ranking.forEach((a, i) => {
    const y = 84 + i * 74;
    const w = Math.min(a.coverage_pct, 120) / 120 * 880;
    lines.push(`<text x="40" y="${y}" font-size="16" fill="#e2e8f0">${a.name} · coverage ${a.coverage_pct.toFixed(0)}% · resilience ${a.resilience.toFixed(1)} · ${a.level}</text>`);
    lines.push(`<rect x="40" y="${y + 10}" width="880" height="26" rx="9" fill="rgba(255,255,255,0.08)"/>`);
    lines.push(`<rect x="40" y="${y + 10}" width="${w.toFixed(1)}" height="26" rx="9" fill="#a3e635"/>`);
    const x100 = 40 + 100 / 120 * 880;
    lines.push(`<line x1="${x100.toFixed(1)}" y1="${y + 4}" x2="${x100.toFixed(1)}" y2="${y + 42}" stroke="#f8fafc" stroke-width="2" stroke-dasharray="4 3"/>`);
  });
  lines.push('<text x="760" y="404" font-size="13" fill="#cbd5e1">dashed = 100% coverage</text>');
  lines.push("</svg>");
  return lines.join("\n") + "\n";
}
