"use client";
import { VideoInterface } from "@/models/Video";
import { upload } from "@imagekit/next";
import { useState } from "react";

interface FileUploadProps {
  onSuccess: (response: unknown) => void;
  onProgress?: (progress: number) => void;
  fileType?: "non-image" | "image";
}

const FileUpload = ({ onSuccess, onProgress, fileType }: FileUploadProps) => {
  const [uploading, setUploading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // optional validation

  const validateFile = (file: File) => {
    if (fileType === "non-image") {
      if (!file.type.startsWith("video/")) {
        setError("Invalid file type. Please select a video file.");
      }
    }
    if (file.size > 50 * 1024 * 1024) {
      setError("File size exceeds the 50MB limit.");
    }
    return true;
  };

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !validateFile(file)) return;
    setUploading(true);
    setError(null);
    console.log(file);

    try {
      const authRes = await fetch("api/auth/imagekit-auth"); // ensure auth token is fresh

      const authData = await authRes.json();
      const { signature, expire, token } = authData.authenticationParameters;

      const response = await upload({
        file,
        fileName: file.name,
        publicKey: process.env.NEXT_PUBLIC_PUBLIC_KEY!,
        signature,
        expire,
        token,
        useUniqueFileName: true,
        onProgress: (event) => {
          if (event.lengthComputable && onProgress) {
            const percent = (event.loaded / event.total) * 100;
            onProgress(Math.round(percent));
          }
        },
      });
      onSuccess(response);
    } catch (err) {
      console.log(err);
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <input
        type="file"
        className="border-white border p-1 rounded-md"
        accept={fileType === "non-image" ? "video/*" : "image/*"}
        onChange={handleChange}
      />
      {uploading && <p>Uploading...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}
    </>
  );
};

export default FileUpload;
