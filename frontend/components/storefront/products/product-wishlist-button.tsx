"use client"

import { Heart } from "lucide-react"

import { useWishlist } from "@/components/storefront/wishlist/wishlist-provider"

type ProductWishlistButtonProps = {
  id: number | undefined
  title: string
  price: string | number
  image: string | null | undefined
  description: string
  stockQuantity: number
}

export default function ProductWishlistButton({
  id,
  title,
  price,
  image,
  description,
  stockQuantity,
}: ProductWishlistButtonProps) {
  const { isSaved, toggle } = useWishlist()

  if (!id) return null

  const filled = isSaved(id)

  return (
    <Heart
      onClick={() =>
        toggle({ id, title, price, image, description, stockQuantity })
      }
      size={25}
      className={`cursor-pointer transition-all duration-300 ${
        filled
          ? "fill-red-500 text-red-500"
          : "text-gray-800 hover:fill-red-500 hover:text-red-500"
      }`}
    />
  )
}
