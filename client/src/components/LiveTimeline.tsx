import { useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { useGetTimeline } from "../hooks/useApi";
import { format } from "date-fns";

const SEV: Record<string, { color: string; bg: string; ring: string }> = {
  info:     { color: "#0EA5E9", bg: "#F0F9FF", ring: "#BAE6FD" },
  warning:  { color: "#D97706", bg: "#FFFBEB", ring: "#FDE68A" },
  alert:    { color: "#DC2626", bg: "#FEF2F2", ring: "#FECACA" },
  critical: { color: "#DC2626", bg: "#FEF2F2", ring: "#FECACA" },
};

export function LiveTimeline() {
  const { data: timeline } = useGetTimeline({ query: { refetchInterval: 10000 } });
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ left: scrollRef.current.scrollWidth, behavior: "smooth" });
    }
  }, [timeline]);

  const events = timeline?.events ?? [];

  return (
    <div className="bg-white rounded-2xl border border-[#E8DFC8] shadow-[0_2px_8px_rgba(0,0,0,0.05)] p-5">
      <div className="flex items-center justify-between mb-4">
        <p className="text-[#A08060] text-[10px] font-semibold tracking-[0.2em] uppercase font-mono">Live Event Timeline</p>
        <div className="flex items-center gap-1.5">
          <motion.div
            className="w-1.5 h-1.5 rounded-full bg-[#16A34A]"
            animate={{ opacity: [1, 0.3, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
          <span className="text-[#A08060] text-[10px] font-mono">STREAMING</span>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="overflow-x-auto pb-2"
        style={{ scrollbarWidth: "thin", scrollbarColor: "#E8DFC8 transparent" }}
      >
        <div className="flex items-center gap-0 min-w-max relative">
          {events.map((evt, i) => {
            const cfg = SEV[evt.severity] ?? SEV.info;
            const isLatest = evt.is_latest;

            return (
              <div key={evt.id} className="flex items-center">
                <div className="flex flex-col items-center gap-2 px-3">
                  <span className="text-[10px] font-mono" style={{ color: isLatest ? cfg.color : "#A08060" }}>
                    {format(new Date(evt.timestamp), "HH:mm")}
                  </span>

                  <div className="relative flex items-center justify-center">
                    {isLatest && (
                      <motion.div
                        className="absolute rounded-full"
                        style={{ backgroundColor: cfg.ring, width: 28, height: 28 }}
                        animate={{ opacity: [0.6, 0, 0.6], scale: [1, 1.5, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      />
                    )}
                    <motion.div
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: i * 0.04 }}
                      className="rounded-full border-2 relative z-10"
                      style={{
                        width: isLatest ? 18 : 11,
                        height: isLatest ? 18 : 11,
                        borderColor: cfg.color,
                        backgroundColor: isLatest ? cfg.color : cfg.bg,
                      }}
                    />
                  </div>

                  <span
                    className="text-[10px] text-center leading-tight max-w-[68px]"
                    style={{ color: isLatest ? "#1C1814" : "#A08060", fontWeight: isLatest ? 600 : 400 }}
                  >
                    {evt.label}
                  </span>
                </div>

                {i < events.length - 1 && (
                  <motion.div
                    className="h-px w-8 flex-shrink-0"
                    style={{ backgroundColor: cfg.ring }}
                    initial={{ scaleX: 0, originX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ delay: i * 0.04 + 0.1, duration: 0.3 }}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
