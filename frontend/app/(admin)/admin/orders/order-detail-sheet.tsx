"use client";
import { useGetAdminOrderDetail } from "@/api-server/hooks/order-hooks";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Loader2 } from "lucide-react";
import { formatInrPrice } from "@/lib/cart";
import { cn } from "@/lib/utils";

export function getOrderStatusBadgeClass(status: string) {
  switch (status) {
    case "confirmed":
      return "bg-sky-100 text-sky-700";
    case "packed":
    case "processing":
      return "bg-blue-100 text-blue-700";
    case "shipped":
    case "dispatched":
      return "bg-orange-100 text-orange-700";
    case "delivered":
      return "bg-green-100 text-green-700";
    case "cancelled":
      return "bg-red-100 text-red-700";
    default:
      return "bg-muted text-muted-foreground";
  }
}

type OrderDetailSheetProps = {
  orderId: number | null;
  onClose: () => void;
};

export default function OrderDetailSheet({
  orderId,
  onClose,
}: OrderDetailSheetProps) {
  const { data: detailData, isLoading } = useGetAdminOrderDetail(
    orderId,
    orderId !== null
  );

  const selectedOrder = detailData?.success ? detailData.data : null;

  return (
    <Sheet
      open={orderId !== null}
      onOpenChange={(open) => {
        if (!open) {
          onClose();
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

        {isLoading || !selectedOrder ? (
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
              <p className="text-sm text-muted-foreground">Email</p>
              <p>{selectedOrder.email}</p>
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

            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Order status</span>
              <span
                className={cn(
                  "inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize",
                  getOrderStatusBadgeClass(selectedOrder.order_status)
                )}
              >
                {selectedOrder.order_status}
              </span>
            </div>

            {selectedOrder.cancellation_proof_url && (
              <div className="space-y-2 border-t pt-4">
                <p className="text-sm font-medium">Cancellation proof</p>
                <p className="text-sm capitalize text-muted-foreground">
                  {selectedOrder.cancellation_proof_type?.replace("_", " ")}
                </p>
                {selectedOrder.cancelled_at && (
                  <p className="text-xs text-muted-foreground">
                    Cancelled at {new Date(selectedOrder.cancelled_at).toLocaleString()}
                  </p>
                )}

                {/* <img
                  src={selectedOrder.cancellation_proof_url}
                  alt="Cancellation proof"
                  className="max-h-48 rounded-lg border object-contain"
                /> */}

                <Dialog>
                  <DialogTrigger asChild>
                    <img
                      src={selectedOrder.cancellation_proof_url}
                      alt="Cancellation proof"
                      className="max-h-48 rounded-lg border object-contain cursor-pointer hover:opacity-80 transition-opacity"
                    />
                  </DialogTrigger>
                  <DialogContent className="max-w-3xl p-2">
                    <DialogHeader className="px-2 pt-2">
                      <DialogTitle>Cancellation Proof</DialogTitle>
                    </DialogHeader>
                    <div className="flex items-center justify-center p-2">
                      <img
                        src={selectedOrder.cancellation_proof_url}
                        alt="Cancellation proof"
                        className="max-h-[80vh] w-full rounded-lg object-contain"
                      />
                    </div>
                  </DialogContent>
                </Dialog>

              </div>
            )}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
