import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { ai } from "./replit_integrations/image/client";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Support both /api/generate-caption and the user-provided /generate-caption
  const generateCaptionHandler = async (req: any, res: any) => {
    try {
      // Validate either shared schema or direct payload
      const keyword = req.body.keyword;
      const tone = req.body.tone || "funny";

      if (!keyword) {
        return res.json({ caption: "Please enter a keyword!" });
      }

      console.log(`Generating caption for: ${keyword}, Tone: ${tone}`);

      const prompt = `Generate a ${tone} Instagram caption about: ${keyword}. Include hashtags.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [{ role: "user", parts: [{ text: prompt }] }],
      });

      const generatedText = response.candidates?.[0]?.content?.parts?.[0]?.text;

      if (generatedText) {
        // Save to history (if using the internal storage)
        await storage.createCaption({
          keyword,
          tone,
          caption: generatedText
        });

        res.json({ caption: generatedText });
      } else {
        res.json({ caption: "No caption returned." });
      }
    } catch (error) {
      console.error("Server Error:", error);
      res.json({ caption: "Error generating caption. Try again later." });
    }
  };

  app.post("/generate-caption", generateCaptionHandler);
  app.post(api.captions.generate.path, generateCaptionHandler);

  app.get(api.captions.list.path, async (req, res) => {
    try {
      const captions = await storage.getCaptions();
      res.json(captions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch captions" });
    }
  });

  return httpServer;
}
