"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import Link from "next/link";

import AccountSettingsDialog from "@/components/auth/account-settings-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface AvatarMenuProps {
  className?: string;
  avatarSrc?: string;
  avatarFallback?: string;
  firstName?: string;
  lastName?: string;
  userName?: string;
}

export default function AvatarMenu({
  className = "",
  avatarSrc = "/dummy_profile.avif",
  avatarFallback = "CN",
  firstName = "",
  lastName = "",
}: AvatarMenuProps) {
  const [open, setOpen] = useState(false);
  const [settingsDialogOpen, setSettingsDialogOpen] = useState(false);
  const displayName = `${firstName} ${lastName}`.trim();

  const handleLogout = async () => {
    await signOut({ callbackUrl: "/" });
  };

  return (
    <>
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger asChild className={className}>
          <Avatar className="cursor-pointer">
            <AvatarImage src={avatarSrc} alt={avatarFallback} />
            <AvatarFallback>{avatarFallback}</AvatarFallback>
          </Avatar>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-44" align="end">
          <DropdownMenuLabel>{displayName}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem asChild>
              <Link href="/orders">My Orders</Link>
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() => {
                setOpen(false);
                setSettingsDialogOpen(true);
              }}
            >
              Account settings
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="cursor-pointer text-red-500 focus:text-red-500"
            onClick={handleLogout}
          >
            Log out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AccountSettingsDialog
        open={settingsDialogOpen}
        onOpenChange={setSettingsDialogOpen}
        currentImageUrl={avatarSrc}
        avatarFallback={avatarFallback}
      />
    </>
  );
}
