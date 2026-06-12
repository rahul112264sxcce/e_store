"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "@tanstack/react-form";
import { AxiosError } from "axios";
import { toast } from "sonner";

import { useGetCategories } from "@/api-server/hooks/category-hooks";
import { useAddProduct } from "@/api-server/hooks/product-hooks";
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

import ProductFormFields from "./product-form-fields";
import {
  CreateProductSchema,
  EMPTY_FORM,
  type ProductCreateFormProps,
} from "./product-form-schema";
import ProductImageField from "./product-image-field";
import { validateProductImage } from "./product-image-validation";

export default function ProductCreateForm({
  open,
  onOpenChange,
}: ProductCreateFormProps) {
  const { mutateAsync: addProductAsync, isPending: isCreating } = useAddProduct();
  const { mutateAsync: uploadImageAsync, isPending: isUploading } =
    useUploadImage();
  const { mutateAsync: deleteImageAsync, isPending: isDeletingImage } =
    useDeleteImage();

  const { data: categoriesResponse } = useGetCategories(
    open ? { page: 1, limit: 100 } : undefined
  );

  const categories: Category[] = categoriesResponse?.data?.data ?? [];
  const categoryOptions = categories.map((category) => ({
    label: category.name,
    value: String(category.id),
  }));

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

  const hasProductImage = () =>
    Boolean(selectedFile || (imageUrl && imageFileId));

  useEffect(() => {
    if (!selectedFile) {
      setSelectedFilePreview(undefined);
      return;
    }

    const previewUrl = URL.createObjectURL(selectedFile);
    setSelectedFilePreview(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [selectedFile]);

  const form = useForm({
    defaultValues: EMPTY_FORM,
    validators: {
      onSubmit: CreateProductSchema,
    },
    onSubmit: async ({ value }) => {
      setErrorMessage(undefined);

      if (!hasProductImage()) {
        const message = "Product image is required";
        setImageError(message);
        toast.error(message);
        return;
      }

      if (selectedFile) {
        const imageValidationError = await validateProductImage(selectedFile);
        if (imageValidationError) {
          setImageError(imageValidationError);
          toast.error(imageValidationError);
          return;
        }
      }

      try {
        let nextImageUrl = imageUrl;
        let nextImageFileId = imageFileId;

        if (selectedFile && (!nextImageUrl || !nextImageFileId)) {
          const uploadResult = await uploadImageAsync({
            file: selectedFile,
            folder: "/product-images",
          });

          if (!uploadResult.success || !uploadResult.data) {
            throw new Error(
              uploadResult.message || "Failed to upload product image"
            );
          }

          nextImageUrl = uploadResult.data.image_url;
          nextImageFileId = uploadResult.data.image_file_id;
          setImageUrl(nextImageUrl);
          setImageFileId(nextImageFileId);
        }

        if (!nextImageUrl || !nextImageFileId) {
          throw new Error("Product image is required");
        }

        const result = await addProductAsync({
          name: value.name.trim(),
          description: value.description?.trim() || undefined,
          price: Number(value.price),
          stock_quantity: Number(value.stock_quantity),
          category_ids: value.category_ids.map(Number),
          is_active: value.is_active,
          is_featured: value.is_featured,
          image_url: nextImageUrl,
          image_file_id: nextImageFileId,
        });

        toast.success(result.message || "Product created successfully");
        form.reset();
        resetFormState();
        onOpenChange(false);
      } catch (error) {
        const axiosError = error as AxiosError<AxiosErrorResponse>;
        const message =
          axiosError.response?.data?.message ||
          (error instanceof Error ? error.message : undefined) ||
          "Something went wrong while creating the product";

        setErrorMessage(message);
        toast.error(message, { id: "product-create-error" });
      }
    },
  });

  const handleFileChange = async (file: File | null) => {
    setSelectedFile(file);

    if (!file) {
      setImageError(undefined);
      return;
    }

    const validationError = await validateProductImage(file);
    setImageError(validationError ?? undefined);
  };

  const handleImageUpload = async () => {
    if (!selectedFile) {
      toast.error("Please select an image first");
      return;
    }

    const validationError = await validateProductImage(selectedFile);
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
        folder: "/product-images",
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
          <DialogTitle>Add Product</DialogTitle>
          <DialogDescription>
            Create a product and assign it to categories.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            form.handleSubmit();
          }}
        >
          {errorMessage && (
            <ApiErrorAlert message={errorMessage} className="mb-4" />
          )}

          <ProductFormFields
            form={form}
            categoryOptions={categoryOptions}
            idPrefix="product-create"
          />

          <div className="mt-4">
            <ProductImageField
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
          </div>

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
              {isCreating ? "Creating..." : "Create Product"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
