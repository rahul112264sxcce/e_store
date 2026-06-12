import { api } from "@/api-server/axios/axios";
import { getServerApi } from "@/api-server/axios/server-api";

export const getUsers = async (params?: object) => {
  const response = await api.get<AxiosCustomResponse<PaginatedUsersResponse>>(
    "/users",
    { params }
  );
  return response.data;
};

export const getUsersServer = async (params?: object) => {
  const serverApi = await getServerApi();
  const response = await serverApi.get<AxiosCustomResponse<PaginatedUsersResponse>>(
    "/users",
    { params }
  );
  return response.data;
};

export const updateUserRole = async (
  userId: number,
  payload: UpdateUserRolePayload
) => {
  const response = await api.patch<AxiosCustomResponse<AdminUser>>(
    `/users/${userId}/role`,
    payload
  );
  return response.data;
};
