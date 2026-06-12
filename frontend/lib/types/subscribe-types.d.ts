
export interface Subscriber {
  id: number;
  email: string;
  is_subscribed: boolean;
  created_at: string;
  updated_at: string;
}
 
export interface SubscribePayload {
  email: string;
}

export type SubscriberStatusFilter = "all" | "subscribed" | "unsubscribed";

export type PaginatedSubscribersResponse = {
  data: Subscriber[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
};