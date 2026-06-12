import { api } from "@/api-server/axios/axios"

export const createAddress = async (payload: CreateAddressPayload) => {
  const response = await api.post<AxiosCustomResponse<Address>>(
    "/orders/address",
    payload
  )
  return response.data
}

export const getAddresses = async () => {
  const response = await api.get<AxiosCustomResponse<Address[]>>(
    "/orders/address"
  )
  return response.data
}

export const updateAddress = async (
  addressId: number,
  payload: UpdateAddressPayload
) => {
  const response = await api.patch<AxiosCustomResponse<Address>>(
    `/orders/address/${addressId}`,
    payload
  )
  return response.data
}

export const deleteAddress = async (addressId: number) => {
  const response = await api.delete<AxiosCustomResponse<{ message: string }>>(
    `/orders/address/${addressId}`
  )
  return response.data
}

export const createOrder = async (payload: CreateOrderPayload) => {
  const response = await api.post<AxiosCustomResponse<Order>>(
    "/orders/create",
    payload
  )
  return response.data
}

export const getUserOrders = async () => {
  const response = await api.get<AxiosCustomResponse<Order[]>>("/orders")
  return response.data
}

export const getOrderDetail = async (orderId: number) => {
  const response = await api.get<AxiosCustomResponse<Order>>(
    `/orders/${orderId}`
  )
  return response.data
}

export const getAdminOrders = async (params?: {
  page?: number
  limit?: number
}) => {
  const response = await api.get<
    AxiosCustomResponse<PaginatedAdminOrdersResponse>
  >("/orders/admin/all", { params })
  return response.data
}

export const getAdminOrdersServer = async (params?: {
  page?: number
  limit?: number
}) => {
  const { getServerApi } = await import("@/api-server/axios/server-api")
  const serverApi = await getServerApi()
  const response = await serverApi.get<
    AxiosCustomResponse<PaginatedAdminOrdersResponse>
  >("/orders/admin/all", { params })
  return response.data
}

export const getAdminOrderDetail = async (orderId: number) => {
  const response = await api.get<AxiosCustomResponse<AdminOrderDetail>>(
    `/orders/admin/${orderId}`
  )
  return response.data
}

export const sendOrderConfirmation = async (orderId: number) => {
  const response = await api.post<AxiosCustomResponse<AdminOrderDetail>>(
    `/orders/${orderId}/send-confirmation`
  )
  return response.data
}

export const updateAdminOrderStatus = async (
  orderId: number,
  status: string
) => {
  const response = await api.patch<AxiosCustomResponse<AdminOrderDetail>>(
    `/orders/${orderId}/status`,
    { status }
  )
  return response.data
}

export const getDeliveryOrders = async (params?: {
  page?: number
  limit?: number
  status?: DeliveryOrdersStatusFilter
}) => {
  const response = await api.get<
    AxiosCustomResponse<PaginatedDeliveryOrdersResponse>
  >("/orders/delivery", { params })
  return response.data
}

export const getDeliveryOrdersServer = async (params?: {
  page?: number
  limit?: number
  status?: DeliveryOrdersStatusFilter
}) => {
  const { getServerApi } = await import("@/api-server/axios/server-api")
  const serverApi = await getServerApi()
  const response = await serverApi.get<
    AxiosCustomResponse<PaginatedDeliveryOrdersResponse>
  >("/orders/delivery", { params })
  return response.data
}

export const getDeliveryOrderDetail = async (orderId: number) => {
  const response = await api.get<AxiosCustomResponse<AdminOrderDetail>>(
    `/orders/delivery/${orderId}`
  )
  return response.data
}

export const updateDeliveryOrderStatus = async (
  orderId: number,
  payload: DeliveryUpdateStatusPayload
) => {
  const response = await api.patch<AxiosCustomResponse<AdminOrderDetail>>(
    `/orders/${orderId}/delivery-status`,
    payload
  )
  return response.data
}
