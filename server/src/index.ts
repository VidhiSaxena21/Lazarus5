import { createServer } from "http";
import { WebSocketServer, WebSocket } from "ws";
import app from "./app.js";
import { startSimulation, tick } from "./services/simulation.js";
import { computePrediction } from "./services/prediction.js";

const port = Number(process.env.PORT) || 3001;

const httpServer = createServer(app);
const wss = new WebSocketServer({ server: httpServer, path: "/ws/live" });

wss.on("connection", (ws: WebSocket) => {
  console.log("WebSocket client connected");

  const interval = setInterval(() => {
    if (ws.readyState === WebSocket.OPEN) {
      const reading = tick();
      const prediction = computePrediction();
      ws.send(JSON.stringify({ type: "update", reading, prediction }));
    }
  }, 1000);

  ws.on("close", () => {
    clearInterval(interval);
    console.log("WebSocket client disconnected");
  });

  ws.on("error", (err) => {
    clearInterval(interval);
    console.error("WebSocket error", err);
  });
});

httpServer.listen(port, () => {
  startSimulation();
  console.log(`SolarShield API server listening on port ${port}`);
});
