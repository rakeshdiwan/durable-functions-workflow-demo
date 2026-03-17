import express from "express";
import cors from "cors";
import morgan from "morgan";
import { createOrdersRouter } from "./routes/orders";
import { DurableClient } from "./services/durableClient";

const PORT = process.env.PORT || 4000;
const FUNCTIONS_BASE_URL =
  process.env.FUNCTIONS_BASE_URL || "http://localhost:7071";

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

const durableClient = new DurableClient({
  baseUrl: FUNCTIONS_BASE_URL
});

app.use("/orders", createOrdersRouter(durableClient));

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use(
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  (err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error(err);
    res.status(500).json({ error: "Internal Server Error" });
  }
);

app.listen(PORT, () => {
  console.log(`Backend listening on port ${PORT}`);
});

