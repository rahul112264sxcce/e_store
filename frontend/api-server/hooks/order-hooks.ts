import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  UseQueryOptions,
} from "@tanstack/react-query";
import { AxiosError } from "axios";
import { notifyNotificationsChanged } from "@/lib/notification-sync";
import {
  createOrder,
  getAdminOrderDetail,
  getAdminOrders,
  getDeliveryOrderDetail,
  getDeliveryOrders,
  sendOrderConfirmation,
  updateAdminOrderStatus,
  updateDeliveryOrderStatus,
} from "../services/order-services";
import { refetchNotifications } from "./notification-hooks";

const adminOrdersKey = "admin-orders" as const;
const adminOrderDetailKey = "admin-order-detail" as const;
const deliveryOrdersKey = "delivery-orders" as const;
const deliveryOrderDetailKey = "delivery-order-detail" as const;

export interface AdminOrdersParams {
  page?: number;
  limit?: number;
}

export interface DeliveryOrdersParams {
  page?: number;
  limit?: number;
  status?: DeliveryOrdersStatusFilter;
}

export const useCreateOrder = () => {
  const queryClient = useQueryClient();
  return useMutation<
    AxiosCustomResponse<Order>,
    AxiosError<AxiosErrorResponse>,
    CreateOrderPayload
  >({
    mutationFn: createOrder,
    onSuccess: async () => {
      await refetchNotifications(queryClient);
      notifyNotificationsChanged();
    },
  });
};

export const useGetAdminOrders = (
  params?: AdminOrdersParams,
  options?: Omit<
    UseQueryOptions<
      AxiosCustomResponse<PaginatedAdminOrdersResponse>,
      AxiosError<AxiosErrorResponse>
    >,
    "queryKey" | "queryFn"
  >
) => {
  return useQuery({
    queryKey: [adminOrdersKey, params?.page, params?.limit],
    queryFn: () => getAdminOrders(params),
    placeholderData: keepPreviousData,
    ...options,
  });
};

export const useGetAdminOrderDetail = (
  orderId: number | null,
  enabled = true
) => {
  return useQuery({
    queryKey: [adminOrderDetailKey, orderId],
    queryFn: () => getAdminOrderDetail(orderId as number),
    enabled: enabled && orderId !== null,
  });
};

export const useUpdateAdminOrderStatus = () => {
  const queryClient = useQueryClient();
  return useMutation<
    AxiosCustomResponse<AdminOrderDetail>,
    AxiosError<AxiosErrorResponse>,
    { orderId: number; status: string }
  >({
    mutationFn: ({ orderId, status }) =>
    updateAdminOrderStatus(orderId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [adminOrdersKey] });
      queryClient.invalidateQueries({ queryKey: [adminOrderDetailKey] });
    },
  });
};

export const useDispatchOrder = () => {
  const queryClient = useQueryClient();

 return useMutation<
    AxiosCustomResponse<AdminOrderDetail>,
    AxiosError<AxiosErrorResponse>,
    number
  >({
    mutationFn: sendOrderConfirmation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [adminOrdersKey] });
      queryClient.invalidateQueries({ queryKey: [adminOrderDetailKey] });
    },
  });
};

export const useGetDeliveryOrders = (
  params?: DeliveryOrdersParams,
  options?: Omit<
    UseQueryOptions<
      AxiosCustomResponse<PaginatedDeliveryOrdersResponse>,
      AxiosError<AxiosErrorResponse>
    >,
    "queryKey" | "queryFn"
  >
) => {
  return useQuery({
    queryKey: [
      deliveryOrdersKey,
      params?.page,
      params?.limit,
      params?.status,
    ],
    queryFn: () => getDeliveryOrders(params),
    placeholderData: keepPreviousData,
    ...options,
  });
};

export const useGetDeliveryOrderDetail = (
  orderId: number | null,
  enabled = true
) => {
  return useQuery({
    queryKey: [deliveryOrderDetailKey, orderId],
    queryFn: () => getDeliveryOrderDetail(orderId as number),
    enabled: enabled && orderId !== null,
  });
};

export const useUpdateDeliveryOrderStatus = () => {
  const queryClient = useQueryClient();
  return useMutation<
    AxiosCustomResponse<AdminOrderDetail>,
    AxiosError<AxiosErrorResponse>,
    { orderId: number; payload: DeliveryUpdateStatusPayload }
  >({
    mutationFn: ({ orderId, payload }) =>
      updateDeliveryOrderStatus(orderId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [deliveryOrdersKey] });
      queryClient.invalidateQueries({ queryKey: [deliveryOrderDetailKey] });
    },
  });
};


