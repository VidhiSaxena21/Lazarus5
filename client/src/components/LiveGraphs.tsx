import { useEffect, useState } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { motion } from "framer-motion";

export function LiveGraphs({ series, phase }: { series: any[]; phase: string }) {
  const [data, setData] = useState<any[]>([]);

  useEffect(() => {
    if (series) setData(series);
  }, [series]);

  const phaseConfig: Record<string, { color: string; bg: string; label: string }> = {
    QUIET:    { color: "#16A34A", bg: "#F0FDF4", label: "Quiet" },
    RISING:   { color: "#D97706", bg: "#FFFBEB", label: "Rising" },
    ACTIVE:   { color: "#EA580C", bg: "#FFF7ED", label: "Active" },
    PRE_FLARE:{ color: "#DC2626", bg: "#FEF2F2", label: "Pre-Flare" },
    FLARE:    { color: "#DC2626", bg: "#FEF2F2", label: "Flare" },
    RECOVERY: { color: "#0EA5E9", bg: "#F0F9FF", label: "Recovery" },
    STORM:    { color: "#7C3AED", bg: "#F5F3FF", label: "Storm" },
  };
  const cfg = phaseConfig[phase] ?? { color: "#A08060", bg: "#FEFCF5", label: phase };

  const chartTooltipStyle = {
    contentStyle: {
      backgroundColor: "#FFFFFF",
      border: "1px solid #E8DFC8",
      borderRadius: 8,
      boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
      fontSize: 11,
      fontFamily: "IBM Plex Mono",
    },
    itemStyle: { color: "#1C1814" },
    labelStyle: { color: "#A08060" },
  };

  return (
    <div className="flex flex-col gap-4 h-full">
      {/* Soft X-ray */}
      <div className="flex-1 bg-white rounded-2xl border border-[#E8DFC8] shadow-[0_2px_8px_rgba(0,0,0,0.05)] p-4">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-2 h-2 rounded-full bg-[#F59E0B]" />
          <h3 className="font-serif text-[#1C1814] text-[11px] font-semibold tracking-wider uppercase">Soft X-ray Flux</h3>
          <span className="text-[#A08060] text-[10px] font-mono ml-auto">(W/m²)</span>
        </div>
        <div className="h-[calc(100%-2.5rem)]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <XAxis dataKey="timestamp" hide />
              <YAxis stroke="#C4B89A" fontSize={9} tickFormatter={(v) => v.toExponential(1)} axisLine={false} tickLine={false} fontFamily="IBM Plex Mono" />
              <Tooltip {...chartTooltipStyle} />
              <Line type="monotone" dataKey="soft_xray" stroke="#F59E0B" strokeWidth={2} dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Hard X-ray */}
      <div className="flex-1 bg-white rounded-2xl border border-[#E8DFC8] shadow-[0_2px_8px_rgba(0,0,0,0.05)] p-4">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-2 h-2 rounded-full bg-[#0EA5E9]" />
          <h3 className="font-serif text-[#1C1814] text-[11px] font-semibold tracking-wider uppercase">Hard X-ray Flux</h3>
          <span className="text-[#A08060] text-[10px] font-mono ml-auto">(W/m²)</span>
        </div>
        <div className="h-[calc(100%-2.5rem)]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <XAxis dataKey="timestamp" hide />
              <YAxis stroke="#C4B89A" fontSize={9} tickFormatter={(v) => v.toExponential(1)} axisLine={false} tickLine={false} fontFamily="IBM Plex Mono" />
              <Tooltip {...chartTooltipStyle} />
              <Line type="monotone" dataKey="hard_xray" stroke="#0EA5E9" strokeWidth={2} dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Phase badge */}
      <div
        className="bg-white rounded-2xl border border-[#E8DFC8] shadow-[0_1px_4px_rgba(0,0,0,0.04)] px-4 py-3 flex items-center justify-between"
      >
        <span className="font-serif text-[#A08060] text-[11px] font-semibold tracking-wider uppercase">Current Phase</span>
        <motion.div
          key={phase}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="flex items-center gap-2 px-3 py-1 rounded-full"
          style={{ backgroundColor: cfg.bg }}
        >
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: cfg.color }} />
          <span className="font-serif font-bold text-xs tracking-widest" style={{ color: cfg.color }}>{cfg.label}</span>
        </motion.div>
      </div>
    </div>
  );
}
