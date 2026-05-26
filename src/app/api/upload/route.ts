import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";

// Configure Cloudinary using server-side env variables
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true
});

export async function POST(req: NextRequest) {
  try {
    const { base64Data } = await req.json();

    if (!base64Data) {
      return NextResponse.json({ success: false, error: "Base64 data stream is required" }, { status: 400 });
    }

    // Upload base64 image data directly to Cloudinary
    const uploadResult = await new Promise<any>((resolve, reject) => {
      cloudinary.uploader.upload(
        base64Data,
        {
          folder: "puterbulk_studio",
          resource_type: "image"
        },
        (error, result) => {
          if (error) {
            console.error("Cloudinary upload error:", error);
            reject(error);
          } else {
            resolve(result);
          }
        }
      );
    });

    if (uploadResult && uploadResult.secure_url) {
      return NextResponse.json({ success: true, url: uploadResult.secure_url });
    } else {
      return NextResponse.json({ success: false, error: "Cloudinary did not return a secure URL" }, { status: 500 });
    }
  } catch (error: any) {
    console.error("Upload API endpoint failed:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
