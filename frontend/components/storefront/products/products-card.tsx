"use client"
import Image from "next/image"
import Link from "next/link"

import AddToCartButton from "@/components/storefront/cart/add-to-cart-button"
import { Button } from "@/components/ui/button"
import { getSafeImageSrc } from "@/lib/product-image"
import ProductWishlistButton from "./product-wishlist-button"

export { getSafeImageSrc } from "@/lib/product-image"

interface ProductCardProps {
  id?: number
  title: string
  price: number | string
  image?: string | null
  description: string
  stockQuantity: number
  isActive?: boolean
}

export default function ProductsCard({
  id,
  title,
  price,
  image,
  description,
  stockQuantity,
  isActive = true,
}: ProductCardProps) {
  const imageSrc = getSafeImageSrc(image)
  const productIsActive = isActive !== false
  const canPurchase = productIsActive && stockQuantity > 0
  const statusLabel = !productIsActive
    ? "Unavailable"
    : stockQuantity <= 0
      ? "Out of stock"
      : null

  return (
    <div className="grid w-full rounded-[32px] bg-gray-100 p-4">
      <div className="relative overflow-hidden rounded-[32px]">
        {statusLabel ? (
          <span className="absolute bottom-3 left-0 z-10 rounded-r-xl bg-red-500 px-3 py-1 text-xs font-medium text-white">
            {statusLabel}
          </span>
        ) : null}

        <Link
          href={`/products/${id}`}
          aria-label={`View ${title}`}
          className="block w-full leading-none"
        >
          <div className="relative aspect-[320/323] w-full overflow-hidden rounded-[32px] rounded-tr-[62px] bg-white">
            <Image
              src={imageSrc}
              alt={title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover object-center scale-[1.03]"
            />
          </div>
        </Link>

        <div className="absolute right-0 top-0 flex h-12 w-10 items-center justify-center rounded-bl-[20px] bg-gray-100">
          <div className="absolute -left-6 top-0 h-6 w-6 rounded-tr-[15px] bg-transparent shadow-[12px_-12px_0_0_rgb(243,244,246)]" />
          <div className="absolute left-4 top-12 h-6 w-6 rotate-90 rounded-full bg-transparent shadow-[-12px_-12px_0_0_rgb(243,244,246)]" />
          <ProductWishlistButton
            id={id}
            title={title}
            price={price}
            image={image}
            description={description}
            stockQuantity={stockQuantity}
          />
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <Link href={`/products/${id}`} aria-label={`View ${title}`}>
          <h3
            className="max-w-[180px] cursor-pointer truncate text-lg font-semibold"
            title={title}
          >
            {title}
          </h3>
        </Link>

        <div className="font-bold text-red-700">${price}</div>
      </div>

      <p className="mt-1 line-clamp-3 text-sm text-gray-600">{description}</p>

      <div className="mt-3">
        {id && canPurchase ? (
          <AddToCartButton
            productId={id}
            name={title}
            price={price}
            imageUrl={image}
            stockQuantity={stockQuantity}
            isActive={productIsActive}
            className="h-10.5 w-full gap-1 rounded-full bg-primary text-white hover:bg-secondary"
          />
        ) : (
          <Button
            disabled
            className="h-10.5 w-full gap-1 rounded-full bg-primary py-1 text-white"
          >
            {statusLabel}
          </Button>
        )}
      </div>
    </div>
  )
}
