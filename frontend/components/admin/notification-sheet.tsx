"use client";

import { useState } from "react";
import { Bell, Loader2 } from "lucide-react";

import { useQueryClient } from "@tanstack/react-query";
import {
  refetchNotifications,
  useGetNotifications,
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotificationSync,
} from "@/api-server/hooks/notification-hooks";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

function formatNotificationDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return date.toLocaleString();
}

export default function NotificationSheet() {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  useNotificationSync();
  const { data, isLoading, isFetching } = useGetNotifications();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  const notifications = data?.success ? data.data?.notifications ?? [] : [];
  const unreadCount = data?.success ? data.data?.unread_count ?? 0 : 0;

  const handleDismiss = (notificationId: number) => {
    markRead.mutate(notificationId);
  };

  const handleDismissAll = () => {
    if (notifications.length === 0) {
      return;
    }
    markAllRead.mutate();
  };

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className="relative cursor-pointer"
        onClick={() => {
          setOpen(true);
          void refetchNotifications(queryClient);
        }}
        aria-label={
          unreadCount > 0
            ? `Notifications, ${unreadCount} unread`
            : "Notifications"
        }
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-medium text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </Button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="rounded-l-4xl">
          <SheetHeader className="border-radius-4xl">
            <SheetTitle>Notifications</SheetTitle>
            <SheetDescription>
              {unreadCount > 0
                ? `${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}`
                : "You are all caught up."}
            </SheetDescription>
          </SheetHeader>

          <div className="mt-6 space-y-4 p-3.5">
            {isLoading ? (
              <div className="flex items-center justify-center py-8 text-muted-foreground">
                <Loader2 className="h-5 w-5 animate-spin" />
              </div>
            ) : notifications.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No new notifications.
              </p>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  className="rounded-lg border p-4"
                >
                  <h3 className="font-medium">{notification.message}</h3>
                  <p className="mt-1 text-muted-foreground text-xs">
                    {formatNotificationDate(notification.created_at)}
                  </p>
                  <div className="mt-3 flex items-center justify-end">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={
                        markRead.isPending &&
                        markRead.variables === notification.id
                      }
                      onClick={() => handleDismiss(notification.id)}
                    >
                      {markRead.isPending &&
                      markRead.variables === notification.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        "Dismiss"
                      )}
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="mt-6 space-y-2 px-3">
            {notifications.length > 0 && (
              <Button
                variant="secondary"
                className="w-full"
                disabled={markAllRead.isPending || isFetching}
                onClick={handleDismissAll}
              >
                {markAllRead.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Dismiss all"
                )}
              </Button>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
