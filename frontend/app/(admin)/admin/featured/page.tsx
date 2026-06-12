import { Suspense } from "react";

import Loading from "@/components/common/loading";
import { getFeaturedBannersServer } from "@/api-server/services/featured-services";
import FeaturedList from "./featured-list";

const emptyFeaturedResponse: AxiosCustomResponse<PaginatedFeaturedBanners> = {
  success: false,
  message: "Failed to load featured banners",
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

export default async function AdminFeaturedPage() {
  let featured: AxiosCustomResponse<PaginatedFeaturedBanners>;

  try {
    featured = await getFeaturedBannersServer({ page: 1, limit: 10 });
  } catch {
    featured = emptyFeaturedResponse;
  }

  return (
    <Suspense fallback={<Loading />}>
      <FeaturedList initialData={featured} />
    </Suspense>
  );
}
