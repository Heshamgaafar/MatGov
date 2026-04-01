import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // AI Endpoint: Risk Scoring & Delay Prediction
  app.post("/api/ai/analyze-request", async (req, res) => {
    try {
      const { materialData, requesterRole, factoryId } = req.body;
      
      const prompt = `
        Analyze this material request for an industrial governance system.
        Material Data: ${JSON.stringify(materialData)}
        Requester Role: ${requesterRole}
        Factory ID: ${factoryId}
        
        Tasks:
        1. Provide a risk score (0-100) where 0 is low risk and 100 is high risk.
        2. Predict approval delay in days.
        3. Identify potential bottlenecks.
        
        Return JSON format: { "riskScore": number, "predictedDelay": number, "bottlenecks": string[] }
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });

      res.json(JSON.parse(response.text));
    } catch (error) {
      console.error("AI Analysis Error:", error);
      res.status(500).json({ error: "Failed to analyze request" });
    }
  });

  // Workflow Logic Endpoint: Determine Next Step
  app.post("/api/workflow/next-step", (req, res) => {
    const { currentStatus, cost, categoryId } = req.body;
    
    let nextStatus = "Draft";
    
    switch (currentStatus) {
      case "Draft":
        nextStatus = "Submitted";
        break;
      case "Submitted":
        nextStatus = "Technical Review";
        break;
      case "Technical Review":
        // If cost > 10000, go to Financial Review, else Factory Approval
        nextStatus = cost > 10000 ? "Financial Review" : "Factory Approval";
        break;
      case "Financial Review":
        nextStatus = "Factory Approval";
        break;
      case "Factory Approval":
        nextStatus = "Approved";
        break;
      default:
        nextStatus = currentStatus;
    }
    
    res.json({ nextStatus });
  });

  // Vite middleware for development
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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
