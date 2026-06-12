import {
  useMutation,
  useQuery,
  useQueryClient,
  UseQueryOptions,
} from "@tanstack/react-query";
import { AxiosError } from "axios";
import {
  addCategory,
  deleteCategory,
  getCategories,
  getCategoryById,
  updateCategory,
} from "../services/category-services";

const categoryKey = "categories" as const;
const categoryDetailKey = "category-detail" as const;

export interface CategoryPaginationParams {
  page?: number;
  limit?: number;
  search?: string;
  parent_id?: number | null;
  top_level_only?: boolean;
  subcategories_only?: boolean;
}

export const useGetCategories = (
  params?: CategoryPaginationParams,
  options?: Omit<
    UseQueryOptions<
      AxiosCustomResponse<any>,
      AxiosError<AxiosErrorResponse>
    >,
    "queryKey" | "queryFn"
  >
) => {
  return useQuery({
    queryKey: [
      categoryKey,
      params?.page,
      params?.limit,
      params?.search,
      params?.parent_id,
      params?.top_level_only,
      params?.subcategories_only,
    ],
    queryFn: () => getCategories(params),
    refetchOnWindowFocus: false,
    ...options,
  });
};

export const useAddCategory = () => {
  const queryClient = useQueryClient();

  return useMutation<
    AxiosCustomResponse<Category>,
    AxiosError<AxiosErrorResponse>,
    CreateCategoryPayload
  >({
    mutationFn: (payload) => addCategory(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [categoryKey] });
    },
  });
};

export const useGetCategoryById = (
  id: number | undefined,
  enabled = true,
  options?: Omit<
    UseQueryOptions<
      AxiosCustomResponse<Category>,
      AxiosError<AxiosErrorResponse>
    >,
    "queryKey" | "queryFn"
  >
) => {
  return useQuery({
    queryKey: [categoryDetailKey, id],
    queryFn: () => getCategoryById(id as number),
    enabled: enabled && id != null,
    ...options,
  });
};

export const useUpdateCategory = () => {
  const queryClient = useQueryClient();

  return useMutation<
    AxiosCustomResponse<Category>,
    AxiosError<AxiosErrorResponse>,
    { id: number; payload: UpdateCategoryPayload }
  >({
    mutationFn: ({ id, payload }) => updateCategory(id, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: [categoryKey] });
      queryClient.invalidateQueries({
        queryKey: [categoryDetailKey, variables.id],
      });
    },
  });
};

export const useDeleteCategory = () => {
  const queryClient = useQueryClient();

  return useMutation<
    AxiosCustomResponse<any>,
    AxiosError<AxiosErrorResponse>,
    number
  >({
    mutationFn: (id: number) => deleteCategory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
  });
};
