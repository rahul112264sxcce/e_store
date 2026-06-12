/** Guest wishlist saved in the browser before sign-in. */
const STORAGE_KEY = "guestWishlist"

export type GuestWishlistItem = {
  id: number
  title: string
  price: number | string
  image: string | null | undefined
  description: string
  stockQuantity: number
}

export function getGuestWishlist(): GuestWishlistItem[] {
  if (typeof window === "undefined") return []
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

export function saveGuestWishlist(items: GuestWishlistItem[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
}

export function clearGuestWishlist() {
  localStorage.removeItem(STORAGE_KEY)
}
