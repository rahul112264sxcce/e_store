import { api } from "@/api-server/axios/axios";
import { getServerApi } from "@/api-server/axios/server-api";

export const getProducts = async (params?: ProductPaginationParams) => {
  const response = await api.get<AxiosCustomResponse<PaginatedProducts>>(
    "/products",
    { params }
  );
  return response.data;
};

export const getProductsServer = async (params?: ProductPaginationParams) => {
  const serverApi = await getServerApi();
  const response = await serverApi.get<AxiosCustomResponse<PaginatedProducts>>(
    "/products",
    { params }
  );
  return response.data;
};

export const addProduct = async (payload: CreateProductPayload) => {
  const response = await api.post<AxiosCustomResponse<Product>>(
    "/products",
    payload
  );
  return response.data;
};

export const getProductById = async (
  id: number,
  params?: { is_active?: boolean }
) => {
  const response = await api.get<AxiosCustomResponse<Product>>(
    `/products/${id}`,
    { params }
  );
  return response.data;
};

export const updateProduct = async (
  id: number,
  payload: UpdateProductPayload
) => {
  const response = await api.patch<AxiosCustomResponse<Product>>(
    `/products/${id}`,
    payload
  );
  return response.data;
};

export const deleteProduct = async (id: number) => {
  const response = await api.delete<AxiosCustomResponse<{ product_id: number }>>(
    `/products/${id}`
  );
  return response.data;
};

export const getProductByIdServer = async (
  id: number,
  params?: { is_active?: boolean }
) => {
  const serverApi = await getServerApi();
  const response = await serverApi.get<AxiosCustomResponse<Product>>(
    `/products/${id}`,
    { params }
  );
  return response.data;
};
