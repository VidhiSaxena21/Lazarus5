import { useGetHistory } from "../hooks/useApi";
import {
  ComposedChart, Area, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, ReferenceDot, CartesianGrid,
} from "recharts";
import { format } from "date-fns";

export function HistoricalChart() {
  const { data: history } = useGetHistory({ query: { refetchInterval: 60000 } });

  const points = (history ?? []).map((p) => ({
    ...p,
    time: format(new Date(p.timestamp), "HH:mm"),
  }));

  const flareEvents = points.filter((p) => p.event);

  return (
    <div className="bg-white rounded-2xl border border-[#E8DFC8] shadow-[0_2px_8px_rgba(0,0,0,0.05)] p-5">
      <div className="flex items-center justify-between mb-4">
        <p className="text-[#A08060] text-[10px] font-semibold tracking-[0.2em] uppercase font-mono">24-Hour Prediction History</p>
        <span className="text-[#A08060] text-[10px] font-mono">Last 24h · 5-min intervals</span>
      </div>

      <ResponsiveContainer width="100%" height={180}>
        <ComposedChart data={points} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="probGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F59E0B" stopOpacity={0.25} />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity={0} />
            </linearGradient>
          </defs>

          <CartesianGrid strokeDasharray="0" stroke="rgba(0,0,0,0.04)" horizontal vertical={false} />

          <XAxis dataKey="time" stroke="#C4B89A" fontSize={9} tickLine={false} axisLine={false} interval={23} fontFamily="IBM Plex Mono" />

          <YAxis yAxisId="prob" domain={[0, 100]} stroke="#C4B89A" fontSize={9} tickLine={false} axisLine={false} width={28} tickFormatter={(v) => `${v}%`} fontFamily="IBM Plex Mono" />
          <YAxis yAxisId="xray" orientation="right" stroke="#C4B89A" fontSize={9} tickLine={false} axisLine={false} width={32} fontFamily="IBM Plex Mono" />

          <Tooltip
            contentStyle={{
              backgroundColor: "#FFFFFF",
              border: "1px solid #E8DFC8",
              borderRadius: 8,
              boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
              fontSize: 11,
              fontFamily: "IBM Plex Mono",
            }}
            labelStyle={{ color: "#A08060" }}
            itemStyle={{ color: "#1C1814" }}
            formatter={(value: number, name: string) => {
              if (name === "probability") return [`${value.toFixed(1)}%`, "Probability"];
              if (name === "soft_xray") return [value.toFixed(3), "Soft X-ray"];
              if (name === "hard_xray") return [value.toFixed(3), "Hard X-ray"];
              return [value, name];
            }}
          />

          <Area yAxisId="prob" type="monotone" dataKey="probability" stroke="#F59E0B" strokeWidth={1.5} fill="url(#probGradient)" dot={false} />
          <Line yAxisId="xray" type="monotone" dataKey="soft_xray" stroke="#F59E0B" strokeWidth={1} dot={false} opacity={0.5} />
          <Line yAxisId="xray" type="monotone" dataKey="hard_xray" stroke="#0EA5E9" strokeWidth={1} dot={false} opacity={0.5} />

          {flareEvents.map((p, i) => (
            <ReferenceDot key={i} yAxisId="prob" x={p.time} y={p.probability} r={4} fill="#DC2626" stroke="none" />
          ))}
        </ComposedChart>
      </ResponsiveContainer>

      <div className="flex items-center gap-6 mt-3">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-[2px] bg-[#F59E0B] rounded" />
          <span className="text-[#A08060] text-[10px] font-mono">Probability</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-[2px] bg-[#F59E0B] rounded opacity-50" />
          <span className="text-[#A08060] text-[10px] font-mono">Soft X-ray</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-[2px] bg-[#0EA5E9] rounded opacity-50" />
          <span className="text-[#A08060] text-[10px] font-mono">Hard X-ray</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full bg-[#DC2626]" />
          <span className="text-[#A08060] text-[10px] font-mono">Flare Event</span>
        </div>
      </div>
    </div>
  );
}
