"use client";

import { useMemo, useRef, useState, useLayoutEffect } from "react";
import { useForm } from "@tanstack/react-form";
import { z } from "zod";
import { AxiosError } from "axios";
import { toast } from "sonner";
import {
  useAddCategory,
  useDeleteCategory,
  useGetCategories,
  useGetCategoryById,
  useUpdateCategory,
} from "@/api-server/hooks/category-hooks";
import { useUploadImage, useDeleteImage } from "@/api-server/hooks/upload-hooks";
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
import { MultiSelect } from "@/components/ui/multi-select";
import { Textarea } from "@/components/ui/textarea";

const CreateCategorySchema = z.object({
  name: z.string().min(2, "Category name is required"),
  description: z.string().optional(),
});

const CreateSubcategorySchema = z.object({
  name: z.string().min(2, "Category name is required"),
  description: z.string().optional(),
  parent_ids: z
    .array(z.string())
    .min(1, "Select at least one parent category"),
});

type CreateCategoryFormData = z.infer<typeof CreateCategorySchema>;
type CreateSubcategoryFormData = z.infer<typeof CreateSubcategorySchema>;

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

type CategoryFormState =
  | "add_category"
  | "add_sub_category"
  | "edit_category"
  | "edit_subcategory";

type CategoryFormProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
  state: CategoryFormState | string;
  editingCategory?: Category | null;
};

export default function CategoryForm({
  open,
  onOpenChange,
  onSuccess,
  state,
  editingCategory,
}: CategoryFormProps) {
  const { mutateAsync: addCategoryAsync, isPending: isAdding } = useAddCategory();
  const { mutateAsync: updateCategoryAsync, isPending: isUpdating } =
    useUpdateCategory();
  const { mutateAsync: deleteCategoryAsync, isPending: isDeletingCategory } =
    useDeleteCategory();
  const { mutateAsync: uploadImageAsync, isPending: isUploading } =
    useUploadImage();
  const { mutateAsync: deleteImageAsync, isPending: isDeletingImage } =
    useDeleteImage();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const detailLoadedForIdRef = useRef<number | null>(null);
  const parentsPrefilledForIdRef = useRef<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>();
  const [parentSearch, setParentSearch] = useState("");
  const [debouncedParentSearch, setDebouncedParentSearch] = useState("");
  const [selectedParentLabels, setSelectedParentLabels] = useState<
    Record<string, string>
  >(() => {
    if (
      state === "edit_subcategory" &&
      editingCategory?.parent_id != null
    ) {
      return {
        [String(editingCategory.parent_id)]:
          editingCategory.parent_name ?? "Parent category",
      };
    }

    return {};
  });
  const [imageUrl, setImageUrl] = useState<string | undefined>(
    () => editingCategory?.image_url ?? undefined
  );
  const [imageFileId, setImageFileId] = useState<string>();
  const [originalImageUrl, setOriginalImageUrl] = useState<string | undefined>(
    () => editingCategory?.image_url ?? undefined
  );
  const [originalImageFileId, setOriginalImageFileId] = useState<string>();
  const [imageRemoved, setImageRemoved] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const isEditMode =
    state === "edit_category" || state === "edit_subcategory";
  const isCategoryFields =
    state === "add_category" || state === "edit_category";
  const isSubcategoryFields =
    state === "add_sub_category" || state === "edit_subcategory";
  const isEditSubcategory = state === "edit_subcategory";
  const isSubmitting = isAdding || isUpdating || isDeletingCategory;

  const formDefaultValues = useMemo(() => {
    if (isEditMode && editingCategory) {
      if (isEditSubcategory) {
        const parentId = editingCategory.parent_id
          ? String(editingCategory.parent_id)
          : undefined;

        return {
          name: editingCategory.name,
          description: editingCategory.description ?? "",
          parent_ids: parentId ? [parentId] : [],
        } as CreateSubcategoryFormData;
      }

      return {
        name: editingCategory.name,
        description: editingCategory.description ?? "",
      };
    }

    if (isCategoryFields) {
      return { name: "", description: "" };
    }

    return {
      name: "",
      description: "",
      parent_ids: [],
    } as CreateSubcategoryFormData;
  }, [isEditMode, isEditSubcategory, isCategoryFields, editingCategory]);

  useLayoutEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedParentSearch(parentSearch.trim());
    }, 300);

    return () => clearTimeout(timer);
  }, [parentSearch]);

  const { data: categoryDetailResponse } = useGetCategoryById(
    editingCategory?.id,
    open && !!editingCategory
  );

  const { data: parentCategoriesResponse } = useGetCategories(
    open && isSubcategoryFields
      ? {
          page: 1,
          limit: debouncedParentSearch ? 100 : 5,
          search: debouncedParentSearch || undefined,
          top_level_only: true,
        }
      : undefined
  );

  const parentCategories: Category[] =
    parentCategoriesResponse?.data?.data ?? [];

  const { data: siblingSubcategoriesResponse } = useGetCategories(
    open && isEditSubcategory && editingCategory
      ? {
          page: 1,
          limit: 100,
          search: editingCategory.name,
          subcategories_only: true,
        }
      : undefined
  );

  // Map of parent_id (string) -> existing subcategory row id, for all rows
  // that share this subcategory's name. Lets edit treat the subcategory as a
  // single thing living under multiple parents.
  const existingParentRows = useMemo(() => {
    const map = new Map<string, number>();

    if (!isEditSubcategory || !editingCategory) {
      return map;
    }

    const rows = (siblingSubcategoriesResponse?.data?.data ?? []) as Category[];
    const targetName = editingCategory.name.trim().toLowerCase();

    rows.forEach((row) => {
      if (
        row.parent_id != null &&
        row.name.trim().toLowerCase() === targetName
      ) {
        map.set(String(row.parent_id), row.id);
      }
    });

    if (map.size === 0 && editingCategory.parent_id != null) {
      map.set(String(editingCategory.parent_id), editingCategory.id);
    }

    return map;
  }, [
    isEditSubcategory,
    editingCategory,
    siblingSubcategoriesResponse?.data?.data,
  ]);

  const parentCategoryOptions = useMemo(() => {
    const optionsById = new Map<string, { label: string; value: string }>();

    parentCategories.forEach((category) => {
      optionsById.set(String(category.id), {
        label: category.name,
        value: String(category.id),
      });
    });

    Object.entries(selectedParentLabels).forEach(([value, label]) => {
      if (!optionsById.has(value)) {
        optionsById.set(value, { label, value });
      }
    });

    return Array.from(optionsById.values()).sort((a, b) =>
      a.label.localeCompare(b.label)
    );
  }, [parentCategories, selectedParentLabels]);

  const resetImageState = () => {
    setImageUrl(undefined);
    setImageFileId(undefined);
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const resetFormState = () => {
    setErrorMessage(undefined);
    setParentSearch("");
    setDebouncedParentSearch("");
    setSelectedParentLabels({});
    setOriginalImageUrl(undefined);
    setOriginalImageFileId(undefined);
    setImageRemoved(false);
    resetImageState();
  };

  const deleteImageById = async (fileId: string) => {
    try {
      await deleteImageAsync(fileId);
    } catch (error) {
      const axiosError = error as AxiosError<AxiosErrorResponse>;
      toast.error(
        axiosError.response?.data?.message || "Failed to delete uploaded image"
      );
    }
  };

  const deleteSessionUpload = async () => {
    if (!imageFileId || imageFileId === originalImageFileId) {
      return;
    }

    await deleteImageById(imageFileId);
  };

  const handleRemoveImage = async () => {
    if (isEditMode && imageFileId === originalImageFileId) {
      if (imageFileId) {
        await deleteImageById(imageFileId);
      }
      setImageRemoved(true);
      resetImageState();
      return;
    }

    if (isEditMode && originalImageFileId && imageFileId !== originalImageFileId) {
      if (imageFileId) {
        await deleteImageById(imageFileId);
      }
      setImageUrl(originalImageUrl);
      setImageFileId(originalImageFileId);
      setImageRemoved(false);
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      return;
    }

    if (imageFileId) {
      await deleteImageById(imageFileId);
    }
    resetImageState();
  };

  const handleImageUpload = async () => {
    if (!selectedFile) {
      toast.error("Please select an image first");
      return;
    }

    if (!selectedFile.type.startsWith("image/")) {
      toast.error("Please select a valid image file");
      return;
    }

    if (selectedFile.size > MAX_IMAGE_SIZE_BYTES) {
      toast.error("Image must be smaller than 5MB");
      return;
    }

    try {
      if (imageFileId && imageFileId !== originalImageFileId) {
        await deleteImageById(imageFileId);
      }

      const result = await uploadImageAsync(selectedFile);

      if (!result.success || !result.data) {
        toast.error(result.message || "Failed to upload image");
        return;
      }

      setImageUrl(result.data.image_url);
      setImageFileId(result.data.image_file_id);
      setImageRemoved(false);
      toast.success(result.message || "Image uploaded successfully");
    } catch (error) {
      const axiosError = error as AxiosError<AxiosErrorResponse>;
      toast.error(
        axiosError.response?.data?.message || "Failed to upload image"
      );
    }
  };

  const buildImagePayload = (): Pick<
    UpdateCategoryPayload,
    "image_url" | "image_file_id"
  > => {
    if (imageRemoved) {
      return { image_url: null, image_file_id: null };
    }

    if (imageUrl && imageFileId) {
      return { image_url: imageUrl, image_file_id: imageFileId };
    }

    return {};
  };

  const form = useForm({
    defaultValues: formDefaultValues,

    validators: {
      onSubmit: (isCategoryFields
        ? CreateCategorySchema
        : CreateSubcategorySchema) as any,
    },

    onSubmit: async ({ value }) => {
      setErrorMessage(undefined);

      try {
        if (state === "edit_category" && editingCategory) {
          const result = await updateCategoryAsync({
            id: editingCategory.id,
            payload: {
              name: value.name.trim(),
              description: value.description?.trim() || null,
              ...buildImagePayload(),
            },
          });

          if (
            originalImageFileId &&
            imageFileId &&
            imageFileId !== originalImageFileId
          ) {
            await deleteImageById(originalImageFileId);
          }

          toast.success(result.message || "Category updated successfully");
        } else if (state === "edit_subcategory" && editingCategory) {
          const subcategoryValue = value as CreateSubcategoryFormData;
          const selectedParentIds = subcategoryValue.parent_ids.map((id) =>
            Number(id)
          );

          const name = subcategoryValue.name.trim();
          const description = subcategoryValue.description?.trim() || null;
          const updateImagePayload = buildImagePayload();
          const createImageFields =
            !imageRemoved && imageUrl && imageFileId
              ? { image_url: imageUrl, image_file_id: imageFileId }
              : {};

          const selectedSet = new Set(selectedParentIds.map(String));

          // Update kept parents, create newly added ones.
          for (const parentId of selectedParentIds) {
            const existingRowId = existingParentRows.get(String(parentId));

            if (existingRowId != null) {
              await updateCategoryAsync({
                id: existingRowId,
                payload: {
                  name,
                  description,
                  parent_id: parentId,
                  ...updateImagePayload,
                },
              });
            } else {
              await addCategoryAsync({
                name,
                description: description ?? undefined,
                parent_id: parentId,
                ...createImageFields,
              });
            }
          }

          // Remove the subcategory from parents that were deselected.
          for (const [parentId, rowId] of existingParentRows.entries()) {
            if (!selectedSet.has(parentId)) {
              await deleteCategoryAsync(rowId);
            }
          }

          if (
            originalImageFileId &&
            imageFileId &&
            imageFileId !== originalImageFileId
          ) {
            await deleteImageById(originalImageFileId);
          }

          toast.success(
            selectedParentIds.length === 1
              ? "Subcategory updated successfully"
              : `Subcategory saved under ${selectedParentIds.length} parent categories`
          );
        } else if (state === "add_category") {
          const imageFields =
            imageUrl && imageFileId
              ? { image_url: imageUrl, image_file_id: imageFileId }
              : {};

          const payload: CreateCategoryPayload = {
            name: value.name.trim(),
            description: value.description?.trim() || undefined,
            ...imageFields,
          };

          const result = await addCategoryAsync(payload);
          toast.success(result.message);
        } else {
          const subcategoryValue = value as CreateSubcategoryFormData;
          const parentIds = subcategoryValue.parent_ids.map((id) => Number(id));
          const imageFields =
            imageUrl && imageFileId
              ? { image_url: imageUrl, image_file_id: imageFileId }
              : {};

          for (const parentId of parentIds) {
            const payload: CreateCategoryPayload = {
              name: subcategoryValue.name.trim(),
              description: subcategoryValue.description?.trim() || undefined,
              parent_id: parentId,
              ...imageFields,
            };

            await addCategoryAsync(payload);
          }

          toast.success(
            parentIds.length === 1
              ? "Subcategory created successfully"
              : `Subcategory created under ${parentIds.length} parent categories`
          );
        }

        form.reset();
        resetFormState();
        onOpenChange(false);
        onSuccess?.();
      } catch (error) {
        const axiosError = error as AxiosError<AxiosErrorResponse>;
        const message =
          axiosError.response?.data?.message ||
          (isEditMode
            ? "Something went wrong while updating the category"
            : "Something went wrong while creating the category");

        setErrorMessage(message);
        toast.error(message, {
          id: isEditMode ? "category-update-error" : "category-create-error",
        });
      }
    },
  });

  useLayoutEffect(() => {
    if (!open) {
      detailLoadedForIdRef.current = null;
      parentsPrefilledForIdRef.current = null;
      return;
    }
    if (!editingCategory || !categoryDetailResponse?.data) {
      return;
    }
    if (detailLoadedForIdRef.current === editingCategory.id) {
      return;
    }
    detailLoadedForIdRef.current = editingCategory.id;
    const categoryDetail = categoryDetailResponse.data;
    setOriginalImageUrl(categoryDetail.image_url ?? undefined);
    setOriginalImageFileId(categoryDetail.image_file_id ?? undefined);
    setImageUrl(categoryDetail.image_url ?? undefined);
    setImageFileId(categoryDetail.image_file_id ?? undefined);
    setImageRemoved(false);

  }, [open, editingCategory, categoryDetailResponse?.data]);

  // Pre-select every parent this subcategory already lives under.
  useLayoutEffect(() => {
    if (!open || !isEditSubcategory || !editingCategory) {
      return;
    }
    if (!siblingSubcategoriesResponse?.data?.data) {
      return;
    }
    if (parentsPrefilledForIdRef.current === editingCategory.id) {
      return;
    }
    parentsPrefilledForIdRef.current = editingCategory.id;

    const rows = siblingSubcategoriesResponse.data.data as Category[];
    const targetName = editingCategory.name.trim().toLowerCase();
    const labels: Record<string, string> = {};
    const parentIds: string[] = [];

    rows.forEach((row) => {
      if (
        row.parent_id != null &&
        row.name.trim().toLowerCase() === targetName
      ) {
        const pid = String(row.parent_id);
        if (!parentIds.includes(pid)) {
          parentIds.push(pid);
        }
        labels[pid] = row.parent_name ?? "Parent category";
      }
    });

    if (parentIds.length === 0 && editingCategory.parent_id != null) {
      const pid = String(editingCategory.parent_id);
      parentIds.push(pid);
      labels[pid] = editingCategory.parent_name ?? "Parent category";
    }

    setSelectedParentLabels((prev) => ({ ...prev, ...labels }));
    form.setFieldValue("parent_ids", parentIds);
  }, [
    open,
    isEditSubcategory,
    editingCategory,
    siblingSubcategoriesResponse?.data?.data,
    form,
  ]);

  const handleOpenChange = async (nextOpen: boolean) => {
    setErrorMessage(undefined);

    if (!nextOpen) {
      await deleteSessionUpload();
      form.reset();
      resetFormState();
    }

    onOpenChange(nextOpen);
  };

  const dialogTitle = (() => {
    switch (state) {
      case "add_category":
        return "Add Category";
      case "add_sub_category":
        return "Add Subcategory";
      case "edit_category":
        return "Edit Category";
      case "edit_subcategory":
        return "Edit Subcategory";
      default:
        return "Category";
    }
  })();

  const dialogDescription = (() => {
    switch (state) {
      case "add_category":
        return "Create a new product category for your store.";
      case "add_sub_category":
        return "Create a new subcategory for your store.";
      case "edit_category":
        return "Update this top-level category.";
      case "edit_subcategory":
        return "Update this subcategory and the parent categories it belongs to.";
      default:
        return "";
    }
  })();

  const submitLabel = (() => {
    if (isSubmitting) {
      return isEditMode ? "Saving..." : "Creating...";
    }

    switch (state) {
      case "add_category":
        return "Create Category";
      case "add_sub_category":
        return "Create Subcategory";
      case "edit_category":
        return "Save Category";
      case "edit_subcategory":
        return "Save Subcategory";
      default:
        return "Save";
    }
  })();

  const renderNameField = () => (
    <form.Field name="name">
      {(field) => {
        const isInvalid =
          field.state.meta.isTouched && field.state.meta.errors.length > 0;

        return (
          <Field data-invalid={isInvalid}>
            <FieldLabel htmlFor="category-name">Name</FieldLabel>
            <Input
              id="category-name"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              placeholder="Electronics"
              aria-invalid={isInvalid}
            />
            {isInvalid && (
              <FieldDescription className="text-red-500">
                {String(field.state.meta.errors[0].message)}
              </FieldDescription>
            )}
          </Field>
        );
      }}
    </form.Field>
  );

  const renderDescriptionField = () => (
    <form.Field name="description">
      {(field) => (
        <Field>
          <FieldLabel htmlFor="category-description">Description</FieldLabel>
          <Textarea
            id="category-description"
            value={field.state.value}
            onChange={(e) => field.handleChange(e.target.value)}
            placeholder="Optional description"
          />
        </Field>
      )}
    </form.Field>
  );

  const renderParentField = () => (
    <form.Field name="parent_ids">
      {(field) => {
        const isInvalid =
          field.state.meta.isTouched && field.state.meta.errors.length > 0;

        return (
          <Field data-invalid={isInvalid}>
            <FieldLabel htmlFor="parent-category">Parent Categories</FieldLabel>
            <MultiSelect
              id="parent-category"
              options={parentCategoryOptions}
              value={field.state.value}
              onValueChange={(nextValues) => {
                setSelectedParentLabels((prev) => {
                  const next = { ...prev };

                  nextValues.forEach((id) => {
                    const option = parentCategoryOptions.find(
                      (item) => item.value === id
                    );
                    if (option) {
                      next[id] = option.label;
                    }
                  });

                  Object.keys(next).forEach((id) => {
                    if (!nextValues.includes(id)) {
                      delete next[id];
                    }
                  });

                  return next;
                });
                field.handleChange(nextValues);
                field.handleBlur();
              }}
              onSearchChange={setParentSearch}
              placeholder="Select parent categories"
              searchPlaceholder="Search parent categories..."
              emptyMessage="No parent categories found."
              maxCount={3}
              initialDisplayLimit={5}
              aria-invalid={isInvalid}
            />
            <FieldDescription>
              {isEditSubcategory
                ? "Add or remove the top-level categories this subcategory belongs to."
                : "Select one or more top-level categories. Search to find more."}
            </FieldDescription>
            {isInvalid && (
              <FieldDescription className="text-red-500">
                {String(field.state.meta.errors[0].message)}
              </FieldDescription>
            )}
          </Field>
        );
      }}
    </form.Field>
  );

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="sm:max-w-md"
        onPointerDownOutside={(event) => {
          const target = event.target as HTMLElement;
          if (target.closest('[data-slot="popover-content"]')) {
            event.preventDefault();
          }
        }}
      >
        <DialogHeader>
          <DialogTitle>{dialogTitle}</DialogTitle>
          <DialogDescription>{dialogDescription}</DialogDescription>
        </DialogHeader>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            form.handleSubmit();
          }}
        >
          <FieldGroup className="gap-4">
            {errorMessage && <ApiErrorAlert message={errorMessage} />}

            <FieldGroup className="gap-4">
              {isCategoryFields ? (
                <>
                  {renderNameField()}
                  {renderDescriptionField()}
                </>
              ) : (
                <>
                  {renderParentField()}
                  {renderNameField()}
                  {renderDescriptionField()}
                </>
              )}

              <Field>
                <FieldLabel htmlFor="category-image">Category Image</FieldLabel>
                <input
                  ref={fileInputRef}
                  id="category-image"
                  type="file"
                  accept="image/*"
                  className="block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-muted file:px-3 file:py-1.5 file:text-sm"
                  onChange={(event) => {
                    const file = event.target.files?.[0] ?? null;
                    setSelectedFile(file);
                    if (!file && !isEditMode) {
                      setImageUrl(undefined);
                      setImageFileId(undefined);
                    }
                  }}
                />
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={handleImageUpload}
                    disabled={isUploading || !selectedFile}
                  >
                    {isUploading ? "Uploading..." : "Upload Image"}
                  </Button>
                  {imageUrl && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleRemoveImage}
                      disabled={isUploading || isDeletingImage}
                    >
                      {isDeletingImage ? "Removing..." : "Remove"}
                    </Button>
                  )}
                </div>
                {imageUrl && (
                  <div className="mt-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imageUrl}
                      alt="Category preview"
                      className="h-24 w-24 rounded-md border object-cover"
                    />
                  </div>
                )}
                <FieldDescription>
                  Optional. Upload before submitting.
                </FieldDescription>
              </Field>
            </FieldGroup>
          </FieldGroup>

          <DialogFooter className="mt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={isSubmitting || isUploading || isDeletingImage}
            >
              {submitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
