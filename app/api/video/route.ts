import { authOptions } from "@/lib/auth";
import { connectToDB } from "@/lib/db";
import Video, { VideoInterface } from "@/models/Video";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  try {
    await connectToDB();
    const videos = await Video.find({}).sort({ createdAt: -1 }).lean();

    if (videos.length === 0) {
      return NextResponse.json([], { status: 200 });
    }
    return NextResponse.json(videos);
  } catch (error: unknown) {
    return Response.json(
      {
        error: "Failed Fetch Videos",
      },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return Response.json(
        {
          error: "UnAuthorized",
        },
        { status: 401 },
      );
    }
    await connectToDB();
    const body: VideoInterface = await request.json();
    if (
      !body.title ||
      !body.description ||
      !body.videoUrl ||
      body.thumbnailUrl
    ) {
      return Response.json(
        {
          error: "Missing required fields",
        },
        { status: 400 },
      );
    }
    const videoData = {
      ...body,
      controls: body?.controls ?? true,
      transformation: {
        height: 1920,
        width: 1080,
        quality: body?.transformation?.quality ?? 100,
      },
    };
    const newVideo = await Video.create(videoData);
    return NextResponse.json(newVideo);
  } catch (error) {
    return Response.json(
      {
        error: "Failed to Create Video",
      },
      { status: 500 },
    );
  }
}
