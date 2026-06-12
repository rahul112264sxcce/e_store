import Image from 'next/image';
import Link from 'next/link';
import { Suspense } from 'react';
import { Leaf, PackageCheck, ShieldCheck, Truck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ProductsSection from '@/components/storefront/products/products-section';
import BrandValues from '@/components/storefront/sections/brand-values';
import OurTea from '@/components/storefront/sections/our-tea';
import OurTeaSkeleton from '@/components/storefront/sections/our-tea-skeleton';
import Banner from '@/components/storefront/sections/banner';
import Section from '@/components/storefront/layout/section';
import SubscribeSection from '@/components/storefront/sections/subscribe-section';

const trustItems = [
  {
    icon: Truck,
    title: 'Fast Delivery',
    description: 'Carefully packed teas shipped fresh to your door.',
  },
  {
    icon: Leaf,
    title: 'Natural Blends',
    description: 'Floral, herbal, and wellness-first ingredients.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure Checkout',
    description: 'Simple ordering with protected payments.',
  },
  {
    icon: PackageCheck,
    title: 'Fresh Packed',
    description: 'Small-batch packing for better aroma and taste.',
  },
];

export default function PublicDashboard() {
  return (
    <>
      <Banner />

      <Section className="border-b bg-background">
        <div className="mx-auto grid max-w-6xl gap-4 px-4 py-6 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          {trustItems.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-start gap-3 rounded-3xl bg-muted/40 p-4">
                <div className="rounded-2xl bg-primary/10 p-3 text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-semibold">{item.title}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </Section>

      <Section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-foreground">
              Shop by mood
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              Find your perfect cup
            </h2>
          </div>
          <Button asChild variant="outline">
            <Link href="/products">View all products</Link>
          </Button>
        </div>
        <Suspense fallback={<OurTeaSkeleton />}>
          <OurTea />
        </Suspense>
      </Section>

      <Section className="bg-muted/30 py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-foreground">
                Featured products
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                Customer favorites
              </h2>
            </div>
            <Button asChild variant="outline">
              <Link href="/products">View all products</Link>
            </Button>
          </div>
        </div>
        <ProductsSection
          limit={4}
          showSort={false}
          className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8"
        />
      </Section>

      <Section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid overflow-hidden rounded-[36px] bg-secondary text-white lg:grid-cols-2">
          <div className="p-8 sm:p-12">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-primary">
              Seasonal offer
            </p>
            <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
              Build your calm tea ritual and save on bundles.
            </h2>
            <p className="mt-4 max-w-lg leading-7 text-white/75">
              Mix floral, green, and herbal blends into one wellness box for mornings,
              work breaks, and evenings.
            </p>
            <Button asChild className="mt-8 bg-primary text-secondary">
              <Link href="/products">Explore bundles</Link>
            </Button>
          </div>
          <div className="relative min-h-[320px]">
            <Image
              src="/banner/banner_img_2.jpg"
              alt="Tea bundle offer"
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover"
              loading="lazy"
            />
          </div>
        </div>
      </Section>

      <BrandValues />

      <SubscribeSection />
    </>
  );
}
