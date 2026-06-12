import { api } from "@/api-server/axios/axios";
import { getServerApi } from "@/api-server/axios/server-api";

export const getFeaturedBanners = async (params?: FeaturedPaginationParams) => {
  const response = await api.get<AxiosCustomResponse<PaginatedFeaturedBanners>>(
    "/featured",
    { params }
  );
  return response.data;
};

export const getFeaturedBannersServer = async (
  params?: FeaturedPaginationParams
) => {
  const serverApi = await getServerApi();
  const response = await serverApi.get<
    AxiosCustomResponse<PaginatedFeaturedBanners>
  >("/featured", { params });
  return response.data;
};

export const getFeaturedBannerById = async (id: number) => {
  const response = await api.get<AxiosCustomResponse<FeaturedBanner>>(
    `/featured/${id}`
  );
  return response.data;
};

export const addFeaturedBanner = async (payload: CreateFeaturedBannerPayload) => {
  const response = await api.post<AxiosCustomResponse<FeaturedBanner>>(
    "/featured",
    payload
  );
  return response.data;
};

export const updateFeaturedBanner = async (
  id: number,
  payload: UpdateFeaturedBannerPayload
) => {
  const response = await api.patch<AxiosCustomResponse<FeaturedBanner>>(
    `/featured/${id}`,
    payload
  );
  return response.data;
};

export const deleteFeaturedBanner = async (id: number) => {
  const response = await api.delete<
    AxiosCustomResponse<{ banner_id: number }>
  >(`/featured/${id}`);
  return response.data;
};
