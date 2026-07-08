import { useState, useEffect } from "react";
import { format } from "date-fns";

export function Header() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="flex items-center justify-between px-6 py-4 bg-white border-b border-[#E8DFC8] shadow-[0_1px_0_rgba(0,0,0,0.04)]">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#F59E0B] to-[#D97706] flex items-center justify-center shadow-sm">
          <div className="w-3 h-3 rounded-full bg-white/90" />
        </div>
        <div>
          <h1 className="font-serif text-base font-bold text-[#1C1814] tracking-wide leading-none">SOLARSHIELD AI</h1>
          <p className="text-[10px] text-[#A08060] tracking-widest font-mono uppercase leading-none mt-0.5">Aditya-L1 Mission</p>
        </div>
      </div>

      <div className="flex items-center gap-5">
        <div className="text-right">
          <p className="font-mono text-[#1C1814] text-sm font-medium">{format(time, "HH:mm:ss")}</p>
          <p className="text-[10px] text-[#A08060] font-mono uppercase tracking-wider">UTC</p>
        </div>
        <div className="h-8 w-px bg-[#E8DFC8]" />
        <div className="flex items-center gap-2 px-3 py-1.5 bg-[#F0FDF4] border border-[#BBF7D0] rounded-full">
          <div className="w-2 h-2 rounded-full bg-[#16A34A] animate-pulse" />
          <span className="text-[#15803D] text-[11px] font-bold tracking-widest font-serif">LIVE</span>
        </div>
      </div>
    </header>
  );
}
