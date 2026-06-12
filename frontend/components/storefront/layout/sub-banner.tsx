import Link from "next/link"
import { ChevronRight } from "lucide-react"

type SubBannerProps = {
  title: string
  subtitle?: string
  eyebrow?: string
  breadcrumbs?: {
    label: string
    href?: string
  }[]
}

export default function SubBanner({
  title,
  subtitle,
  eyebrow,
  breadcrumbs = [],
}: SubBannerProps) {
  return (
    <section className="relative isolate overflow-hidden bg-secondary px-4 py-20 text-white sm:px-6 lg:px-8">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.24),transparent_32%),linear-gradient(135deg,rgba(255,255,255,0.14),transparent_45%)]" />
      <div className="absolute -left-16 top-10 -z-10 h-44 w-44 rounded-full bg-primary/30 blur-3xl" />
      <div className="absolute -bottom-20 right-0 -z-10 h-56 w-56 rounded-full bg-white/10 blur-3xl" />

      <div className="mx-auto flex max-w-6xl flex-col items-start gap-6">
        {breadcrumbs.length > 0 ? (
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-white/75">
            {breadcrumbs.map((item, index) => {
              const isLast = index === breadcrumbs.length - 1

              return (
                <span key={`${item.label}-${index}`} className="flex items-center gap-2">
                  {item.href && !isLast ? (
                    <Link href={item.href} className="transition hover:text-white">
                      {item.label}
                    </Link>
                  ) : (
                    <span className={isLast ? "text-white" : undefined}>{item.label}</span>
                  )}
                  {!isLast ? <ChevronRight className="h-4 w-4" aria-hidden="true" /> : null}
                </span>
              )
            })}
          </nav>
        ) : null}

        <div className="max-w-3xl">
          {eyebrow ? (
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.35em] text-primary">
              {eyebrow}
            </p>
          ) : null}
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">{title}</h1>
          {subtitle ? (
            <p className="mt-5 max-w-2xl text-base leading-7 text-white/75 sm:text-lg">
              {subtitle}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  )
}
