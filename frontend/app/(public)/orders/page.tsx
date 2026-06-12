"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { Loader2, Package, ChevronRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { getUserOrders } from "@/api-server/services/order-services"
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

export default function OrdersPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (status === "loading") return
    if (!session?.accessToken) {
      router.push("/auth/login")
      return
    }
    loadOrders()
  }, [session, status, router])

  async function loadOrders() {
    try {
      const res = await getUserOrders()
      setOrders(res.data)
    } catch {
      // handle error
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

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-bold">My Orders</h1>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-20 text-center">
          <Package className="h-12 w-12 text-muted-foreground" />
          <p className="text-muted-foreground">No orders yet</p>
          <Button asChild>
            <Link href="/products">Start shopping</Link>
          </Button>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/orders/${order.id}`}
              className="flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-muted/50"
            >
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">
                  {order.order_number}
                </p>
                <p className="font-medium">
                  {formatInrPrice(order.total_amount)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {order.items.length} item{order.items.length > 1 ? "s" : ""}
                  {" — "}
                  {order.created_at
                    ? new Date(order.created_at).toLocaleDateString()
                    : ""}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Badge className={statusColors[order.status] || ""}>
                  {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                </Badge>
                <ChevronRight className="h-5 w-5 text-muted-foreground" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
