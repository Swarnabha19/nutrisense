import { NextResponse } from 'next/server';
import { model } from '@/lib/gemini';

export async function POST(req: Request) {
  try {
    const { chartData, goal, topFoods } = await req.json();

    if (process.env.GEMINI_API_KEY === 'mock-key' || !process.env.GEMINI_API_KEY) {
      return NextResponse.json({
        summary: `[MOCK] You've been maintaining a good trend towards your goal of ${goal}. Consider varying your top foods for better nutrition.`
      });
    }

    const dataStr = JSON.stringify(chartData);
    const topFoodsStr = topFoods.join(', ');

    const prompt = `You are an expert nutrition coach analyzing a user's week.
Goal: ${goal}. 
Calories logged past 7 days: ${dataStr}. 
Top foods: ${topFoodsStr}.

Write a 3-sentence summary: 
1. What went well. 
2. What to improve. 
3. One actionable tip for next week.
Keep it direct, encouraging, and formatted as a single paragraph.`;

    const result = await model.generateContent(prompt);
    const response = result.response.text();

    return NextResponse.json({ summary: response.trim() });
  } catch (error) {
    console.error("AI Error:", error);
    return NextResponse.json({ summary: "Keep up the good work! Try to maintain consistency next week." });
  }
}
