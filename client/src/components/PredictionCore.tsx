import { motion } from "framer-motion";

export function PredictionCore({ prediction }: { prediction: any }) {
  if (!prediction) return null;

  const prob = Math.round(prediction.probability);
  const riskColor = prob > 75 ? "#DC2626" : prob > 45 ? "#D97706" : "#16A34A";
  const riskBg   = prob > 75 ? "#FEF2F2" : prob > 45 ? "#FFFBEB" : "#F0FDF4";
  const riskRing = prob > 75 ? "#FECACA" : prob > 45 ? "#FDE68A" : "#BBF7D0";

  return (
    <div className="relative w-full flex justify-center items-center py-8">
      {/* Soft ambient glow behind orb */}
      <motion.div
        animate={{ opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        className="absolute w-[240px] h-[240px] rounded-full pointer-events-none"
        style={{ background: `radial-gradient(circle, ${riskColor}20 0%, transparent 70%)` }}
      />

      <div className="relative w-[200px] h-[200px] flex items-center justify-center">
        {/* Outer dashed ring */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 rounded-full border-2 border-dashed"
          style={{ borderColor: riskRing }}
        />

        {/* Middle ring */}
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute inset-[12px] rounded-full border"
          style={{ borderColor: `${riskColor}30` }}
        />

        {/* Core orb */}
        <div
          className="absolute inset-[24px] rounded-full flex flex-col items-center justify-center text-center shadow-[0_4px_24px_rgba(0,0,0,0.1)]"
          style={{
            background: `radial-gradient(circle at 40% 35%, #FFFFFF 0%, ${riskBg} 100%)`,
            border: `2px solid ${riskRing}`,
          }}
        >
          <span className="text-[#A08060] text-[9px] uppercase tracking-[0.2em] font-serif font-semibold mb-1">Prediction</span>

          <motion.div
            key={prob}
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="font-mono font-bold leading-none mb-1"
            style={{ fontSize: 42, color: riskColor }}
          >
            {prob}%
          </motion.div>

          <span className="text-[#1C1814] text-[11px] font-semibold tracking-wide mb-2">{prediction.flare_class} Flare</span>

          <div className="w-[60%] h-px mb-2" style={{ backgroundColor: riskRing }} />

          <span className="text-[#A08060] text-[9px] uppercase tracking-wider">Lead Time</span>
          <span className="font-mono text-xs font-bold" style={{ color: riskColor }}>
            {prediction.lead_time_minutes} min
          </span>
        </div>
      </div>
    </div>
  );
}
