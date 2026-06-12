import { api } from "@/api-server/axios/axios";
import { NotificationsResponse } from "@/lib/types/notification-types";

export const getNotifications = async () => {
  const response = await api.get<AxiosCustomResponse<NotificationsResponse>>(
    "/notifications"
  );
  return response.data;
};

export const markNotificationRead = async (notificationId: number) => {
  const response = await api.put<AxiosCustomResponse<null>>(
    `/notifications/${notificationId}/read`
  );
  return response.data;
};

export const markAllNotificationsRead = async () => {
  const response = await api.put<AxiosCustomResponse<null>>(
    "/notifications/read-all"
  );
  return response.data;
};
