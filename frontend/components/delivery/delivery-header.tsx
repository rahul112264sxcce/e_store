"use client";

import Link from "next/link";
import { signOut } from "next-auth/react";
import { Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

type DeliveryHeaderProps = {
  userLabel?: string | null;
};

export default function DeliveryHeader({ userLabel }: DeliveryHeaderProps) {
  return (
    <header className="border-b bg-background px-6 py-4">
      <div className="mx-auto flex max-w-6xl items-center justify-between">
        <Link href="/delivery" className="flex items-center gap-2 font-semibold">
          <Package className="h-5 w-5" />
          Delivery Portal
        </Link>
        <div className="flex items-center gap-3">
          {userLabel ? (
            <span className="text-sm text-muted-foreground">{userLabel}</span>
          ) : null}
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" size="sm">
                Sign out
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Sign out?</AlertDialogTitle>
                <AlertDialogDescription>
                  You&apos;ll be redirected to the login page.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => signOut({ callbackUrl: "/auth/login" })}
                >
                  Sign out
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </header>
  );
}
