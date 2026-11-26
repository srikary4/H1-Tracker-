import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize server-side Gemini SDK
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// API Route: Generate AI Daily Insight analyzing streak data with Data Analytics / ML quote
app.post("/api/gemini/daily-insight", async (req, res) => {
  const { habits, stats } = req.body || {};

  const highestStreak = stats?.highestStreak ?? 0;
  const todayRate = stats?.todayRate ?? 0;
  const todayCompleted = stats?.todayCompleted ?? 0;
  const todayTotal = stats?.todayTotal ?? 0;

  // Curated algorithmic fallbacks tailored to actual stats
  const getDynamicFallback = () => {
    const mlPrinciples = [
      {
        principle: "Stochastic Gradient Descent",
        quote: "Consistent daily gradient steps with a disciplined learning rate outperform erratic epoch spikes every single time.",
        analysis: `Current peak streak is ${highestStreak} days with ${todayRate}% daily adherence. Incremental parameter updates systematically minimize the objective loss function.`,
      },
      {
        principle: "Signal-to-Noise Ratio (SNR)",
        quote: "Eliminate low-yield distractions to amplify the primary signal. High-frequency consistency beats sporadic volume.",
        analysis: `Tracking ${todayTotal} core habits preserves maximum signal clarity. Focus on keeping daily execution variance near zero.`,
      },
      {
        principle: "Convergence & Regularization",
        quote: "Without clean, continuous inputs, even the most sophisticated architecture fails to generalize. Protect your daily baseline.",
        analysis: `${todayCompleted} of ${todayTotal} daily objectives locked in. Keep training weights through steady repetitions to prevent regression.`,
      },
    ];
    const selected = mlPrinciples[Math.floor(Math.random() * mlPrinciples.length)];
    return selected;
  };

  if (!process.env.GEMINI_API_KEY) {
    return res.json(getDynamicFallback());
  }

  const streakSummary = Array.isArray(habits)
    ? habits
        .map(
          (h: any) =>
            `- ${h.title}: current streak ${h.streak || 0} days, longest streak ${h.longestStreak || 0} days, daily target ${h.targetValue} ${h.targetUnit}`
        )
        .join("\n")
    : "No habit streak data provided.";

  const prompt = `You are a high-performance mentor specializing in Data Analytics and Machine Learning.
Analyze the user's current habit streaks and consistency:
Current Habit Streaks:
${streakSummary}

Today's Statistics:
- Completed habits: ${todayCompleted}/${todayTotal} (${todayRate}%)
- Highest streak: ${highestStreak} days

Instructions:
1. Provide a concise 1-2 sentence analytical assessment of their current streak momentum (framed through an ML / statistical lens, e.g. stochastic gradient descent, loss convergence, variance reduction, or feature weights).
2. Provide exactly ONE punchy, inspiring motivation quote directly related to Data Analytics or Machine Learning (e.g. referencing data quality, gradient descent, iteration, noise vs signal, or model training).
3. Return ONLY a valid JSON object matching this structure:
{
  "analysis": "1-2 sentence analytical streak assessment",
  "quote": "One-sentence motivation quote related to Data Analytics or ML",
  "principle": "e.g. Gradient Descent / Loss Convergence / Noise vs Signal"
}`;

  // Cascade through supported models if one encounters temporary capacity spikes (503/429)
  const candidateModels = ["gemini-3.8-flash", "gemini-3.1-flash-lite", "gemini-flash-latest"];
  const ai = getGeminiClient();

  for (const modelName of candidateModels) {
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const text = response.text || "{}";
      const parsed = JSON.parse(text);

      if (parsed && (parsed.analysis || parsed.quote)) {
        return res.json({
          analysis:
            parsed.analysis ||
            `Your momentum is compounding with a top streak of ${highestStreak} days. Keep training your weights daily.`,
          quote:
            parsed.quote ||
            "In God we trust; all others must bring data. Treat your habits as continuous data points toward convergence.",
          principle: parsed.principle || "Convergence & Feature Weighting",
          modelUsed: modelName,
        });
      }
    } catch (err: any) {
      // If 503 (high demand) or 429 (rate limit), log as gentle warning and try next model
      const status = err?.status || err?.code || (err?.error && err?.error?.code);
      console.warn(`[Gemini Insight] Model ${modelName} returned temporary status ${status}; attempting fallback...`);
      // Short delay before fallback candidate
      await new Promise((resolve) => setTimeout(resolve, 300));
    }
  }

  // Graceful dynamic fallback if all external model attempts are temporarily unavailable
  return res.json(getDynamicFallback());
});

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
