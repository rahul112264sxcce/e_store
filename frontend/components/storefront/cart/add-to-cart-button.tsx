"use client"

import { ShoppingCart } from "lucide-react"

import { useCart } from "@/components/storefront/cart/cart-provider"
import { Button } from "@/components/ui/button"
import { canPurchaseProduct } from "@/lib/product-availability"
import { cn } from "@/lib/utils"

type AddToCartButtonProps = {
  productId: number
  name: string
  price: number | string
  imageUrl?: string | null
  stockQuantity: number
  isActive?: boolean
  className?: string
  showLabel?: boolean
  iconOnly?: boolean
}

export default function AddToCartButton({
  productId,
  name,
  price,
  imageUrl,
  stockQuantity,
  isActive = true,
  className,
  showLabel = true,
  iconOnly = false,
}: AddToCartButtonProps) {
  const { addItem } = useCart()
  const canPurchase = canPurchaseProduct(isActive, stockQuantity)

  return (
    <Button
      type="button"
      disabled={!canPurchase}
      className={cn(
        iconOnly
          ? "h-10.5 gap-1 rounded-full bg-primary text-white hover:bg-secondary w-full"
          : "rounded-full",
        className
      )}
      onClick={() =>
        addItem({
          productId,
          name,
          price,
          imageUrl,
          stockQuantity,
          isActive,
        })
      }
    >
      <ShoppingCart className={iconOnly ? "h-4 w-4" : "mr-2 h-4 w-4"} />
      {showLabel ? (canPurchase ? "Add to cart" : "Sold out") : null}
    </Button>
  )
}
