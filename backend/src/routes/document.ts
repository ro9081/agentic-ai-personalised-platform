import { RequestHandler } from "express";
import { getTextExtractor } from "office-text-extractor";
import path from "path";
import fs from "fs";
import { upsertText } from "../lib/vector";

export const handleGetIntro: RequestHandler = async (req, res) => {
  try {
    // Note: __dirname is backend/src/routes
    const filePath = path.resolve(__dirname, "../../../document", "agentic ai.pptx");
    
    if (!fs.existsSync(filePath)) {
      return res.json({ content: "Welcome to Personalized Learning Platform. Your journey begins here." });
    }

    const extractor = getTextExtractor();
    const text = await extractor.extractText({ input: filePath, type: "file" });
    const content = text.trim();

    // Ingest into Pinecone for "Realtime" contextual learning
    if (content.length > 50) {
      upsertText("ppt-intro", content).catch(console.error);
    }

    res.json({ content });
  } catch (error) {
    console.error("Error extracting text from PPTX:", error);
    res.json({ content: "Welcome to Personalized Learning Platform!" });
  }
};
