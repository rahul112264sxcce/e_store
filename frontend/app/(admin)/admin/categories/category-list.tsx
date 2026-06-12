"use client";

import { useState, useLayoutEffect, useMemo } from "react";
import { useGetCategories, useDeleteCategory } from "@/api-server/hooks/category-hooks";
import ApiErrorAlert from "@/components/common/api-error-alert";
import ApiStatusMessage from "@/components/common/api-status-message";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { ScrollArea } from "@/components/ui/scroll-area"
import CategoryForm from "./category-form";
import CategoryTableRow from "./category-table-row";

type CategoryView = "all" | "categories" | "subcategories";

export default function CategoryList({
  initialData,
}: {
  initialData: AxiosCustomResponse<any>;
}) {
  const [formOpen, setFormOpen] = useState(false);
  const [state, setState] = useState('');
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>();
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [isHydrated, setIsHydrated] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<any | null>(null);
  const [previewImage, setPreviewImage] = useState<{
    url: string;
    name: string;
  } | null>(null);
  const [parentFilter, setParentFilter] = useState<{
    id: number;
    name: string;
  } | null>(null);
  const [view, setView] = useState<CategoryView>("all");
  
  useLayoutEffect(() => {
    setIsHydrated(true);
  }, []);

  const deleteCategoryMutation = useDeleteCategory();
  const { data, isLoading, isError, error } = useGetCategories(
    isHydrated ? {
      page: currentPage,
      limit: rowsPerPage,
      parent_id: parentFilter?.id,
      top_level_only: !parentFilter && view === "categories",
      subcategories_only: !parentFilter && view === "subcategories",
    } : undefined,
    { initialData }
  );

  const handleDelete = async (category: any) => {
    setSelectedCategory(category);
    setConfirmOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedCategory) return;
    try {
      await deleteCategoryMutation.mutateAsync(selectedCategory.id);
      setStatusMessage("Category deleted successfully");
    } catch (e: any) {
      setStatusMessage(e?.response?.data?.message || "Failed to delete category");
    } finally {
      setConfirmOpen(false);
      setSelectedCategory(null);
    }
  };

  const addCategory = (message: string) => {
    setEditingCategory(null);
    setFormOpen(true);
    setState(message);
  };

  const handleFormOpenChange = (open: boolean) => {
    setFormOpen(open);
    if (!open) {
      setEditingCategory(null);
    }
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setState(category.parent_id == null ? "edit_category" : "edit_subcategory");
    setFormOpen(true);
  };

  // @ts-ignore
  const categories = data?.data?.data ?? [];
  const paginationInfo = data?.data?.pagination;
  const totalPages = paginationInfo?.total_pages ?? 1;
  const totalCount = paginationInfo?.total ?? 0;

  const rowsPerPageOptions = useMemo(() => {
    const maxOption = Math.max(10, Math.ceil(totalCount / 10) * 10);
    return Array.from({ length: maxOption / 10 }, (_, i) => (i + 1) * 10);
  }, [totalCount]);

  const handlePreviewImage = (url: string, name: string) => {
    setPreviewImage({ url, name });
  };

  const handleViewSubcategories = (category: Category) => {
    setParentFilter({ id: category.id, name: category.name });
    setCurrentPage(1);
  };

  const handleClearParentFilter = () => {
    setParentFilter(null);
    setCurrentPage(1);
  };

  const handleViewChange = (nextView: CategoryView) => {
    setView(nextView);
    setParentFilter(null);
    setCurrentPage(1);
  };

  const tableColumnCount = 8;

  const tableHeader = (
    <TableHeader className="sticky top-0 bg-background">
      <TableRow>
        <TableHead>Id</TableHead>
        <TableHead>Image</TableHead>
        <TableHead>Name</TableHead>
        <TableHead>Type</TableHead>
        <TableHead>Parent</TableHead>
        <TableHead>Subcategories</TableHead>
        <TableHead>Description</TableHead>
        <TableHead>Actions</TableHead>
      </TableRow>
    </TableHeader>
  );

  const renderTableBody = () => {
    if (isLoading) {
      return (
        <TableRow>
          <TableCell colSpan={tableColumnCount} className="text-center">
            Loading...
          </TableCell>
        </TableRow>
      );
    }

    if (categories.length === 0) {
      return (
        <TableRow>
          <TableCell colSpan={tableColumnCount} className="text-center">
            No categories found
          </TableCell>
        </TableRow>
      );
    }

    return categories.map((category: Category, index: number) => (
      <CategoryTableRow
        key={category.id}
        category={category}
        index={index}
        currentPage={currentPage}
        rowsPerPage={rowsPerPage}
        onPreviewImage={handlePreviewImage}
        onDelete={handleDelete}
        onEdit={handleEdit}
        onViewSubcategories={handleViewSubcategories}
      />
    ));
  };
  
  return (
    <div className="space-y-5 p-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Categories</h1>
        <div className="flex items-center gap-2">
          <Button onClick={() => addCategory("add_category")}>
            Add Category
          </Button>
          <Button onClick={() => addCategory("add_sub_category")}>
            Add Sub Category
          </Button>
        </div>
      </div>
      <ApiStatusMessage message={statusMessage} />
      <ApiErrorAlert
        message={
          isError
            ? error?.response?.data?.message ||
            "Failed to load categories"
            : data?.success === false
              ? data.message
              : undefined
        }
      />
      {parentFilter && (
        <div className="flex items-center gap-2">
          <Badge variant="secondary">
            Showing subcategories of {parentFilter.name}
          </Badge>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleClearParentFilter}
          >
            Clear filter
          </Button>
        </div>
      )}
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant={view === "all" ? "default" : "outline"}
          size="sm"
          onClick={() => handleViewChange("all")}
        >
          All
        </Button>
        <Button
          type="button"
          variant={view === "categories" ? "default" : "outline"}
          size="sm"
          onClick={() => handleViewChange("categories")}
        >
          Categories
        </Button>
        <Button
          type="button"
          variant={view === "subcategories" ? "default" : "outline"}
          size="sm"
          onClick={() => handleViewChange("subcategories")}
        >
          Subcategories
        </Button>
      </div>
      <CategoryForm
        key={
          formOpen
            ? `${state}-${editingCategory?.id ?? "new"}`
            : "closed"
        }
        open={formOpen}
        onOpenChange={handleFormOpenChange}
        state={state}
        editingCategory={editingCategory}
      />
      <div className="rounded-md border">
        {totalPages > 1 ? (
          <ScrollArea className="w-full h-96">
            <Table className="[&_td]:py-1 [&_th]:py-1 w-full">
              {tableHeader}
              <TableBody>{renderTableBody()}</TableBody>
            </Table>
          </ScrollArea>
        ) : (
          <Table className="[&_td]:py-1 [&_th]:py-1">
            {tableHeader}
            <TableBody>{renderTableBody()}</TableBody>
          </Table>
        )}
      </div>
      <div className="flex items-end w-full justify-between">
        <div>
          <p className="text-sm text-muted-foreground">
            Showing {totalCount === 0 ? 0 : ((currentPage - 1) * rowsPerPage) + 1} to {Math.min(currentPage * rowsPerPage, totalCount)} of {totalCount}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div>
            {totalPages > 1 && (
              <div className="flex justify-center">
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                        className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                      />
                    </PaginationItem>

                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <PaginationItem key={page}>
                        <PaginationLink
                          onClick={() => setCurrentPage(page)}
                          isActive={page === currentPage}
                          className="cursor-pointer"
                        >
                          {page}
                        </PaginationLink>
                      </PaginationItem>
                    ))}

                    <PaginationItem>
                      <PaginationNext
                        onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                        className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            )}
          </div>
          <div>
            <Field orientation="horizontal" className="w-fit">
              <FieldLabel htmlFor="select-rows-per-page">Rows per page</FieldLabel>
              <Select
                value={String(rowsPerPage)}
                onValueChange={(value) => {
                  setRowsPerPage(Number(value));
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger className="w-20" id="select-rows-per-page">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent align="start">
                  <SelectGroup>
                    {rowsPerPageOptions.map((option) => (
                      <SelectItem key={option} value={String(option)}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
          </div>
        </div>
      </div>
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Delete Category"
        description={
          selectedCategory
            ? `Delete category "${selectedCategory.name}"? This will soft-delete its descendants.`
            : "Delete selected category?"
        }
        confirmLabel="Delete"
        cancelLabel="Cancel"
        onConfirm={handleDeleteConfirm}
        isLoading={(deleteCategoryMutation as any).isLoading}
      />

      <Dialog
        open={Boolean(previewImage)}
        onOpenChange={(open) => {
          if (!open) {
            setPreviewImage(null);
          }
        }}
      >
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{previewImage?.name ?? "Category image"}</DialogTitle>
          </DialogHeader>
          {previewImage && (
            <div className="flex justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewImage.url}
                alt={previewImage.name}
                className="max-h-[70vh] w-auto max-w-full rounded-md object-contain"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
