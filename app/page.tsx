"use client";
import { apiClient } from "@/lib/api-client";
import FileUpload from "./components/FileUpload";
import { Image } from "@imagekit/next";
import { useEffect, useState } from "react";
import { VideoInterface } from "@/models/Video";
import WrapperForUploading from "./components/WrapperForUploading";
import { useRouter } from "next/navigation";
type ImageKitUploadResponse = {
  fileId: string;
  name: string;
  url: string;
  thumbnailUrl: string;
  height: number;
  width: number;
  size: number;
  filePath: string;
  fileType: "video" | "image";
  mime: string;
  versionInfo?: {
    id: string;
    name: string;
  };
  aiTags?: string[] | null;
  customMetadata?: Record<string, unknown> | null;
};

export default function Home() {
  const [videos, setVideo] = useState<VideoInterface[] | []>([]);
  const [uploadedVideo, setUploadedVideo] = useState<VideoInterface | null>(
    null,
  );
  const router = useRouter();
  const [title, setTitle] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [toggle, setToggle] = useState<boolean>(false);

  useEffect(() => {
    apiClient.getVideos().then((videos) => {
      setVideo(videos as VideoInterface[]);
    });
  }, [uploadedVideo]);

  useEffect(() => {
    if (uploadedVideo) {
      apiClient.createVideo(uploadedVideo);
    }
  }, [uploadedVideo]);

  console.log(videos.map((each) => each));

  return (
    <div>
      <h1 className="mb-10">Welcome to the Media Uploader</h1>
      <button
        onClick={() => setToggle((prev) => !prev)}
        className="absolute top-3 right-3 p-1 rounded-md border border-white "
      >
        Upload video
      </button>
      {videos.map((video) => (
        <Image
          key={video.title}
          onClick={() => {
            router.push(`/video/${video._id}`);
          }}
          className="border border-white p-2 rounded-md"
          src={video.thumbnailUrl}
          alt={video.title}
          width={420}
          height={380}
          responsive={true}
        />
      ))}
      <WrapperForUploading
        toggle={toggle}
        title={title}
        setTitle={setTitle}
        description={description}
        setDescription={setDescription}
      >
        <FileUpload
          onSuccess={(response) => {
            const { url, height, width } = response as ImageKitUploadResponse;
            const videoData = {
              title,
              description,
              videoUrl: url,
              thumbnailUrl: `${url}/ik-thumbnail.jpg`,
              transformation: {
                height,
                width,
              },
            };
            setUploadedVideo(videoData);
            setToggle(false);
          }}
          onProgress={(progress) => console.log("Upload progress:", progress)}
          fileType="non-image"
        />
      </WrapperForUploading>
    </div>
  );
}
