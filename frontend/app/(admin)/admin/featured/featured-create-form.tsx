"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "@tanstack/react-form";
import { z } from "zod";
import { AxiosError } from "axios";
import { toast } from "sonner";

import { useAddFeaturedBanner } from "@/api-server/hooks/featured-hooks";
import { useDeleteImage, useUploadImage } from "@/api-server/hooks/upload-hooks";
import ApiErrorAlert from "@/components/common/api-error-alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";

import FeaturedImageField from "./featured-image-field";
import { validateFeaturedBannerImage } from "./featured-image-validation";

const CreateFeaturedSchema = z.object({
  redirect_url: z.string().optional(),
  is_active: z.boolean(),
});

type CreateFeaturedFormData = z.infer<typeof CreateFeaturedSchema>;

type FeaturedCreateFormProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export default function FeaturedCreateForm({
  open,
  onOpenChange,
}: FeaturedCreateFormProps) {
  const { mutateAsync: addFeaturedAsync, isPending: isCreating } =
    useAddFeaturedBanner();
  const { mutateAsync: uploadImageAsync, isPending: isUploading } =
    useUploadImage();
  const { mutateAsync: deleteImageAsync, isPending: isDeletingImage } =
    useDeleteImage();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [errorMessage, setErrorMessage] = useState<string>();
  const [imageError, setImageError] = useState<string>();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedFilePreview, setSelectedFilePreview] = useState<string>();
  const [imageUrl, setImageUrl] = useState<string>();
  const [imageFileId, setImageFileId] = useState<string>();

  const resetImageState = () => {
    setSelectedFile(null);
    setSelectedFilePreview(undefined);
    setImageUrl(undefined);
    setImageFileId(undefined);
    setImageError(undefined);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const resetFormState = () => {
    setErrorMessage(undefined);
    resetImageState();
  };

  useEffect(() => {
    if (!selectedFile) {
      setSelectedFilePreview(undefined);
      return;
    }

    const previewUrl = URL.createObjectURL(selectedFile);
    setSelectedFilePreview(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [selectedFile]);

  const defaultValues: CreateFeaturedFormData = {
    redirect_url: "",
    is_active: true,
  };

  const form = useForm({
    defaultValues,
    validators: {
      onSubmit: CreateFeaturedSchema,
    },
    onSubmit: async ({ value }) => {
      setErrorMessage(undefined);

      if (!imageUrl && !selectedFile) {
        const message = "Banner image is required";
        setImageError(message);
        toast.error(message);
        return;
      }

      if (selectedFile) {
        const validationError = await validateFeaturedBannerImage(selectedFile);
        if (validationError) {
          setImageError(validationError);
          toast.error(validationError);
          return;
        }
      }

      try {
        let nextImageUrl = imageUrl;

        if (selectedFile && !nextImageUrl) {
          const uploadResult = await uploadImageAsync({
            file: selectedFile,
            folder: "/featured-banners",
          });

          if (!uploadResult.success || !uploadResult.data) {
            throw new Error(uploadResult.message || "Failed to upload image");
          }

          nextImageUrl = uploadResult.data.image_url;
          setImageUrl(nextImageUrl);
          setImageFileId(uploadResult.data.image_file_id);
        }

        if (!nextImageUrl) {
          throw new Error("Banner image is required");
        }

        const result = await addFeaturedAsync({
          image_url: nextImageUrl,
          redirect_url: value.redirect_url?.trim() || undefined,
          is_active: value.is_active,
        });

        toast.success(result.message || "Featured banner created successfully");
        form.reset();
        resetFormState();
        onOpenChange(false);
      } catch (error) {
        const axiosError = error as AxiosError<AxiosErrorResponse>;
        const message =
          axiosError.response?.data?.message ||
          (error instanceof Error ? error.message : undefined) ||
          "Something went wrong while creating the featured banner";

        setErrorMessage(message);
        toast.error(message, { id: "featured-create-error" });
      }
    },
  });

  const handleFileChange = async (file: File | null) => {
    setSelectedFile(file);

    if (!file) {
      setImageError(undefined);
      return;
    }

    const validationError = await validateFeaturedBannerImage(file);
    setImageError(validationError ?? undefined);
  };

  const handleImageUpload = async () => {
    if (!selectedFile) {
      toast.error("Please select an image first");
      return;
    }

    const validationError = await validateFeaturedBannerImage(selectedFile);
    if (validationError) {
      setImageError(validationError);
      toast.error(validationError);
      return;
    }

    try {
      if (imageFileId) {
        await deleteImageAsync(imageFileId);
      }

      const result = await uploadImageAsync({
        file: selectedFile,
        folder: "/featured-banners",
      });

      if (!result.success || !result.data) {
        toast.error(result.message || "Failed to upload image");
        return;
      }

      setImageUrl(result.data.image_url);
      setImageFileId(result.data.image_file_id);
      setImageError(undefined);
      toast.success(result.message || "Image uploaded successfully");
    } catch (error) {
      const axiosError = error as AxiosError<AxiosErrorResponse>;
      toast.error(
        axiosError.response?.data?.message || "Failed to upload image"
      );
    }
  };

  const handleRemoveImage = async () => {
    if (imageFileId) {
      try {
        await deleteImageAsync(imageFileId);
      } catch (error) {
        const axiosError = error as AxiosError<AxiosErrorResponse>;
        toast.error(
          axiosError.response?.data?.message || "Failed to remove image"
        );
        return;
      }
    }

    resetImageState();
  };

  const handleOpenChange = async (nextOpen: boolean) => {
    if (!nextOpen) {
      if (imageFileId) {
        try {
          await deleteImageAsync(imageFileId);
        } catch {
          // Best-effort cleanup for uploads before submit.
        }
      }

      form.reset();
      resetFormState();
    }

    onOpenChange(nextOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add Featured Banner</DialogTitle>
          <DialogDescription>
            Upload an 800×800 banner image and optionally set a redirect link.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            form.handleSubmit();
          }}
        >
          <FieldGroup className="gap-4">
            {/* {errorMessage && <ApiErrorAlert message={errorMessage} />} */}

            <form.Field name="redirect_url">
              {(field) => (
                <Field>
                  <FieldLabel htmlFor="featured-redirect-url">
                    Redirect URL
                  </FieldLabel>
                  <Input
                    id="featured-redirect-url"
                    value={field.state.value}
                    onChange={(event) =>
                      field.handleChange(event.target.value)
                    }
                    placeholder="/products or https://example.com"
                  />
                  <FieldDescription>
                    Optional. Where users go when they click the banner.
                  </FieldDescription>
                </Field>
              )}
            </form.Field>

            <form.Field name="is_active">
              {(field) => (
                <Field orientation="horizontal">
                  <input
                    id="featured-active"
                    type="checkbox"
                    checked={field.state.value}
                    onChange={(event) =>
                      field.handleChange(event.target.checked)
                    }
                  />
                  <FieldLabel htmlFor="featured-active">Active</FieldLabel>
                </Field>
              )}
            </form.Field>

            <FeaturedImageField
              fileInputRef={fileInputRef}
              imageError={imageError}
              selectedFile={selectedFile}
              imageUrl={imageUrl}
              selectedFilePreview={selectedFilePreview}
              isUploading={isUploading}
              isDeletingImage={isDeletingImage}
              onFileChange={handleFileChange}
              onUpload={handleImageUpload}
              onRemove={handleRemoveImage}
            />
          </FieldGroup>

          <DialogFooter className="mt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={isCreating}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isCreating || isUploading || isDeletingImage}
            >
              {isCreating ? "Creating..." : "Create Banner"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
