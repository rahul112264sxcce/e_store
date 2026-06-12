"use client"
import Image from "next/image"
import Link from "next/link"
import { useEffect, useState } from "react"
import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react"
import { useCart } from "@/components/storefront/cart/cart-provider"
import CartPrice from "@/components/storefront/cart/cart-price"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { ScrollArea } from "@/components/ui/scroll-area"
import { formatInrPrice } from "@/lib/cart"
import { getSafeImageSrc } from "@/lib/product-image"
import {
  canPurchaseProduct,
  getProductAvailabilityLabel,
} from "@/lib/product-availability"
import { cn } from "@/lib/utils"

type CartDrawerProps = {
  triggerClassName?: string
  iconClassName?: string
}

export default function CartDrawer({
  triggerClassName,
  iconClassName,
}: CartDrawerProps) {
  const [open, setOpen] = useState(false)
  const {
    lines,
    count,
    subtotal,
    isHydrated,
    isRefreshingPrices,
    removeItem,
    adjustQuantity,
    refreshLivePrices,
  } = useCart()

  useEffect(() => {
    if (!open) return
    void refreshLivePrices()
  }, [open, refreshLivePrices])

  const showBadge = count > 0
  const hasIncreasedPrice = lines.some((line) => line.priceStatus === "increased")

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={cn(
            "relative h-9 w-9 shrink-0 overflow-visible",
            triggerClassName
          )}
          aria-label={count > 0 ? `Open cart, ${count} items` : "Open cart"}
        >
          <ShoppingCart className={cn("h-5 w-5", iconClassName)} />
          {showBadge ? (
            <span
              className="pointer-events-none absolute right-0.5 top-0.5 z-10 flex h-4 min-w-4 items-center justify-center rounded-full border-2 border-primary bg-destructive px-0.5 text-[10px] font-bold leading-none text-destructive-foreground"
              aria-hidden
            >
              {count > 9 ? "9+" : count}
            </span>
          ) : null}
        </Button>
      </SheetTrigger>

      <SheetContent className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b px-4 py-4 text-left">
          <SheetTitle>Your cart</SheetTitle>
          <SheetDescription>
            {count === 0
              ? "Your cart is empty."
              : `${count} item${count === 1 ? "" : "s"} in your cart.`}
          </SheetDescription>
        </SheetHeader>

        {hasIncreasedPrice ? (
          <p className="border-b bg-amber-500/10 px-4 py-2 text-xs text-amber-700">
            Some items are still at the price when you added them. Store
            prices may be higher now.
          </p>
        ) : null}

        <ScrollArea className="flex-1 px-4">
          {!isHydrated ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Loading cart...
            </p>
          ) : lines.length === 0 ? (
            <div className="flex flex-col items-center justify-center  h-[calc(100vh-200px)] gap-4 py-12 text-center">
              <ShoppingCart className="h-10 w-10 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                Add something from our tea collection.
              </p>
              <Button asChild variant="outline" className="border-primary " onClick={() => setOpen(false)}>
                <Link href="/products">Browse products</Link>
              </Button>
            </div>
          ) : (
            <ul className="divide-y py-2">
              {lines.map((line) => {
                const statusLabel = getProductAvailabilityLabel(
                  line.isActive,
                  line.stockQuantity
                )
                const canPurchase = canPurchaseProduct(
                  line.isActive,
                  line.stockQuantity
                )

                return (
                <li key={line.productId} className="flex gap-3 py-4">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                    <Image
                      src={getSafeImageSrc(line.imageUrl)}
                      alt={line.name}
                      fill
                      className="object-cover"
                      sizes="64px"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/products/${line.productId}`}
                      className="line-clamp-2 text-sm font-medium hover:text-primary"
                      onClick={() => setOpen(false)}
                    >
                      {line.name}
                    </Link>

                    {statusLabel ? (
                      <p className="mt-1 text-xs text-destructive">
                        {statusLabel}
                      </p>
                    ) : null}

                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="flex items-center rounded-full border">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 rounded-full"
                          aria-label="Decrease quantity"
                          disabled={line.quantity <= 1}
                          onClick={() => adjustQuantity(line.productId, -1)}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="min-w-6 text-center text-sm font-medium">
                          {line.quantity}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 rounded-full"
                          aria-label="Increase quantity"
                          disabled={
                            !canPurchase ||
                            line.quantity >= line.stockQuantity
                          }
                          onClick={() => adjustQuantity(line.productId, 1)}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>

                      <CartPrice line={line} />
                    </div>

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="mt-1 h-8 px-0 text-xs text-muted-foreground hover:text-destructive"
                      onClick={() => removeItem(line.productId)}
                    >
                      <Trash2 className="mr-1 h-3 w-3" />
                      Remove
                    </Button>
                  </div>
                </li>
              )})}
            </ul>
          )}
        </ScrollArea>

{
  lines.length > 0 ? (
    <SheetFooter className="mt-auto flex-col gap-3 border-t px-4 py-4 sm:flex-col">
      <div className="flex w-full items-center justify-between text-sm">
        <span className="text-muted-foreground">Subtotal</span>
        <span className="text-lg font-semibold">
          {isRefreshingPrices && lines.length > 0
            ? "Updating..."
            : formatInrPrice(subtotal)}
          </span>
        </div>
        <Button
          type="button"
          className="w-full"
          disabled={lines.length === 0}
          onClick={() => setOpen(false)}
          asChild
        >
          <Link href="/checkout">Go to checkout</Link>
        </Button>
      </SheetFooter>
    ) : null
}
        {/* <SheetFooter className="mt-auto flex-col gap-3 border-t px-4 py-4 sm:flex-col">
          <div className="flex w-full items-center justify-between text-sm">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="text-lg font-semibold">
              {isRefreshingPrices && lines.length > 0
                ? "Updating..."
                : formatInrPrice(subtotal)}
            </span>
          </div>
          <Button
            type="button"
            className="w-full"
            disabled={lines.length === 0}
            onClick={() => setOpen(false)}
            asChild
          >
            <Link href="/checkout">Go to checkout</Link>
          </Button>
        </SheetFooter> */}
      </SheetContent>
    </Sheet>
  )
}
