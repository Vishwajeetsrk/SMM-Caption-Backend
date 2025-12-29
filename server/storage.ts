import { captions, type Caption, type InsertCaption } from "@shared/schema";
import { db } from "./db";
import { desc } from "drizzle-orm";

export interface IStorage {
  createCaption(caption: InsertCaption): Promise<Caption>;
  getCaptions(): Promise<Caption[]>;
}

export class DatabaseStorage implements IStorage {
  async createCaption(insertCaption: InsertCaption): Promise<Caption> {
    const [caption] = await db
      .insert(captions)
      .values(insertCaption)
      .returning();
    return caption;
  }

  async getCaptions(): Promise<Caption[]> {
    return await db
      .select()
      .from(captions)
      .orderBy(desc(captions.createdAt))
      .limit(10);
  }
}

export const storage = new DatabaseStorage();
