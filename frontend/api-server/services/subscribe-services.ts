import {
  PaginatedSubscribersResponse,
  SubscribePayload,
  Subscriber,
  SubscriberStatusFilter,
} from "@/lib/types/subscribe-types";
import { api } from "../axios/axios";
import { getServerApi } from "../axios/server-api";

 
export const addSubscribe = async (payload: SubscribePayload) => {
  const response = await api.post<AxiosCustomResponse<Subscriber>>(
    "/subscribers/subscribe",
    payload
  );
  return response.data;
};

 
export const removeSubscribe = async (payload: SubscribePayload) => {
  const response = await api.post<AxiosCustomResponse<Subscriber>>(
    "/subscribers/unsubscribe",
    payload
  );
  return response.data;
};

export const getSubscribers = async (params?: object) => {
  const response = await api.get<
    AxiosCustomResponse<PaginatedSubscribersResponse>
  >("/subscribers", { params });
  return response.data;
};

export const getSubscribersServer = async (params?: object) => {
  const serverApi = await getServerApi();
  const response = await serverApi.get<
    AxiosCustomResponse<PaginatedSubscribersResponse>
  >("/subscribers", { params });
  return response.data;
};

export const getAllSubscribersForExport = async (params?: {
  search?: string;
  status?: SubscriberStatusFilter;
}) => {
  const allSubscribers: Subscriber[] = [];
  let page = 1;
  const limit = 100;

  while (true) {
    const response = await getSubscribers({
      page,
      limit,
      search: params?.search,
      status: params?.status === "all" ? undefined : params?.status,
    });

    if (!response.success) {
      break;
    }

    const batch = response.data?.data ?? [];
    allSubscribers.push(...batch);

    const totalPages = response.data?.pagination?.total_pages ?? 1;
    if (page >= totalPages) {
      break;
    }

    page += 1;
  }

  return allSubscribers;
};
