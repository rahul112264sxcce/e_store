import { api } from "@/api-server/axios/axios"

export const createRazorpayOrder = async (orderId: number) => {
  const response = await api.post<AxiosCustomResponse<RazorpayOrderResponse>>(
    "/payments/create-order",
    { order_id: orderId }
  )
  return response.data
}

export const verifyPayment = async (payload: {
  razorpay_order_id: string
  razorpay_payment_id: string
  razorpay_signature: string
}) => {
  const response = await api.post<AxiosCustomResponse<PaymentResponse>>(
    "/payments/verify",
    payload
  )
  return response.data
}

export const codPayment = async (orderId: number) => {
  const response = await api.post<AxiosCustomResponse<PaymentResponse>>(
    "/payments/cod",
    { order_id: orderId }
  )
  return response.data
}

export const getPaymentStatus = async (orderId: number) => {
  const response = await api.get<AxiosCustomResponse<PaymentResponse>>(
    `/payments/status/${orderId}`
  )
  return response.data
}
