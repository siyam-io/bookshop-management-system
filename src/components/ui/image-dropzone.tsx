"use client";

import * as React from "react";
import { UploadCloud, Loader2, Trash2, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "@/store/toast";

interface ImageDropzoneProps {
  value: string;
  onChange: (url: string) => void;
  folder?: string;
  label?: string;
  helperText?: string;
  className?: string;
}

const MAX_BYTES = 5 * 1024 * 1024; // 5MB

export function ImageDropzone({
  value,
  onChange,
  folder = "folio-bookshop/books",
  label,
  helperText = "JPG, PNG, WebP, or AVIF up to 5MB. Stored on Cloudinary.",
  className,
}: ImageDropzoneProps) {
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);

  async function uploadFile(file: File) {
    if (!file.type.startsWith("image/")) {
      toast("Please drop a valid image file.", "error");
      return;
    }
    if (file.size > MAX_BYTES) {
      toast("Image must be 5MB or smaller.", "error");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!json.success) {
        toast(json.error || "Image upload failed.", "error");
        return;
      }

      onChange(json.data.url);
      toast("Image uploaded to Cloudinary.", "success");
    } catch {
      toast("Network error while uploading image.", "error");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function handleFileInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) void uploadFile(file);
  }

  function handleDragOver(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    if (!uploading) setDragging(true);
  }

  function handleDragLeave(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);
    if (uploading) return;
    const file = e.dataTransfer.files?.[0];
    if (file) void uploadFile(file);
  }

  return (
    <div className={cn("space-y-2", className)}>
      {label && (
        <span className="block text-xs font-medium uppercase tracking-wider text-[#4A453F] dark:text-[#A8A39B]">
          {label}
        </span>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        onChange={handleFileInputChange}
        className="hidden"
      />

      {value ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={cn(
            "relative overflow-hidden rounded-lg border transition-colors",
            dragging
              ? "border-[#8C3B2B] bg-[#F4E8E5]/40 dark:border-[#C86B56] dark:bg-[#C86B56]/10"
              : "border-[#E5DFD5] bg-[#FAF8F5] dark:border-[#2E3238] dark:bg-[#141517]"
          )}
        >
          <div className="relative flex items-center justify-center p-4">
            <img
              src={value}
              alt="Uploaded preview"
              className={cn(
                "max-h-60 rounded object-contain transition-opacity",
                uploading && "opacity-40"
              )}
            />
            {uploading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#FAF8F5]/75 dark:bg-[#141517]/75">
                <Loader2 className="h-5 w-5 animate-spin text-[#8C3B2B] dark:text-[#C86B56]" strokeWidth={1.75} />
                <span className="text-xs font-medium">Uploading to Cloudinary...</span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-[#E5DFD5] bg-white px-3 py-2 dark:border-[#2A2E34] dark:bg-[#1B1D20]">
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4A453F] hover:text-[#181614] disabled:opacity-50 dark:text-[#A8A39B] dark:hover:text-[#F1EFEA]"
            >
              <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
              Replace or Drop New Image
            </button>
            <button
              type="button"
              disabled={uploading}
              onClick={() => onChange("")}
              className="inline-flex items-center gap-1 text-xs font-medium text-red-700 hover:text-red-800 disabled:opacity-50 dark:text-red-400"
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
              Remove
            </button>
          </div>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          onClick={() => !uploading && inputRef.current?.click()}
          onKeyDown={(e) => {
            if ((e.key === "Enter" || e.key === " ") && !uploading) {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={cn(
            "flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed px-5 py-10 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B] dark:focus-visible:ring-[#C86B56]",
            dragging
              ? "border-[#8C3B2B] bg-[#F4E8E5]/50 dark:border-[#C86B56] dark:bg-[#C86B56]/10"
              : "border-[#CFC6B8] bg-[#FAF8F5] hover:border-[#8C3B2B] hover:bg-white dark:border-[#343942] dark:bg-[#141517] dark:hover:border-[#C86B56] dark:hover:bg-[#1F2227]",
            uploading && "pointer-events-none opacity-70"
          )}
        >
          {uploading ? (
            <>
              <Loader2
                className="h-6 w-6 animate-spin text-[#8C3B2B] dark:text-[#C86B56]"
                strokeWidth={1.75}
              />
              <p className="mt-3 text-sm font-medium text-[#181614] dark:text-[#F1EFEA]">
                Uploading image...
              </p>
            </>
          ) : (
            <>
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E5DFD5] bg-white text-[#4A453F] dark:border-[#2E3238] dark:bg-[#1B1D20] dark:text-[#A8A39B]">
                <UploadCloud className="h-5 w-5" strokeWidth={1.75} />
              </div>
              <p className="mt-3 text-sm font-medium text-[#181614] dark:text-[#F1EFEA]">
                Drag &amp; drop cover image here
              </p>
              <p className="mt-1 text-xs text-[#78716A] dark:text-[#9B968E]">
                or click to browse from your device
              </p>
              <p className="mt-2 font-mono text-[10px] text-[#8B847B] dark:text-[#7E7A74]">
                {helperText}
              </p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
