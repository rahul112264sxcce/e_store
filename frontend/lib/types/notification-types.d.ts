export type NotificationType = "order" | "subscriber";

export interface Notification {
  id: number;
  message: string;
  type: NotificationType;
  reference_id: number | null;
  created_at: string;
}

export interface NotificationsResponse {
  notifications: Notification[];
  unread_count: number;
}
