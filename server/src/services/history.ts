/**
 * Historical prediction service.
 * Generates 24-hour backfill of predictions for the chart.
 */
import { computePrediction } from "./prediction.js";

export function getHistory24h() {
  const now = Date.now();
  const points = [];
  const phaseSeq = ["quiet", "quiet", "rising", "active", "pre-flare", "flare", "recovery", "quiet"];

  for (let i = 288; i >= 0; i--) {
    const t = new Date(now - i * 5 * 60 * 1000); // every 5 minutes for 24h
    const phaseIdx = Math.floor((i / 288) * phaseSeq.length) % phaseSeq.length;
    const phase = phaseSeq[phaseIdx];

    const probBase: Record<string, number> = {
      quiet: 5, rising: 22, active: 45, "pre-flare": 72, flare: 94, recovery: 30,
    };
    const classMap: Record<string, string | null> = {
      quiet: null, rising: "B-Class", active: "C-Class", "pre-flare": "M-Class", flare: "X-Class", recovery: "C-Class",
    };

    const prob = Math.max(0, (probBase[phase] ?? 5) + (Math.random() - 0.5) * 15);

    // Generate realistic X-ray values per phase
    const softBase: Record<string, number> = { quiet: 1.5, rising: 5, active: 9, "pre-flare": 18, flare: 55, recovery: 7 };
    const hardBase: Record<string, number> = { quiet: 0.2, rising: 0.8, active: 2, "pre-flare": 5, flare: 15, recovery: 1.5 };

    points.push({
      timestamp: t.toISOString(),
      probability: +prob.toFixed(1),
      soft_xray: +(softBase[phase] + (Math.random() - 0.5) * 2).toFixed(3),
      hard_xray: +(hardBase[phase] + (Math.random() - 0.5) * 0.5).toFixed(3),
      flare_class: classMap[phase],
      event: phase === "flare" && Math.random() < 0.3,
    });
  }

  return points;
}
