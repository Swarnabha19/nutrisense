import { NextResponse } from 'next/server';
import { model } from '@/lib/gemini';

export async function POST(req: Request) {
  try {
    const { foodName, calories } = await req.json();

    if (process.env.GEMINI_API_KEY === 'mock-key' || !process.env.GEMINI_API_KEY) {
      return NextResponse.json({
        comment: `[MOCK] ${foodName} is a solid choice!`
      });
    }

    const prompt = `You are an encouraging nutrition coach. The user just logged "${foodName}" (${calories} kcal). Give a very short, 1-sentence smart comment (e.g. "Great protein choice!" or "Try to pair this with some greens!"). Keep it extremely concise and non-judgmental.`;

    const result = await model.generateContent(prompt);
    const response = result.response.text();

    return NextResponse.json({ comment: response.trim() });
  } catch (error) {
    console.error("AI Error:", error);
    return NextResponse.json({ comment: "Logged successfully!" });
  }
}
