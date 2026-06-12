import  Cookies from "js-cookie"

export const CART_COOKIE_KEY = "estore_cart"

const cookieOptions = {
  expires: 7,
  sameSite: "lax" as const,
  path: "/",
}

export function getCartFromCookie(): CartItem[] {
  const raw = Cookies.get(CART_COOKIE_KEY)
  if (!raw) return []

  try {
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []

    return parsed
      .filter(
        (item): item is CartItem =>
          typeof item === "object" &&
          item !== null &&
          typeof (item as CartItem).productId === "number" &&
          typeof (item as CartItem).snap_price === "number" &&
          typeof (item as CartItem).quantity === "number"
      )
      .map((item) => ({
        productId: item.productId,
        name: String(item.name ?? ""),
        snap_price: Number(item.snap_price),
        imageUrl: item.imageUrl ?? null,
        quantity: Math.max(1, Number(item.quantity)),
        stockQuantity: Math.max(0, Number(item.stockQuantity ?? 0)),
        isActive: (item as CartItem).isActive !== false,
      }))
  } catch {
    return []
  }
}

export function saveCartToCookie(items: CartItem[]) {
  if (items.length === 0) {
    Cookies.remove(CART_COOKIE_KEY, { path: "/" })
    return
  }

  Cookies.set(CART_COOKIE_KEY, JSON.stringify(items), cookieOptions)
}
