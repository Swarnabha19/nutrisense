import { NextResponse } from 'next/server';
import { model } from '@/lib/gemini';

export async function POST(req: Request) {
  try {
    const { mood, lastMeal, goal } = await req.json();

    if (process.env.GEMINI_API_KEY === 'mock-key' || !process.env.GEMINI_API_KEY) {
      return NextResponse.json({
        suggestion: `[MOCK] How about a grilled chicken salad?`,
        explanation: `It balances out your last meal and gives sustained energy.`,
        avoid: `Heavy carbs`
      });
    }

    const prompt = `You are an AI meal advisor. The user's goal is "${goal}". Their current mood is "${mood}". Their last meal was "${lastMeal}".
Provide a personalized recommendation for their NEXT meal.
Return exactly and ONLY valid JSON with these keys:
- suggestion (string): the exact meal name
- explanation (string): 1 sentence explaining why this is perfect right now given their mood and last meal
- avoid (string): one specific food/drink they should avoid today based on their mood/goal.`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    const cleanJson = responseText.replace(/```json/gi, '').replace(/```/g, '').trim();

    const data = JSON.parse(cleanJson);

    return NextResponse.json(data);
  } catch (error) {
    console.error("AI Error:", error);
    return NextResponse.json({ error: "Failed to generate meal advice" }, { status: 500 });
  }
}
