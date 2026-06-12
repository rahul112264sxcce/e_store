"use client";

import { useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useEffect } from "react";

import DeliveryHeader from "@/components/delivery/delivery-header";

export default function DeliveryShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, status } = useSession();

  useEffect(() => {
    if (
      session?.error === "RefreshAccessTokenError" ||
      session?.error === "JwtCallbackError" ||
      session?.error === "SessionCallbackError"
    ) {
      signOut({ callbackUrl: "/auth/login" });
    }
  }, [session?.error]);

  return (
    <DeliveryLayoutContent session={session} status={status}>
      {children}
    </DeliveryLayoutContent>
  );
}

function DeliveryLayoutContent({
  children,
  session,
  status,
}: {
  children: React.ReactNode;
  session: ReturnType<typeof useSession>["data"];
  status: ReturnType<typeof useSession>["status"];
}) {
  const router = useRouter();

  useEffect(() => {
    if (status === "loading") {
      return;
    }

    if (!session) {
      router.replace("/auth/login");
      return;
    }

    const role = session.user?.role;
    if (!role) {
      return;
    }

    if (role !== "delivery_agent") {
      router.replace("/");
    }
  }, [session, status, router]);

  if (status === "loading" || !session?.user?.role) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-foreground">
        Loading...
      </div>
    );
  }

  if (session.user.role !== "delivery_agent") {
    return null;
  }

  return (
    <div className="min-h-screen bg-muted">
      <DeliveryHeader
        userLabel={session.user?.name || session.user?.email}
      />
      <main className="mx-auto max-w-6xl">{children}</main>
    </div>
  );
}
