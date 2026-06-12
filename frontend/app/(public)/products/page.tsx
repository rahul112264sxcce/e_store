import ProductsSection from "@/components/storefront/products/products-section";
import SubBanner from "@/components/storefront/layout/sub-banner";

type ProductsPageProps = {
  searchParams?: Promise<{
    category_id?: string;
  }>;
};

export default async function ProductsPage({
  searchParams,
}: ProductsPageProps) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const categoryId = Number(resolvedSearchParams?.category_id);
  const selectedCategoryId =
    Number.isInteger(categoryId) && categoryId > 0 ? categoryId : undefined;

  return (
    <>
      <SubBanner
        eyebrow="Our Collection"
        title="Flower Tea Blends"
        subtitle="Explore our handcrafted floral teas, curated for calm, aroma, and everyday wellness."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Products" },
        ]}
      />
      <ProductsSection
        categoryId={selectedCategoryId}
        sectionTitle="Browse our flower tea collection"
      />
    </>
  );
}
