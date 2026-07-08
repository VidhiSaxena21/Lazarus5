import { useState, useEffect, useRef } from "react";
import { useGetLiveData, useGetPrediction } from "../hooks/useApi";
import { Header } from "./Header";
import { LiveGraphs } from "./LiveGraphs";
import { PredictionCore } from "./PredictionCore";
import { ExplanationPanel } from "./ExplanationPanel";
import { MissionStatus } from "./MissionStatus";
import { LiveTimeline } from "./LiveTimeline";
import { AlertOverlay } from "./AlertOverlay";
import { HistoricalChart } from "./HistoricalChart";

interface WsUpdate {
  type: string;
  reading: { timestamp: string; soft_xray: number; hard_xray: number };
  prediction: { probability: number; flare_class: string; lead_time_minutes: number; confidence: number; risk: string };
}

const MAX_WS_READINGS = 1800;

export default function Dashboard() {
  const { data: liveData } = useGetLiveData({ query: { refetchInterval: 4000 } });
  const { data: prediction } = useGetPrediction({ query: { refetchInterval: 4000 } });

  const [wsReadings, setWsReadings] = useState<Array<{ timestamp: string; soft_xray: number; hard_xray: number }>>([]);
  const [wsPrediction, setWsPrediction] = useState<WsUpdate["prediction"] | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const backoffRef = useRef(1000);

  useEffect(() => {
    function connect() {
      try {
        const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
        const ws = new WebSocket(`${protocol}//${window.location.host}/ws/live`);
        wsRef.current = ws;
        ws.onmessage = (evt) => {
          try {
            const data: WsUpdate = JSON.parse(evt.data);
            if (data.type === "update") {
              setWsReadings((prev) => {
                const next = [...prev, data.reading];
                return next.length > MAX_WS_READINGS ? next.slice(-MAX_WS_READINGS) : next;
              });
              setWsPrediction(data.prediction);
              backoffRef.current = 1000;
            }
          } catch {}
        };
        ws.onclose = () => {
          backoffRef.current = Math.min(backoffRef.current * 2, 30000);
          reconnectRef.current = setTimeout(connect, backoffRef.current);
        };
        ws.onerror = () => ws.close();
      } catch {}
    }
    connect();
    return () => {
      if (wsRef.current) wsRef.current.close();
      if (reconnectRef.current) clearTimeout(reconnectRef.current);
    };
  }, []);

  const baseSeries = liveData?.series ?? [];
  const series = wsReadings.length > 0 ? [...baseSeries, ...wsReadings].slice(-1800) : baseSeries;
  const currentPrediction = wsPrediction ?? prediction;
  const phase = (liveData?.phase ?? "quiet").toUpperCase();

  return (
    <div className="min-h-screen bg-[#FEFCF5] text-[#1C1814] flex flex-col overflow-x-hidden relative">
      <Header />

      {currentPrediction && (
        <AlertOverlay probability={currentPrediction.probability} flareClass={currentPrediction.flare_class} />
      )}

      <main className="flex-1 p-5 grid gap-5" style={{ gridTemplateColumns: "25fr 40fr 35fr" }}>
        <div className="flex flex-col gap-4 min-h-0">
          <LiveGraphs series={series} phase={phase} />
        </div>

        <div className="bg-white rounded-2xl border border-[#E8DFC8] shadow-[0_2px_12px_rgba(0,0,0,0.06)] p-6 flex flex-col">
          <p className="text-[#A08060] text-[10px] font-semibold tracking-[0.2em] uppercase mb-0.5">AI Intelligence Engine</p>
          <p className="text-[#1C1814] text-xs font-medium mb-4 opacity-60">Aditya-L1 · Solar Flare Prediction</p>
          <div className="flex-1 flex flex-col">
            <PredictionCore prediction={currentPrediction} />
            <ExplanationPanel />
          </div>
        </div>

        <div className="flex flex-col gap-4 min-h-0">
          {currentPrediction && (
            <MissionStatus risk={currentPrediction.risk} probability={currentPrediction.probability} />
          )}
        </div>
      </main>

      <div className="px-5 pb-5">
        <LiveTimeline />
      </div>

      <div className="px-5 pb-5">
        <HistoricalChart />
      </div>
    </div>
  );
}
