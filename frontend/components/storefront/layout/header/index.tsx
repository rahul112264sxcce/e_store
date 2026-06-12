'use client'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { useMemo, useState } from 'react'
import { usePathname } from 'next/navigation'
import { useSession } from "next-auth/react"
import type { Session } from "next-auth"
import { Menu } from 'lucide-react'
import { useGetCategories } from '@/api-server/hooks/category-hooks'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from '@/components/ui/navigation-menu'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
// import {
//   Calculator,
//   Calendar,
//   CreditCard,
//   Settings,
//   Smile,
//   User,
// } from "lucide-react"

// import {
//   Command,
//   CommandEmpty,
//   CommandGroup,
//   CommandInput,
//   CommandItem,
//   CommandList,
//   CommandSeparator,
// } from "@/components/ui/command"
import { Skeleton } from '@/components/ui/skeleton'
import AvatarMenu from '@/components/common/avatar-menu'
const CartDrawer = dynamic(
  () => import('@/components/storefront/cart/cart-drawer'),
  { loading: () => null }
)
const WishlistSheet = dynamic(
  () => import('@/components/storefront/wishlist/wishlist-drawer'),
  { loading: () => null }
)

type SessionStatus = 'loading' | 'authenticated' | 'unauthenticated'

function HeaderAuthActions({
  status,
  session,
}: {
  status: SessionStatus
  session: Session | null
}) {
  if (session?.user) {
    return (
      <AvatarMenu
        className="ml-2 shrink-0"
        avatarSrc={session.user?.image || '/dummy_profile.avif'}
        avatarFallback={
          session.user?.firstName || session.user?.lastName
            ? `${session.user?.firstName?.[0] ?? ''}${session.user?.lastName?.[0] ?? ''}`
            : session.user?.name?.split(' ').map((n) => n[0]).join('') || 'CN'
        }
        firstName={session.user?.firstName}
        lastName={session.user?.lastName}
      />
    )
  }

  if (status === 'loading') {
    return (
      <Skeleton
        className="ml-2 h-9 w-9 shrink-0 rounded-full"
        aria-label="Loading account"
      />
    )
  }

  return (
    <div className="ml-2 flex shrink-0 items-center gap-2">
      <Button variant="outline" size="sm" className="h-9 px-4" asChild>
        <Link href="/auth/login">Sign In</Link>
      </Button>
      <Button size="sm" className="h-9 px-4 bg-primary  text-secondary" asChild>
        <Link href="/auth/signup">Sign Up</Link>
      </Button>
    </div>
  )
}

const isActivePath = (pathname: string, href: string) =>
  href === '/'
    ? pathname === '/'
    : pathname === href || pathname.startsWith(`${href}/`)

// Navigation data
const NavData = [
  { name: 'Home', href: '/' },
  { name: 'About', href: '/about' },
  { name: 'Products', href: '/products' },
]



type CategoryTreeItem = Category & {
  children: Category[]
}

const categoryHref = (categoryId: number) => `/products?category_id=${categoryId}`

function buildCategoryTree(categories: Category[]): CategoryTreeItem[] {
  const childrenByParent = new Map<number, Category[]>()

  categories.forEach((category) => {
    if (category.parent_id == null) return

    const children = childrenByParent.get(category.parent_id) ?? []
    children.push(category)
    childrenByParent.set(category.parent_id, children)
  })

  return categories
    .filter((category) => category.parent_id == null)
    .map((category) => ({
      ...category,
      children: childrenByParent.get(category.id) ?? [],
    }))
}

function MobileNavMenu({
  categoryTree,
  sessionStatus,
}: {
  categoryTree: CategoryTreeItem[]
  sessionStatus: SessionStatus
}) {
  const [isOpen, setIsOpen] = useState(false)
  const pathname = usePathname()

  const handleLinkClick = () => {
    setIsOpen(false)
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label="Toggle navigation menu"
        >
          <Menu className="h-6 w-6" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full sm:w-[400px] p-0 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-border/20 flex items-center justify-between">
          <span className="text-lg font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            Logo
          </span>
        </div>

        {/* Navigation Content */}
        <nav className="flex-1 overflow-y-auto">
          <Accordion type="single" collapsible className="w-full">
            {/* Main navigation items */}
            {NavData.map((item) => {
              const active = isActivePath(pathname, item.href)
              return (
                <div key={item.name} className="border-b border-border/10 last:border-b-0">
                  <Link
                    href={item.href}
                    onClick={handleLinkClick}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      "flex items-center px-5 py-4 text-base font-medium text-foreground hover:text-primary hover:bg-accent/50 transition-colors duration-200 active:bg-accent",
                      active &&
                      "text-primary bg-accent/50 border-l-4 border-primary pl-4"
                    )}
                  >
                    {item.name}
                  </Link>
                </div>
              )
            })}
            {/* Categories dropdown with subcategories */}
            <AccordionItem value="categories" className="border-b border-border/10">
              <AccordionTrigger className="px-5 py-4 text-base font-medium hover:no-underline hover:text-primary hover:bg-accent/50 transition-colors duration-200 [&[data-state=open]]:bg-accent/50 [&[data-state=open]]:text-primary [&>svg]:transition-transform [&>svg]:duration-300">
                <span className="flex items-center">Categories</span>
              </AccordionTrigger>
              <AccordionContent className="px-0 pb-0 data-[state=open]:animate-in data-[state=closed]:animate-out">
                <div className="bg-accent/20 space-y-0 py-2">
                  {categoryTree.length > 0 ? categoryTree.map((category, index) => (
                    <div
                      key={category.id}
                      className="border-l-4 border-transparent px-5 py-3 transition-colors duration-200 hover:border-primary hover:bg-accent/50"
                      style={{ animationDelay: `${index * 30}ms` }}
                    >
                      <Link
                        href={categoryHref(category.id)}
                        onClick={handleLinkClick}
                        className="text-sm font-medium text-foreground transition-colors hover:text-primary"
                      >
                        {category.name}
                      </Link>

                      {category.children.length > 0 ? (
                        <div className="mt-2 flex flex-col gap-1 pl-3">
                          {category.children.map((subcategory) => (
                            <Link
                              key={subcategory.id}
                              href={categoryHref(subcategory.id)}
                              onClick={handleLinkClick}
                              className="text-xs text-muted-foreground transition-colors hover:text-primary"
                            >
                              {subcategory.name}
                            </Link>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  )) : (
                    <p className="px-5 py-3 text-sm text-muted-foreground">
                      No categories found
                    </p>
                  )}

                </div>
              </AccordionContent>
            </AccordionItem>
            <div className="border-b border-border/10">
              <Link
                href="/contact"
                onClick={handleLinkClick}
                aria-current={isActivePath(pathname, '/contact') ? 'page' : undefined}
                className={cn(
                  "flex items-center px-5 py-4 text-base font-medium text-foreground hover:text-primary hover:bg-accent/50 transition-colors duration-200 active:bg-accent",
                  isActivePath(pathname, '/contact') &&
                  "text-primary bg-accent/50 border-l-4 border-primary pl-4"
                )}
              >
                Contact Us
              </Link>
            </div>
          </Accordion>

        </nav>

        {sessionStatus === 'unauthenticated' ? (
          <div className="space-y-3 border-t border-border/20 p-4">
            <Button
              variant="outline"
              className="h-12 w-full text-base font-medium"
              asChild
            >
              <Link href="/auth/login" onClick={handleLinkClick}>
                Sign In
              </Link>
            </Button>
            <Button className="h-12 w-full text-base font-medium" asChild>
              <Link href="/auth/signup" onClick={handleLinkClick}>
                Sign Up
              </Link>
            </Button>
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  )
}

export default function Navbar() {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const { data: categoriesResponse } = useGetCategories({
    page: 1,
    limit: 100,
  });
  const categories = (categoriesResponse?.data?.data ?? []) as Category[];
  const categoryTree = useMemo(
    () => buildCategoryTree(categories),
    [categories]
  );

  return (
    <>
      <div className="flex h-9 overflow-visible border-b border-border/20 sticky top-0 z-50">
        <div
          className="bg-secondary flex items-center gap-5 px-5 z-10 w-30 sticky top-0"
          style={{ clipPath: 'polygon(0 0, calc(100% - 24px) 0, 100% 100%, 0 100%)' }}
        />
        <div className="bg-primary flex items-center justify-end gap-4 flex-1 px-5 -ml-6 z-0 overflow-visible px-8 text-secondary">
          <div className="flex items-center  overflow-visible">
            <WishlistSheet
              iconClassName="text-primary-foreground"
              triggerClassName="text-primary-foreground hover:bg-primary-foreground/10"
            />
            <CartDrawer
              iconClassName="text-primary-foreground"
              triggerClassName="text-primary-foreground hover:bg-primary-foreground/10"
            />
          </div>
          {/* {
            session?.user ? ('') : (
              <Link href="/auth/login">
                <UserKey className='w-5 h-5 hover:text-white' />
              </Link>
            )
          } */}

        </div>
      </div>
      <header className="sticky top-8 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        {/* Top promotional bar */}
        {/* Main navigation bar */}
        <div className="flex items-center justify-between px-4 h-14 md:px-6">
          {/* Logo */}
          <div className='flex items-center justify-center'>
            <Link href="/" className="flex items-center gap-2 mr-4">
              <span className="text-lg md:text-xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                Logo
              </span>
            </Link>
            {/* <Command className="group relative z-50 hidden h-11 w-[280px] overflow-visible  md:flex items-end justify-center bg-transparent">
              <CommandInput placeholder="Search products..." />
              <CommandList className="absolute right-0 top-[calc(100%+0.5rem)] hidden w-[320px] rounded-2xl border bg-popover  shadow-xl ring-1 ring-foreground/5 group-focus-within:block">
                <CommandEmpty>No results found.</CommandEmpty>
                <CommandGroup heading="Suggestions">
                  <CommandItem>
                    <Calendar className="size-4" />
                    Calendar
                  </CommandItem>
                  <CommandItem>
                    <Smile className="size-4" />
                    Search Emoji
                  </CommandItem>
                  <CommandItem>
                    <Calculator className="size-4" />
                    Calculator
                  </CommandItem>
                </CommandGroup>
                <CommandSeparator />
                <CommandGroup heading="Settings">
                  <CommandItem>
                    <User className="size-4" />
                    Profile
                  </CommandItem>
                  <CommandItem>
                    <CreditCard className="size-4" />
                    Billing
                  </CommandItem>
                  <CommandItem>
                    <Settings className="size-4" />
                    Settings
                  </CommandItem>
                </CommandGroup>
              </CommandList>
            </Command> */}
          </div>
          <div className='flex items-center justify-center'>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center flex-1 gap-1 ">
              <NavigationMenu>
                <NavigationMenuList>
                  {NavData.map((item) => {
                    const active = isActivePath(pathname, item.href)
                    return (
                      <NavigationMenuItem key={item.name}>
                        <NavigationMenuLink
                          asChild
                          active={active}
                          className={navigationMenuTriggerStyle()}
                        >
                          <Link
                            href={item.href}
                            aria-current={active ? 'page' : undefined}
                            className={cn(
                              "transition-all duration-200",
                              active && "bg-muted text-primary font-semibold"
                            )}
                          >
                            {item.name}
                          </Link>
                        </NavigationMenuLink>
                      </NavigationMenuItem>
                    )
                  })}
                  {/* <NavigationMenuItem>
                    <NavigationMenuTrigger className="transition-all duration-200">
                      Categories
                    </NavigationMenuTrigger>
                    <NavigationMenuContent>
                      <ul className="grid w-[400px] gap-3 md:w-[500px] md:grid-cols-2 lg:w-[400px] p-4">
                        {categoryTree.length > 0 ? categoryTree.map((category) => (
                          <li key={category.id} className="rounded-md p-3 transition-colors hover:bg-accent">
                            <NavigationMenuLink asChild>
                              <Link
                                href={categoryHref(category.id)}
                                className="block text-sm font-medium leading-none transition-colors hover:text-primary"
                              >
                                {category.name}
                              </Link>
                            </NavigationMenuLink>
                            {category.children.length > 0 ? (
                              <div className="mt-3 grid gap-1">
                                {category.children.map((subcategory) => (
                                  <NavigationMenuLink key={subcategory.id} asChild>
                                    <Link
                                      href={categoryHref(subcategory.id)}
                                      className="block rounded-sm px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-primary"
                                    >
                                      {subcategory.name}
                                    </Link>
                                  </NavigationMenuLink>
                                ))}
                              </div>
                            ) : (
                              <p className="mt-2 text-xs text-muted-foreground">
                                View products
                              </p>
                            )}
                          </li>
                        )) : (
                          <li className="p-3 text-sm text-muted-foreground">
                            No categories found
                          </li>
                        )}
                      </ul>
                    </NavigationMenuContent>
                  </NavigationMenuItem> */}
                  <NavigationMenuItem>
                    <NavigationMenuLink
                      asChild
                      active={isActivePath(pathname, '/contact')}
                      className={navigationMenuTriggerStyle()}
                    >
                      <Link
                        href="/contact"
                        aria-current={isActivePath(pathname, '/contact') ? 'page' : undefined}
                        className={cn(
                          "transition-all duration-200",
                          isActivePath(pathname, '/contact') && "bg-muted text-primary font-semibold"
                        )}
                      >
                        Contact Us
                      </Link>
                    </NavigationMenuLink>
                  </NavigationMenuItem>
                </NavigationMenuList>
              </NavigationMenu>

              <HeaderAuthActions status={status} session={session} />
            </nav>

          </div>

          {/* Mobile Menu Toggle */}
          <MobileNavMenu
            categoryTree={categoryTree}
            sessionStatus={status}
          />
        </div>
      </header>
      <style jsx>{`
        .promo-marquee {
          animation: promo-marquee 20s linear infinite;
        }

        .promo-marquee:hover {
          animation-play-state: paused;
        }

        @keyframes promo-marquee {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
      `}</style>
    </>
  )
}
