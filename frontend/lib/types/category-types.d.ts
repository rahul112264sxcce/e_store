type Category = {
  id: number;
  name: string;
  // slug: string;
  description?: string | null;
  image_url?: string | null;
  image_file_id?: string | null;
  parent_id?: number | null;
  parent_name?: string | null;
  children_count?: number;
  sort_order: number;
  // Two-level model: parent_id null = top-level category; set = subcategory under one category.
  // is_active: boolean;
  created_at?: string;
  updated_at?: string;
};

type CreateCategoryPayload = {
  name: string;
  description?: string;
  parent_id?: number | null;
  image_url?: string;
  image_file_id?: string;
  // sort_order?: number;
  // is_active?: boolean;
};

type UpdateCategoryPayload = {
  name?: string;
  description?: string | null;
  parent_id?: number | null;
  image_url?: string | null;
  image_file_id?: string | null;
};
