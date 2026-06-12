"use client";

import { useState } from "react";
import { toast } from "sonner";

import { getAllSubscribersForExport } from "@/api-server/services/subscribe-services";
import { Button } from "@/components/ui/button";
import type { SubscriberStatusFilter } from "@/lib/types/subscribe-types";

type ExportCSVProps = {
  search?: string;
  statusFilter: SubscriberStatusFilter;
};

export default function ExportCSV({ search, statusFilter }: ExportCSVProps) {
  const [isExporting, setIsExporting] = useState(false);

  const exportToCSV = async () => {
    setIsExporting(true);

    try {
      const subscribers = await getAllSubscribersForExport({
        search,
        status: statusFilter,
      });

      if (subscribers.length === 0) {
        toast.error("No subscribers to export");
        return;
      }

      const headers = ["Email", "Status", "Created"];
      const rows = subscribers.map((subscriber) => [
        subscriber.email,
        subscriber.is_subscribed ? "Subscribed" : "Unsubscribed",
        subscriber.created_at,
      ]);

      const csvContent = [
        headers.join(","),
        ...rows.map((row) => row.join(",")),
      ].join("\n");

      const blob = new Blob([csvContent], {
        type: "text/csv;charset=utf-8;",
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `subscribers-${statusFilter}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error("Failed to export subscribers");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Button onClick={exportToCSV} disabled={isExporting}>
      {isExporting ? "Exporting..." : "Export CSV"}
    </Button>
  );
}
