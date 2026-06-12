import type { QueryClient } from "@tanstack/react-query";

import { invalidateProductQueries } from "@/api-server/hooks/product-query-keys";

export async function refreshProductStockCaches(
  queryClient: QueryClient,
  router?: { refresh: () => void }
) {
  await invalidateProductQueries(queryClient);
  router?.refresh();
}
