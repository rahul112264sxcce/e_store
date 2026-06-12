import { Suspense } from "react";
import { getUsersServer } from "@/api-server/services/user-services";
import UserList from "./user-list";
import Loading from "@/components/common/loading";

const emptyUsersResponse: AxiosCustomResponse<PaginatedUsersResponse> = {
  success: false,
  message: "Failed to load users",
  data: {
    data: [],
    pagination: {
      page: 1,
      limit: 10,
      total: 0,
      total_pages: 1,
    },
  },
};

export default async function AdminUsersPage() {
  let users: AxiosCustomResponse<PaginatedUsersResponse>;

  try {
    users = await getUsersServer({ page: 1 });
  } catch {
    users = emptyUsersResponse;
  }

  return (
    <Suspense fallback={<Loading />}>
      <UserList initialData={users} />
    </Suspense>
  );
}
