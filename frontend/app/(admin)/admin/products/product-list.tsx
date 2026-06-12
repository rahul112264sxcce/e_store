"use client";

import { useLayoutEffect, useMemo, useState } from "react";

import { useGetProductById, useGetProducts, useDeleteProduct } from "@/api-server/hooks/product-hooks";
import ApiErrorAlert from "@/components/common/api-error-alert";
import ApiStatusMessage from "@/components/common/api-status-message";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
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
import ProductCreateForm from "./product-form/product-create-form";
import ProductEditForm from "./product-form/product-edit-form";
import ProductTableRow from "./product-table-row";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import { formatInrPrice } from "@/lib/cart";

export default function ProductList({
  initialData,
}: {
  initialData: AxiosCustomResponse<PaginatedProducts>;
}) {
  const [createFormOpen, setCreateFormOpen] = useState(false);
  const [editFormOpen, setEditFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [isHydrated, setIsHydrated] = useState(false);
  const [previewImage, setPreviewImage] = useState<{
    url: string;
    name: string;
  } | null>(null);
  const [selectedProductId, setSelectedProductId] = useState<number>();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>();
  const [sortOrder, setSortOrder] = useState<ProductSortOrder>("desc");

  useLayoutEffect(() => {
    setIsHydrated(true);
  }, []);

  const deleteProductMutation = useDeleteProduct();
  const { data, isLoading, isError, error } = useGetProducts(
    isHydrated
      ? {
        page: currentPage,
        limit: rowsPerPage,
        sort_order: sortOrder,
      }
      : undefined,
    { initialData }
  );
  const { data: productDetailResponse, isLoading: isProductDetailLoading } =
    useGetProductById(selectedProductId, Boolean(selectedProductId));

  const products = data?.data?.data ?? [];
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

  const handleViewProduct = (product: Product) => {
    setSelectedProductId(product.id);
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setEditFormOpen(true);
  };

  const handleDelete = (product: Product) => {
    setSelectedProduct(product);
    setConfirmOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedProduct) return;
    try {
      await deleteProductMutation.mutateAsync(selectedProduct.id);
      setStatusMessage("Product deleted successfully");
    } catch (e: any) {
      setStatusMessage(e?.response?.data?.message || "Failed to delete product");
    } finally {
      setConfirmOpen(false);
      setSelectedProduct(null);
    }
  };

  const handleAddProduct = () => {
    setCreateFormOpen(true);
  };

  const tableColumnCount = 10;

  const tableHeader = (
    <TableHeader className="sticky top-0 bg-background">
      <TableRow>
        <TableHead>Id</TableHead>
        <TableHead>Image</TableHead>
        <TableHead>Name</TableHead>
        <TableHead>Category</TableHead>
        <TableHead>Price</TableHead>
        <TableHead>Stock</TableHead>
        <TableHead>Status</TableHead>
        <TableHead>Featured</TableHead>
        <TableHead className="max-w-[180px]">Description</TableHead>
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

    if (products.length === 0) {
      return (
        <TableRow>
          <TableCell colSpan={tableColumnCount} className="text-center">
            No products found
          </TableCell>
        </TableRow>
      );
    }

    return products.map((product: Product, index: number) => (
      <ProductTableRow
        key={product.id}
        product={product}
        index={index}
        currentPage={currentPage}
        rowsPerPage={rowsPerPage}
        onPreviewImage={handlePreviewImage}
        onView={handleViewProduct}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />
    ));
  };

  return (
    <div className="min-w-0 space-y-5 p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold">Products</h1>
        <div className="flex flex-wrap items-center gap-2">
          <Field orientation="horizontal" className="w-fit">
            <FieldLabel htmlFor="admin-product-sort-order">Order</FieldLabel>
            <Select
              value={sortOrder}
              onValueChange={(value) => {
                setSortOrder(value as ProductSortOrder);
                setCurrentPage(1);
              }}
            >
              <SelectTrigger className="w-36" id="admin-product-sort-order">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="desc">Newest first</SelectItem>
                  <SelectItem value="asc">Oldest first</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
          <Button onClick={handleAddProduct}>Add Product</Button>
        </div>
      </div>

      <ApiStatusMessage message={statusMessage} />

      <ApiErrorAlert
        message={
          isError
            ? error?.response?.data?.message || "Failed to load products"
            : data?.success === false
              ? data.message
              : undefined
        }
      />

      <ProductCreateForm
        open={createFormOpen}
        onOpenChange={setCreateFormOpen}
      />

      <ProductEditForm
        key={editingProduct ? `edit-${editingProduct.id}` : "edit-closed"}
        open={editFormOpen}
        onOpenChange={(open) => {
          setEditFormOpen(open);
          if (!open) {
            setEditingProduct(null);
          }
        }}
        editingProduct={editingProduct}
      />

      <div className="min-w-0 max-w-full overflow-hidden rounded-md border">
        <div
          className={
            totalPages > 1 ? "max-h-96 overflow-auto" : "overflow-x-auto"
          }
        >
          <Table className="[&_td]:py-1 [&_th]:py-1">
            {tableHeader}
            <TableBody>{renderTableBody()}</TableBody>
          </Table>
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {totalCount === 0 ? 0 : (currentPage - 1) * rowsPerPage + 1} to{" "}
          {Math.min(currentPage * rowsPerPage, totalCount)} of {totalCount}
        </p>

        <div className="flex min-w-0 flex-wrap items-center justify-end gap-2">
          {totalPages > 1 && (
            <Pagination className="mx-0 w-auto max-w-full overflow-x-auto">
              <PaginationContent className="flex-wrap justify-end">
                <PaginationItem>
                  <PaginationPrevious
                    onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                    className={
                      currentPage === 1
                        ? "pointer-events-none opacity-50"
                        : "cursor-pointer"
                    }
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
                    onClick={() =>
                      setCurrentPage((page) => Math.min(totalPages, page + 1))
                    }
                    className={
                      currentPage === totalPages
                        ? "pointer-events-none opacity-50"
                        : "cursor-pointer"
                    }
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          )}

          <Field orientation="horizontal" className="w-fit">
            <FieldLabel htmlFor="select-product-rows-per-page">
              Rows per page
            </FieldLabel>
            <Select
              value={String(rowsPerPage)}
              onValueChange={(value) => {
                setRowsPerPage(Number(value));
                setCurrentPage(1);
              }}
            >
              <SelectTrigger className="w-20" id="select-product-rows-per-page">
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
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Delete Product"
        description={
          selectedProduct
            ? `Delete product "${selectedProduct.name}"? This will soft-delete the product.`
            : "Delete selected product?"
        }
        confirmLabel="Delete"
        cancelLabel="Cancel"
        onConfirm={handleDeleteConfirm}
        isLoading={deleteProductMutation.isPending}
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
            <DialogTitle>{previewImage?.name ?? "Product image"}</DialogTitle>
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

      <Dialog
        open={Boolean(selectedProductId)}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedProductId(undefined);
          }
        }}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {productDetailResponse?.data?.name ?? "Product details"}
            </DialogTitle>
          </DialogHeader>

          {isProductDetailLoading ? (
            <p className="text-sm text-muted-foreground">Loading...</p>
          ) : productDetailResponse?.data ? (
            <div className="grid gap-4 sm:grid-cols-[160px_1fr]">
              <div className="flex h-40 w-40 items-center justify-center rounded-md border bg-muted/30">
                {productDetailResponse.data.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={productDetailResponse.data.image_url}
                    alt={productDetailResponse.data.name}
                    className="h-full w-full rounded-md object-cover"
                  />
                ) : (
                  <span className="text-xs text-muted-foreground">No image</span>
                )}
              </div>

              <div className="space-y-2 text-sm">
                <p>
                  <span className="font-medium">Category:</span>{" "}
                  {productDetailResponse.data.category_name || "—"}
                </p>
                <p>
                  <span className="font-medium">Price:</span>
                  {formatInrPrice(Number(productDetailResponse.data.price))}
                </p>
                <p>
                  <span className="font-medium">Stock:</span>{" "}
                  {productDetailResponse.data.stock_quantity}
                </p>
                <p>
                  <span className="font-medium">Status:</span>{" "}
                  {productDetailResponse.data.is_active ? "Active" : "Inactive"}
                </p>
                <p>
                  <span className="font-medium">Featured:</span>{" "}
                  {productDetailResponse.data.is_featured ? "Yes" : "No"}
                </p>
                <p>
                  <span className="font-medium">Description:</span>{" "}
                  {productDetailResponse.data.description || "—"}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Product details not found.
            </p>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}