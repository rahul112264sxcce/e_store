import { Suspense } from "react";

import { getDeliveryOrdersServer } from "@/api-server/services/order-services";
import Loading from "@/components/common/loading";

import DeliveryOrdersList from "./delivery-orders-list";

const emptyDeliveryOrdersResponse: AxiosCustomResponse<PaginatedDeliveryOrdersResponse> =
  {
    success: false,
    message: "Failed to load delivery orders",
    data: {
      data: [],
      pagination: {
        page: 1,
        limit: 10,
        total: 0,
        total_pages: 1,
      },
    },
  };

export default async function DeliveryOrdersPage() {
  let orders: AxiosCustomResponse<PaginatedDeliveryOrdersResponse>;

  try {
    orders = await getDeliveryOrdersServer({ page: 1, limit: 10, status: "shipped" });
  } catch {
    orders = emptyDeliveryOrdersResponse;
  }

  return (
    <Suspense fallback={<Loading />}>
      <DeliveryOrdersList initialData={orders} />
    </Suspense>
  );
}
