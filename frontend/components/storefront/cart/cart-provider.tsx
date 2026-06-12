"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import { useSession } from "next-auth/react"
import { toast } from "sonner"

import { getProductById } from "@/api-server/services/product-services"
import {
  addItemToCart,
  getCartCount,
  getCartSubtotal,
  loadCartFromCookie,
  parseProductPrice,
  removeCartItem,
  resolveCartLine,
  updateCartItemQuantity,
} from "@/lib/cart"
import { saveCartToCookie } from "@/lib/cart-cookie"
import {
  fetchAndApplyServerCart,
  isCookieAlreadyInServer,
  mergeCookieCartToServer,
  syncAddCartItem,
  syncClearCart,
  syncRemoveCartItem,
  syncUpdateCartItem,
} from "@/lib/cart-sync"

type AddToCartInput = {
  productId: number
  name: string
  price: number | string
  imageUrl?: string | null
  stockQuantity: number
  isActive?: boolean
}

type CartContextValue = {
  items: CartItem[]
  lines: CartLineItem[]
  count: number
  subtotal: number
  isHydrated: boolean
  isRefreshingPrices: boolean
  addItem: (product: AddToCartInput, quantity?: number) => void
  removeItem: (productId: number) => void
  adjustQuantity: (productId: number, delta: number) => void
  clearCart: () => void
  refreshLivePrices: () => Promise<void>
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession()
  const [items, setItems] = useState<CartItem[]>([])
  const [livePrices, setLivePrices] = useState<Record<number, number>>({})
  const [isHydrated, setIsHydrated] = useState(false)
  const [isRefreshingPrices, setIsRefreshingPrices] = useState(false)
  const itemsRef = useRef(items)
  const cartSyncVersionRef = useRef(0)
  const isAuthenticated = Boolean(session?.accessToken)

  useEffect(() => {
    itemsRef.current = items
  }, [items])

  const applyServerState = useCallback(
    (cartItems: CartItem[], prices: Record<number, number>) => {
      itemsRef.current = cartItems
      setItems(cartItems)
      setLivePrices(prices)
      saveCartToCookie(cartItems)
    },
    []
  )

  const persistLocal = useCallback((next: CartItem[]) => {
    itemsRef.current = next
    setItems(next)
    saveCartToCookie(next)
  }, [])

  // Load cookie immediately so count/badge work before session resolves
  useEffect(() => {
    const cookieItems = loadCartFromCookie()
    if (cookieItems.length > 0) {
      itemsRef.current = cookieItems
      setItems(cookieItems)
    }
    setIsHydrated(true)
  }, [])

  useEffect(() => {
    if (status === "loading") return

    let cancelled = false

    const syncWithServer = async () => {
      try {
        if (isAuthenticated) {
          const cookieItems = loadCartFromCookie()
          const serverState = await fetchAndApplyServerCart()

          const shouldMerge =
            cookieItems.length > 0 &&
            !isCookieAlreadyInServer(
              cookieItems,
              serverState.cartItems
            )

          if (shouldMerge) {
            const { cartItems, livePrices: prices } =
              await mergeCookieCartToServer()
            if (!cancelled) {
              applyServerState(cartItems, prices)
            }
          } else if (!cancelled) {
            applyServerState(
              serverState.cartItems,
              serverState.livePrices
            )
          }
        } else {
          if (!cancelled) {
            persistLocal(loadCartFromCookie())
            setLivePrices({})
          }
        }
      } catch {
        if (!cancelled) {
          persistLocal(loadCartFromCookie())
        }
      }
    }

    void syncWithServer()

    return () => {
      cancelled = true
    }
  }, [status, isAuthenticated, applyServerState, persistLocal])

  const syncFromServer = useCallback(async () => {
    try {
      const { cartItems, livePrices: prices } = await fetchAndApplyServerCart()
      applyServerState(cartItems, prices)
    } catch {
      toast.error("Could not sync cart")
    }
  }, [applyServerState])

  const refreshLivePrices = useCallback(async () => {
    const currentItems = itemsRef.current

    if (currentItems.length === 0) {
      setLivePrices({})
      return
    }

    setIsRefreshingPrices(true)

    try {
      if (isAuthenticated) {
        const { cartItems, livePrices: prices } = await fetchAndApplyServerCart()
        setLivePrices(prices)

        const merged = itemsRef.current.map((item) => {
          const serverItem = cartItems.find(
            (server) => server.productId === item.productId
          )
          if (!serverItem) return item

          return {
            ...item,
            name: serverItem.name,
            imageUrl: serverItem.imageUrl,
            snap_price: serverItem.snap_price,
            stockQuantity: serverItem.stockQuantity,
            isActive: serverItem.isActive,
          }
        })

        persistLocal(merged)
        return
      }

      const results = await Promise.all(
        currentItems.map(async (item) => {
          try {
            const response = await getProductById(item.productId)
            return {
              productId: item.productId,
              price: parseProductPrice(response.data.price),
              stockQuantity: response.data.stock_quantity,
              isActive: response.data.is_active,
            }
          } catch {
            return {
              productId: item.productId,
              price: item.snap_price,
              stockQuantity: item.stockQuantity,
              isActive: item.isActive,
            }
          }
        })
      )

      const priceMap: Record<number, number> = {}
      const stockMap: Record<number, number> = {}
      const activeMap: Record<number, boolean | undefined> = {}

      results.forEach((result) => {
        priceMap[result.productId] = result.price
        stockMap[result.productId] = result.stockQuantity
        activeMap[result.productId] = result.isActive
      })

      setLivePrices(priceMap)

      const withAvailability = currentItems.map((item) => ({
        ...item,
        stockQuantity: stockMap[item.productId] ?? item.stockQuantity,
        isActive: activeMap[item.productId] ?? item.isActive,
      }))

      const availabilityChanged = withAvailability.some(
        (item, index) =>
          item.stockQuantity !== currentItems[index]?.stockQuantity ||
          item.isActive !== currentItems[index]?.isActive
      )

      if (availabilityChanged) {
        persistLocal(withAvailability)
      }
    } finally {
      setIsRefreshingPrices(false)
    }
  }, [isAuthenticated, applyServerState, persistLocal])

  const lines = useMemo(() => {
    return items.map((item) =>
      resolveCartLine(item, livePrices[item.productId] ?? item.snap_price)
    )
  }, [items, livePrices])

  const addItem = useCallback(
    (product: AddToCartInput, quantity = 1) => {
      const snapPrice = parseProductPrice(product.price)

      if (product.stockQuantity <= 0) {
        toast.error("This product is out of stock")
        return
      }

      const next = addItemToCart(
        itemsRef.current,
        {
          productId: product.productId,
          name: product.name,
          snap_price: snapPrice,
          imageUrl: product.imageUrl,
          stockQuantity: product.stockQuantity,
          isActive: product.isActive,
        },
        quantity
      )

      persistLocal(next)
      setLivePrices((current) => ({
        ...current,
        [product.productId]: snapPrice,
      }))
      toast.success("Added to cart")

      if (isAuthenticated) {
        void syncAddCartItem(product.productId, quantity)
          .then(({ cartItems, livePrices: prices }) => {
            applyServerState(cartItems, prices)
          })
          .catch(() => {
            toast.error("Could not save cart")
            void syncFromServer()
          })
      }
    },
    [persistLocal, isAuthenticated, applyServerState, syncFromServer]
  )

  const removeItem = useCallback(
    (productId: number) => {
      const next = removeCartItem(itemsRef.current, productId)
      persistLocal(next)
      setLivePrices((current) => {
        const copy = { ...current }
        delete copy[productId]
        return copy
      })

      if (isAuthenticated) {
        void syncRemoveCartItem(productId)
          .then(({ cartItems, livePrices: prices }) => {
            applyServerState(cartItems, prices)
          })
          .catch(() => {
            // toast.error("Could not update cart")
            void syncFromServer()
          })
      }
    },
    [persistLocal, isAuthenticated, applyServerState, syncFromServer]
  )

  const adjustQuantity = useCallback(
    (productId: number, delta: number) => {
      const item = itemsRef.current.find(
        (cartItem) => cartItem.productId === productId
      )
      if (!item) return

      const nextQuantity = Math.min(
        item.stockQuantity,
        Math.max(1, item.quantity + delta)
      )
      if (nextQuantity === item.quantity) return

      const next = updateCartItemQuantity(
        itemsRef.current,
        productId,
        nextQuantity
      )
      persistLocal(next)

      if (isAuthenticated) {
        const syncVersion = ++cartSyncVersionRef.current
        void syncUpdateCartItem(productId, nextQuantity)
          .then(({ cartItems, livePrices: prices }) => {
            if (syncVersion !== cartSyncVersionRef.current) return
            applyServerState(cartItems, prices)
          })
          .catch(() => {
            if (syncVersion !== cartSyncVersionRef.current) return
            void syncFromServer()
          })
      }
    },
    [persistLocal, isAuthenticated, applyServerState, syncFromServer]
  )

  const clearCart = useCallback(() => {
    persistLocal([])
    setLivePrices({})

    if (isAuthenticated) {
      void syncClearCart().catch(() => {
        toast.error("Could not clear cart")
        void syncFromServer()
      })
    }
  }, [persistLocal, isAuthenticated, syncFromServer])

  const value = useMemo(
    () => ({
      items,
      lines,
      count: getCartCount(items),
      subtotal: getCartSubtotal(lines),
      isHydrated,
      isRefreshingPrices,
      addItem,
      removeItem,
      adjustQuantity,
      clearCart,
      refreshLivePrices,
    }),
    [
      items,
      lines,
      isHydrated,
      isRefreshingPrices,
      addItem,
      removeItem,
      adjustQuantity,
      clearCart,
      refreshLivePrices,
    ]
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error("useCart must be used within CartProvider")
  }
  return context
}
