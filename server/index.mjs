import "dotenv/config";
import express from "express";
import multer from "multer";
import OpenAI from "openai";
import mammoth from "mammoth";
import { PDFParse } from "pdf-parse";
import path from "node:path";
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import {
  createSessionToken,
  verifySessionToken,
  getSessionCookie,
  requireAdmin,
  loginMatches,
  setSessionCookie,
  clearSessionCookie,
} from "./adminAuth.mjs";
import { scrapeLinkedInJobs, buildLinkedInJobsUrl } from "./linkedinScrape.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");

const isProd =
  process.argv.includes("--prod") || process.env.NODE_ENV === "production";

const RESUME_CHAR_LIMIT = 6500;
const JD_CHAR_LIMIT = 2200;
const COMPLETION_MAX_TOKENS = 850;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

function truncate(s, max) {
  if (!s) return "";
  const t = String(s).trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max)}\n[truncated to save tokens]`;
}

async function extractPdfText(buffer) {
  const parser = new PDFParse({ data: buffer });
  try {
    const result = await parser.getText();
    return result.text || "";
  } finally {
    await parser.destroy();
  }
}

async function extractDocxText(buffer) {
  const { value } = await mammoth.extractRawText({ buffer });
  return value || "";
}

async function extractResumeText(buffer, mimetype, originalname) {
  const name = (originalname || "").toLowerCase();
  if (
    mimetype === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    name.endsWith(".docx")
  ) {
    return extractDocxText(buffer);
  }
  if (mimetype === "application/pdf" || name.endsWith(".pdf")) {
    return extractPdfText(buffer);
  }
  throw new Error("Unsupported file type. Use PDF or DOCX.");
}

function normalizeAnalysis(raw) {
  const num = (v, fallback) => (typeof v === "number" && !Number.isNaN(v) ? v : fallback);
  const arr = (v) => (Array.isArray(v) ? v.map((x) => String(x).trim()).filter(Boolean) : []);
  return {
    score: Math.min(100, Math.max(0, Math.round(num(raw.score, 0)))),
    strengths: arr(raw.strengths).slice(0, 4),
    improvements: arr(raw.improvements).slice(0, 5),
    missingSkills: arr(raw.missingSkills).slice(0, 6),
    keywords: arr(raw.keywords).slice(0, 8),
    projectRecommendations: arr(raw.projectRecommendations).slice(0, 5),
  };
}

function registerAdminRoutes(app, prod) {
  app.use(express.json({ limit: "2mb" }));

  app.post("/api/admin/login", (req, res) => {
    const { username, password } = req.body || {};
    if (!loginMatches(username, password)) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    setSessionCookie(res, createSessionToken(), prod);
    return res.json({ ok: true });
  });

  app.post("/api/admin/logout", (req, res) => {
    clearSessionCookie(res, prod);
    return res.json({ ok: true });
  });

  app.get("/api/admin/me", (req, res) => {
    return res.json({ authenticated: verifySessionToken(getSessionCookie(req)) });
  });

  app.post("/api/admin/scrape-linkedin-jobs", requireAdmin, async (req, res) => {
    req.socket.setTimeout(180000);
    try {
      const location = typeof req.body?.location === "string" ? req.body.location : "";
      const experience = req.body?.experience === "internship" ? "internship" : "entry";
      if (!location.trim()) {
        return res.status(400).json({ error: "Location is required." });
      }
      const result = await scrapeLinkedInJobs(location.trim(), experience);
      return res.json(result);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: err instanceof Error ? err.message : "Scrape error" });
    }
  });

  app.get("/api/admin/linkedin-search-url", requireAdmin, (req, res) => {
    const location = typeof req.query.location === "string" ? req.query.location : "";
    const experience = req.query.experience === "internship" ? "internship" : "entry";
    if (!location.trim()) {
      return res.status(400).json({ error: "Location is required." });
    }
    return res.json({ url: buildLinkedInJobsUrl(location.trim(), experience) });
  });
}

function registerApi(app) {
  app.post("/api/resume-review", upload.single("resume"), async (req, res) => {
    try {
      if (!process.env.OPENAI_API_KEY) {
        return res.status(500).json({ error: "Server missing OPENAI_API_KEY." });
      }
      if (!req.file?.buffer) {
        return res.status(400).json({ error: "Resume file is required." });
      }

      const jobDescription = typeof req.body?.jobDescription === "string" ? req.body.jobDescription : "";
      const jdTrimmed = jobDescription.trim();
      const hasJd = jdTrimmed.length > 0;

      let resumeText;
      try {
        resumeText = await extractResumeText(req.file.buffer, req.file.mimetype, req.file.originalname);
      } catch (e) {
        return res.status(400).json({ error: e instanceof Error ? e.message : "Could not read resume file." });
      }

      resumeText = resumeText.trim();
      if (resumeText.length < 40) {
        return res.status(400).json({
          error: "Could not extract enough text from the file. Try another PDF/DOCX or a text-based export.",
        });
      }

      const resumeForModel = truncate(resumeText, RESUME_CHAR_LIMIT);
      const jdForModel = hasJd ? truncate(jdTrimmed, JD_CHAR_LIMIT) : "";

      const system = `You are a concise resume coach. Reply with valid JSON only (no markdown).
Schema:
{"score":number 0-100,"strengths":string[],"improvements":string[],"missingSkills":string[],"keywords":string[],"projectRecommendations":string[]}
Rules:
- strengths: max 4 items, each under 100 characters.
- improvements: max 5 items, each under 120 characters.
- missingSkills: max 6 short skill/tool names.
- keywords: max 8 items from or relevant to the resume.
- projectRecommendations: if a job description was provided, 3-5 specific project ideas that would strengthen this resume for THAT role (one short sentence each). If no job description, use an empty array [].`;

      const userContent = hasJd
        ? `Resume:\n${resumeForModel}\n\nJob description:\n${jdForModel}`
        : `Resume:\n${resumeForModel}\n\nNo job description was provided. Give a general resume review; set projectRecommendations to [].`;

      const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        temperature: 0.35,
        max_completion_tokens: COMPLETION_MAX_TOKENS,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: system },
          { role: "user", content: userContent },
        ],
      });

      const raw = completion.choices[0]?.message?.content;
      if (!raw) {
        return res.status(502).json({ error: "Empty response from model." });
      }

      let parsed;
      try {
        parsed = JSON.parse(raw);
      } catch {
        return res.status(502).json({ error: "Could not parse model response." });
      }

      const analysis = normalizeAnalysis(parsed);
      if (!hasJd) {
        analysis.projectRecommendations = [];
      }

      return res.json({ analysis });
    } catch (err) {
      console.error(err);
      const message = err instanceof Error ? err.message : "Unexpected error";
      return res.status(500).json({ error: message });
    }
  });
}

async function main() {
  const app = express();
  registerAdminRoutes(app, isProd);
  registerApi(app);

  if (isProd) {
    const distDir = path.join(root, "dist");
    if (!fs.existsSync(path.join(distDir, "index.html"))) {
      console.error("Production build not found. Run: npm run build");
      process.exit(1);
    }
    app.use(express.static(distDir));
    app.use((req, res, next) => {
      if (req.path.startsWith("/api")) return next();
      if (req.method !== "GET" && req.method !== "HEAD") return next();
      res.sendFile(path.join(distDir, "index.html"));
    });
  } else {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      root,
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  const port = Number(process.env.PORT || 3000);
  const host = isProd ? "0.0.0.0" : "127.0.0.1";

  const server = app.listen(port, host, () => {
    const url = host === "0.0.0.0" ? `http://localhost:${port}` : `http://${host}:${port}`;
    console.log(isProd ? `Serving production build at ${url}` : `Dev server at ${url}`);
  });

  server.on("error", (err) => {
    const code = err && typeof err === "object" && "code" in err ? err.code : "";
    if (code === "EADDRINUSE") {
      console.error(`Port ${port} is in use. Set PORT in .env to a free port or stop the other process.`);
    } else {
      console.error(err);
    }
    process.exit(1);
  });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
