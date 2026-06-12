"use client";

import { useLayoutEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import {
  useGetDeliveryOrderDetail,
  useGetDeliveryOrders,
  useUpdateDeliveryOrderStatus,
} from "@/api-server/hooks/order-hooks";
import ApiErrorAlert from "@/components/common/api-error-alert";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import { Button } from "@/components/ui/button";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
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

import CancelOrderDialog from "./cancel-order-dialog";

const STATUS_TABS: { value: DeliveryOrdersStatusFilter; label: string }[] = [
  { value: "shipped", label: "Out for delivery" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

const TABLE_COLUMN_COUNT = 6;

function getOrderStatusBadgeClass(status: string) {
  switch (status) {
    case "shipped":
      return "bg-orange-100 text-orange-700";
    case "delivered":
      return "bg-green-100 text-green-700";
    case "cancelled":
      return "bg-red-100 text-red-700";
    default:
      return "bg-muted text-muted-foreground";
  }
}

export default function DeliveryOrdersList({
  initialData,
}: {
  initialData: AxiosCustomResponse<PaginatedDeliveryOrdersResponse>;
}) {
  const [statusFilter, setStatusFilter] =
    useState<DeliveryOrdersStatusFilter>("shipped");
  const [currentPage, setCurrentPage] = useState(1);
  const [isHydrated, setIsHydrated] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
  const [confirmingDeliverOrder, setConfirmingDeliverOrder] =
    useState<DeliveryOrderListItem | null>(null);
  const [cancellingOrder, setCancellingOrder] =
    useState<DeliveryOrderListItem | null>(null);
  const [loadingOrderId, setLoadingOrderId] = useState<number | null>(null);

  useLayoutEffect(() => {
    setIsHydrated(true);
  }, []);

  const { data, isPending, isFetching, isError, error } = useGetDeliveryOrders(
    isHydrated
      ? { page: currentPage, limit: 10, status: statusFilter }
      : undefined,
    { initialData: statusFilter === "shipped" ? initialData : undefined }
  );

  const { data: detailData, isLoading: isDetailLoading } =
    useGetDeliveryOrderDetail(selectedOrderId, selectedOrderId !== null);

  const updateDeliveryStatus = useUpdateDeliveryOrderStatus();

  const orders = data?.data?.data ?? [];
  const paginationInfo = data?.data?.pagination;
  const totalPages = paginationInfo?.total_pages ?? 1;
  const totalCount = paginationInfo?.total ?? 0;
  const selectedOrder = detailData?.success ? detailData.data : null;

  useLayoutEffect(() => {
    setCurrentPage(1);
  }, [statusFilter]);

  useLayoutEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const showInitialLoading = isPending && orders.length === 0;

  const handleConfirmDeliver = async () => {
    if (!confirmingDeliverOrder) {
      return;
    }

    setLoadingOrderId(confirmingDeliverOrder.id);
    try {
      await updateDeliveryStatus.mutateAsync({
        orderId: confirmingDeliverOrder.id,
        payload: { status: "delivered" },
      });
      toast.success("Order marked as delivered");
      setConfirmingDeliverOrder(null);
    } catch {
      toast.error("Failed to update order");
    } finally {
      setLoadingOrderId(null);
    }
  };

  const handleConfirmCancel = async (payload: {
    proof_url: string;
    proof_type: "call_log" | "whatsapp";
  }) => {
    if (!cancellingOrder) {
      return;
    }

    setLoadingOrderId(cancellingOrder.id);
    try {
      await updateDeliveryStatus.mutateAsync({
        orderId: cancellingOrder.id,
        payload: {
          status: "cancelled",
          proof_url: payload.proof_url,
          proof_type: payload.proof_type,
        },
      });
      toast.success("Order cancelled");
      setCancellingOrder(null);
    } catch {
      toast.error("Failed to cancel order");
      throw new Error("Failed to cancel order");
    } finally {
      setLoadingOrderId(null);
    }
  };

  const renderActions = (order: DeliveryOrderListItem) => {
    const isLoading =
      loadingOrderId === order.id && updateDeliveryStatus.isPending;

    if (order.status !== "shipped") {
      return <span className="text-sm text-muted-foreground">—</span>;
    }

    return (
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          disabled={isLoading}
          onClick={(event) => {
            event.stopPropagation();
            setConfirmingDeliverOrder(order);
          }}
        >
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Delivered"}
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={isLoading}
          onClick={(event) => {
            event.stopPropagation();
            setCancellingOrder(order);
          }}
        >
          Cancel
        </Button>
      </div>
    );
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

    return orders.map((order) => (
      <TableRow
        key={order.id}
        className="cursor-pointer hover:bg-muted/50"
        onClick={() => setSelectedOrderId(order.id)}
      >
        <TableCell className="font-medium">#{order.id}</TableCell>
        <TableCell>{order.customer_name}</TableCell>
        <TableCell>{order.phone_number || "—"}</TableCell>
        <TableCell className="max-w-[220px] truncate">
          {order.delivery_address || "—"}
        </TableCell>
        <TableCell>
          <span
            className={cn(
              "inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize",
              getOrderStatusBadgeClass(order.order_status)
            )}
          >
            {order.order_status}
          </span>
        </TableCell>
        <TableCell onClick={(event) => event.stopPropagation()}>
          {renderActions(order)}
        </TableCell>
      </TableRow>
    ));
  };

  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold">Delivery Orders</h1>
        <p className="text-sm text-muted-foreground">
          {totalCount} order{totalCount === 1 ? "" : "s"} in this view
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => (
          <Button
            key={tab.value}
            variant={statusFilter === tab.value ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter(tab.value)}
          >
            {tab.label}
          </Button>
        ))}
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
          "rounded-xl border bg-background",
          isFetching && !showInitialLoading && "opacity-80 transition-opacity"
        )}
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order ID</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Address</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>{renderTableBody()}</TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center">
          <Pagination>
            <PaginationContent>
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

      <Sheet
        open={selectedOrderId !== null}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedOrderId(null);
          }
        }}
      >
        <SheetContent side="right" className="w-full sm:max-w-lg">
          <SheetHeader>
            <SheetTitle>Order Details</SheetTitle>
            <SheetDescription>
              {selectedOrder
                ? `Order #${selectedOrder.id} · ${selectedOrder.order_number}`
                : "Loading order details..."}
            </SheetDescription>
          </SheetHeader>

          {isDetailLoading || !selectedOrder ? (
            <div className="flex items-center justify-center py-16 text-muted-foreground">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : (
            <div className="space-y-6 overflow-y-auto px-6 pb-6">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Customer</p>
                <p className="font-medium">{selectedOrder.customer_name}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Phone</p>
                <p>{selectedOrder.phone_number || "—"}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Delivery address</p>
                <p>{selectedOrder.delivery_address || "—"}</p>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium">Ordered items</p>
                <div className="space-y-2 rounded-lg border p-3">
                  {selectedOrder.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start justify-between gap-3 text-sm"
                    >
                      <div>
                        <p className="font-medium">{item.product_name}</p>
                        <p className="text-muted-foreground">
                          Qty: {item.quantity}
                        </p>
                      </div>
                      <p>{formatInrPrice(item.snap_price)}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between border-t pt-4">
                <span className="font-medium">Total amount</span>
                <span className="text-lg font-semibold">
                  {formatInrPrice(selectedOrder.total_amount)}
                </span>
              </div>
              {selectedOrder.cancellation_proof_url && (
                <div className="space-y-2">
                  <p className="text-sm font-medium">Cancellation proof</p>
                  <p className="text-sm capitalize text-muted-foreground">
                    {selectedOrder.cancellation_proof_type?.replace("_", " ")}
                  </p>
                  <img
                    src={selectedOrder.cancellation_proof_url}
                    alt="Cancellation proof"
                    className="max-h-48 rounded-lg border object-contain"
                  />
                </div>
              )}
            </div>
          )}
        </SheetContent>
      </Sheet>

      <ConfirmDialog
        open={confirmingDeliverOrder !== null}
        onOpenChange={(open) => {
          if (!open) {
            setConfirmingDeliverOrder(null);
          }
        }}
        title={
          confirmingDeliverOrder
            ? `Mark Order #${confirmingDeliverOrder.id} as delivered?`
            : "Mark delivered"
        }
        description="Confirm that this order has been successfully delivered to the customer."
        confirmLabel="Mark Delivered"
        onConfirm={handleConfirmDeliver}
        isLoading={updateDeliveryStatus.isPending}
      />

      <CancelOrderDialog
        open={cancellingOrder !== null}
        onOpenChange={(open) => {
          if (!open) {
            setCancellingOrder(null);
          }
        }}
        orderId={cancellingOrder?.id ?? null}
        onConfirm={handleConfirmCancel}
        isLoading={updateDeliveryStatus.isPending}
      />
    </div>
  );
}
