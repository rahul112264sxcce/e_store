type ProductCategory = {
  id: number;
  name: string;
};

type Product = {
  id: number;
  name: string;
  description?: string | null;
  price: number | string;
  stock_quantity: number;
  category_ids: number[];
  categories?: ProductCategory[];
  category_name?: string | null;
  image_url?: string | null;
  image_file_id?: string | null;
  is_active: boolean;
  is_featured: boolean;
  created_at?: string;
  updated_at?: string;
};

type ProductSortBy = "created_at" | "price";
type ProductSortOrder = "asc" | "desc";

type ProductPaginationParams = {
  page?: number;
  limit?: number;
  search?: string;
  category_id?: number;
  is_featured?: boolean;
  is_active?: boolean;
  sort_by?: ProductSortBy;
  sort_order?: ProductSortOrder;
};

type CreateProductPayload = {
  name: string;
  description?: string;
  price: number;
  stock_quantity?: number;
  category_ids: number[];
  image_url?: string;
  image_file_id?: string;
  is_active?: boolean;
  is_featured?: boolean;
};

type UpdateProductPayload = Partial<
  Omit<CreateProductPayload, "image_url" | "image_file_id">
> & {
  image_url?: string | null;
  image_file_id?: string | null;
};

type PaginatedProducts = {
  data: Product[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
};
