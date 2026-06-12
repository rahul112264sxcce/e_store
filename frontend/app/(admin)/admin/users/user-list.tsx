"use client";

import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { useGetUsers } from "@/api-server/hooks/user-hooks";
import ApiStatusMessage from "@/components/common/api-status-message";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { ScrollArea } from "@/components/ui/scroll-area";
import UserRoleDialog from "./user-role-dialog";

function formatRole(role: string) {
  return role.replace("_", " ");
}

function getRoleBadgeClass(role: string) {
  switch (role) {
    case "super_admin":
      return "bg-purple-100 text-purple-700";
    case "admin":
      return "bg-blue-100 text-blue-700";
    case "staff":
      return "bg-amber-100 text-amber-700";
    case "delivery_agent":
      return "bg-teal-100 text-teal-700";
    default:
      return "bg-muted text-muted-foreground";
  }
}

export default function UserList({
  initialData,
}: {
  initialData: AxiosCustomResponse<PaginatedUsersResponse>;
}) {
  const { data: session } = useSession();
  const [statusMessage, setStatusMessage] = useState<string>();
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [isHydrated, setIsHydrated] = useState(false);
  const [roleDialogOpen, setRoleDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [role, setRole] = useState("all");

  useLayoutEffect(() => {
    setIsHydrated(true);
  }, []);

  useLayoutEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setCurrentPage(1);
    }, 300);

    return () => clearTimeout(timer);
  }, [search]);

  const { data, isLoading, isError, error } = useGetUsers(
    isHydrated
      ? {
        page: currentPage,
        limit: rowsPerPage,
        search: debouncedSearch || undefined,
        role: role === "all" ? undefined : role,
      }
      : undefined,
    { initialData }
  );

  const users = data?.data?.data ?? [];
  const paginationInfo = data?.data?.pagination;
  const totalPages = paginationInfo?.total_pages ?? 1;
  const totalCount = paginationInfo?.total ?? 0;
  const currentUserId = session?.user?.id;
  const ROLE_OPTIONS = [
    { label: "All Roles", value: "all" },
    { label: "Admin", value: "admin" },
    { label: "Super Admin", value: "super_admin" },
    { label: "Staff", value: "staff" },
    { label: "Delivery Agent", value: "delivery_agent" },
    { label: "Customer", value: "customer" },
  ];
  const rowsPerPageOptions = useMemo(() => {
    const maxOption = Math.max(10, Math.ceil(totalCount / 10) * 10);
    return Array.from({ length: maxOption / 10 }, (_, i) => (i + 1) * 10);
  }, [totalCount]);

  useEffect(() => {
    if (!error) return;
    toast.error(error?.response?.data?.message || "Failed to load users", {
      id: "users-fetch-error",
    });
  }, [error]);

  useEffect(() => {
    if (data?.success === false) {
      toast.error(data.message);
    }
  }, [data?.success, data?.message]);

  const handleChangeRole = (user: AdminUser) => {
    setSelectedUser(user);
    setRoleDialogOpen(true);
  };

  const renderTableBody = () => {
    if (isLoading) {
      return (
        <TableRow>
          <TableCell colSpan={6} className="text-center">
            Loading...
          </TableCell>
        </TableRow>
      );
    }

    if (users.length === 0) {
      return (
        <TableRow>
          <TableCell colSpan={6} className="text-center">
            No users found
          </TableCell>
        </TableRow>
      );
    }

    return users.map((user: AdminUser, index: number) => {
      const fullName = [user.first_name, user.last_name].filter(Boolean).join(" ");
      const isSelf = currentUserId === String(user.id);
      const isSuperAdmin = user.role === "super_admin";
      const canChangeRole = !isSelf && !isSuperAdmin;

      return (
        <TableRow className="hover:bg-muted/50 p-0" key={user.id}>
          <TableCell>{(currentPage - 1) * rowsPerPage + index + 1}</TableCell>
          <TableCell>{fullName || "—"}</TableCell>
          <TableCell>{user.email}</TableCell>
          <TableCell>
            <span
              className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize ${getRoleBadgeClass(user.role)}`}
            >
              {formatRole(user.role)}
            </span>
          </TableCell>

          <TableCell>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className="flex items-center justify-center py-0 px-3"
                  disabled={!canChangeRole}
                >
                  <span>...</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-40" align="center">
                <DropdownMenuGroup>
                  <DropdownMenuItem
                    disabled={!canChangeRole}
                    onClick={() => {
                      if (canChangeRole) {
                        handleChangeRole(user);
                      }
                    }}
                  >
                    Change role
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
            {/* {isSelf && (
              <p className="mt-1 text-xs text-muted-foreground">You</p>
            )} */}
          </TableCell>
        </TableRow>
      );
    });
  };

  const tableHeader = (
    <TableHeader className="sticky top-0 bg-background">
      <TableRow>
        <TableHead>id</TableHead>
        <TableHead>Name</TableHead>
        <TableHead>Email</TableHead>
        <TableHead>Role</TableHead>
        <TableHead>Actions</TableHead>
      </TableRow>
    </TableHeader>
  );
  return (
    <div className="space-y-5 p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-5">
          <h1 className="text-2xl font-bold">Users</h1>
          <Select
            value={role}
            onValueChange={(value) => {
              setRole(value);
              setCurrentPage(1);
            }}
          >
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {ROLE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by name or email"
          className="max-w-sm"
        />
      </div>
      <ApiStatusMessage message={statusMessage} />
      <UserRoleDialog
        open={roleDialogOpen}
        onOpenChange={setRoleDialogOpen}
        user={selectedUser}
        onSuccess={(message) => setStatusMessage(message)}
      />
      <div className="rounded-md border">
        {totalPages > 1 ? (
          <ScrollArea className="w-full h-96">
            <Table className="[&_td]:py-1 [&_th]:py-1 w-full">
              {tableHeader}
              <TableBody>{renderTableBody()}</TableBody>
            </Table>
          </ScrollArea>
        ) : (
          <Table className="[&_td]:py-1 [&_th]:py-1">
            {tableHeader}
            <TableBody>{renderTableBody()}</TableBody>
          </Table>
        )}
      </div>
      <div className="flex items-end w-full justify-between">
        <p className="text-sm text-muted-foreground">
          Showing{" "}
          {totalCount === 0 ? 0 : (currentPage - 1) * rowsPerPage + 1} to{" "}
          {Math.min(currentPage * rowsPerPage, totalCount)} of {totalCount}
        </p>
        <Field orientation="horizontal" className="w-fit">
          <FieldLabel htmlFor="select-rows-per-page">Rows per page</FieldLabel>
          <Select
            value={String(rowsPerPage)}
            onValueChange={(value) => {
              setRowsPerPage(Number(value));
              setCurrentPage(1);
            }}
          >
            <SelectTrigger className="w-20" id="select-rows-per-page">
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="start">
              <SelectGroup>
                {rowsPerPageOptions.map((option) => (
                  <SelectItem key={option} value={String(option)}>
                    {option}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>
      </div>
      {totalPages > 1 && (
        <div className="flex justify-center">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                  className={
                    currentPage === 1
                      ? "pointer-events-none opacity-50"
                      : "cursor-pointer"
                  }
                />
              </PaginationItem>

              {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                (page) => (
                  <PaginationItem key={page}>
                    <PaginationLink
                      onClick={() => setCurrentPage(page)}
                      isActive={page === currentPage}
                      className="cursor-pointer"
                    >
                      {page}
                    </PaginationLink>
                  </PaginationItem>
                )
              )}
              <PaginationItem>
                <PaginationNext
                  onClick={() =>
                    setCurrentPage((page) => Math.min(totalPages, page + 1))
                  }
                  className={
                    currentPage === totalPages
                      ? "pointer-events-none opacity-50"
                      : "cursor-pointer"
                  }
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}
    </div>
  );
}
