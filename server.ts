import "dotenv/config";
import express from "express";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import multer from "multer";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_ASSETS_DIR = path.resolve(__dirname, "public/assets/aistudio");

const upload = multer({
  dest: os.tmpdir(),
  limits: {
    fileSize: 90 * 1024 * 1024, // 90MB cap for video uploads
  },
});

const discoveryRequests: Array<{
  id: string;
  fullName: string;
  email: string;
  phone: string;
  focusArea: string;
  sessionFormat: string;
  preferredSlot: string;
  notes: string;
  createdAt: string;
}> = [];

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in the server environment.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function uploadAndWaitActive(ai: GoogleGenAI, filePath: string, mimeType: string, displayName: string) {
  const uploaded = await ai.files.upload({
    file: filePath,
    config: {
      mimeType,
      displayName,
    },
  });

  if (!uploaded.name) {
    throw new Error("Gemini File API did not return a file resource name.");
  }

  let current = uploaded;
  const maxAttempts = 45;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    if (current.state === "ACTIVE") {
      return current;
    }
    if (current.state === "FAILED") {
      throw new Error(`Video processing failed in Gemini File API for ${displayName}.`);
    }
    await new Promise((resolve) => setTimeout(resolve, 2000));
    current = await ai.files.get({ name: uploaded.name });
  }

  throw new Error(`Timed out waiting for ${displayName} to finish processing.`);
}

const SINGLE_ANALYSIS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    executiveSummary: {
      type: Type.STRING,
      description: "2-3 sentence assessment of how effectively this video markets Hometown Serenity's client portal.",
    },
    hookAssessment: {
      type: Type.STRING,
      description: "Analysis of the first 3 seconds (visual hook, headline clarity, emotional resonance).",
    },
    emotionalTone: {
      type: Type.STRING,
      description: "Evaluation of pacing, calm sanctuary mood, audio/visual harmony, and trust signals.",
    },
    strengths: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "3-5 concrete strengths observed directly in the video frames.",
    },
    timestampedIssues: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          timestamp: { type: Type.STRING, description: "MM:SS timestamp where the issue or opportunity occurs." },
          seconds: { type: Type.NUMBER, description: "Numeric seconds for video seeking." },
          severity: { type: Type.STRING, description: "Critical, Moderate, or Polish" },
          category: { type: Type.STRING, description: "Privacy & Trust, UI Legibility, Pacing, or Conversion CTA" },
          observation: { type: Type.STRING, description: "What specifically appears in the video at this moment." },
          actionableFix: { type: Type.STRING, description: "Exact edit or improvement to make before publishing." },
        },
        required: ["timestamp", "seconds", "severity", "category", "observation", "actionableFix"],
      },
    },
    improvedStoryboardScript: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          beatTime: { type: Type.STRING, description: "e.g., 0:00–0:04" },
          visualDirection: { type: Type.STRING, description: "Recommended screen state or framing." },
          onScreenCopy: { type: Type.STRING, description: "Suggested headline and subcopy." },
        },
        required: ["beatTime", "visualDirection", "onScreenCopy"],
      },
    },
    recommendedFinalCta: {
      type: Type.STRING,
      description: "Recommended closing call-to-action copy and offer framing.",
    },
  },
  required: [
    "executiveSummary",
    "hookAssessment",
    "emotionalTone",
    "strengths",
    "timestampedIssues",
    "improvedStoryboardScript",
    "recommendedFinalCta",
  ],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "4mb" }));

  // Serve uploaded workspace media directly
  app.use("/assets/aistudio", express.static(PUBLIC_ASSETS_DIR));

  app.post("/api/analyze-video", upload.single("videoFile"), async (req, res) => {
    const tempFilePath = req.file?.path;
    const uploadedGeminiFiles: string[] = [];

    try {
      const ai = getGeminiClient();
      const focusLens = typeof req.body?.focusLens === "string" ? req.body.focusLens : "Full Marketing & Conversion Audit";
      const customPrompt = typeof req.body?.customPrompt === "string" ? req.body.customPrompt.trim() : "";

      if (!req.file) {
        return res.status(400).json({ error: "Please upload a video file." });
      }

      const targetPath = req.file.path;
      const targetMime = req.file.mimetype || "video/mp4";
      const targetLabel = req.file.originalname || "Uploaded Demo Video";

      const geminiFile = await uploadAndWaitActive(ai, targetPath, targetMime, targetLabel);
      if (geminiFile.name) {
        uploadedGeminiFiles.push(geminiFile.name);
      }

      const promptText = [
        `You are auditing a demo video for Hometown Serenity (hypnotherapy & integrative wellness practice led by Ashley Romero, CHt, CAHA in Melbourne, Arkansas and online worldwide).`,
        `Video being analyzed: ${targetLabel}`,
        `Audit Lens: ${focusLens}`,
        customPrompt ? `Specific practitioner question/focus: ${customPrompt}` : "",
        `Examine EVERY frame and audio cue carefully. Look specifically for:`,
        `1. First-3-second hook strength and clarity for prospective hypnotherapy clients.`,
        `2. Any accidental privacy/UX leaks (such as iPad lockscreen notifications, browser download toast bars like .ics files, placeholder Square/audio toasts, or unintended therapist/practitioner views showing sample client rosters).`,
        `3. Text legibility on mobile screens, pacing, and transition smoothness.`,
        `4. Conversion strength of the closing Call-to-Action (e.g., whether a free 30-minute discovery call is clearly offered without friction).`,
        `Provide exact MM:SS timestamps and numeric seconds for every issue or improvement opportunity so the user can jump directly to that frame.`,
      ]
        .filter(Boolean)
        .join("\n");

      const response = await ai.models.generateContent({
        model: "gemini-4-neon",
        contents: [
          {
            fileData: {
              fileUri: geminiFile.uri!,
              mimeType: geminiFile.mimeType || targetMime,
            },
          },
          { text: promptText },
        ],
        config: {
          systemInstruction:
            "You are a senior conversion video strategist and UX auditor specializing in private health, wellness, and hypnotherapy client experiences. Be concrete, accurate to the exact frames visible in the video, calm and constructive in tone, and never invent timestamps that do not occur in the clip.",
          responseMimeType: "application/json",
          responseSchema: SINGLE_ANALYSIS_SCHEMA,
          thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
        },
      });

      const raw = (response.text ?? "{}").trim();
      const parsed = JSON.parse(raw);
      return res.json({
        model: "gemini-4-neon",
        videoLabel: targetLabel,
        focusLens,
        analysis: parsed,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to analyze video with Gemini 4 Neon.";
      console.error("Video analysis error:", error);
      return res.status(500).json({ error: message });
    } finally {
      if (tempFilePath && fs.existsSync(tempFilePath)) {
        fs.unlink(tempFilePath, () => {});
      }
      if (uploadedGeminiFiles.length > 0) {
        try {
          const ai = getGeminiClient();
          await Promise.allSettled(uploadedGeminiFiles.map((name) => ai.files.delete({ name })));
        } catch {
          // Ignore cleanup failures
        }
      }
    }
  });

  app.post("/api/discovery-call", (req, res) => {
    const fullName = typeof req.body?.fullName === "string" ? req.body.fullName.trim() : "";
    const email = typeof req.body?.email === "string" ? req.body.email.trim() : "";
    const phone = typeof req.body?.phone === "string" ? req.body.phone.trim() : "";
    const focusArea = typeof req.body?.focusArea === "string" ? req.body.focusArea.trim() : "";
    const sessionFormat = typeof req.body?.sessionFormat === "string" ? req.body.sessionFormat.trim() : "Online";
    const preferredSlot = typeof req.body?.preferredSlot === "string" ? req.body.preferredSlot.trim() : "";
    const notes = typeof req.body?.notes === "string" ? req.body.notes.trim() : "";

    if (!fullName || fullName.length < 2) {
      return res.status(400).json({ error: "Please share your name so Ashley knows who she is welcoming." });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: "Please enter a valid email address for your confirmation note." });
    }

    const record = {
      id: `HS-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
      fullName,
      email,
      phone,
      focusArea: focusArea || "Stress & Relaxation",
      sessionFormat,
      preferredSlot: preferredSlot || "Flexible · Central or Local Time",
      notes,
      createdAt: new Date().toISOString(),
    };

    discoveryRequests.unshift(record);
    return res.status(201).json({
      success: true,
      booking: record,
    });
  });

  app.all("/api/*", (_req, res) => {
    return res.status(404).json({ error: "API route not found." });
  });

  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
        allowedHosts: true,
        hmr: false,
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Hometown Serenity server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
