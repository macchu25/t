import { NextRequest, NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

interface StoryboardScene {
  scene: number;
  story: string;
  prompt: string;
  imageUrl?: string;
}

interface ImageHistoryItem {
  id: string;
  prompt: string;
  url: string; // Base64 Data URL
  model: string;
  provider: string;
  path: string;
  time: string;
}

interface Project {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  storyboard: StoryboardScene[];
  aspectRatio: string;
  storyStyle: string;
  storyScenesCount: number;
  storyIdea: string;
  history?: ImageHistoryItem[]; // Isolated per project
}

async function getCollection() {
  const client = await clientPromise;
  const db = client.db("puterbulk_studio");
  return db.collection<Project>("projects");
}

// GET handler to fetch all projects or a single project
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    const collection = await getCollection();

    if (id) {
      const project = await collection.findOne({ id });
      if (!project) {
        return NextResponse.json({ success: false, error: "Project not found" }, { status: 404 });
      }
      return NextResponse.json({ success: true, project });
    }

    // Return list sorted by updatedAt descending
    const projects = await collection.find({}).sort({ updatedAt: -1 }).toArray();
    return NextResponse.json({ success: true, projects });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// POST handler to create or update a project
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, name, description, storyboard, outline, conceptArts, aspectRatio, storyStyle, storyScenesCount, storyIdea, history, chatHistory } = body;

    if (!name) {
      return NextResponse.json({ success: false, error: "Project Name is required" }, { status: 400 });
    }

    const collection = await getCollection();
    const now = new Date().toISOString();

    let project: any;
    const existing = id ? await collection.findOne({ id }) : null;

    if (existing) {
      // Update existing project
      project = {
        ...existing,
        name,
        description: description ?? existing.description,
        storyboard: storyboard ?? existing.storyboard,
        aspectRatio: aspectRatio ?? existing.aspectRatio,
        storyStyle: storyStyle ?? existing.storyStyle,
        storyScenesCount: storyScenesCount ?? existing.storyScenesCount,
        storyIdea: storyIdea ?? existing.storyIdea,
        outline: outline ?? existing.outline,
        conceptArts: conceptArts ?? existing.conceptArts ?? [],
        history: history ?? existing.history ?? [], // Isolated per project
        chatHistory: chatHistory ?? existing.chatHistory ?? [],
        updatedAt: now
      };
      
      // Remove Mongo _id field if present to avoid mutation conflicts
      const { _id, ...updatePayload } = project as any;
      await collection.updateOne({ id }, { $set: updatePayload });
    } else {
      // Create new project
      project = {
        id: id || `proj-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        name,
        description: description || "No description provided",
        createdAt: now,
        updatedAt: now,
        storyboard: storyboard || [],
        aspectRatio: aspectRatio || "1:1",
        storyStyle: storyStyle || "cinematic photo, highly detailed, dramatic lighting, 8k",
        storyScenesCount: storyScenesCount || 5,
        storyIdea: storyIdea || "",
        outline: outline || null,
        conceptArts: conceptArts || [],
        history: history || [], // Isolated history per project
        chatHistory: chatHistory || []
      };
      await collection.insertOne(project);
    }

    return NextResponse.json({ success: true, project });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// DELETE handler to remove a project
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ success: false, error: "Project ID is required" }, { status: 400 });
    }

    const collection = await getCollection();
    const result = await collection.deleteOne({ id });

    if (result.deletedCount === 0) {
      return NextResponse.json({ success: false, error: "Project not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: "Project deleted successfully" });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
