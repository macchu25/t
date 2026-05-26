import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { base64Data, prompt, localPath, subFolder } = body;

    if (!base64Data || !prompt || !localPath) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: base64Data, prompt, or localPath" },
        { status: 400 }
      );
    }

    // 1. Resolve final target directory (with subFolder if provided)
    const targetDir = subFolder ? path.join(localPath, subFolder) : localPath;

    // Ensure directory exists
    try {
      await fs.mkdir(targetDir, { recursive: true });
    } catch (e: any) {
      return NextResponse.json(
        { success: false, error: `Invalid directory path or permission denied: ${e.message}` },
        { status: 500 }
      );
    }

    // 2. Decode base64 image data
    const base64Image = base64Data.split(";base64,").pop();
    if (!base64Image) {
      return NextResponse.json(
        { success: false, error: "Invalid base64 data format" },
        { status: 400 }
      );
    }
    const buffer = Buffer.from(base64Image, "base64");

    // 3. Construct unique descriptive filename
    const cleanPrompt = prompt
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 35)
      .replace(/^-|-$/g, "");
    
    const filename = `img_${cleanPrompt || "image"}_${Date.now()}.png`;
    const fullFilePath = path.join(targetDir, filename);

    // 4. Write image file to local disk
    await fs.writeFile(fullFilePath, buffer);

    console.log(`[SaveLocal API] Successfully wrote image to local disk: ${fullFilePath}`);

    return NextResponse.json({
      success: true,
      filepath: fullFilePath,
      filename: filename
    });
  } catch (error: any) {
    console.error("[SaveLocal API Error]:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
