"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

import { getRedirectPathForRole } from "@/lib/auth-redirect";

export default function PostLoginPage() {
  const router = useRouter();
  const { data: session, status } = useSession();

  useEffect(() => {
    if (status === "loading") {
      return;
    }

    if (status === "unauthenticated") {
      router.replace("/auth/login");
      return;
    }

    const role = session?.user?.role;
    if (!role) {
      return;
    }

    router.replace(getRedirectPathForRole(role));
  }, [session?.user?.role, status, router]);

  return (
    <p className="text-center text-sm text-muted-foreground">
      Finishing sign in...
    </p>
  );
}
