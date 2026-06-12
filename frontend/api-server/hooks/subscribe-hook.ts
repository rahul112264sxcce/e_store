import {
    keepPreviousData,
    useMutation,
    useQuery,
    useQueryClient,
    UseQueryOptions,
} from "@tanstack/react-query";
import { AxiosError } from "axios";
import { addSubscribe, getSubscribers, removeSubscribe, } from "../services/subscribe-services";
import {
    PaginatedSubscribersResponse,
    Subscriber,
    SubscriberStatusFilter,
    SubscribePayload,
} from "@/lib/types/subscribe-types";


const subscriberKey = "subscribers" as const;

export interface SubscriberPaginationParams {
    page?: number;
    limit?: number;
    search?: string;
    status?: SubscriberStatusFilter;
}

export const useGetSubscribers = (
    params?: SubscriberPaginationParams,
    options?: Omit<
        UseQueryOptions<
            AxiosCustomResponse<PaginatedSubscribersResponse>,
            AxiosError<AxiosErrorResponse>
        >,
        "queryKey" | "queryFn"
    >
) => {
    return useQuery({
        queryKey: [
            subscriberKey,
            params?.page,
            params?.limit,
            params?.search,
            params?.status,
        ],
        queryFn: () => getSubscribers(params),
        refetchOnWindowFocus: false,
        placeholderData: keepPreviousData,
        ...options,
    });
};

export const useAddSubscribe = () => {
    const queryClient = useQueryClient();
    return useMutation<
        AxiosCustomResponse<Subscriber>,
        AxiosError<AxiosErrorResponse>,
        SubscribePayload
    >({
        mutationFn: (payload) => addSubscribe(payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [subscriberKey] });
        },
    });
};

export const useRemoveSubscribe = () => {
    const queryClient = useQueryClient();
    return useMutation<
        AxiosCustomResponse<Subscriber>,
        AxiosError<AxiosErrorResponse>,
        SubscribePayload
    >({
        mutationFn: (payload) => removeSubscribe(payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [subscriberKey] });
        },
    });
};