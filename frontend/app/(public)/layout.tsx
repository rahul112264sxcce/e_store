import Header from "@/components/storefront/layout/header"
import Footer from "@/components/storefront/layout/footer"
import { CartProvider } from "@/components/storefront/cart/cart-provider"
import { WishlistProvider } from "@/components/storefront/wishlist/wishlist-provider"

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <CartProvider>
      <WishlistProvider>
        <Header />
        <main>{children}</main>
        <Footer />
      </WishlistProvider>
    </CartProvider>
  )
}