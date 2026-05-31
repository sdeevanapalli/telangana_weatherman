import { NextResponse } from "next/server";
import { parseForecastWithGemini } from "@/lib/gemini";

export async function POST(request: Request) {
  try {
    const { rawText } = await request.json();

    if (!rawText || typeof rawText !== "string") {
      return NextResponse.json(
        { error: "Raw forecast text is required." },
        { status: 400 }
      );
    }

    // Call Gemini parsing logic
    const parsedData = await parseForecastWithGemini(rawText);

    console.log("Parsed result:", JSON.stringify(parsedData, null, 2));
    return NextResponse.json(parsedData);
  } catch (error: any) {
    console.error("Gemini API Parsing Route Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to parse forecast text using Gemini." },
      { status: 500 }
    );
  }
}
