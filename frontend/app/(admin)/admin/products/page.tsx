import { getProductsServer } from "@/api-server/services/product-services";
import { Suspense } from "react";
import ProductList from "./product-list";
import Loading from "@/components/common/loading";

const emptyProductsResponse: AxiosCustomResponse<PaginatedProducts> = {
  success: false,
  message: "Failed to load products",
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

export default async function ProductsPage() {
  let products: AxiosCustomResponse<PaginatedProducts>;

  try {
    products = await getProductsServer({ page: 1, limit: 10 });
  } catch {
    products = emptyProductsResponse;
  }

  return (
    <Suspense fallback={<Loading />}>
      <ProductList initialData={products} />
    </Suspense>
  );
}