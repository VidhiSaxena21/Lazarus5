/**
 * Solar simulation engine.
 * Generates realistic solar X-ray flux readings cycling through phases:
 * Quiet → Rising → Active → Pre-Flare → Flare → Recovery
 */

export type SolarPhase = "quiet" | "rising" | "active" | "pre-flare" | "flare" | "recovery";

interface SimState {
  phase: SolarPhase;
  phaseTick: number;
  phaseDuration: number;
  softXray: number;
  hardXray: number;
  targetSoft: number;
  targetHard: number;
}

const PHASE_SEQUENCE: SolarPhase[] = ["quiet", "rising", "active", "pre-flare", "flare", "recovery"];

const PHASE_TARGETS: Record<SolarPhase, { soft: [number, number]; hard: [number, number]; duration: [number, number] }> = {
  quiet:      { soft: [1.0, 2.5],  hard: [0.1, 0.4],  duration: [60, 120] },
  rising:     { soft: [3.0, 6.0],  hard: [0.5, 1.2],  duration: [30, 60]  },
  active:     { soft: [6.0, 12.0], hard: [1.5, 3.0],  duration: [20, 45]  },
  "pre-flare":{ soft: [12.0, 25.0],hard: [3.5, 7.0],  duration: [10, 20]  },
  flare:      { soft: [30.0, 80.0],hard: [8.0, 20.0], duration: [5, 12]   },
  recovery:   { soft: [5.0, 10.0], hard: [1.0, 2.5],  duration: [40, 80]  },
};

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

const MAX_HISTORY = 1800; // 30 minutes at 1 reading/second

let state: SimState = {
  phase: "quiet",
  phaseTick: 0,
  phaseDuration: 90,
  softXray: 1.5,
  hardXray: 0.2,
  targetSoft: 1.5,
  targetHard: 0.2,
};

interface XrayReading {
  timestamp: string;
  soft_xray: number;
  hard_xray: number;
}

const history: XrayReading[] = [];

// Pre-populate 30 minutes of history
function initHistory(): void {
  const now = Date.now();
  for (let i = MAX_HISTORY; i >= 0; i--) {
    const ts = new Date(now - i * 1000).toISOString();
    // Generate smooth baseline
    const t = i / MAX_HISTORY;
    const s = 1.5 + Math.sin(t * Math.PI * 4) * 0.5 + Math.random() * 0.3;
    const h = 0.2 + Math.sin(t * Math.PI * 4) * 0.08 + Math.random() * 0.05;
    history.push({ timestamp: ts, soft_xray: Math.max(0.1, +s.toFixed(3)), hard_xray: Math.max(0.05, +h.toFixed(3)) });
  }
}

initHistory();

export function tick(): XrayReading {
  const targets = PHASE_TARGETS[state.phase];

  // Advance phase
  state.phaseTick++;
  if (state.phaseTick >= state.phaseDuration) {
    const idx = PHASE_SEQUENCE.indexOf(state.phase);
    state.phase = PHASE_SEQUENCE[(idx + 1) % PHASE_SEQUENCE.length];
    state.phaseTick = 0;
    const dur = PHASE_TARGETS[state.phase].duration;
    state.phaseDuration = Math.round(rand(dur[0], dur[1]));
    state.targetSoft = rand(targets.soft[0], targets.soft[1]);
    state.targetHard = rand(targets.hard[0], targets.hard[1]);
  }

  const progress = state.phaseTick / state.phaseDuration;
  const noise = () => (Math.random() - 0.5) * 0.4;

  state.softXray = lerp(state.softXray, state.targetSoft, 0.03) + noise();
  state.hardXray = lerp(state.hardXray, state.targetHard, 0.03) + noise() * 0.1;

  state.softXray = Math.max(0.1, state.softXray);
  state.hardXray = Math.max(0.01, state.hardXray);

  const reading: XrayReading = {
    timestamp: new Date().toISOString(),
    soft_xray: +state.softXray.toFixed(3),
    hard_xray: +state.hardXray.toFixed(3),
  };

  history.push(reading);
  if (history.length > MAX_HISTORY) history.shift();

  return reading;
}

export function getCurrentPhase(): SolarPhase {
  return state.phase;
}

export function getHistory30m(): XrayReading[] {
  return [...history];
}

export function getLatest(): XrayReading {
  return history[history.length - 1] || { timestamp: new Date().toISOString(), soft_xray: 1.5, hard_xray: 0.2 };
}

// Start the simulation ticker
let tickInterval: ReturnType<typeof setInterval> | null = null;
export function startSimulation(): void {
  if (tickInterval) return;
  tickInterval = setInterval(() => { tick(); }, 1000);
}
