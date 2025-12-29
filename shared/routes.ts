import { z } from 'zod';
import { insertCaptionSchema, captions } from './schema';

export const api = {
  captions: {
    generate: {
      method: 'POST' as const,
      path: '/api/generate-caption',
      input: z.object({
        keyword: z.string().min(1, "Keyword is required"),
        tone: z.string().min(1, "Tone is required"),
        length: z.string().min(1, "Length is required")
      }),
      responses: {
        200: z.object({ caption: z.string() }),
        400: z.object({ error: z.string() }),
        500: z.object({ error: z.string() })
      }
    },
    list: {
      method: 'GET' as const,
      path: '/api/captions',
      responses: {
        200: z.array(z.custom<typeof captions.$inferSelect>())
      }
    }
  }
};
