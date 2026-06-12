import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import {
  ArrowRight,
  Award,
  Flower2,
  Globe,
  HandHeart,
  Leaf,
  Quote,
  Recycle,
  Sparkles,
  Sprout,
  Truck,
  Users,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import SubBanner from "@/components/storefront/layout/sub-banner"
import Section from "@/components/storefront/layout/section"

export const metadata: Metadata = {
  title: "About Us | Handcrafted Flower Tea Blends",
  description:
    "Discover our story — a flower tea brand crafting small-batch, hand-picked blossom blends. Learn about our farm-to-cup philosophy, sustainable sourcing, and the people behind every petal.",
  keywords: [
    "flower tea",
    "blossom tea",
    "herbal tea",
    "organic tea",
    "artisan tea blends",
    "about us",
  ],
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "About Us | Handcrafted Flower Tea Blends",
    description:
      "A flower tea brand crafting small-batch, hand-picked blossom blends with a farm-to-cup philosophy.",
    type: "website",
    url: "/about",
    images: [
      {
        url: "/our_tea/out_tea_1.jpg",
        width: 1200,
        height: 630,
        alt: "Hand-picked flower tea blends",
      },
    ],
  },
}

const stats = [
  { value: "12+", label: "Years of brewing craft" },
  { value: "38", label: "Signature blossom blends" },
  { value: "50k+", label: "Cups poured worldwide" },
  { value: "100%", label: "Naturally sourced petals" },
]

const values = [
  {
    icon: Flower2,
    title: "Hand-picked blossoms",
    description:
      "Every petal is selected at peak bloom, then gently dried to lock in aroma, color, and delicate flavor.",
  },
  {
    icon: Leaf,
    title: "Pure & natural",
    description:
      "No artificial flavors or additives — just real flowers, leaves, and botanicals you can actually taste.",
  },
  {
    icon: Recycle,
    title: "Sustainable sourcing",
    description:
      "We partner with small farms that use regenerative practices and compostable, low-waste packaging.",
  },
  {
    icon: HandHeart,
    title: "Crafted with care",
    description:
      "Small-batch blending means each tin is mixed by hand and quality-checked before it reaches you.",
  },
  {
    icon: Globe,
    title: "Ethically traded",
    description:
      "Fair partnerships with growers across the globe, ensuring dignity and a fair price for every harvest.",
  },
  {
    icon: Award,
    title: "Award-winning taste",
    description:
      "Recognized by tea sommeliers for balanced, floral profiles that feel calming in every cup.",
  },
]

const steps = [
  {
    icon: Sprout,
    title: "Grow & harvest",
    description:
      "Partner farms cultivate flowers naturally and hand-harvest each blossom at the perfect moment.",
  },
  {
    icon: Sparkles,
    title: "Gently dry",
    description:
      "Low-temperature drying preserves the petals' essential oils, natural color, and fragrance.",
  },
  {
    icon: Flower2,
    title: "Blend by hand",
    description:
      "Our tea masters compose each recipe in small batches, balancing florals with teas and herbs.",
  },
  {
    icon: Truck,
    title: "Seal & deliver",
    description:
      "Blends are sealed fresh in eco-friendly tins and shipped straight to your door, full of aroma.",
  },
]

const gallery = [
  { src: "/our_tea/out_tea_1.jpg", alt: "Loose flower tea leaves in a bowl" },
  { src: "/our_tea/out_tea_2.jpg", alt: "Blossom tea brewing in a glass cup" },
  { src: "/our_tea/out_tea_3.jpg", alt: "Dried flowers ready for blending" },
  { src: "/our_tea/out_tea_4.jpg", alt: "Freshly poured floral tea" },
]

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  name: "About Us | Handcrafted Flower Tea Blends",
  description:
    "A flower tea brand crafting small-batch, hand-picked blossom blends with a farm-to-cup philosophy.",
  publisher: {
    "@type": "Organization",
    name: "Flower Tea Co.",
    description:
      "Artisan flower tea brand offering small-batch, naturally sourced blossom blends.",
  },
}

export default function AboutPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <SubBanner
        eyebrow="Our story"
        title="Tea, the way nature intended — in full bloom"
        subtitle="We are a flower tea brand on a simple mission: to bottle the calm of a blossoming garden into every cup. Hand-picked petals, small-batch blends, and a deep respect for the people who grow them."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "About" }]}
      />

      {/* Brand story */}
      <Section
        aria-labelledby="story-heading"
        className="relative overflow-hidden bg-background px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
      >
        <div className="absolute -left-20 top-20 -z-10 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
          <div className="relative">
            <div className="relative aspect-[3/2] w-full overflow-hidden rounded-[2.5rem] shadow-xl">
              <Image
                src="/our_tea/out_tea_1.jpg"
                alt="A warm cup of freshly brewed flower tea surrounded by petals"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
            <div className="absolute -bottom-8 -right-4 hidden w-52 overflow-hidden rounded-3xl border-4 border-background shadow-2xl sm:block">
              <div className="relative aspect-square w-full">
                <Image
                  src="/products/product_1.webp"
                  alt="A tin of our signature blossom blend"
                  fill
                  className="object-cover"
                  sizes="208px"
                />
              </div>
            </div>
            {/* <div className="absolute -left-4 top-6 flex items-center gap-3 rounded-2xl bg-card/95 px-4 py-3 shadow-xl backdrop-blur">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <Flower2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold leading-tight">Small-batch</p>
                <p className="text-xs text-muted-foreground">Blended by hand</p>
              </div>
            </div> */}
          </div>

          <div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.3em] text-primary">
              Where it began
            </p>
            <h2
              id="story-heading"
              className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl"
            >
              From a quiet garden to your favorite cup
            </h2>
            <p className="font-secondary mt-4 text-2xl text-secondary/80">
              Slow-steeped, naturally floral, always honest.
            </p>
            <div className="mt-6 space-y-4 text-muted-foreground">
              <p>
                It started with a single chamomile plant on a sunlit balcony and a
                belief that tea should taste like the garden it came from. What
                began as gifts for friends slowly grew into a brand devoted to the
                art of floral tea.
              </p>
              <p>
                Today we work hand-in-hand with small family farms to source the
                finest blossoms — chamomile, hibiscus, rose, jasmine, and
                butterfly pea — and blend them into teas that help you slow down,
                breathe, and savor the moment.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="rounded-2xl">
                <Link href="/products">
                  Explore our blends
                  <ArrowRight />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-2xl">
                <Link href="/contact">Get in touch</Link>
              </Button>
            </div>
          </div>
        </div>
      </Section>

      {/* Stats */}
      <Section aria-label="Our impact in numbers" className="bg-secondary px-4 py-16 text-white sm:px-6 lg:px-8 lg:py-24">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 text-center lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label}>
              <p className="text-4xl font-bold text-primary sm:text-5xl">{stat.value}</p>
              <p className="mt-2 text-sm text-white/70 sm:text-base">{stat.label}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* Values */}
      <Section
        aria-labelledby="values-heading"
        className="bg-background px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
      >
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.3em] text-primary">
              What we stand for
            </p>
            <h2 id="values-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">
              Brewed on values you can taste
            </h2>
            <p className="mt-4 text-muted-foreground">
              Every decision we make — from farm to tin — is guided by quality,
              care, and respect for nature and people.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {values.map((value) => (
              <div
                key={value.title}
                className="group rounded-3xl border border-border/70 bg-card p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl"
              >
                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-secondary">
                  <value.icon className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold">{value.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* Process */}
      <Section
        aria-labelledby="process-heading"
        className="relative overflow-hidden bg-muted/40 px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
      >
        <div className="absolute -right-20 bottom-0 -z-10 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.3em] text-primary">
              From petal to pour
            </p>
            <h2 id="process-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">
              How every blend is crafted
            </h2>
            <p className="mt-4 text-muted-foreground">
              A slow, deliberate process that protects flavor and honors the
              flowers at every step.
            </p>
          </div>

          <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <li
                key={step.title}
                className="relative rounded-3xl border border-border/70 bg-card p-7 shadow-sm"
              >
                <span className="absolute right-6 top-6 text-4xl font-bold text-primary/15">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-primary">
                  <step.icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      {/* Gallery */}
      {/* <section
        aria-labelledby="gallery-heading"
        className="bg-background px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
      >
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.3em] text-primary">
              In full bloom
            </p>
            <h2 id="gallery-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">
              A peek inside our garden
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {gallery.map((image, index) => (
              <div
                key={image.src}
                className={`relative overflow-hidden rounded-3xl shadow-sm ${
                  index === 0 ? "col-span-2 row-span-2 aspect-square lg:col-span-2" : "aspect-square"
                }`}
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  className="object-cover transition duration-500 hover:scale-105"
                  sizes="(max-width: 1024px) 50vw, 25vw"
                />
              </div>
            ))}
          </div>
        </div>
      </section> */}

      {/* Founder quote */}
      <Section aria-label="A note from our founder" className="bg-secondary px-4 py-16 text-white sm:px-6 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <Quote className="mx-auto h-10 w-10 text-primary" aria-hidden="true" />
          <blockquote className="mt-6 text-2xl font-medium leading-relaxed sm:text-3xl">
            “We don't just sell tea. We bottle a moment of calm — the quiet
            ritual of watching petals unfurl in hot water and breathing it all
            in.”
          </blockquote>
          <div className="mt-8 flex items-center justify-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/20 text-primary">
              <Users className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="text-left">
              <p className="font-semibold">Maya Chen</p>
              <p className="text-sm text-white/60">Founder &amp; Head Blender</p>
            </div>
          </div>
        </div>
      </Section>

      {/* CTA */}
      <Section aria-label="Call to action" className="bg-background px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-5xl overflow-hidden rounded-[2.5rem] bg-primary px-6 py-12 text-center text-secondary shadow-xl sm:px-12">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Ready to taste the bloom?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-secondary/80">
            Explore our hand-crafted flower tea blends and find the cup that
            helps you slow down.
          </p>
          <div className="mt-8 flex flex-wrap justify-center">
            <Button asChild size="lg" variant="default" className="rounded-2xl">
              <Link href="/products">
                Shop flower teas
                <ArrowRight />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="rounded-2xl border-secondary/30 bg-transparent text-secondary hover:bg-secondary hover:text-white"
            >
              <Link href="/contact">Contact us</Link>
            </Button>
          </div>
        </div>
      </Section>
    </>
  )
}
