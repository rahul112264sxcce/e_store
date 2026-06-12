import { getProductsServer } from "@/api-server/services/product-services";

import ProductsGrid from "./products-grid";

const emptyProductsResponse: AxiosCustomResponse<PaginatedProducts> = {
  success: false,
  message: "Failed to load products",
  data: {
    data: [],
    pagination: {
      page: 1,
      limit: 12,
      total: 0,
      total_pages: 1,
    },
  },
};

type ProductsSectionProps = {
  categoryId?: number;
  limit?: number;
  showSort?: boolean;
  className?: string;
  sectionTitle?: string;
};

export default async function ProductsSection({
  categoryId,
  limit = 12,
  showSort = true,
  className,
  sectionTitle,
}: ProductsSectionProps) {
  let initialData = emptyProductsResponse;

  try {
    initialData = await getProductsServer({
      page: 1,
      limit,
      category_id: categoryId,
      is_active: true,
      sort_by: "price",
      sort_order: "asc",
    });
  } catch (error) {
    console.error("GET PRODUCTS ERROR =>", error);
  }

  return (
    <ProductsGrid
      initialData={initialData}
      categoryId={categoryId}
      limit={limit}
      showSort={showSort}
      className={className}
      sectionTitle={sectionTitle}
    />
  );
}
