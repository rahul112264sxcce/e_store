import { getCategoriesServer } from "@/api-server/services/category-services";
import CategoryList from "./category-list";
import { Suspense } from "react";
import Loading from "@/components/common/loading";

const emptyCategoriesResponse: AxiosCustomResponse<Category[]> = {
  success: false,
  message: "Failed to load categories",
  data: [],
};

export default async function AdminCategories() {
  let categories: AxiosCustomResponse<Category[]>;

  try {
    categories = await getCategoriesServer({ page: 1 });
  } catch {
    categories = emptyCategoriesResponse;
  }

  return (
    <Suspense fallback={<Loading />}>

      <CategoryList initialData={categories} />
    </Suspense>
  );
}
