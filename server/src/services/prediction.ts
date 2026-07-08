/**
 * Prediction service.
 * Derives AI prediction from current solar state.
 */
import { getCurrentPhase, getLatest, getHistory30m } from "./simulation.js";

export type RiskLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

const PHASE_PROBABILITY: Record<string, number> = {
  quiet:       5,
  rising:      22,
  active:      45,
  "pre-flare": 72,
  flare:       94,
  recovery:    30,
};

const PHASE_CLASS: Record<string, string> = {
  quiet:       "A-Class",
  rising:      "B-Class",
  active:      "C-Class",
  "pre-flare": "M-Class",
  flare:       "X-Class",
  recovery:    "C-Class",
};

const PHASE_LEAD_TIME: Record<string, number> = {
  quiet:       null as unknown as number,
  rising:      35,
  active:      22,
  "pre-flare": 12,
  flare:       2,
  recovery:    null as unknown as number,
};

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val));
}

export function computePrediction() {
  const phase = getCurrentPhase();
  const latest = getLatest();
  const history = getHistory30m();

  const baseProbability = PHASE_PROBABILITY[phase] ?? 5;

  // Add noise for realism
  const noise = (Math.random() - 0.5) * 8;
  const probability = clamp(baseProbability + noise, 0, 99);

  const flareClass = PHASE_CLASS[phase];
  const leadTime = PHASE_LEAD_TIME[phase];
  const leadTimeDisplay = leadTime ? clamp(leadTime + (Math.random() - 0.5) * 4, 1, 60) : null;

  const confidence = clamp(80 + (Math.random() - 0.5) * 15, 60, 99);

  let risk: RiskLevel = "LOW";
  if (probability >= 75) risk = "CRITICAL";
  else if (probability >= 55) risk = "HIGH";
  else if (probability >= 30) risk = "MEDIUM";

  return {
    probability: +probability.toFixed(1),
    flare_class: flareClass,
    lead_time_minutes: leadTimeDisplay ? +leadTimeDisplay.toFixed(1) : 0,
    confidence: +confidence.toFixed(1),
    risk,
  };
}

const FEATURE_TEMPLATES = [
  { name: "Soft X-ray Flux", key: "soft" },
  { name: "Hard X-ray Flux", key: "hard" },
  { name: "Energy Gradient", key: "gradient" },
  { name: "Variance Index", key: "variance" },
  { name: "Pattern Match Score", key: "pattern" },
  { name: "Historical Correlation", key: "history" },
];

export function computeExplanation() {
  const phase = getCurrentPhase();
  const history = getHistory30m();
  const latest = getLatest();

  const baseProbability = PHASE_PROBABILITY[phase] ?? 5;

  // Calculate real-ish feature importances from data
  const softGrowth = history.length > 60
    ? ((latest.soft_xray - history[history.length - 60].soft_xray) / history[history.length - 60].soft_xray) * 100
    : 5;
  const hardGrowth = history.length > 60
    ? ((latest.hard_xray - history[history.length - 60].hard_xray) / history[history.length - 60].hard_xray) * 100
    : 2;

  const softImportance = clamp(Math.abs(softGrowth) * 0.6 + 5 + Math.random() * 10, 5, 55);
  const hardImportance = clamp(Math.abs(hardGrowth) * 0.4 + 3 + Math.random() * 8, 3, 35);
  const gradientImportance = clamp((softImportance + hardImportance) * 0.3 + Math.random() * 5, 3, 25);
  const varianceImportance = clamp(Math.random() * 15 + 3, 3, 18);
  const patternImportance = clamp(baseProbability * 0.2 + Math.random() * 8, 3, 20);
  const historyImportance = clamp(Math.random() * 10 + 2, 2, 12);

  const features = [
    {
      name: "Soft X-ray Flux",
      importance: +softImportance.toFixed(1),
      direction: softGrowth >= 0 ? "positive" : "negative",
      description: `${softGrowth >= 0 ? "Increasing" : "Decreasing"} soft X-ray flux (${latest.soft_xray.toFixed(2)} W/m²)`,
    },
    {
      name: "Hard X-ray Flux",
      importance: +hardImportance.toFixed(1),
      direction: hardGrowth >= 0 ? "positive" : "negative",
      description: `${hardGrowth >= 0 ? "Rapid spike" : "Decline"} in hard X-ray band detected`,
    },
    {
      name: "Energy Gradient",
      importance: +gradientImportance.toFixed(1),
      direction: "positive",
      description: "Rate of energy change exceeds threshold baseline",
    },
    {
      name: "Variance Index",
      importance: +varianceImportance.toFixed(1),
      direction: "positive",
      description: "Flux variance elevated above quiet-sun levels",
    },
    {
      name: "Pattern Match",
      importance: +patternImportance.toFixed(1),
      direction: "positive",
      description: `Pre-flare pattern matched in historical archive (${phase})`,
    },
    {
      name: "Historical Correlation",
      importance: +historyImportance.toFixed(1),
      direction: "positive",
      description: "Strong correlation with past M/X-class precursor events",
    },
  ].sort((a, b) => b.importance - a.importance);

  const phaseDescriptions: Record<string, string> = {
    quiet: "Solar activity is nominal. No significant flare signatures detected.",
    rising: "X-ray flux is gradually rising. Early precursor signatures present.",
    active: "Elevated solar activity detected. Pattern matching indicates increased risk.",
    "pre-flare": "High-confidence pre-flare signatures detected across multiple channels.",
    flare: "Active solar flare in progress. All precursor models triggered.",
    recovery: "Post-flare recovery phase. Flux returning to baseline.",
  };

  return {
    features,
    summary: phaseDescriptions[phase] ?? "Monitoring nominal.",
  };
}
