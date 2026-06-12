"use client";

import { RefObject } from "react";

import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";

import { FEATURED_IMAGE_HELPER_TEXT } from "./featured-image-validation";

type FeaturedImageFieldProps = {
  fileInputRef: RefObject<HTMLInputElement | null>;
  imageError?: string;
  selectedFile: File | null;
  imageUrl?: string;
  selectedFilePreview?: string;
  isUploading: boolean;
  isDeletingImage: boolean;
  onFileChange: (file: File | null) => void;
  onUpload: () => void;
  onRemove: () => void;
};

export default function FeaturedImageField({
  fileInputRef,
  imageError,
  selectedFile,
  imageUrl,
  selectedFilePreview,
  isUploading,
  isDeletingImage,
  onFileChange,
  onUpload,
  onRemove,
}: FeaturedImageFieldProps) {
  const previewSrc = imageUrl || selectedFilePreview;
  const showRemoveButton = Boolean(imageUrl || selectedFilePreview);

  return (
    <Field data-invalid={Boolean(imageError)}>
      <FieldLabel htmlFor="featured-image">
        Banner Image <span className="text-destructive">*</span>
      </FieldLabel>
      <div className="grid gap-4 sm:grid-cols-[1fr_112px]">
        <div>
          <input
            ref={fileInputRef}
            id="featured-image"
            type="file"
            accept="image/*"
            aria-invalid={Boolean(imageError)}
            className="block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-muted file:px-3 file:py-1.5 file:text-sm"
            onChange={(event) => {
              onFileChange(event.target.files?.[0] ?? null);
            }}
          />
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={onUpload}
              disabled={isUploading || !selectedFile}
            >
              {isUploading ? "Uploading..." : "Upload Image"}
            </Button>
            {showRemoveButton && (
              <Button
                type="button"
                variant="outline"
                onClick={onRemove}
                disabled={isDeletingImage}
              >
                {isDeletingImage ? "Removing..." : "Remove"}
              </Button>
            )}
          </div>
          {imageError ? (
            <FieldDescription className="mt-2 text-destructive">
              {imageError}
            </FieldDescription>
          ) : (
            <FieldDescription className="mt-2">
              {FEATURED_IMAGE_HELPER_TEXT}
            </FieldDescription>
          )}
        </div>

        <div className="flex h-28 w-28 items-center justify-center rounded-md border bg-muted/30">
          {previewSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewSrc}
              alt="Featured banner preview"
              className="h-full w-full rounded-md object-cover"
            />
          ) : (
            <span className="px-2 text-center text-xs text-muted-foreground">
              Image preview
            </span>
          )}
        </div>
      </div>
    </Field>
  );
}
