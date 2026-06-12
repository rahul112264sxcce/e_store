"use client";

import { useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useEffect } from "react";
import AdminHeader from "@/components/admin/admin-header";
import { ThemeProvider } from "@/components/admin/theme-provider";
import { AppSidebar } from "@/components/shadcn-space/blocks/sidebar-06/app-sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";

export default function AdminShell({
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
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <AdminLayoutContent session={session} status={status}>
        {children}
      </AdminLayoutContent>
    </ThemeProvider>
  );
}

function AdminLayoutContent({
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

    if (role !== "admin" && role !== "super_admin") {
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

  if (session.user.role !== "admin" && session.user.role !== "super_admin") {
    return null;
  }

  return (
    <SidebarProvider
      className="min-w-0 p-4 bg-muted"
      style={{ "--sidebar-width": "300px" } as React.CSSProperties}
    >
      <AppSidebar />
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <AdminHeader />
        <main className="min-w-0 flex-1 overflow-x-hidden rounded-xl bg-background">
          {children}
        </main>
      </div>
    </SidebarProvider>
  );
}
