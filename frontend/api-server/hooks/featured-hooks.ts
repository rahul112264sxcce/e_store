import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  UseQueryOptions,
} from "@tanstack/react-query";
import { AxiosError } from "axios";
import {
  addFeaturedBanner,
  deleteFeaturedBanner,
  getFeaturedBannerById,
  getFeaturedBanners,
  updateFeaturedBanner,
} from "../services/featured-services";

const featuredKey = "featured-banners" as const;
const featuredDetailKey = "featured-banner-detail" as const;

export const useGetFeaturedBanners = (
  params?: FeaturedPaginationParams,
  options?: Omit<
    UseQueryOptions<
      AxiosCustomResponse<PaginatedFeaturedBanners>,
      AxiosError<AxiosErrorResponse>
    >,
    "queryKey" | "queryFn"
  >
) => {
  return useQuery({
    queryKey: [featuredKey, params?.page, params?.limit, params?.is_active],
    queryFn: () => getFeaturedBanners(params),
    placeholderData: keepPreviousData,
    ...options,
  });
};

export const useGetFeaturedBannerById = (
  id: number | undefined,
  enabled = true,
  options?: Omit<
    UseQueryOptions<
      AxiosCustomResponse<FeaturedBanner>,
      AxiosError<AxiosErrorResponse>
    >,
    "queryKey" | "queryFn"
  >
) => {
  return useQuery({
    queryKey: [featuredDetailKey, id],
    queryFn: () => getFeaturedBannerById(id as number),
    enabled: enabled && id != null,
    ...options,
  });
};

export const useAddFeaturedBanner = () => {
  const queryClient = useQueryClient();

  return useMutation<
    AxiosCustomResponse<FeaturedBanner>,
    AxiosError<AxiosErrorResponse>,
    CreateFeaturedBannerPayload
  >({
    mutationFn: (payload) => addFeaturedBanner(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [featuredKey] });
    },
  });
};

export const useUpdateFeaturedBanner = () => {
  const queryClient = useQueryClient();

  return useMutation<
    AxiosCustomResponse<FeaturedBanner>,
    AxiosError<AxiosErrorResponse>,
    { id: number; payload: UpdateFeaturedBannerPayload }
  >({
    mutationFn: ({ id, payload }) => updateFeaturedBanner(id, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: [featuredKey] });
      queryClient.invalidateQueries({
        queryKey: [featuredDetailKey, variables.id],
      });
    },
  });
};

export const useDeleteFeaturedBanner = () => {
  const queryClient = useQueryClient();

  return useMutation<
    AxiosCustomResponse<{ banner_id: number }>,
    AxiosError<AxiosErrorResponse>,
    number
  >({
    mutationFn: (id) => deleteFeaturedBanner(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [featuredKey] });
    },
  });
};
