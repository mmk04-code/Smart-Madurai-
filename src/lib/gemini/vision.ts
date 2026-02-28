// src/lib/gemini/vision.ts
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function verifyCleanup(
  beforePhoto: string,
  afterPhoto: string,
  location: { lat: number; lon: number }
) {
  const model = genAI.getGenerativeModel({ model: "models/gemini-2.5-flash" });
  
  const prompt = `Compare these two images:
  Before: ${beforePhoto}
  After: ${afterPhoto}
  
  Tasks:
  1. Verify if the garbage/waste has been properly cleaned
  2. Check if the location appears to be the same
  3. Provide confidence score (0-100)
  
  Return JSON: { cleaned: boolean, confidence: number, notes: string }`;
  
  const result = await model.generateContent(prompt);
  const response = await result.response;
  const text = response.text();
  
  try {
    return JSON.parse(text);
  } catch {
    return { cleaned: false, confidence: 0, notes: 'Analysis failed' };
  }
}