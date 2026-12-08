import { getWishlist } from "@/lib/actions/wishlist"
import { FeaturedProducts } from "@/components/featured-products"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Heart, ArrowLeft } from "lucide-react"
import { ShoppingCart } from "reicon-react"

export default async function WishlistPage() {
  const wishlistRes = await getWishlist()
  const products = wishlistRes.success ? wishlistRes.data : []

  // Map products to the format FeaturedProducts expects
  const mappedProducts = products.map((p: any) => ({
    ...p,
    isWishlisted: true
  }))

  return (
    <div className="min-h-dvh flex flex-col bg-[#FDFBF7]">
      <section className="pt-24 sm:pt-32 lg:pt-36 pb-8 sm:pb-12 container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <Link 
              href="/account" 
              className="min-h-11 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors mb-2"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              Retour au profil
            </Link>
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-foreground flex items-center gap-3 sm:gap-4">
              Mes Favoris
              <Heart className="w-7 h-7 sm:w-9 sm:h-9 md:w-10 md:h-10 text-primary fill-primary shrink-0" />
            </h1>
            <p className="text-muted-foreground mt-3 sm:mt-4 text-sm sm:text-base md:text-lg font-light max-w-lg">
              Retrouvez ici tous les produits que vous avez aimés pour les commander plus tard.
            </p>
          </div>
          
          {products.length > 0 && (
            <Button asChild variant="outline" className="rounded-full px-6 sm:px-8 h-12 border-border/50 text-xs sm:text-sm font-bold uppercase tracking-widest self-start md:self-auto">
              <Link href="/marketplace">
                Continuer mes achats
              </Link>
            </Button>
          )}
        </div>
      </section>

      {products.length > 0 ? (
        <FeaturedProducts 
          initialProducts={mappedProducts} 
          limit={null} 
          hideHeader={true} 
        />
      ) : (
        <section className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl pb-24 flex flex-col items-center justify-center py-16 sm:py-20 text-center">
          <div className="w-20 h-20 rounded-full bg-secondary/50 flex items-center justify-center mb-6">
            <Heart className="w-10 h-10 text-muted-foreground/30" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-2">Votre liste est vide</h2>
          <p className="text-sm sm:text-base text-muted-foreground max-w-sm mb-8">
            Il semblerait que vous n&apos;ayez pas encore ajouté de coups de cœur à votre liste.
          </p>
          <Button asChild className="rounded-full px-8 h-14 bg-primary text-primary-foreground hover:scale-105 transition-transform shadow-xl shadow-primary/20">
            <Link href="/marketplace">
              Découvrir nos rituels
              <ShoppingCart size={18} className="ml-2" />
            </Link>
          </Button>
        </section>
      )}
    </div>
  )
}
