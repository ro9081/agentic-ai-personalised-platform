import { RequestHandler } from "express";
import { GoogleGenerativeAI } from "@google/generative-ai";
import axios from "axios";
import { queryContext } from "../lib/vector";

export const handleSearchVideos: RequestHandler = async (req, res) => {
  const { topic } = req.query;
  const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;
  
  if (!topic) {
    return res.status(400).json({ error: "Topic is required" });
  }

  try {
    if (YOUTUBE_API_KEY && YOUTUBE_API_KEY !== "YOUR_YOUTUBE_API_KEY") {
      const response = await axios.get(`https://www.googleapis.com/youtube/v3/search`, {
        params: {
          part: "snippet",
          q: `${topic} tutorial`,
          type: "video",
          maxResults: 3,
          key: YOUTUBE_API_KEY,
        },
      });

      const videos = response.data.items.map((item: any) => ({
        id: item.id.videoId,
        title: item.snippet.title,
        thumbnail: item.snippet.thumbnails.medium.url,
        duration: "N/A",
      }));
      return res.json({ videos });
    }
  } catch (error) {
    console.error("YouTube API failed:", error);
  }

  let mockVideos = [
    { id: "dQw4w9WgXcQ", title: `${topic} Tutorial 1 - Getting Started`, thumbnail: "https://img.youtube.com/vi/dQw4w9WgXcQ/0.jpg", duration: "10:00" },
    { id: "dQw4w9WgXcQ", title: `${topic} Concepts Explained`, thumbnail: "https://img.youtube.com/vi/dQw4w9WgXcQ/1.jpg", duration: "15:30" },
    { id: "dQw4w9WgXcQ", title: `Mastering ${topic} - Advanced Guide`, thumbnail: "https://img.youtube.com/vi/dQw4w9WgXcQ/2.jpg", duration: "20:45" },
  ];

  const lowerTopic = String(topic).toLowerCase();
  if (lowerTopic.includes("dsa") || lowerTopic.includes("algorithm")) {
    mockVideos = [
      { id: "bum_19loj9A", title: "DSA Full Course - Beginners to Advanced", thumbnail: "https://img.youtube.com/vi/bum_19loj9A/0.jpg", duration: "8:00:00" },
      { id: "8hly31xKli0", title: "Data Structures in 10 Minutes", thumbnail: "https://img.youtube.com/vi/8hly31xKli0/0.jpg", duration: "10:00" },
      { id: "f9AJe_9_vIs", title: "Algorithms and Data Structures Tutorial", thumbnail: "https://img.youtube.com/vi/f9AJe_9_vIs/0.jpg", duration: "45:00" },
    ];
  } else if (lowerTopic.includes("react") || lowerTopic.includes("web")) {
    mockVideos = [
      { id: "bMknfKXIFA8", title: "React Course 2024 - Beginner to Pro", thumbnail: "https://img.youtube.com/vi/bMknfKXIFA8/0.jpg", duration: "12:00:00" },
      { id: "SqcY0GlvtPk", title: "React Tutorial for Beginners", thumbnail: "https://img.youtube.com/vi/SqcY0GlvtPk/0.jpg", duration: "2:00:00" },
      { id: "Ke90Tje7VS0", title: "React JS Full Course", thumbnail: "https://img.youtube.com/vi/Ke90Tje7VS0/0.jpg", duration: "6:00:00" },
    ];
  } else if (lowerTopic.includes("machine") || lowerTopic.includes("ml") || lowerTopic.includes("ai")) {
    mockVideos = [
      { id: "7eh4dBEWzYY", title: "Python Machine Learning Tutorial", thumbnail: "https://img.youtube.com/vi/7eh4dBEWzYY/0.jpg", duration: "1:00:00" },
      { id: "GwIo3gDZCVQ", title: "Machine Learning Full Course", thumbnail: "https://img.youtube.com/vi/GwIo3gDZCVQ/0.jpg", duration: "10:00:00" },
      { id: "i_LwzRVP7bg", title: "AI vs Machine Learning vs Deep Learning", thumbnail: "https://img.youtube.com/vi/i_LwzRVP7bg/0.jpg", duration: "12:00" },
    ];
  } else if (lowerTopic.includes("python") || lowerTopic.includes("backend")) {
    mockVideos = [
      { id: "rfscVS0vtbw", title: "Python Tutorial for Beginners - Full Course", thumbnail: "https://img.youtube.com/vi/rfscVS0vtbw/0.jpg", duration: "6:00:00" },
      { id: "_uQrJ0TkZlc", title: "Python for Data Science", thumbnail: "https://img.youtube.com/vi/_uQrJ0TkZlc/0.jpg", duration: "12:00:00" },
      { id: "8DvywoWv6fI", title: "Python Backend Web Development", thumbnail: "https://img.youtube.com/vi/8DvywoWv6fI/0.jpg", duration: "4:00:00" },
    ];
  } else if (lowerTopic.includes("next") || lowerTopic.includes("nextjs")) {
    mockVideos = [
      { id: "wm5gMKuwSYk", title: "Next.js 14 Full Course 2024", thumbnail: "https://img.youtube.com/vi/wm5gMKuwSYk/0.jpg", duration: "8:00:00" },
      { id: "SqcY0GlvtPk", title: "React and Next.js for Beginners", thumbnail: "https://img.youtube.com/vi/SqcY0GlvtPk/0.jpg", duration: "2:00:00" },
      { id: "1hL69S4Sj3k", title: "Mastering Next.js App Router", thumbnail: "https://img.youtube.com/vi/1hL69S4Sj3k/0.jpg", duration: "5:00:00" },
    ];
  } else {
    // Ultimate fallback for unknown topics - use Rickroll as a placeholder but with topic title
    mockVideos = [
      { id: "dQw4w9WgXcQ", title: `Introduction to ${topic}`, thumbnail: "https://img.youtube.com/vi/dQw4w9WgXcQ/0.jpg", duration: "10:00" },
      { id: "dQw4w9WgXcQ", title: `${topic} Advanced Concepts`, thumbnail: "https://img.youtube.com/vi/dQw4w9WgXcQ/1.jpg", duration: "15:30" },
      { id: "dQw4w9WgXcQ", title: `Practical Guide to ${topic}`, thumbnail: "https://img.youtube.com/vi/dQw4w9WgXcQ/2.jpg", duration: "20:45" },
    ];
  }

  res.json({ videos: mockVideos });
};

export const handleGenerateAssignment: RequestHandler = async (req, res) => {
  const { topic } = req.body;
  const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
  
  const defaultAssignment = {
    title: `Practical Assignment: ${topic}`,
    questions: [
      "CONCEPTUAL: Explain the core pillars of this subject.",
      "CODING: Implement a basic prototype demonstrating a key concept.",
      "CREATIVE: How would you design a system using these principles?",
      "CRITICAL: Discuss the trade-offs of this approach."
    ]
  };

  if (!GEMINI_API_KEY) return res.json(defaultAssignment);

  try {
      const context = await queryContext(topic as string);
      const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      
      const prompt = `You are an Agentic Learning Assistant. 
      Context from materials: ${context || 'General knowledge.'}
      Generate a professional learning assignment for the topic: ${topic}. 
      Return exactly 4 questions separated by newlines. 
      Format: [TYPE]: [Question]
      where TYPE is one of CONCEPTUAL, CODING, CREATIVE, CRITICAL.`;
      
      const result = await model.generateContent(prompt);
      const text = result.response.text();
      const questions = text.split("\n").filter(q => q.trim().length > 5).slice(0, 4);
      
      if (questions.length < 4) throw new Error("AI returned less than 4 questions");

      res.json({
        title: `Context-Aware Assignment: ${topic}`,
        questions
      });
  } catch (e) {
      console.error("Assignment generation failed:", e);
      res.json(defaultAssignment);
  }
};

export const handleGenerateQuiz: RequestHandler = async (req, res) => {
  const { topic, count = 10 } = req.body;
  const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

  const defaultQuiz = {
    title: `${topic} Quiz`,
    questions: Array.from({ length: count }).map((_, i) => ({ 
      q: `Mastery Case Question ${i+1}?`, 
      a: "Correct Answer", 
      options: ["Correct Answer", "Option B", "Option C", "Option D"] 
    }))
  };

  if (!GEMINI_API_KEY) return res.json(defaultQuiz);

  try {
      const context = await queryContext(topic as string);
      const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      
      const prompt = `Generate a ${count}-question multiple choice quiz for the topic: ${topic}.
      Context: ${context}
      Return strictly as JSON: {"questions": [{"q": "question", "a": "correct_answer", "options": ["opt1", "opt2", "opt3", "opt4"]}]}.`;
      
      const result = await model.generateContent(prompt);
      let text = result.response.text();
      text = text.replace(/```json/g, "").replace(/```/g, "").trim();
      const quiz = JSON.parse(text);
      
      res.json({
        title: `Pro Mastery Quiz: ${topic}`,
        questions: quiz.questions
      });
  } catch (e) {
      console.error("Quiz generation failed:", e);
      res.json(defaultQuiz);
  }
};
