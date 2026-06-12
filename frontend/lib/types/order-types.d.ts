type Address = {
  id: number
  user_id: number
  full_name: string
  phone_number: string
  address_line1: string
  address_line2?: string | null
  city: string
  state: string
  pincode: string
  country: string
  is_default: boolean
  created_at?: string
  updated_at?: string
}

type CreateAddressPayload = {
  full_name: string
  phone_number: string
  address_line1: string
  address_line2?: string | null
  city: string
  state: string
  pincode: string
  country?: string
  is_default?: boolean
}

type UpdateAddressPayload = Partial<CreateAddressPayload>

type OrderItemResponse = {
  id: number
  product_id: number
  product_name: string
  quantity: number
  snap_price: number
  total_price: number
  created_at?: string
}

type Order = {
  id: number
  user_id: number
  address_id: number
  order_number: string
  status: string
  total_amount: number
  payment_method: string
  notes?: string | null
  created_at?: string
  updated_at?: string
  items: OrderItemResponse[]
}

type CreateOrderPayload = {
  address_id: number
  payment_method: "razorpay" | "cod"
  notes?: string | null
}

type RazorpayOrderResponse = {
  razorpay_order_id: string
  amount: number
  currency: string
}

type PaymentResponse = {
  id: number
  order_id: number
  amount: number
  payment_method: string
  status: string
  razorpay_order_id?: string | null
  razorpay_payment_id?: string | null
  transaction_id?: string | null
  created_at?: string
  updated_at?: string
}

type AdminOrderListItem = {
  id: number
  order_number: string
  customer_name: string
  total_amount: number
  payment_status: string
  order_status: string
  status: string
  created_at?: string
}

type AdminOrderDetail = Order & {
  customer_name: string
  email: string
  phone_number: string
  delivery_address: string
  payment_status: string
  order_status: string
  cancellation_proof_url?: string | null
  cancellation_proof_type?: "call_log" | "whatsapp" | null
  cancelled_by_user_id?: number | null
  cancelled_at?: string | null
}

type DeliveryOrderListItem = AdminOrderListItem & {
  phone_number?: string
  delivery_address?: string
  cancellation_proof_url?: string | null
  cancellation_proof_type?: "call_log" | "whatsapp" | null
  cancelled_by_user_id?: number | null
  cancelled_at?: string | null
}

type DeliveryUpdateStatusPayload = {
  status: "delivered" | "cancelled"
  proof_url?: string
  proof_type?: "call_log" | "whatsapp"
  notes?: string
}

type DeliveryOrdersStatusFilter = "shipped" | "delivered" | "cancelled"

type PaginatedAdminOrdersResponse = {
  data: AdminOrderListItem[]
  pagination: {
    page: number
    limit: number
    total: number
    total_pages: number
  }
}

type PaginatedDeliveryOrdersResponse = {
  data: DeliveryOrderListItem[]
  pagination: {
    page: number
    limit: number
    total: number
    total_pages: number
  }
}
