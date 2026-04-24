import { NextResponse } from 'next/server';
import { model } from '@/lib/gemini';

export async function POST(req: Request) {
  try {
    const { mood } = await req.json();

    if (process.env.GEMINI_API_KEY === 'mock-key' || !process.env.GEMINI_API_KEY) {
      return NextResponse.json({
        suggestion: `[MOCK] You're feeling ${mood}. Consider grabbing a handful of nuts or some green tea for a quick refresh.`
      });
    }

    const prompt = `You are a friendly nutrition coach. The user is feeling '${mood}'. Give a short, practical, non-judgmental food/drink advice (1-2 sentences max) based on this mood to help them feel better or maintain energy.`;

    const result = await model.generateContent(prompt);
    const response = result.response.text();

    return NextResponse.json({ suggestion: response.trim() });
  } catch (error) {
    console.error("AI Error:", error);
    return NextResponse.json({ suggestion: "Take a deep breath. A glass of water might be exactly what you need right now." }, { status: 500 });
  }
}
