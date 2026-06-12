"use client";

import { useLayoutEffect, useMemo, useState } from "react";

import { useGetProducts } from "@/api-server/hooks/product-hooks";
import Section from "@/components/storefront/layout/section";
import ProductsCard from "@/components/storefront/products/products-card";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type ProductSortOption = "price-low-high" | "price-high-low";

const SORT_PARAMS: Record<
  ProductSortOption,
  { sort_by: ProductSortBy; sort_order: ProductSortOrder }
> = {
  "price-low-high": { sort_by: "price", sort_order: "asc" },
  "price-high-low": { sort_by: "price", sort_order: "desc" },
};

type ProductsGridProps = {
  initialData: AxiosCustomResponse<PaginatedProducts>;
  categoryId?: number;
  limit?: number;
  showSort?: boolean;
  className?: string;
  sectionTitle?: string;
};

export default function ProductsGrid({
  initialData,
  categoryId,
  limit = 12,
  showSort = true,
  className,
  sectionTitle,
}: ProductsGridProps) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [sortOption, setSortOption] =
    useState<ProductSortOption>("price-low-high");

  useLayoutEffect(() => {
    setIsHydrated(true);
  }, []);

  const sortParams = SORT_PARAMS[sortOption];

  const { data, isLoading } = useGetProducts(
    isHydrated
      ? {
          page: 1,
          limit,
          category_id: categoryId,
          is_active: true,
          sort_by: sortParams.sort_by,
          sort_order: sortParams.sort_order,
        }
      : undefined,
    { initialData }
  );

  const products = data?.data?.data ?? [];
  const isError = !isLoading && !data?.success && products.length === 0;

  const sortLabel = useMemo(() => {
    return sortOption === "price-low-high"
      ? "Price: Low to High"
      : "Price: High to Low";
  }, [sortOption]);

  return (
    <Section className={`${className ?? "mx-auto max-w-6xl px-4 py-10"} `}>
      {sectionTitle ? (
        <h2 className="sr-only">{sectionTitle}</h2>
      ) : null}
      {showSort ? (
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-end">
          <Select
            value={sortOption}
            onValueChange={(value) =>
              setSortOption(value as ProductSortOption)
            }
          >
            <SelectTrigger className="w-[220px]" aria-label="Sort products">
              <SelectValue>{sortLabel}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="price-low-high">
                  Price: Low to High
                </SelectItem>
                <SelectItem value="price-high-low">
                  Price: High to Low
                </SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      ) : null}

      {isLoading && products.length === 0 ? (
        <p className="py-10 text-center text-muted-foreground">Loading...</p>
      ) : isError ? (
        <p className="py-10 text-center">Could not load products.</p>
      ) : (
        <div
          className={`grid grid-cols-1 gap-6 sm:grid-cols-2 ${
            limit <= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3 xl:grid-cols-4"
          } ${isLoading ? "opacity-60 transition-opacity" : ""}`}
        >
          {products.length > 0 ? (
            products.map((product) => (
              <ProductsCard
                key={product.id}
                id={product.id}
                title={product.name}
                price={product.price}
                image={product.image_url}
                stockQuantity={product.stock_quantity}
                isActive={product.is_active}
                description={product.description || ""}
              />
            ))
          ) : (
            <p className="col-span-full py-10 text-center">
              No products available right now.
            </p>
          )}
        </div>
      )}
    </Section>
  );
}
