import {
  useMutation,
  useQuery,
  useQueryClient,
  UseQueryOptions,
} from "@tanstack/react-query";
import { AxiosError } from "axios";

import {
  invalidateProductQueries,
  productQueryKeys,
} from "./product-query-keys";
import {
  addProduct,
  deleteProduct,
  getProductById,
  getProducts,
  updateProduct,
} from "../services/product-services";

export {
  invalidateProductQueries,
  productQueryKeys,
  PRODUCT_DETAIL_QUERY_KEY,
  PRODUCT_QUERY_KEY,
} from "./product-query-keys";

export const useGetProducts = (
  params?: ProductPaginationParams,
  options?: Omit<
    UseQueryOptions<
      AxiosCustomResponse<PaginatedProducts>,
      AxiosError<AxiosErrorResponse>
    >,
    "queryKey" | "queryFn"
  >
) => {
  return useQuery({
    queryKey: productQueryKeys.list(params),
    queryFn: () => getProducts(params),
    refetchOnWindowFocus: false,
    ...options,
  });
};

export const useAddProduct = () => {
  const queryClient = useQueryClient();

  return useMutation<
    AxiosCustomResponse<Product>,
    AxiosError<AxiosErrorResponse>,
    CreateProductPayload
  >({
    mutationFn: (payload) => addProduct(payload),
    onSuccess: () => {
      void invalidateProductQueries(queryClient);
    },
  });
};

export const useUpdateProduct = () => {
  const queryClient = useQueryClient();

  return useMutation<
    AxiosCustomResponse<Product>,
    AxiosError<AxiosErrorResponse>,
    { id: number; payload: UpdateProductPayload }
  >({
    mutationFn: ({ id, payload }) => updateProduct(id, payload),
    onSuccess: (_data, variables) => {
      void invalidateProductQueries(queryClient);
      queryClient.invalidateQueries({
        queryKey: productQueryKeys.detail(variables.id),
      });
    },
  });
};

export const useGetProductById = (
  id: number | undefined,
  enabled = true,
  params?: { is_active?: boolean },
  options?: Omit<
    UseQueryOptions<
      AxiosCustomResponse<Product>,
      AxiosError<AxiosErrorResponse>
    >,
    "queryKey" | "queryFn"
  >
) => {
  return useQuery({
    queryKey: productQueryKeys.detail(id, params?.is_active),
    queryFn: () => getProductById(id as number, params),
    enabled: enabled && id != null,
    refetchOnWindowFocus: true,
    ...options,
  });
};

export const useDeleteProduct = () => {
  const queryClient = useQueryClient();

  return useMutation<
    AxiosCustomResponse<{ product_id: number }>,
    AxiosError<AxiosErrorResponse>,
    number
  >({
    mutationFn: (id: number) => deleteProduct(id),
    onSuccess: () => {
      void invalidateProductQueries(queryClient);
    },
  });
};
