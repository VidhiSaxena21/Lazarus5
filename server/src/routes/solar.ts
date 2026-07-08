import { Router, type IRouter } from "express";
import { startSimulation, getHistory30m, getCurrentPhase, getLatest } from "../services/simulation.js";
import { computePrediction, computeExplanation } from "../services/prediction.js";
import { getTimeline } from "../services/timeline.js";
import { getMissionStatus } from "../services/status.js";
import { getHistory24h } from "../services/history.js";

const router: IRouter = Router();

startSimulation();

router.get("/live-data", async (_req, res): Promise<void> => {
  const series = getHistory30m();
  const current = getLatest();
  const phase = getCurrentPhase();
  res.json({ current, series, phase });
});

router.get("/prediction", async (_req, res): Promise<void> => {
  res.json(computePrediction());
});

router.get("/explanation", async (_req, res): Promise<void> => {
  res.json(computeExplanation());
});

router.get("/timeline", async (_req, res): Promise<void> => {
  res.json(getTimeline());
});

router.get("/status", async (_req, res): Promise<void> => {
  res.json(getMissionStatus());
});

router.get("/history", async (_req, res): Promise<void> => {
  res.json(getHistory24h());
});

export default router;
