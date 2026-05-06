import "dotenv/config";
import { GoogleGenerativeAI } from "@google/generative-ai";

async function verify() {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    console.error("GEMINI_API_KEY is missing in .env");
    process.exit(1);
  }

  const genAI = new GoogleGenerativeAI(key);
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  try {
    const result = await model.generateContent("Hello, verify yourself.");
    console.log("Gemini API Key Verified:", result.response.text().substring(0, 50) + "...");
  } catch (err) {
    console.error("Gemini API Key Verification Failed:", err);
  }
}

verify();
