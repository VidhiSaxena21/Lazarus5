import { motion } from "framer-motion";
import { useGetExplanation } from "../hooks/useApi";

export function ExplanationPanel() {
  const { data: explanation } = useGetExplanation({ query: { refetchInterval: 5000 } });

  return (
    <div className="mt-4">
      <p className="text-[#A08060] text-[10px] font-semibold tracking-[0.2em] uppercase mb-2">Why this prediction?</p>
      <p className="text-[#78716C] text-xs mb-4 leading-relaxed">{explanation?.summary}</p>
      <div className="space-y-4">
        {explanation?.features?.map((feat, i) => (
          <motion.div
            key={feat.name}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.07, duration: 0.3, ease: "easeOut" }}
            className="flex flex-col gap-1.5"
          >
            <div className="flex justify-between items-end">
              <span className="text-[#1C1814] text-[11px] font-semibold">{feat.name}</span>
              <span
                className="text-[10px] font-bold font-mono"
                style={{ color: feat.direction === "positive" ? "#D97706" : "#DC2626" }}
              >
                +{feat.importance}%
              </span>
            </div>
            <div className="w-full h-[3px] bg-[#F0EAD8] rounded-full overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{ backgroundColor: feat.direction === "positive" ? "#F59E0B" : "#EF4444" }}
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(feat.importance * 1.8, 100)}%` }}
                transition={{ delay: i * 0.07 + 0.15, duration: 0.6, ease: "easeOut" }}
              />
            </div>
            <span className="text-[#A08060] text-[10px] leading-relaxed">{feat.description}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
