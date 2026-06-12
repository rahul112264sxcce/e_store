"use client";

import { useState } from "react";
import { AxiosError } from "axios";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useUpdateUserRole } from "@/api-server/hooks/user-hooks";

const ASSIGNABLE_ROLE_OPTIONS: { value: UserRole; label: string }[] = [
  { value: "customer", label: "Customer" },
  { value: "staff", label: "Staff" },
  { value: "delivery_agent", label: "Delivery Agent" },
  { value: "admin", label: "Admin" },
];

type UserRoleDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: AdminUser | null;
  onSuccess?: (message: string) => void;
};

function RoleForm({
  user,
  onClose,
  onSuccess,
}: {
  user: AdminUser;
  onClose: () => void;
  onSuccess?: (message: string) => void;
}) {
  const defaultRole = ASSIGNABLE_ROLE_OPTIONS.some(
    (option) => option.value === user.role
  )
    ? user.role
    : ASSIGNABLE_ROLE_OPTIONS[0]?.value ?? "customer";

  const [selectedRole, setSelectedRole] = useState<UserRole>(defaultRole);
  const [errorMessage, setErrorMessage] = useState<string>();
  const updateRoleMutation = useUpdateUserRole();

  const fullName = [user.first_name, user.last_name].filter(Boolean).join(" ");

  const handleSave = async () => {
    if (selectedRole === user.role) {
      setErrorMessage("Selected role is the same as the current role");
      return;
    }

    try {
      await updateRoleMutation.mutateAsync({
        userId: user.id,
        payload: { role: selectedRole },
      });

      onSuccess?.(`Role updated for ${fullName || user.email}`);
      onClose();
    } catch (error: unknown) {
      const message =
        error instanceof AxiosError
          ? (error.response?.data as AxiosErrorResponse | undefined)?.message
          : undefined;

      setErrorMessage(message || "Failed to update user role");
    }
  };

  return (
    <>
      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">Current role</p>
        <p className="text-sm font-medium capitalize">
          {user.role.replace("_", " ")}
        </p>
      </div>

      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">New role</p>
        <Select
          value={selectedRole}
          onValueChange={(value) => {
            setSelectedRole(value as UserRole);
            setErrorMessage(undefined);
          }}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select role" />
          </SelectTrigger>
          <SelectContent>
            {ASSIGNABLE_ROLE_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {errorMessage && <p className="text-sm text-red-500">{errorMessage}</p>}

      <DialogFooter>
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={handleSave} disabled={updateRoleMutation.isPending}>
          Save Role
        </Button>
      </DialogFooter>
    </>
  );
}

export default function UserRoleDialog({
  open,
  onOpenChange,
  user,
  onSuccess,
}: UserRoleDialogProps) {
  const fullName = user
    ? [user.first_name, user.last_name].filter(Boolean).join(" ")
    : "";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Change User Role</DialogTitle>
          <DialogDescription>
            Update role for {fullName || user?.email}
          </DialogDescription>
        </DialogHeader>

        {user && (
          <RoleForm
            key={user.id}
            user={user}
            onClose={() => onOpenChange(false)}
            onSuccess={onSuccess}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
