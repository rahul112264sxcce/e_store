type UserRole =
  | "customer"
  | "staff"
  | "admin"
  | "super_admin"
  | "delivery_agent";

type AdminUser = {
  id: number;
  email: string;
  first_name: string;
  last_name?: string | null;
  role: UserRole;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
};

type PaginatedUsersResponse = {
  data: AdminUser[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
};

type UpdateUserRolePayload = {
  role: UserRole;
};
