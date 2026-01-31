"use client";

import { apiClient } from "@/lib/api-client";
import { VideoInterface } from "@/models/Video";
import { Video } from "@imagekit/next";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

const Page = () => {
  const [video, setVideo] = useState<VideoInterface | null>(null);
  const { id } = useParams() as { id: string };

  useEffect(() => {
    apiClient.getOneVideo(id).then((video: unknown) => {
      console.log("video found :", video);
      setVideo(video as VideoInterface);
    });
  }, [id]);

  useEffect(() => {
    console.log(video?.videoUrl);
  }, [video]);

  return (
    <div className="h-[686px] w-[1120px]">
      <Video
        src={video?.videoUrl} // video URL from the database
        poster={video?.thumbnailUrl} // thumbnail URL from the database
        controls
        width={1120}
        height={686}
        autoPlay={true}
        preload="metadata"
        className="ml-2 mt-2"
      />
    </div>
  );
};

export default Page;
