import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const captions = pgTable("captions", {
  id: serial("id").primaryKey(),
  keyword: text("keyword").notNull(),
  tone: text("tone").notNull(),
  length: text("length").notNull(),
  caption: text("caption").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertCaptionSchema = createInsertSchema(captions).omit({ id: true, createdAt: true });

export type InsertCaption = z.infer<typeof insertCaptionSchema>;
export type Caption = typeof captions.$inferSelect;
