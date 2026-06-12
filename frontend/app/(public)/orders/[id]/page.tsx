"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { Loader2, ArrowLeft, Package } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { getOrderDetail } from "@/api-server/services/order-services"
import { formatInrPrice } from "@/lib/cart"

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  processing: "bg-indigo-100 text-indigo-800",
  shipped: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
  refunded: "bg-gray-100 text-gray-800",
}

export default function OrderDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { data: session, status } = useSession()
  const [order, setOrder] = useState<Order | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (status === "loading") return
    if (!session?.accessToken) {
      router.push("/auth/login")
      return
    }
    loadOrder()
  }, [session, status, router])

  async function loadOrder() {
    try {
      const res = await getOrderDetail(Number(params.id))
      setOrder(res.data)
    } catch {
      router.push("/orders")
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!order) {
    return (
      <div className="flex flex-col items-center gap-4 py-20 text-center">
        <Package className="h-12 w-12 text-muted-foreground" />
        <p className="text-muted-foreground">Order not found</p>
        <Button asChild>
          <a href="/orders">Back to orders</a>
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Button
        variant="ghost"
        className="mb-4"
        onClick={() => router.push("/orders")}
      >
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to orders
      </Button>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Order {order.order_number}</h1>
          <p className="text-sm text-muted-foreground">
            Placed on{" "}
            {order.created_at
              ? new Date(order.created_at).toLocaleDateString(undefined, {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })
              : ""}
          </p>
        </div>
        <Badge className={statusColors[order.status] || ""}>
          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
        </Badge>
      </div>

      <Separator className="my-6" />

      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Items</h2>
        {order.items.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between rounded-lg border p-4"
          >
            <div>
              <p className="font-medium">{item.product_name}</p>
              <p className="text-sm text-muted-foreground">
                Qty: {item.quantity} &times; {formatInrPrice(item.snap_price)}
              </p>
            </div>
            <p className="font-medium">{formatInrPrice(item.total_price)}</p>
          </div>
        ))}
      </div>

      <Separator className="my-6" />

      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Subtotal</span>
          <span>{formatInrPrice(order.total_amount)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Shipping</span>
          <span className="text-green-600">Free</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Payment</span>
          <span>
            {order.payment_method === "razorpay" ? "Online" : "Cash on Delivery"}
          </span>
        </div>
        <Separator />
        <div className="flex justify-between text-base font-bold">
          <span>Total</span>
          <span>{formatInrPrice(order.total_amount)}</span>
        </div>
      </div>

      {order.status === "pending" && order.payment_method === "razorpay" ? (
        <Button className="mt-6 w-full" size="lg">
          Complete Payment
        </Button>
      ) : null}
    </div>
  )
}
