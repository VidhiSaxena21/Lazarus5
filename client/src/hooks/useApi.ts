import { useEffect, useRef, useState } from "react";

function usePolling<T>(url: string, intervalMs: number) {
  const [data, setData] = useState<T | undefined>(undefined);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      try {
        const res = await fetch(url);
        if (!res.ok) return;
        const json = (await res.json()) as T;
        if (!cancelled) setData(json);
      } catch {
        // network hiccup, will retry on next interval
      }
    };

    fetchData();
    intervalRef.current = setInterval(fetchData, intervalMs);

    return () => {
      cancelled = true;
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [url, intervalMs]);

  return { data };
}

interface LiveDataResponse {
  current: { timestamp: string; soft_xray: number; hard_xray: number };
  series: Array<{ timestamp: string; soft_xray: number; hard_xray: number }>;
  phase: string;
}

interface PredictionResponse {
  probability: number;
  flare_class: string;
  lead_time_minutes: number;
  confidence: number;
  risk: string;
}

interface ExplanationResponse {
  features: Array<{
    name: string;
    importance: number;
    direction: string;
    description: string;
  }>;
  summary: string;
}

interface TimelineResponse {
  events: Array<{
    id: string;
    timestamp: string;
    label: string;
    type: string;
    severity: string;
    is_latest: boolean;
  }>;
}

type HistoryResponse = Array<{
  timestamp: string;
  probability: number;
  soft_xray: number;
  hard_xray: number;
  flare_class: string | null;
  event: boolean;
}>;

export function useGetLiveData(opts: { query: { refetchInterval: number } }) {
  return usePolling<LiveDataResponse>("/api/live-data", opts.query.refetchInterval);
}

export function useGetPrediction(opts: { query: { refetchInterval: number } }) {
  return usePolling<PredictionResponse>("/api/prediction", opts.query.refetchInterval);
}

export function useGetExplanation(opts: { query: { refetchInterval: number } }) {
  return usePolling<ExplanationResponse>("/api/explanation", opts.query.refetchInterval);
}

export function useGetTimeline(opts: { query: { refetchInterval: number } }) {
  return usePolling<TimelineResponse>("/api/timeline", opts.query.refetchInterval);
}

export function useGetHistory(opts: { query: { refetchInterval: number } }) {
  return usePolling<HistoryResponse>("/api/history", opts.query.refetchInterval);
}
