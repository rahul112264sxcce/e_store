
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

export default function Banner() {
  return (
    <section className="relative isolate overflow-hidden bg-secondary text-white ">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.24),transparent_30%),linear-gradient(135deg,rgba(255,255,255,0.12),transparent_48%)]" />
      <div className="mx-auto grid min-h-[544px] max-w-6xl items-center gap-10 px-4 py-16 sm:px-6  lg:px-8">
        <div className='flex flex-col items-center justify-center'>
          {/* <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white/85 backdrop-blur">
        <Sparkles className="h-4 w-4 text-primary" />
        Fresh floral tea blends for everyday wellness
      </div> */}
          <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl text-center">
            Sip calm, shop fresh, and bring floral wellness home.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-white/75 sm:text-lg text-center">
            Discover handcrafted tea blends made for slow mornings, focused work,
            relaxing evenings, and thoughtful gifting.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/products" className="bg-primary text-secondary">
                Shop collection
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-white/30 bg-white/10 text-white hover:bg-white/20">
              <Link href="/about">Our story</Link>
            </Button>
          </div>
          <div className="mt-10 flex flex-wrap gap-6 text-sm text-white/80">
            <span>4.9/5 customer rating</span>
            <span>Free shipping over &#8377;500</span>
            <span>Small-batch packed</span>
          </div>
        </div>
        {/* <div className="relative mx-auto w-full max-w-md">
      <div className="absolute -left-8 top-8 h-40 w-40 rounded-full bg-primary/30 blur-3xl" />
      <div className="absolute -bottom-8 right-0 h-48 w-48 rounded-full bg-white/20 blur-3xl" />
      <div className="relative overflow-hidden rounded-[42px] border border-white/20 bg-white/10 p-4 shadow-2xl backdrop-blur">
        <Image
          src="/banner/banner_img_1.jpg"
          alt="Premium floral tea collection"
          width={560}
          height={620}
          priority
          className="h-[440px] w-full rounded-[32px] object-cover"
        />
        <div className="absolute bottom-8 left-8 right-8 rounded-3xl bg-white/90 p-4 text-foreground shadow-lg">
          <p className="text-sm font-semibold">Best seller</p>
          <p className="mt-1 text-lg font-bold">Green Tea With Lemon And Honey</p>
          <div className="mt-2 flex items-center gap-1 text-primary">
            {Array.from({ length: 5 }).map((_, index) => (
              <Star key={index} className="h-4 w-4 fill-current" />
            ))}
          </div>
        </div>
      </div>
    </div> */}
      </div>
    </section>
  )
}