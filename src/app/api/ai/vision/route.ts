import { NextResponse } from 'next/server';
import { model } from '@/lib/gemini';

export async function POST(req: Request) {
  try {
    const { imageBase64, mimeType } = await req.json();

    if (process.env.GEMINI_API_KEY === 'mock-key' || !process.env.GEMINI_API_KEY) {
      return NextResponse.json({
        foodName: "Mock Salad",
        calories: 250,
        protein: 10,
        carbs: 15,
        fat: 12,
        moodImpact: "This light meal will leave you feeling refreshed and energized."
      });
    }

    const prompt = `You are a nutrition expert. Analyze the main food item in this image.
Provide a JSON response with the following keys strictly:
- foodName: (string) short name of the food
- calories: (number) estimated calories for a typical serving
- protein: (number) estimated protein in grams
- carbs: (number) estimated carbs in grams
- fat: (number) estimated fat in grams
- moodImpact: (string) A 1-2 sentence summary of how eating this food might impact the user's mood and energy levels (e.g. sugar crash vs sustained energy).

Return only valid JSON without markdown wrapping.`;

    const imageParts = [
      {
        inlineData: {
          data: imageBase64,
          mimeType
        }
      }
    ];

    const result = await model.generateContent([prompt, ...imageParts]);
    const responseText = result.response.text();
    const cleanJson = responseText.replace(/```json/gi, '').replace(/```/g, '').trim();

    const data = JSON.parse(cleanJson);

    return NextResponse.json(data);
  } catch (error) {
    console.error("Vision AI Error:", error);
    return NextResponse.json({ error: "Failed to analyze image" }, { status: 500 });
  }
}
