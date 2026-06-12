import { api } from "@/api-server/axios/axios";
import { getServerApi } from "@/api-server/axios/server-api";

export const getCategories = async (params?: object) => {
  const response = await api.get<AxiosCustomResponse<Category[]>>(
    "/categories",
    { params }
  );
  return response.data;
};

export const getCategoriesServer = async (params?: object) => {
  const serverApi = await getServerApi();
  const response = await serverApi.get<AxiosCustomResponse<Category[]>>(
    "/categories",
    { params }
  );
  return response.data;
};

export const addCategory = async (payload: CreateCategoryPayload) => {
  const response = await api.post<AxiosCustomResponse<Category>>(
    "/categories",
    payload
  );
  return response.data;
};

export const getCategoryById = async (id: number) => {
  const response = await api.get<AxiosCustomResponse<Category>>(
    `/categories/${id}`
  );
  return response.data;
};

export const updateCategory = async (
  id: number,
  payload: UpdateCategoryPayload
) => {
  const response = await api.patch<AxiosCustomResponse<Category>>(
    `/categories/${id}`,
    payload
  );
  return response.data;
};

export const deleteCategory = async (id: number) => {
  const response = await api.delete<AxiosCustomResponse<any>>(`/categories/${id}`);
  return response.data;
};

export const deleteCategoryServer = async (id: number) => {
  const serverApi = await getServerApi();
  const response = await serverApi.delete<AxiosCustomResponse<any>>(`/categories/${id}`);
  return response.data;
};
