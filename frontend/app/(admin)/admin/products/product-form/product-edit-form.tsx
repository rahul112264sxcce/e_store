"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useForm } from "@tanstack/react-form";
import { AxiosError } from "axios";
import { toast } from "sonner";

import { useGetCategories } from "@/api-server/hooks/category-hooks";
import {
  useGetProductById,
  useUpdateProduct,
} from "@/api-server/hooks/product-hooks";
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
  type ProductEditFormProps,
} from "./product-form-schema";
import ProductImageField from "./product-image-field";
import { validateProductImage } from "./product-image-validation";

export default function ProductEditForm({
  open,
  onOpenChange,
  editingProduct,
}: ProductEditFormProps) {
  const { mutateAsync: updateProductAsync, isPending: isUpdating } =
    useUpdateProduct();
  const { mutateAsync: uploadImageAsync, isPending: isUploading } =
    useUploadImage();
  const { mutateAsync: deleteImageAsync, isPending: isDeletingImage } =
    useDeleteImage();

  const { data: categoriesResponse } = useGetCategories(
    open ? { page: 1, limit: 100 } : undefined
  );
  const { data: editProductResponse } = useGetProductById(
    editingProduct?.id,
    open && Boolean(editingProduct)
  );

  const productForForm = editProductResponse?.data ?? editingProduct;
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
  const [originalImageUrl, setOriginalImageUrl] = useState<string>();
  const [originalImageFileId, setOriginalImageFileId] = useState<string>();
  const [imageRemoved, setImageRemoved] = useState(false);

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
    setImageFileId(undefined);
    setOriginalImageUrl(undefined);
    setOriginalImageFileId(undefined);
    setImageRemoved(false);
  };

  const hasProductImage = () =>
    Boolean(
      selectedFile ||
        (imageUrl && imageFileId) ||
        (!imageRemoved && originalImageUrl)
    );

  const buildImagePayload = (
    nextImageUrl?: string,
    nextImageFileId?: string
  ): Pick<UpdateProductPayload, "image_url" | "image_file_id"> => {
    if (imageRemoved) {
      return { image_url: null, image_file_id: null };
    }

    if (nextImageUrl && nextImageFileId) {
      return { image_url: nextImageUrl, image_file_id: nextImageFileId };
    }

    return {};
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

  const form = useForm({
    defaultValues: EMPTY_FORM,
    validators: {
      onSubmit: CreateProductSchema,
    },
    onSubmit: async ({ value }) => {
      if (!productForForm) {
        return;
      }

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

        const result = await updateProductAsync({
          id: productForForm.id,
          payload: {
            name: value.name.trim(),
            description: value.description?.trim() || undefined,
            price: Number(value.price),
            stock_quantity: Number(value.stock_quantity),
            category_ids: value.category_ids.map(Number),
            is_active: value.is_active,
            is_featured: value.is_featured,
            ...buildImagePayload(nextImageUrl, nextImageFileId),
          },
        });

        toast.success(result.message || "Product updated successfully");
        form.reset();
        resetFormState();
        onOpenChange(false);
      } catch (error) {
        const axiosError = error as AxiosError<AxiosErrorResponse>;
        const message =
          axiosError.response?.data?.message ||
          (error instanceof Error ? error.message : undefined) ||
          "Something went wrong while updating the product";

        setErrorMessage(message);
        toast.error(message, { id: "product-update-error" });
      }
    },
  });

  useLayoutEffect(() => {
    if (!open || !productForForm) {
      return;
    }

    form.setFieldValue("name", productForForm.name);
    form.setFieldValue("description", productForForm.description ?? "");
    form.setFieldValue("price", Number(productForForm.price));
    form.setFieldValue("stock_quantity", productForForm.stock_quantity);
    form.setFieldValue(
      "category_ids",
      productForForm.category_ids?.length
        ? productForForm.category_ids.map(String)
        : productForForm.categories?.map((category) => String(category.id)) ?? []
    );
    form.setFieldValue("is_active", productForForm.is_active);
    form.setFieldValue("is_featured", productForForm.is_featured);

    setImageUrl(productForForm.image_url ?? undefined);
    setImageFileId(productForForm.image_file_id ?? undefined);
    setOriginalImageUrl(productForForm.image_url ?? undefined);
    setOriginalImageFileId(productForForm.image_file_id ?? undefined);
    setImageRemoved(false);
    setSelectedFile(null);
    setSelectedFilePreview(undefined);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, [open, productForForm, form]);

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
      if (imageFileId && imageFileId !== originalImageFileId) {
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
      setImageRemoved(false);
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
    if (imageFileId && imageFileId !== originalImageFileId) {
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

    resetImageSelection();
    setImageRemoved(Boolean(originalImageUrl || originalImageFileId));
  };

  const handleOpenChange = async (nextOpen: boolean) => {
    if (!nextOpen) {
      if (imageFileId && imageFileId !== originalImageFileId) {
        try {
          await deleteImageAsync(imageFileId);
        } catch {
          // Best-effort cleanup for uploaded images before submit.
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
          <DialogTitle>Edit Product</DialogTitle>
          <DialogDescription>
            Update product details and save your changes.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            form.handleSubmit();
          }}
        >
          {/* {errorMessage && (
            <ApiErrorAlert message={errorMessage} className="mb-4" />
          )} */}

          <ProductFormFields
            form={form}
            categoryOptions={categoryOptions}
            idPrefix="product-edit"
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
              disabled={isUpdating}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isUpdating || isUploading || isDeletingImage}
            >
              {isUpdating ? "Saving..." : "Save Product"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
