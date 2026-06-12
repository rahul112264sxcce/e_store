"use client";

import { useForm } from "@tanstack/react-form";
import { useLayoutEffect, useMemo, useState } from "react";

import { useGetSubscribers } from "@/api-server/hooks/subscribe-hook";
import ApiErrorAlert from "@/components/common/api-error-alert";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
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
import type {
  PaginatedSubscribersResponse,
  Subscriber,
  SubscriberStatusFilter,
} from "@/lib/types/subscribe-types";

import ExportCSV from "./subscribers-export-csv";

const STATUS_FILTERS: { value: SubscriberStatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "subscribed", label: "Subscribed" },
  { value: "unsubscribed", label: "Unsubscribed" },
];

const TABLE_COLUMN_COUNT = 4;

function formatSubscriberDate(value: string) {
  return new Date(value).toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function getStatusBadgeClass(subscriber: Subscriber) {
  return subscriber.is_subscribed
    ? "bg-green-100 text-green-700"
    : "bg-red-100 text-red-700";
}

function getSubscriberStatus(subscriber: Subscriber) {
  return subscriber.is_subscribed ? "Subscribed" : "Unsubscribed";
}

export default function SubscribersList({
  initialData,
}: {
  initialData: AxiosCustomResponse<PaginatedSubscribersResponse>;
}) {
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<SubscriberStatusFilter>("all");
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [isHydrated, setIsHydrated] = useState(false);

  const form = useForm({
    defaultValues: {
      search: "",
    },
  });

  useLayoutEffect(() => {
    setIsHydrated(true);
  }, []);

  const { data, isPending, isFetching, isError, error } = useGetSubscribers(
    isHydrated
      ? {
          page: currentPage,
          limit: rowsPerPage,
          search: debouncedSearch || undefined,
          status: statusFilter === "all" ? undefined : statusFilter,
        }
      : undefined,
    { initialData }
  );

  const subscribers = data?.data?.data ?? [];
  const paginationInfo = data?.data?.pagination;
  const totalPages = paginationInfo?.total_pages ?? 1;
  const totalCount = paginationInfo?.total ?? 0;

  const rowsPerPageOptions = useMemo(() => {
    const maxOption = Math.max(10, Math.ceil(totalCount / 10) * 10);
    return Array.from({ length: maxOption / 10 }, (_, i) => (i + 1) * 10);
  }, [totalCount]);

  useLayoutEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const showInitialLoading = isPending && subscribers.length === 0;

  const renderTableBody = () => {
    if (showInitialLoading) {
      return (
        <TableRow>
          <TableCell colSpan={TABLE_COLUMN_COUNT} className="text-center">
            Loading...
          </TableCell>
        </TableRow>
      );
    }

    if (subscribers.length === 0) {
      return (
        <TableRow>
          <TableCell colSpan={TABLE_COLUMN_COUNT} className="text-center">
            No subscribers found
          </TableCell>
        </TableRow>
      );
    }

    return subscribers.map((subscriber, index) => (
      <TableRow key={subscriber.id} className="hover:bg-muted/50">
        <TableCell>{(currentPage - 1) * rowsPerPage + index + 1}</TableCell>
        <TableCell>{subscriber.email}</TableCell>
        <TableCell>
          <span
            className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${getStatusBadgeClass(subscriber)}`}
          >
            {getSubscriberStatus(subscriber)}
          </span>
        </TableCell>
        <TableCell>{formatSubscriberDate(subscriber.created_at)}</TableCell>
      </TableRow>
    ));
  };

  return (
    <div className="space-y-5 p-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Subscribers</h1>
        <div className="flex items-center gap-5">
          <form.Field
            name="search"
            listeners={{
              onChangeDebounceMs: 300,
              onChange: ({ value }) => {
                setDebouncedSearch(String(value).trim());
                setCurrentPage(1);
              },
            }}
          >
            {(field) => (
              <Field orientation="horizontal" className="w-fit">
                <Input
                  id="subscriber-search"
                  type="search"
                  placeholder="Search email..."
                  value={field.state.value}
                  onChange={(event) => field.handleChange(event.target.value)}
                  className="w-xs"
                />
              </Field>
            )}
          </form.Field>
          <ExportCSV
            search={debouncedSearch || undefined}
            statusFilter={statusFilter}
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        {STATUS_FILTERS.map((filter) => (
          <Button
            key={filter.value}
            variant={statusFilter === filter.value ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setStatusFilter(filter.value);
              setCurrentPage(1);
            }}
          >
            {filter.label}
          </Button>
        ))}
      </div>

      <ApiErrorAlert
        message={
          isError
            ? error?.response?.data?.message || "Failed to load subscribers"
            : data?.success === false
              ? data.message
              : undefined
        }
      />

      <div className="rounded-md border">
        <ScrollArea className={totalPages > 1 ? "h-96 w-full" : "w-full"}>
          <Table className="w-full [&_td]:py-2 [&_th]:py-1">
            <TableHeader className="sticky top-0 bg-background">
              <TableRow>
                <TableHead>Id</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody
              className={
                isFetching && !showInitialLoading
                  ? "opacity-50 transition-opacity"
                  : undefined
              }
            >
              {renderTableBody()}
            </TableBody>
          </Table>
        </ScrollArea>
      </div>

      <div className="flex w-full items-end justify-between">
        <p className="text-sm text-muted-foreground">
          Showing{" "}
          {totalCount === 0 ? 0 : (currentPage - 1) * rowsPerPage + 1} to{" "}
          {Math.min(currentPage * rowsPerPage, totalCount)} of {totalCount}
        </p>

        <Field orientation="horizontal" className="w-fit">
          <FieldLabel htmlFor="subscriber-rows-per-page">Rows per page</FieldLabel>
          <Select
            value={String(rowsPerPage)}
            onValueChange={(value) => {
              setRowsPerPage(Number(value));
              setCurrentPage(1);
            }}
          >
            <SelectTrigger className="w-20" id="subscriber-rows-per-page">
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
    </div>
  );
}
