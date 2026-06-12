import { useEffect } from "react";
import {
  QueryClient,
  useMutation,
  useQuery,
  useQueryClient,
  UseQueryOptions,
} from "@tanstack/react-query";
import { AxiosError } from "axios";
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../services/notification-services";
import { NotificationsResponse } from "@/lib/types/notification-types";
import { subscribeToNotificationsChanged } from "@/lib/notification-sync";

export const notificationsKey = "notifications" as const;

export function refetchNotifications(queryClient: QueryClient) {
  return queryClient.refetchQueries({ queryKey: [notificationsKey] });
}

export const useGetNotifications = (
  options?: Omit<
    UseQueryOptions<
      AxiosCustomResponse<NotificationsResponse>,
      AxiosError<AxiosErrorResponse>
    >,
    "queryKey" | "queryFn"
  >
) => {
  return useQuery({
    queryKey: [notificationsKey],
    queryFn: getNotifications,
    refetchOnWindowFocus: false,
    ...options,
  });
};

export const useNotificationSync = () => {
  const queryClient = useQueryClient();

  useEffect(() => {
    return subscribeToNotificationsChanged(() => {
      void refetchNotifications(queryClient);
    });
  }, [queryClient]);
};

export const useMarkNotificationRead = () => {
  const queryClient = useQueryClient();

  return useMutation<
    AxiosCustomResponse<null>,
    AxiosError<AxiosErrorResponse>,
    number
  >({
    mutationFn: markNotificationRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [notificationsKey] });
    },
  });
};

export const useMarkAllNotificationsRead = () => {
  const queryClient = useQueryClient();

  return useMutation<
    AxiosCustomResponse<null>,
    AxiosError<AxiosErrorResponse>,
    void
  >({
    mutationFn: markAllNotificationsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [notificationsKey] });
    },
  });
};
