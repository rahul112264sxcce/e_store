"use client"

import { useSession } from "next-auth/react";
import AvatarMenu from "@/components/common/avatar-menu";
import { ModeToggle } from "@/components/admin/light-dark";
import NotificationSheet from "@/components/admin/notification-sheet";
import { SidebarTrigger } from "@/components/ui/sidebar";

export default function AdminHeader() {
  const { data: session } = useSession();
  const firstName = session?.user?.firstName;
  const lastName = session?.user?.lastName;
  const name = session?.user?.name;
  const email = session?.user?.email;

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-2 rounded-xl bg-background px-4 shadow-sm">
      <SidebarTrigger className="cursor-pointer" />
      <ul className="flex items-center gap-4">
        <li>
          <NotificationSheet />
        </li>
        <li>
          <ModeToggle />
        </li>
        <li>
          <AvatarMenu
            avatarSrc={session?.user?.image || "/dummy_profile.avif"}
            avatarFallback={
              firstName || lastName
                ? `${firstName?.[0] ?? ""}${lastName?.[0] ?? ""}`
                : name?.split(" ").map((n) => n[0]).join("") || email?.[0]
            }
            firstName={firstName}
            lastName={lastName}
            userName={name || email || "Account"}
          />
        </li>
      </ul>
    </header>
  );
}
