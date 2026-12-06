import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import projectRoutes from "./routes/projects.js";
import rateLimit from "./middleware/rateLimit.js";
import { fileURLToPath } from "url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 8000;
const FRONTEND = process.env.FRONTEND;

// Behind a hosting proxy, use the visitor's IP from X-Forwarded-For (one hop),
// so the rate limiter counts visitors rather than the proxy.
app.set("trust proxy", Number(process.env.TRUST_PROXY_HOPS ?? 1));

// Middleware
app.use(rateLimit);

app.use(
    cors({
        origin: FRONTEND,
        methods: ["GET", "POST", "PUT", "DELETE"],
    })
);

app.use(express.json());

app.use(
  "/projects/thumbnails",
  express.static(path.join(__dirname, "data", "thumbnails"))
);

// Routes
app.use("/projects", projectRoutes);

// Root test
app.get("/", (req, res) => {
    res.json({ message: "Backend is running" });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
