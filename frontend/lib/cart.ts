import { getCartFromCookie, saveCartToCookie } from "@/lib/cart-cookie"

export function parseProductPrice(price: number | string): number {
  const value = typeof price === "string" ? parseFloat(price) : price
  return Number.isFinite(value) ? value : 0
}

export function formatUsdPrice(amount: number) {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount)
}

export function formatInrPrice(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount)
}

export function getCartCount(items: CartItem[]) {
  return items.reduce((sum, item) => sum + item.quantity, 0)
}

export function getCartSubtotal(lines: CartLineItem[]) {
  return lines.reduce(
    (sum, line) => sum + line.effectivePrice * line.quantity,
    0
  )
}

export function resolveCartLine(item: CartItem, livePrice: number): CartLineItem {
  const snap = item.snap_price
  const live = livePrice

  if (live < snap) {
    return {
      ...item,
      livePrice: live,
      effectivePrice: live,
      priceStatus: "dropped",
    }
  }

  if (live > snap) {
    return {
      ...item,
      livePrice: live,
      effectivePrice: snap,
      priceStatus: "increased",
    }
  }

  return {
    ...item,
    livePrice: live,
    effectivePrice: snap,
    priceStatus: "same",
  }
}

export function addItemToCart(
  items: CartItem[],
  product: Omit<CartItem, "quantity">,
  quantity = 1
): CartItem[] {
  const snapPrice = product.snap_price
  const existing = items.find((item) => item.productId === product.productId)

  if (existing) {
    const nextQuantity = Math.min(
      existing.quantity + quantity,
      product.stockQuantity
    )

    if (nextQuantity <= 0) {
      return items.filter((item) => item.productId !== product.productId)
    }

    return items.map((item) =>
      item.productId === product.productId
        ? {
            ...item,
            name: product.name,
            imageUrl: product.imageUrl,
            stockQuantity: product.stockQuantity,
            snap_price: snapPrice,
            quantity: nextQuantity,
          }
        : item
    )
  }

  if (product.stockQuantity <= 0) {
    return items
  }

  return [
    ...items,
    {
      ...product,
      snap_price: snapPrice,
      quantity: Math.min(quantity, product.stockQuantity),
    },
  ]
}

export function updateCartItemQuantity(
  items: CartItem[],
  productId: number,
  quantity: number
): CartItem[] {
  if (quantity <= 0) {
    return items.filter((item) => item.productId !== productId)
  }

  return items.map((item) =>
    item.productId === productId
      ? {
          ...item,
          quantity: Math.min(quantity, item.stockQuantity),
        }
      : item
  )
}

export function removeCartItem(items: CartItem[], productId: number) {
  return items.filter((item) => item.productId !== productId)
}

export function loadCartFromCookie() {
  return getCartFromCookie()
}
