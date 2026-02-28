// src/lib/gemini/voice.ts
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function processTamilVoice(audioText: string) {
  try {
    const model = genAI.getGenerativeModel({ model: "models/gemini-2.5-flash" });
    
    const prompt = `You are a Tamil voice assistant for sanitation workers in Madurai.
    User said: "${audioText}"
    
    Respond in Tamil with simple, clear instructions.
    If they ask about tasks, list their pending tasks.
    If they ask for directions, provide simple guidance.
    If they report a problem, acknowledge and route it.
    
    Keep response under 2 sentences, in Tamil script.`;
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Tamil voice error:", error);
    return "மன்னிக்கவும், எனக்கு புரியவில்லை. தயவு செய்து மீண்டும் சொல்லுங்கள்."; // "Sorry, I didn't understand. Please say again."
  }
}

export const TASK_RESPONSES = {
  whatWork: "இன்று உங்களுக்கு 3 பணிகள் உள்ளன. முதல் பணி கே.கே. நகரில் உள்ளது.",
  directions: "நேராக சென்று, இடது பக்கம் திரும்பவும். 100 மீட்டரில் உங்கள் இலக்கு வந்துவிடும்.",
  thanks: "வணக்கம்! பணியை முடித்ததற்கு நன்றி.",
};