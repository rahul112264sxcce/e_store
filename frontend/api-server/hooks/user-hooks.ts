import {
  useMutation,
  useQuery,
  useQueryClient,
  UseQueryOptions,
} from "@tanstack/react-query";
import { AxiosError } from "axios";
import {
  getUsers,
  updateUserRole,
} from "../services/user-services";

const usersKey = "users" as const;

export interface UserPaginationParams {
  page?: number;
  limit?: number;
  search?: string;
  role?:string
}

export const useGetUsers = (
  params?: UserPaginationParams,
  options?: Omit<
    UseQueryOptions<
      AxiosCustomResponse<PaginatedUsersResponse>,
      AxiosError<AxiosErrorResponse>
    >,
    "queryKey" | "queryFn"
  >
) => {
  return useQuery({
    queryKey: [usersKey, params?.page, params?.limit, params?.search, params?.role],
    queryFn: () => getUsers(params),
    ...options,
  });
};

export const useUpdateUserRole = () => {
  const queryClient = useQueryClient();

  return useMutation<
    AxiosCustomResponse<AdminUser>,
    AxiosError<AxiosErrorResponse>,
    { userId: number; payload: UpdateUserRolePayload }
  >({
    mutationFn: ({ userId, payload }) => updateUserRole(userId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [usersKey] });
    },
  });
};
