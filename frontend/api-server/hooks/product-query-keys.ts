import type { QueryClient } from "@tanstack/react-query";

export const PRODUCT_QUERY_KEY = "products" as const;
export const PRODUCT_DETAIL_QUERY_KEY = "product-detail" as const;

export const productQueryKeys = {
  all: [PRODUCT_QUERY_KEY] as const,
  list: (params?: ProductPaginationParams) =>
    [
      PRODUCT_QUERY_KEY,
      params?.page,
      params?.limit,
      params?.search,
      params?.category_id,
      params?.is_featured,
      params?.is_active,
      params?.sort_by,
      params?.sort_order,
    ] as const,
  detail: (id?: number, isActive?: boolean) =>
    [PRODUCT_DETAIL_QUERY_KEY, id, isActive] as const,
  details: () => [PRODUCT_DETAIL_QUERY_KEY] as const,
};

export async function invalidateProductQueries(queryClient: QueryClient) {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: productQueryKeys.all }),
    queryClient.invalidateQueries({ queryKey: productQueryKeys.details() }),
  ]);
}
