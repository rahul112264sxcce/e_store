import { api } from "@/api-server/axios/axios"

export type ApiCartItem = {
  id: number
  product_id: number
  quantity: number
  snap_price: number
  live_price: number
  name: string
  image_url?: string | null
  stock_quantity: number
  is_active?: boolean
  category_name?: string
}

export type CartApiPayload = {
  cart: {
    id: number
    user_id: number
    created_at: string
    updated_at: string
  } | null
  items: ApiCartItem[]
}

export function mapApiCartItems(items: ApiCartItem[]): {
  cartItems: CartItem[]
  livePrices: Record<number, number>
} {
  const livePrices: Record<number, number> = {}
  const cartItems = items.map((item) => {
    livePrices[item.product_id] = item.live_price
    return {
      productId: item.product_id,
      name: item.name,
      snap_price: item.snap_price,
      imageUrl: item.image_url ?? null,
      quantity: item.quantity,
      stockQuantity: item.stock_quantity,
      isActive: item.is_active !== false,
    }
  })
  return { cartItems, livePrices }
}

export const getCart = async () => {
  const response = await api.get<AxiosCustomResponse<CartApiPayload>>("/cart")
  return response.data
}

export const addCartItem = async (payload: {
  product_id: number
  quantity?: number
}) => {
  const response = await api.post<AxiosCustomResponse<CartApiPayload>>(
    "/cart/items",
    payload
  )
  return response.data
}

export const updateCartItem = async (
  productId: number,
  quantity: number
) => {
  const response = await api.patch<AxiosCustomResponse<CartApiPayload>>(
    `/cart/items/${productId}`,
    { quantity }
  )
  return response.data
}

export const removeCartItemApi = async (productId: number) => {
  const response = await api.delete<AxiosCustomResponse<CartApiPayload>>(
    `/cart/items/${productId}`
  )
  return response.data
}

export const clearCartApi = async () => {
  const response = await api.delete<AxiosCustomResponse<CartApiPayload>>(
    "/cart"
  )
  return response.data
}

export const mergeCart = async (
  items: { product_id: number; quantity: number; snap_price?: number }[]
) => {
  const response = await api.post<AxiosCustomResponse<CartApiPayload>>(
    "/cart/merge",
    { items }
  )
  return response.data
}

export function applyCartApiResponse(data: CartApiPayload) {
  return mapApiCartItems(data.items)
}
