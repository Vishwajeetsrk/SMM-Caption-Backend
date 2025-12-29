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
  app.post(api.captions.generate.path, async (req, res) => {
    try {
      const { keyword, tone } = api.captions.generate.input.parse(req.body);

      const prompt = `Write an Instagram caption about "${keyword}". Tone: ${tone}. Include hashtags.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [{ role: "user", parts: [{ text: prompt }] }],
      });

      const generatedText = response.candidates?.[0]?.content?.parts?.[0]?.text;

      if (generatedText) {
        // Save to history
        await storage.createCaption({
          keyword,
          tone,
          caption: generatedText
        });

        res.json({ caption: generatedText });
      } else {
        res.status(500).json({ error: "Failed to generate caption" });
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: error.errors[0].message });
      } else {
        console.error("Server Error:", error);
        res.status(500).json({ error: "Internal Server Error" });
      }
    }
  });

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
