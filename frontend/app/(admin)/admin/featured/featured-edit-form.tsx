"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useForm } from "@tanstack/react-form";
import { z } from "zod";
import { AxiosError } from "axios";
import { toast } from "sonner";

import {
  useGetFeaturedBannerById,
  useUpdateFeaturedBanner,
} from "@/api-server/hooks/featured-hooks";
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

const EditFeaturedSchema = z.object({
  redirect_url: z.string().optional(),
  is_active: z.boolean(),
});

type EditFeaturedFormData = z.infer<typeof EditFeaturedSchema>;

type FeaturedEditFormProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingBanner: FeaturedBanner | null;
};

export default function FeaturedEditForm({
  open,
  onOpenChange,
  editingBanner,
}: FeaturedEditFormProps) {
  const { mutateAsync: updateFeaturedAsync, isPending: isUpdating } =
    useUpdateFeaturedBanner();
  const { mutateAsync: uploadImageAsync, isPending: isUploading } =
    useUploadImage();
  const { mutateAsync: deleteImageAsync, isPending: isDeletingImage } =
    useDeleteImage();

  const { data: bannerDetailResponse } = useGetFeaturedBannerById(
    editingBanner?.id,
    open && Boolean(editingBanner)
  );

  const bannerForForm = bannerDetailResponse?.data ?? editingBanner;

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [errorMessage, setErrorMessage] = useState<string>();
  const [imageError, setImageError] = useState<string>();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedFilePreview, setSelectedFilePreview] = useState<string>();
  const [imageUrl, setImageUrl] = useState<string>();
  const [originalImageUrl, setOriginalImageUrl] = useState<string>();
  const [sessionImageFileId, setSessionImageFileId] = useState<string>();

  const resetImageSelection = () => {
    setSelectedFile(null);
    setSelectedFilePreview(undefined);
    setImageError(undefined);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const resetFormState = () => {
    setErrorMessage(undefined);
    resetImageSelection();
    setImageUrl(undefined);
    setOriginalImageUrl(undefined);
    setSessionImageFileId(undefined);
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

  const defaultValues: EditFeaturedFormData = {
    redirect_url: "",
    is_active: true,
  };

  const form = useForm({
    defaultValues,
    validators: {
      onSubmit: EditFeaturedSchema,
    },
    onSubmit: async ({ value }) => {
      if (!bannerForForm) {
        return;
      }

      setErrorMessage(undefined);

      const nextImageUrl = imageUrl ?? originalImageUrl;
      if (!nextImageUrl && !selectedFile) {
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
        let resolvedImageUrl = imageUrl ?? originalImageUrl;

        if (selectedFile) {
          if (!sessionImageFileId) {
            const uploadResult = await uploadImageAsync({
              file: selectedFile,
              folder: "/featured-banners",
            });

            if (!uploadResult.success || !uploadResult.data) {
              throw new Error(uploadResult.message || "Failed to upload image");
            }

            resolvedImageUrl = uploadResult.data.image_url;
            setImageUrl(resolvedImageUrl);
            setSessionImageFileId(uploadResult.data.image_file_id);
          } else {
            resolvedImageUrl = imageUrl ?? originalImageUrl;
          }
        }

        if (!resolvedImageUrl) {
          throw new Error("Banner image is required");
        }

        const result = await updateFeaturedAsync({
          id: bannerForForm.id,
          payload: {
            image_url: resolvedImageUrl,
            redirect_url: value.redirect_url?.trim() || null,
            is_active: value.is_active,
          },
        });

        toast.success(result.message || "Featured banner updated successfully");
        form.reset();
        resetFormState();
        onOpenChange(false);
      } catch (error) {
        const axiosError = error as AxiosError<AxiosErrorResponse>;
        const message =
          axiosError.response?.data?.message ||
          (error instanceof Error ? error.message : undefined) ||
          "Something went wrong while updating the featured banner";

        setErrorMessage(message);
        toast.error(message, { id: "featured-update-error" });
      }
    },
  });

  useLayoutEffect(() => {
    if (!open || !bannerForForm) {
      return;
    }

    form.setFieldValue("redirect_url", bannerForForm.redirect_url ?? "");
    form.setFieldValue("is_active", bannerForForm.is_active);
    setImageUrl(bannerForForm.image_url);
    setOriginalImageUrl(bannerForForm.image_url);
    setSessionImageFileId(undefined);
    setSelectedFile(null);
    setSelectedFilePreview(undefined);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, [open, bannerForForm, form]);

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
      if (sessionImageFileId) {
        await deleteImageAsync(sessionImageFileId);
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
      setSessionImageFileId(result.data.image_file_id);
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
    if (sessionImageFileId) {
      try {
        await deleteImageAsync(sessionImageFileId);
      } catch (error) {
        const axiosError = error as AxiosError<AxiosErrorResponse>;
        toast.error(
          axiosError.response?.data?.message || "Failed to remove image"
        );
        return;
      }
    }

    resetImageSelection();
    setImageUrl(originalImageUrl);
    setSessionImageFileId(undefined);
  };

  const handleOpenChange = async (nextOpen: boolean) => {
    if (!nextOpen) {
      if (sessionImageFileId) {
        try {
          await deleteImageAsync(sessionImageFileId);
        } catch {
          // Best-effort cleanup for session uploads.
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
          <DialogTitle>Edit Featured Banner</DialogTitle>
          <DialogDescription>
            Update the banner image, redirect link, or active status.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            form.handleSubmit();
          }}
        >
          <FieldGroup className="gap-4">
            {errorMessage && <ApiErrorAlert message={errorMessage} />}

            <form.Field name="redirect_url">
              {(field) => (
                <Field>
                  <FieldLabel htmlFor="featured-edit-redirect-url">
                    Redirect URL
                  </FieldLabel>
                  <Input
                    id="featured-edit-redirect-url"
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
                    id="featured-edit-active"
                    type="checkbox"
                    checked={field.state.value}
                    onChange={(event) =>
                      field.handleChange(event.target.checked)
                    }
                  />
                  <FieldLabel htmlFor="featured-edit-active">Active</FieldLabel>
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
              disabled={isUpdating}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isUpdating || isUploading || isDeletingImage}
            >
              {isUpdating ? "Saving..." : "Save Banner"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
