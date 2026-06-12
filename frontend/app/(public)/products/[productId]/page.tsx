import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductByIdServer } from "@/api-server/services/product-services";
import AddToCartButton from "@/components/storefront/cart/add-to-cart-button";
import { Button } from "@/components/ui/button";
import { getSafeImageSrc } from "@/lib/product-image";
import Section from "@/components/storefront/layout/section";

type ProductDetailPageProps = {
  params: Promise<{
    productId: string;
  }>;
};

export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
  const { productId } = await params;
  const id = Number(productId);

  if (!Number.isInteger(id) || id <= 0) {
    notFound();
  }

  let product: Product | null = null;

  try {
    const response = await getProductByIdServer(id);
    product = response.data;
  } catch (error) {
    console.error("GET PRODUCT DETAIL ERROR =>", error);
  }

  if (!product) {
    notFound();
  }

  const imageSrc = getSafeImageSrc(product.image_url);
  const isActive = product.is_active;
  const inStock = product.stock_quantity > 0;
  const inStock_hurry_up = product.stock_quantity <= 20;
  const statusLabel = !isActive
    ? "Unavailable"
    : !inStock
      ? "Out of stock"
      : null;

  return (
    <>
      {/* <SubBanner
        eyebrow="Product Details"
        title={product.name}
        subtitle="A simple look at this blend, its price, availability, and details."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Products", href: "/products" },
          { label: product.name },
        ]}
      /> */}

      <Section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-5">
        {/* <Button variant="ghost" asChild className="mb-6 px-0">
          <Link href="/products">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to products
          </Link>
        </Button> */}

        <div className="grid gap-10 rounded-[32px] bg-gray-100 p-5 md:grid-cols-2 md:items-start md:p-8">
          <div className="relative mx-auto aspect-[320/323] w-full max-w-md overflow-hidden rounded-[28px] bg-white md:mx-0">
            <Image
              src={imageSrc}
              alt={product.name}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover object-center scale-[1.03]"
              priority
            />
          </div>

          <div className="flex flex-col justify-center">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-primary">
              {product.category_name || "Flower Tea"}
            </p>

            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {product.name}
            </h1>

            <p className="mt-4 text-3xl font-bold text-red-700">
              ${product.price}
            </p>

            <div className="mt-4 flex flex-wrap gap-3 text-sm">
              <span className="rounded-full bg-white px-4 py-2 font-medium text-foreground">
                {statusLabel
                  ?? (inStock_hurry_up
                    ? `${product.stock_quantity} in stock hurry up!`
                    : `${product.stock_quantity} in stock`)}
              </span>
              {product.is_featured ? (
                <span className="rounded-full bg-primary/10 px-4 py-2 font-medium text-primary">
                  Featured
                </span>
              ) : null}
            </div>

            <p className="mt-6 leading-7 text-muted-foreground">
              {product.description || "No description available for this product yet."}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              {isActive && inStock ? (
                <AddToCartButton
                  productId={product.id}
                  name={product.name}
                  price={product.price}
                  imageUrl={product.image_url}
                  stockQuantity={product.stock_quantity}
                />
              ) : (
                <Button disabled className="rounded-full">
                  {statusLabel}
                </Button>
              )}
              <Button variant="outline" className="rounded-full" asChild>
                <Link href="/contact">Ask a question</Link>
              </Button>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
