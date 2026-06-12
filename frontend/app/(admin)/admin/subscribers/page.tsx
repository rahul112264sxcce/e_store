import { Suspense } from "react";
import { getSubscribersServer } from "@/api-server/services/subscribe-services";
import type { PaginatedSubscribersResponse } from "@/lib/types/subscribe-types";
import SubscribersList from "./subscribers-list";
import Loading from "@/components/common/loading";

const emptySubscribersResponse: AxiosCustomResponse<PaginatedSubscribersResponse> =
  {
    success: false,
    message: "Failed to load subscribers",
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

export default async function AdminSubscribersPage() {
  let subscribers: AxiosCustomResponse<PaginatedSubscribersResponse>;
  try {
    subscribers = await getSubscribersServer({ page: 1, limit: 10 });
  } catch {
    subscribers = emptySubscribersResponse;
  }

  return (
    <Suspense fallback={<Loading />}>
      <SubscribersList initialData={subscribers} />
    </Suspense>
  );
}
