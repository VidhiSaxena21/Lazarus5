/**
 * Timeline service.
 * Generates a sequence of solar event timeline entries.
 */
import { getCurrentPhase, getLatest } from "./simulation.js";
import { v4 as uuidv4 } from "uuid";

export type EventSeverity = "info" | "warning" | "alert" | "critical";

interface TimelineEvent {
  id: string;
  timestamp: string;
  label: string;
  type: string;
  severity: EventSeverity;
  is_latest: boolean;
}

const EVENT_TEMPLATES: Array<{ label: string; type: string; severity: EventSeverity; minPhaseIndex: number }> = [
  { label: "Baseline Monitoring", type: "monitor", severity: "info", minPhaseIndex: 0 },
  { label: "Soft X-ray Rising", type: "xray_soft", severity: "info", minPhaseIndex: 1 },
  { label: "Hard X-ray Elevated", type: "xray_hard", severity: "warning", minPhaseIndex: 2 },
  { label: "Threshold Crossed", type: "threshold", severity: "warning", minPhaseIndex: 2 },
  { label: "AI Confidence Increased", type: "ai_confidence", severity: "warning", minPhaseIndex: 2 },
  { label: "Pre-Flare Pattern Detected", type: "pattern", severity: "alert", minPhaseIndex: 3 },
  { label: "Hard X-ray Spike Detected", type: "xray_spike", severity: "alert", minPhaseIndex: 3 },
  { label: "Energy Gradient Critical", type: "energy", severity: "alert", minPhaseIndex: 3 },
  { label: "M-Class Pattern Matched", type: "class_match", severity: "alert", minPhaseIndex: 3 },
  { label: "Mission Alert Triggered", type: "alert_triggered", severity: "critical", minPhaseIndex: 4 },
  { label: "Estimated Flare Imminent", type: "flare_estimate", severity: "critical", minPhaseIndex: 4 },
  { label: "Peak Flux Detected", type: "peak", severity: "critical", minPhaseIndex: 4 },
];

const PHASE_SEQUENCE = ["quiet", "rising", "active", "pre-flare", "flare", "recovery"];

let cachedTimeline: TimelineEvent[] = [];
let lastRefresh = 0;

export function getTimeline(): { events: TimelineEvent[] } {
  const now = Date.now();
  const phase = getCurrentPhase();
  const phaseIndex = PHASE_SEQUENCE.indexOf(phase);

  // Refresh timeline every 10 seconds
  if (now - lastRefresh > 10000 || cachedTimeline.length === 0) {
    lastRefresh = now;

    const applicable = EVENT_TEMPLATES.filter(e => e.minPhaseIndex <= phaseIndex);
    const count = Math.min(applicable.length, 6 + phaseIndex);

    const events: TimelineEvent[] = [];
    const baseTime = now - count * 3 * 60 * 1000; // spread over last N*3 minutes

    for (let i = 0; i < count; i++) {
      const template = applicable[i];
      const offsetMs = i * (3 * 60 * 1000) + Math.random() * 60000;
      const ts = new Date(baseTime + offsetMs);

      events.push({
        id: `evt-${i}-${phase}`,
        timestamp: ts.toISOString(),
        label: template.label,
        type: template.type,
        severity: template.severity,
        is_latest: i === count - 1,
      });
    }

    cachedTimeline = events;
  }

  return { events: cachedTimeline };
}
