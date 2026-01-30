import { connectToDB } from "@/lib/db";
import Video, { VideoInterface } from "@/models/Video";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

// ✅ SAFE GET — NO AUTH IMPORTS
export async function GET() {
  try {
    await connectToDB();

    const videos = await Video.find({})
      .sort({ createdAt: -1 })
      .lean<VideoInterface[]>();

    return NextResponse.json(videos);
  } catch (error) {
    console.error("GET /api/video failed:", error);
    return NextResponse.json({ error: "Failed Fetch Videos" }, { status: 500 });
  }
}

// 🔒 AUTH-ONLY IMPORTS INSIDE POST
export async function POST(request: NextRequest) {
  try {
    const { getServerSession } = await import("next-auth");
    const { authOptions } = await import("@/lib/auth");

    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDB();

    const body: VideoInterface = await request.json();

    if (
      !body.title ||
      !body.description ||
      !body.videoUrl ||
      !body.thumbnailUrl
    ) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    const newVideo = await Video.create({
      ...body,
      controls: body.controls ?? true,
      transformation: {
        height: 1920,
        width: 1080,
        quality: body.transformation?.quality ?? 100,
      },
    });

    return NextResponse.json(newVideo);
  } catch (error) {
    console.error("POST /api/video failed:", error);
    return NextResponse.json(
      { error: "Failed to Create Video" },
      { status: 500 },
    );
  }
}
