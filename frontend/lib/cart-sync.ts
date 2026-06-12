import {
  addCartItem,
  applyCartApiResponse,
  clearCartApi,
  getCart,
  mergeCart,
  removeCartItemApi,
  updateCartItem,
} from "@/api-server/services/cart-services"
import { loadCartFromCookie } from "@/lib/cart"

export function isCookieAlreadyInServer(
  cookieItems: CartItem[],
  serverItems: CartItem[]
) {
  if (cookieItems.length === 0) {
    return true
  }

  if (serverItems.length === 0) {
    return false
  }

  return cookieItems.every((cookieItem) => {
    const serverItem = serverItems.find(
      (item) => item.productId === cookieItem.productId
    )
    return (
      serverItem !== undefined &&
      serverItem.quantity >= cookieItem.quantity
    )
  })
}

export async function fetchAndApplyServerCart() {
  const response = await getCart()
  return applyCartApiResponse(response.data)
}

export async function mergeCookieCartToServer() {
  const cookieItems = loadCartFromCookie()
  if (cookieItems.length === 0) {
    return fetchAndApplyServerCart()
  }

  const response = await mergeCart(
    cookieItems.map((item) => ({
      product_id: item.productId,
      quantity: item.quantity,
      snap_price: item.snap_price,
    }))
  )
  return applyCartApiResponse(response.data)
}

export async function syncAddCartItem(
  productId: number,
  quantity: number
) {
  const response = await addCartItem({
    product_id: productId,
    quantity,
  })
  return applyCartApiResponse(response.data)
}

export async function syncUpdateCartItem(
  productId: number,
  quantity: number
) {
  const response = await updateCartItem(productId, quantity)
  return applyCartApiResponse(response.data)
}

export async function syncRemoveCartItem(productId: number) {
  const response = await removeCartItemApi(productId)
  return applyCartApiResponse(response.data)
}

export async function syncClearCart() {
  const response = await clearCartApi()
  return applyCartApiResponse(response.data)
}
