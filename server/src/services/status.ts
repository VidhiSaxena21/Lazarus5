/**
 * Mission status service.
 * Returns Aditya-L1 satellite health and mission status.
 */
import { getCurrentPhase } from "./simulation.js";

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

const INSTRUMENT_NAMES = ["VELC", "SUIT", "HEL1OS", "PAPA", "SoLEXS", "MAG"];

export function getMissionStatus() {
  const phase = getCurrentPhase();

  // Risk scales up with solar activity phase
  const phaseRisk: Record<string, number> = {
    quiet: 0,
    rising: 0.15,
    active: 0.35,
    "pre-flare": 0.6,
    flare: 0.85,
    recovery: 0.3,
  };
  const riskFactor = phaseRisk[phase] ?? 0;
  const noise = () => (Math.random() - 0.5) * 0.05;

  const satelliteHealth = clamp(98 - riskFactor * 15 + noise() * 5, 70, 100);
  const communicationRisk = clamp(riskFactor * 0.75 + noise(), 0.02, 0.95);
  const radiationRisk = clamp(riskFactor * 0.9 + noise(), 0.02, 0.98);
  const payloadSafety = clamp(1 - riskFactor * 0.8 + noise(), 0.1, 0.98);
  const orbitStability = clamp(0.97 + noise() * 0.02, 0.9, 1.0);
  const uptimeHours = 8760 + Math.floor(Math.random() * 100); // ~1 year uptime

  const instruments = INSTRUMENT_NAMES.map((name, i) => {
    const degraded = riskFactor > 0.6 && Math.random() < 0.3;
    return {
      name,
      value: clamp(1 - (degraded ? 0.3 : 0) + noise() * 0.05, 0.5, 1.0),
      status: degraded ? "degraded" : "nominal",
    };
  });

  return {
    satellite_health: +satelliteHealth.toFixed(1),
    communication_risk: +communicationRisk.toFixed(3),
    radiation_risk: +radiationRisk.toFixed(3),
    payload_safety: +payloadSafety.toFixed(3),
    uptime_hours: uptimeHours,
    orbit_stability: +orbitStability.toFixed(4),
    instruments,
  };
}
