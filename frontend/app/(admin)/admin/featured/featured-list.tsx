"use client";
import { useMemo, useState } from "react";
import {
  useDeleteFeaturedBanner,
  useGetFeaturedBanners,
} from "@/api-server/hooks/featured-hooks";
import ApiErrorAlert from "@/components/common/api-error-alert";
import ApiStatusMessage from "@/components/common/api-status-message";
import ConfirmDialog from "@/components/ui/confirm-dialog";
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
import { ScrollArea } from "@/components/ui/scroll-area";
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

import FeaturedCreateForm from "./featured-create-form";
import FeaturedEditForm from "./featured-edit-form";
import FeaturedTableRow from "./featured-table-row";

export default function FeaturedList({
  initialData,
}: {
  initialData: AxiosCustomResponse<PaginatedFeaturedBanners>;
}) {
  const [createFormOpen, setCreateFormOpen] = useState(false);
  const [editFormOpen, setEditFormOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<FeaturedBanner | null>(
    null
  );
  const [statusMessage, setStatusMessage] = useState<string>();
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedBanner, setSelectedBanner] = useState<FeaturedBanner | null>(
    null
  );
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const deleteFeaturedMutation = useDeleteFeaturedBanner();
  const { data, isPending, isFetching, isError, error } = useGetFeaturedBanners(
    {
      page: currentPage,
      limit: rowsPerPage,
      is_active: undefined,
    },
    { initialData }
  );

  const banners = data?.data?.data ?? [];
  const paginationInfo = data?.data?.pagination;
  const totalPages = paginationInfo?.total_pages ?? 1;
  const totalCount = paginationInfo?.total ?? 0;

  const rowsPerPageOptions = useMemo(() => {
    const maxOption = Math.max(10, Math.ceil(totalCount / 10) * 10);
    return Array.from({ length: maxOption / 10 }, (_, i) => (i + 1) * 10);
  }, [totalCount]);

  const handleDelete = (banner: FeaturedBanner) => {
    setSelectedBanner(banner);
    setConfirmOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedBanner) {
      return;
    }

    try {
      await deleteFeaturedMutation.mutateAsync(selectedBanner.id);
      setStatusMessage("Featured banner deleted successfully");
    } catch (e: unknown) {
      const axiosError = e as { response?: { data?: { message?: string } } };
      setStatusMessage(
        axiosError.response?.data?.message ||
          "Failed to delete featured banner"
      );
    } finally {
      setConfirmOpen(false);
      setSelectedBanner(null);
    }
  };

  const handleEdit = (banner: FeaturedBanner) => {
    setEditingBanner(banner);
    setEditFormOpen(true);
  };

  const tableColumnCount = 6;

  const tableHeader = (
    <TableHeader className="sticky top-0 bg-background">
      <TableRow>
        <TableHead>Id</TableHead>
        <TableHead>Image</TableHead>
        <TableHead>Redirect URL</TableHead>
        <TableHead>Status</TableHead>
        <TableHead>Created</TableHead>
        <TableHead>Actions</TableHead>
      </TableRow>
    </TableHeader>
  );

  const showInitialLoading = isPending && banners.length === 0;

  const renderTableBody = () => {
    if (showInitialLoading) {
      return (
        <TableRow>
          <TableCell colSpan={tableColumnCount} className="text-center">
            Loading...
          </TableCell>
        </TableRow>
      );
    }
    if (banners.length === 0) {
      return (
        <TableRow>
          <TableCell colSpan={tableColumnCount} className="text-center">
            No featured banners found
          </TableCell>
        </TableRow>
      );
    }
    return banners.map((banner, index) => (
      <FeaturedTableRow
        key={banner.id}
        banner={banner}
        index={index}
        currentPage={currentPage}
        rowsPerPage={rowsPerPage}
        onPreviewImage={setPreviewImage}
        onDelete={handleDelete}
        onEdit={handleEdit}
      />
    ));
  };

  return (
    <div className="space-y-5 p-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Featured Banners</h1>
        <Button onClick={() => setCreateFormOpen(true)}>Add Banner</Button>
      </div>

      <ApiStatusMessage message={statusMessage} />
      <ApiErrorAlert
        message={
          isError
            ? error?.response?.data?.message ||
              "Failed to load featured banners"
            : data?.success === false
              ? data.message
              : undefined
        }
      />

      <FeaturedCreateForm
        open={createFormOpen}
        onOpenChange={setCreateFormOpen}
      />

      <FeaturedEditForm
        open={editFormOpen}
        onOpenChange={(open) => {
          setEditFormOpen(open);
          if (!open) {
            setEditingBanner(null);
          }
        }}
        editingBanner={editingBanner}
      />

      <div className="rounded-md border">
        <ScrollArea className={totalPages > 1 ? "h-96 w-full" : "w-full"}>
          <Table className="w-full [&_td]:py-1 [&_th]:py-1">
            {tableHeader}
            <TableBody
              className={
                isFetching && !showInitialLoading
                  ? "opacity-50 transition-opacity"
                  : undefined
              }
            >
              {renderTableBody()}
            </TableBody>
          </Table>
        </ScrollArea>
      </div>

      <div className="flex w-full items-end justify-between">
        <p className="text-sm text-muted-foreground">
          Showing{" "}
          {totalCount === 0 ? 0 : (currentPage - 1) * rowsPerPage + 1} to{" "}
          {Math.min(currentPage * rowsPerPage, totalCount)} of {totalCount}
        </p>

        <div className="flex items-center gap-2">
          {totalPages > 1 && (
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className={
                      currentPage === 1
                        ? "pointer-events-none opacity-50"
                        : "cursor-pointer"
                    }
                  />
                </PaginationItem>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <PaginationItem key={page}>
                      <PaginationLink
                        onClick={() => setCurrentPage(page)}
                        isActive={page === currentPage}
                        className="cursor-pointer"
                      >
                        {page}
                      </PaginationLink>
                    </PaginationItem>
                  )
                )}

                <PaginationItem>
                  <PaginationNext
                    onClick={() =>
                      setCurrentPage((p) => Math.min(totalPages, p + 1))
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
            <FieldLabel htmlFor="featured-rows-per-page">Rows per page</FieldLabel>
            <Select
              value={String(rowsPerPage)}
              onValueChange={(value) => {
                setRowsPerPage(Number(value));
                setCurrentPage(1);
              }}
            >
              <SelectTrigger className="w-20" id="featured-rows-per-page">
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
        title="Delete Featured Banner"
        description="Delete this featured banner? This action cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        onConfirm={handleDeleteConfirm}
        isLoading={deleteFeaturedMutation.isPending}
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
            <DialogTitle>Featured banner preview</DialogTitle>
          </DialogHeader>
          {previewImage && (
            <div className="flex justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewImage}
                alt="Featured banner preview"
                className="max-h-[70vh] w-auto max-w-full rounded-md object-contain"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
