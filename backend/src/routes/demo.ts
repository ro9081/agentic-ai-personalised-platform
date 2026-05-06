import { RequestHandler } from "express";

export const handleDemo: RequestHandler = (req, res) => {
  const { topic } = req.body;
  res.json({ message: `Successfully processed request for topic: ${topic}` });
};
