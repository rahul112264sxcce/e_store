type CartItem = {
  productId: number
  name: string
  snap_price: number
  imageUrl?: string | null
  quantity: number
  stockQuantity: number
  isActive?: boolean
}

type CartLineItem = CartItem & {
  livePrice: number
  effectivePrice: number
  priceStatus: "same" | "dropped" | "increased"
}
