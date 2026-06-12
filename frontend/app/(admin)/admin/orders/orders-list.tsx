"use client";
import { useLayoutEffect, useMemo, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  useDispatchOrder,
  useGetAdminOrders,
  useUpdateAdminOrderStatus,
} from "@/api-server/hooks/order-hooks";
import OrderDetailSheet, {
  getOrderStatusBadgeClass,
} from "./order-detail-sheet";
import ApiErrorAlert from "@/components/common/api-error-alert";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import { Button } from "@/components/ui/button";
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
import { formatInrPrice } from "@/lib/cart";
import { cn } from "@/lib/utils";

const TABLE_COLUMN_COUNT = 6;

function getPaymentStatusBadgeClass(status: string) {
  switch (status) {
    case "paid":
      return "bg-green-100 text-green-700";
    case "failed":
      return "bg-red-100 text-red-700";
    default:
      return "bg-yellow-100 text-yellow-700";
  }
}

function isShippedOrBeyond(status: string) {
  return ["shipped", "delivered", "cancelled"].includes(status);
}

export default function OrdersList({
  initialData,
}: {
  initialData: AxiosCustomResponse<PaginatedAdminOrdersResponse>;
}) {
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [isHydrated, setIsHydrated] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
  const [confirmingShipOrder, setConfirmingShipOrder] =
    useState<AdminOrderListItem | null>(null);
  const [loadingOrderId, setLoadingOrderId] = useState<number | null>(null);

  useLayoutEffect(() => {
    setIsHydrated(true);
  }, []);

  const { data, isPending, isFetching, isError, error } = useGetAdminOrders(
    isHydrated ? { page: currentPage, limit: rowsPerPage } : undefined,
    { initialData }
  );

  const updateOrderStatus = useUpdateAdminOrderStatus();
  const dispatchOrder = useDispatchOrder();
  const orders = data?.data?.data ?? [];
  const paginationInfo = data?.data?.pagination;
  const totalPages = paginationInfo?.total_pages ?? 1;
  const totalCount = paginationInfo?.total ?? 0;
  const rowsPerPageOptions = useMemo(() => {
  const maxOption = Math.max(10, Math.ceil(totalCount / 10) * 10);
    return Array.from({ length: maxOption / 10 }, (_, i) => (i + 1) * 10);
  }, [totalCount]);

 useLayoutEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const showInitialLoading = isPending && orders.length === 0;

  const handleRowClick = (order: AdminOrderListItem) => {
    setSelectedOrderId(order.id);
  };

  const handleMarkPacked = async (
    event: React.MouseEvent,
    order: AdminOrderListItem
  ) => {
    event.stopPropagation();
    if (order.status !== "confirmed") {
      return;
    }
    setLoadingOrderId(order.id);
    try {
      await updateOrderStatus.mutateAsync({
        orderId: order.id,
        status: "processing",
      });
      toast.success("Order marked as packed");
    } catch {
      toast.error("Failed to update order");
    } finally {
      setLoadingOrderId(null);
    }
  };

  const handleShipClick = (
    event: React.MouseEvent,
    order: AdminOrderListItem
  ) => {
    event.stopPropagation();
    if (order.status !== "processing") {
      return;
    }
    setConfirmingShipOrder(order);
  };

  const handleConfirmShip = async () => {
    if (!confirmingShipOrder) {
      return;
    }
    setLoadingOrderId(confirmingShipOrder.id);
    try {
      await dispatchOrder.mutateAsync(confirmingShipOrder.id);
      toast.success("Email sent & order shipped");
      setConfirmingShipOrder(null);
    } catch {
      toast.error("Failed to ship order");
    } finally {
      setLoadingOrderId(null);
    }
  };

  const renderActionButton = (order: AdminOrderListItem) => {
    const isLoading =
      loadingOrderId === order.id &&
      (updateOrderStatus.isPending || dispatchOrder.isPending);

      if (order.status === "confirmed") {
      return (
        <Button
          variant="default"
          size="sm"
          disabled={isLoading}
          onClick={(event) => handleMarkPacked(event, order)}
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            "Mark Packed"
          )}
        </Button>
      );
    }

    if (order.status === "processing") {
      return (
        <Button
          variant="default"
          size="sm"
          disabled={isLoading}
          onClick={(event) => handleShipClick(event, order)}
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            "Mark Shipped"
          )}
        </Button>
      );
    }

    if (isShippedOrBeyond(order.status)) {
      return (
        <Button variant="outline" size="sm" disabled className="text-muted-foreground">
          {order.status === "shipped" ? "Shipped" : order.order_status}
        </Button>
      );
    }
    return <span className="text-sm text-muted-foreground">—</span>;
  };

  const renderTableBody = () => {
    if (showInitialLoading) {
      return (
        <TableRow>
          <TableCell colSpan={TABLE_COLUMN_COUNT} className="text-center">
            Loading...
         </TableCell>
        </TableRow>
      );
    }

    if (orders.length === 0) {
      return (
        <TableRow>
          <TableCell colSpan={TABLE_COLUMN_COUNT} className="text-center">
            No orders found.
          </TableCell>
        </TableRow>
      );
    }

    return orders?.map((order: AdminOrderListItem) => (
      <TableRow
        key={order?.id}
        className="cursor-pointer hover:bg-muted/50"
        onClick={() => handleRowClick(order)}
      >
        <TableCell className="font-medium">{order?.id}</TableCell>
        <TableCell>{order?.customer_name}</TableCell>
        <TableCell>{formatInrPrice(order.total_amount)}</TableCell>
        <TableCell>
          <span
            className={cn(
              "inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize",
              getPaymentStatusBadgeClass(order?.payment_status)
            )}
          >
            {order?.payment_status}
          </span>
        </TableCell>
        <TableCell>
          <span
            className={cn(
              "inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize",
              getOrderStatusBadgeClass(order?.order_status)
            )}
          >
            {order?.order_status}
          </span>
        </TableCell>
        <TableCell onClick={(event) => event.stopPropagation()}>
          {renderActionButton(order)}
        </TableCell>
      </TableRow>
    ));
  };

  const tableHeader = (
    <TableHeader>
      <TableRow className="hover:bg-muted/50">
        <TableHead>Order ID</TableHead>
        <TableHead>Customer Name</TableHead>
        <TableHead>Total Amount</TableHead>
        <TableHead>Payment Status</TableHead>
        <TableHead>Order Status</TableHead>
        <TableHead>Action</TableHead>
      </TableRow>
    </TableHeader>
  );

  return (

    <div className="flex flex-col gap-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold">Order Management</h1>
        <p className="text-sm text-muted-foreground">
          {totalCount} order{totalCount === 1 ? "" : "s"} total
        </p>
      </div>
      <ApiErrorAlert
        message={
          isError
            ? error?.response?.data?.message || "Failed to load orders"
            : data?.success === false
              ? data.message
              : undefined
        }
      />
      <div
        className={cn(
          "rounded-xl border",
          isFetching && !showInitialLoading && "opacity-80 transition-opacity"
        )}
      >
        {orders.length > 8 ? (
          <ScrollArea className="h-[340px]">
            <Table className="[&_td]:py-1 [&_th]:py-3">
              {tableHeader}
              <TableBody>{renderTableBody()}</TableBody>
            </Table>
          </ScrollArea>
        ) : (
          <Table className="[&_td]:py-3 [&_th]:py-3">
            {tableHeader}
            <TableBody>{renderTableBody()}</TableBody>
          </Table>
        )}
      </div>

      <div className="flex w-full items-end justify-between">
        <p className="text-sm text-muted-foreground">
          Showing{" "}
          {totalCount === 0 ? 0 : (currentPage - 1) * rowsPerPage + 1} to{" "}
          {Math.min(currentPage * rowsPerPage, totalCount)} of {totalCount}
        </p>

        <div className="flex items-center gap-2">
          {totalPages > 1 && (
            <div className="flex justify-center">
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      onClick={() =>
                        setCurrentPage((page) => Math.max(1, page - 1))
                      }
                      className={
                        currentPage === 1
                          ? "pointer-events-none opacity-50"
                          : "cursor-pointer"
                      }
                    />
                  </PaginationItem>
                  {Array.from({ length: totalPages }, (_, index) => index + 1).map(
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
            </div>
          )}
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

      <OrderDetailSheet
        orderId={selectedOrderId}
        onClose={() => setSelectedOrderId(null)}
      />

      <ConfirmDialog
        open={confirmingShipOrder !== null}
        onOpenChange={(open) => {
          if (!open) {
            setConfirmingShipOrder(null);
          }
        }}
        title={
          confirmingShipOrder
            ? `Ship Order #${confirmingShipOrder.id}?`
            : "Ship Order"
        }
        description="This will mark the order as shipped and send a confirmation email to the customer."
        confirmLabel="Confirm Ship"
        cancelLabel="Cancel"
        onConfirm={handleConfirmShip}
        isLoading={dispatchOrder.isPending}
      />
    </div>
  );

}


