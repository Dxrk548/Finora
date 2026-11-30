import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import { config } from "./config.js";
import rutasAuth from "./rutas/auth.js";
import rutasTransacciones from "./rutas/transacciones.js";
import rutasEstadisticas from "./rutas/estadisticas.js";

export const app = express();

app.set("trust proxy", 1);

const carpetaWeb = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../frontend/dist",
);

app.disable("x-powered-by");
app.use(helmet());
app.use(cors({ origin: config.origenCors, credentials: true }));
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());

app.get("/api/salud", (req, res) => res.json({ ok: true }));

app.use(
  "/api/auth",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: true,
    legacyHeaders: false,
  }),
);
app.use("/api/auth", rutasAuth);
app.use("/api/transacciones", rutasTransacciones);
app.use("/api/estadisticas", rutasEstadisticas);

if (fs.existsSync(carpetaWeb)) {
  app.use(express.static(carpetaWeb));
  app.get(/^\/(?!api).*/, (req, res) =>
    res.sendFile(path.join(carpetaWeb, "index.html")),
  );
}

app.use((req, res) => res.status(404).json({ error: "Ruta no encontrada" }));

app.use((error, req, res, next) => {
  if (error.type === "entity.parse.failed")
    return res.status(400).json({ error: "JSON inválido" });
  console.error(`[error] ${error.name}: ${error.message}`);
  res.status(500).json({ error: "Error interno del servidor" });
});
