import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.post(api.captions.generate.path, async (req, res) => {
    try {
      const { keyword, tone, length } = api.captions.generate.input.parse(req.body);

      console.log(`Generating caption for: ${keyword}, ${tone}, ${length}`);

      const apiKey = process.env.AI_INTEGRATIONS_GEMINI_API_KEY || process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "API Key not configured" });
      }

      const prompt = `Write an Instagram caption about "${keyword}". Tone: ${tone}. Length: ${length}. Include hashtags.`;

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }]
          })
        }
      );

      const data = await response.json();

      if (data.candidates && data.candidates.length > 0) {
        const generatedText = data.candidates[0].content.parts[0].text;
        
        // Save to history
        await storage.createCaption({
          keyword,
          tone,
          length,
          caption: generatedText
        });

        res.json({ caption: generatedText });
      } else {
        console.error("Gemini API Error:", JSON.stringify(data, null, 2));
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
