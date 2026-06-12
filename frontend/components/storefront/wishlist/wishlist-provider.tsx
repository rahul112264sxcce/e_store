"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useSession } from "next-auth/react"
import axios from "axios"

import {
  addToWishlist,
  getWishlists,
  removeFromWishlist,
} from "@/api-server/services/wishlist-services"
import { parseProductPrice } from "@/lib/cart"
import {
  clearGuestWishlist,
  getGuestWishlist,
  type GuestWishlistItem,
  saveGuestWishlist,
} from "@/lib/guest-wishlist"

/** One shape for drawer + button (guest and server data look the same). */
export type WishlistItem = {
  productId: number
  name: string
  image: string | null | undefined
  price: number
  categoryName?: string
  stockQuantity: number
  isActive?: boolean
}

type ToggleInput = {
  id: number
  title: string
  price: number | string
  image: string | null | undefined
  description: string
  stockQuantity: number
  isActive?: boolean
}

type WishlistContextValue = {
  items: WishlistItem[]
  count: number
  isLoading: boolean
  isLoggedIn: boolean
  isSaved: (productId: number) => boolean
  toggle: (product: ToggleInput) => void
  removeItem: (productId: number) => void
}

const WishlistContext = createContext<WishlistContextValue | null>(null)

const WISHLIST_QUERY_KEY = "wishlists"

function guestToDisplay(items: GuestWishlistItem[]): WishlistItem[] {
  return items.map((item) => ({
    productId: item.id,
    name: item.title,
    image: item.image,
    price: parseProductPrice(item.price),
    stockQuantity: item.stockQuantity,
  }))
}

function serverToDisplay(items: Array<{
  product_id: number
  name: string
  image_url?: string | null
  price: number
  category_name?: string
  stock_quantity: number
  is_active?: boolean
}>): WishlistItem[] {
  return items.map((item) => ({
    productId: item.product_id,
    name: item.name,
    image: item.image_url,
    price: item.price,
    categoryName: item.category_name,
    stockQuantity: item.stock_quantity,
    isActive: item.is_active !== false,
  }))
}

export function useWishlist() {
  const context = useContext(WishlistContext)
  if (!context) {
    throw new Error("useWishlist must be used inside WishlistProvider")
  }
  return context
}

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession()
  const queryClient = useQueryClient()
  const isLoggedIn = Boolean(session?.accessToken)

  const [guestItems, setGuestItems] = useState<GuestWishlistItem[]>([])

  const { data: apiData, isLoading } = useQuery({
    queryKey: [WISHLIST_QUERY_KEY, session?.user?.id],
    queryFn: getWishlists,
    enabled: status !== "loading" && isLoggedIn,
  })

  const refreshWishlist = () => {
    queryClient.invalidateQueries({ queryKey: [WISHLIST_QUERY_KEY] })
  }

  const addMutation = useMutation({
    mutationFn: addToWishlist,
    onSuccess: refreshWishlist,
  })

  const removeMutation = useMutation({
    mutationFn: removeFromWishlist,
    onSuccess: refreshWishlist,
  })

  const didMergeRef = useRef(false)

  // Load guest list from localStorage
  useEffect(() => {
    if (!isLoggedIn) {
      setGuestItems(getGuestWishlist())
    }
  }, [isLoggedIn])

  // After sign-in: POST guest items to API, then clear localStorage
  useEffect(() => {
    if (status === "loading" || !isLoggedIn) {
      didMergeRef.current = false
      return
    }

    const guest = getGuestWishlist()
    if (guest.length === 0 || didMergeRef.current) return

    didMergeRef.current = true

    async function mergeGuestToAccount() {
      for (const item of guest) {
        try {
          await addToWishlist(item.id)
        } catch (error) {
          const isDuplicate =
            axios.isAxiosError(error) && error.response?.status === 400
          if (!isDuplicate) throw error
        }
      }
      clearGuestWishlist()
      setGuestItems([])
      queryClient.invalidateQueries({ queryKey: [WISHLIST_QUERY_KEY] })
    }

    mergeGuestToAccount().catch(() => {
      didMergeRef.current = false
    })
  }, [status, isLoggedIn, queryClient])

  const items: WishlistItem[] = isLoggedIn
    ? serverToDisplay(apiData?.data?.items ?? [])
    : guestToDisplay(guestItems)

  const isSaved = useCallback(
    (productId: number) => items.some((item) => item.productId === productId),
    [items]
  )

  const toggle = useCallback(
    (product: ToggleInput) => {
      if (isLoggedIn) {
        if (addMutation.isPending || removeMutation.isPending) return

        if (isSaved(product.id)) {
          removeMutation.mutate(product.id)
        } else {
          addMutation.mutate(product.id)
        }
        return
      }

      const list = getGuestWishlist()
      const exists = list.some((item) => item.id === product.id)

      if (exists) {
        const updated = list.filter((item) => item.id !== product.id)
        saveGuestWishlist(updated)
        setGuestItems(updated)
      } else {
        const updated = [
          ...list,
          {
            id: product.id,
            title: product.title,
            price: product.price,
            image: product.image,
            description: product.description,
            stockQuantity: product.stockQuantity,
          },
        ]
        saveGuestWishlist(updated)
        setGuestItems(updated)
      }
    },
    [isLoggedIn, isSaved, addMutation, removeMutation]
  )

  const removeItem = useCallback(
    (productId: number) => {
      if (isLoggedIn) {
        if (removeMutation.isPending) return
        removeMutation.mutate(productId)
        return
      }

      const updated = getGuestWishlist().filter((item) => item.id !== productId)
      saveGuestWishlist(updated)
      setGuestItems(updated)
    },
    [isLoggedIn, removeMutation]
  )

  const value: WishlistContextValue = {
    items,
    count: items.length,
    isLoading: isLoggedIn && isLoading,
    isLoggedIn,
    isSaved,
    toggle,
    removeItem,
  }

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  )
}
