import React from "react";

interface WrapperForUploadingProps {
  children: React.ReactNode;
  title: string;
  description: string;
  toggle: boolean;
  setTitle: (title: string) => void;
  setDescription: (description: string) => void;
}

const WrapperForUploading = ({
  children,
  title,
  toggle,
  setTitle,
  description,
  setDescription,
}: WrapperForUploadingProps) => {
  return (
    toggle && (
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-neutral-800 p-10 rounded-md border border-white">
        <div className="grid justify-center items-center gap-10">
          <div className="flex w-80 h-fit items-center justify-between">
            <label>Title</label>
            <input
              className="outline outline-neutral-50"
              type="text"
              value={title}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setTitle(e.target.value)
              }
            />
          </div>
          <div className="flex w-80 h-fit items-center justify-between">
            <label>Description</label>
            <input
              className="outline outline-neutral-50"
              type="text"
              value={description}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setDescription(e.target.value)
              }
            />
          </div>
          {children}
        </div>
      </div>
    )
  );
};

export default WrapperForUploading;
