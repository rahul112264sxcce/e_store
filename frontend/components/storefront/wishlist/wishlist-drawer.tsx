"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Heart, Trash2 } from "lucide-react"

import { useWishlist } from "@/components/storefront/wishlist/wishlist-provider"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetClose,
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
import { getProductAvailabilityLabel } from "@/lib/product-availability"
import { cn } from "@/lib/utils"

export default function WishlistDrawer({
  triggerClassName = "",
  iconClassName = "",
}: {
  triggerClassName?: string
  iconClassName?: string
}) {
  const [open, setOpen] = useState(false)
  const { items, count, isLoading, isLoggedIn, removeItem } = useWishlist()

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
          aria-label={
            count > 0 ? `Open wishlist, ${count} items` : "Open wishlist"
          }
        >
          <Heart className={cn("h-5 w-5", iconClassName)} />
          {count > 0 ? (
            <span className="pointer-events-none absolute right-0.5 top-0.5 z-10 flex h-4 min-w-4 items-center justify-center rounded-full border-2 border-primary bg-destructive px-0.5 text-[10px] font-bold leading-none text-destructive-foreground">
              {count > 9 ? "9+" : count}
            </span>
          ) : null}
        </Button>
      </SheetTrigger>

      <SheetContent className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b px-4 py-4 text-left">
          <SheetTitle>Wishlist</SheetTitle>
          <SheetDescription>
            {count === 0
              ? "Your wishlist is empty."
              : `${count} saved item${count === 1 ? "" : "s"}.`}
          </SheetDescription>
        </SheetHeader>

        <ScrollArea className="flex-1 px-4 ">
          {isLoading ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Loading...
            </p>
          ) : count === 0 ? (
            <div className="flex flex-col items-center gap-4 py-12 text-center">
              <Heart className="h-10 w-10 text-muted-foreground/50" />
              <p className="text-sm text-muted-foreground">
                Save products you love from the shop.
              </p>
              <Button asChild variant="outline">
                <Link href="/products">Browse products</Link>
              </Button>
            </div>
          ) : (
            <ul className="divide-y py-2">
              {items.map((item) => {
                const statusLabel = getProductAvailabilityLabel(
                  item.isActive,
                  item.stockQuantity
                )

                return (
                <li
                  key={item.productId}
                  className="flex items-start gap-3 py-4 "
                >
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                    <Image
                      src={getSafeImageSrc(item.image)}
                      alt={item.name}
                      fill
                      className="object-cover"
                      sizes="64px"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/products/${item.productId}`}
                      className="line-clamp-2 text-sm font-medium hover:text-primary"
                      onClick={() => setOpen(false)}
                    >
                      {item.name}
                    </Link>
                    {item.categoryName ? (
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {item.categoryName}
                      </p>
                    ) : null}
                    <p className="mt-1 text-sm font-semibold">
                      {formatInrPrice(item.price)}
                    </p>
                    {statusLabel ? (
                      <p className="mt-1 text-xs text-destructive">
                        {statusLabel}
                      </p>
                    ) : null}
                  </div>
                 
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive mt-3.5"
                    aria-label={`Remove ${item.name} from wishlist`}
                    onClick={() => removeItem(item.productId)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </li>
              )})}
            </ul>
          )}
        </ScrollArea>

        {!isLoggedIn && count > 0 ? (
          <div className="border-t px-4 py-3 text-center text-xs text-muted-foreground">
            <Link
              href="/auth/login"
              className="font-medium text-primary hover:underline"
            >
              Sign in
            </Link>{" "}
            to keep your wishlist on your account.
          </div>
        ) : null}

        <SheetFooter className="border-t px-4 py-4">
          <SheetClose asChild>
            <Button variant="outline" className="w-full">
              Close
            </Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
