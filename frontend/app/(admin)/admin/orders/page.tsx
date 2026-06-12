import { Suspense } from "react";

import { getAdminOrdersServer } from "@/api-server/services/order-services";
import Loading from "@/components/common/loading";

import OrdersList from "@/app/(admin)/admin/orders/orders-list";

const emptyOrdersResponse: AxiosCustomResponse<PaginatedAdminOrdersResponse> = {
  success: false,
  message: "Failed to load orders",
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

export default async function AdminOrdersPage() {
  let orders: AxiosCustomResponse<PaginatedAdminOrdersResponse>;

  try {
    orders = await getAdminOrdersServer({ page: 1, limit: 10 });
  } catch {
    orders = emptyOrdersResponse;
  }

  return (
    <Suspense fallback={<Loading />}>
      <OrdersList initialData={orders} />
    </Suspense>
  );
}
