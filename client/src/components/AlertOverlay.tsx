import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle } from "lucide-react";

export function AlertOverlay({ probability, flareClass }: { probability: number; flareClass: string }) {
  const isAlert = probability > 80;

  return (
    <AnimatePresence>
      {isAlert && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="absolute top-4 left-1/2 -translate-x-1/2 z-50 pointer-events-none"
        >
          <motion.div
            animate={{
              boxShadow: [
                "0px 0px 0px rgba(220,38,38,0)",
                "0px 4px 24px rgba(220,38,38,0.25)",
                "0px 0px 0px rgba(220,38,38,0)",
              ],
            }}
            transition={{ duration: 2, repeat: Infinity }}
            className="flex items-center gap-3 px-6 py-3 bg-white border-2 border-[#FECACA] rounded-full shadow-lg"
          >
            <AlertTriangle className="text-[#DC2626] w-5 h-5 animate-pulse" />
            <span className="font-serif font-bold text-[#DC2626] tracking-widest text-sm">
              MISSION ALERT — {flareClass} FLARE PREDICTED
            </span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
