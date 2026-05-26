import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { prompt, systemInstruction } = await req.json();

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { success: false, error: "GEMINI_API_KEY is not configured in .env.local" },
        { status: 400 }
      );
    }

    // Using gemini-2.5-flash for extremely fast and smart content generation
    const modelName = "gemini-2.5-flash";
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;

    const requestBody = {
      contents: [
        {
          parts: [
            {
              text: `${systemInstruction ? systemInstruction + "\n\n" : ""}User prompt:\n${prompt}`
            }
          ]
        }
      ]
    };

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(requestBody)
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini API error response:", data);
      return NextResponse.json(
        { success: false, error: data.error?.message || "Failed to fetch from Gemini API" },
        { status: response.status }
      );
    }

    const textResponse = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!textResponse) {
      return NextResponse.json(
        { success: false, error: "Empty response from Gemini API" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, text: textResponse });
  } catch (error: any) {
    console.error("Gemini API server error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
