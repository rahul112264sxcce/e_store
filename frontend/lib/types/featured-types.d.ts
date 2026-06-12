type FeaturedBanner = {
  id: number;
  image_url: string;
  redirect_url?: string | null;
  is_active: boolean;
  created_at?: string;
};

type FeaturedPaginationParams = {
  page?: number;
  limit?: number;
  is_active?: boolean;
};

type PaginatedFeaturedBanners = {
  data: FeaturedBanner[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
};

type CreateFeaturedBannerPayload = {
  image_url: string;
  redirect_url?: string;
  is_active?: boolean;
};

type UpdateFeaturedBannerPayload = {
  image_url?: string;
  redirect_url?: string | null;
  is_active?: boolean;
};
