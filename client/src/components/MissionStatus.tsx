import { motion } from "framer-motion";

function RiskCircle({ risk }: { risk: string }) {
  const map: Record<string, { color: string; bg: string; ring: string; label: string }> = {
    LOW:      { color: "#16A34A", bg: "#F0FDF4", ring: "#BBF7D0", label: "Low Risk" },
    MEDIUM:   { color: "#D97706", bg: "#FFFBEB", ring: "#FDE68A", label: "Medium Risk" },
    HIGH:     { color: "#DC2626", bg: "#FEF2F2", ring: "#FECACA", label: "High Risk" },
    CRITICAL: { color: "#DC2626", bg: "#FEF2F2", ring: "#FECACA", label: "Critical" },
  };
  const cfg = map[risk] ?? { color: "#A08060", bg: "#F5F0E8", ring: "#E0D4B8", label: risk };
  const isPulsing = risk === "HIGH" || risk === "CRITICAL";

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative">
        {isPulsing && (
          <motion.div
            className="absolute inset-0 rounded-full"
            style={{ backgroundColor: cfg.ring }}
            animate={{ opacity: [0.6, 0, 0.6], scale: [1, 1.5, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        )}
        <div
          className="w-28 h-28 rounded-full border-[3px] flex flex-col items-center justify-center relative z-10 shadow-sm"
          style={{ borderColor: cfg.ring, backgroundColor: cfg.bg }}
        >
          <span className="text-base font-bold font-mono tracking-wider" style={{ color: cfg.color }}>{risk}</span>
        </div>
      </div>
      <span className="text-[#78716C] text-xs tracking-wide font-medium">{cfg.label}</span>
    </div>
  );
}

export function MissionStatus({ risk, probability }: { risk: string; probability: number }) {
  const prob = Math.round(probability);
  const probColor = prob > 75 ? "#DC2626" : prob > 45 ? "#D97706" : "#16A34A";
  const probBg    = prob > 75 ? "#FEF2F2" : prob > 45 ? "#FFFBEB" : "#F0FDF4";

  const isFlaring = probability > 80;

  return (
    <div className="flex flex-col gap-4 h-full">
      {/* Flare probability card */}
      <div className="bg-white rounded-2xl border border-[#E8DFC8] shadow-[0_2px_12px_rgba(0,0,0,0.06)] p-6 flex flex-col items-center gap-6">
        <RiskCircle risk={risk} />

        <div className="w-full border-t border-[#F0EAD8]" />

        {/* Probability readout */}
        <div className="flex flex-col items-center gap-1">
          <span className="text-[#A08060] text-[10px] tracking-widest uppercase font-mono">Flare Probability</span>
          <motion.span
            key={prob}
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="font-mono font-bold leading-none"
            style={{ fontSize: 56, color: probColor }}
          >
            {prob}%
          </motion.span>
          <div
            className="mt-1 px-3 py-1 rounded-full text-xs font-semibold tracking-wide"
            style={{ backgroundColor: probBg, color: probColor }}
          >
            {isFlaring ? "FLARE IN PROGRESS" : prob > 45 ? "ELEVATED ACTIVITY" : "NOMINAL"}
          </div>
        </div>
      </div>

      {/* Current flare status card */}
      <div className="bg-white rounded-2xl border border-[#E8DFC8] shadow-[0_2px_12px_rgba(0,0,0,0.06)] p-5">
        <p className="text-[#A08060] text-[10px] font-semibold tracking-[0.2em] uppercase mb-4 font-mono">Current Flare Status</p>
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[#78716C] text-sm">Active Flare</span>
            <span className="font-mono font-bold text-sm" style={{ color: isFlaring ? "#DC2626" : "#16A34A" }}>
              {isFlaring ? "YES" : "NO"}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[#78716C] text-sm">Severity</span>
            <span className="font-mono font-bold text-sm" style={{ color: probColor }}>
              {prob > 75 ? "HIGH" : prob > 45 ? "MODERATE" : "NONE"}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[#78716C] text-sm">Watch Level</span>
            <span className="font-mono font-bold text-sm" style={{ color: probColor }}>
              {isFlaring ? "ALERT" : prob > 45 ? "WATCH" : "CLEAR"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
