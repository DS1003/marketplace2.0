"use client"

import { useState } from "react"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import { Heart, ShoppingCart, ChevronRight, ArrowRight } from "reicon-react"
import { Button } from "@/components/ui/button"
import { ProductCard } from "@/components/product-card"
import { useCart } from "@/providers/cart-provider"
import { toggleWishlist } from "@/lib/actions/wishlist"
import { toast } from "sonner"

export function WishlistClient({ initialProducts }: { initialProducts: any[] }) {
  const [items, setItems] = useState<any[]>(initialProducts || [])
  const [removingId, setRemovingId] = useState<string | null>(null)
  const { addItem } = useCart()

  const pricedItems = items.filter(
    (p) => typeof p.price === "number" && p.price > 0
  )

  const handleRemove = async (productId: string, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    setRemovingId(productId)
    try {
      const res = await toggleWishlist(productId)
      if (res.success) {
        setItems((prev) => prev.filter((item) => item.id !== productId))
        toast.success("Soin retiré de vos favoris.")
      } else {
        toast.error(res.error || "Impossible de mettre à jour vos favoris.")
      }
    } catch {
      toast.error("Une erreur est survenue.")
    } finally {
      setRemovingId(null)
    }
  }

  const handleAddAllToCart = () => {
    if (pricedItems.length === 0) return

    pricedItems.forEach((product) => {
      addItem({
        id: product.id.toString(),
        name: product.name,
        price: product.price,
        image: (Array.isArray(product.images) && product.images[0]) || "/placeholder.jpg",
        seller: product.shop?.name || "NatureCasamance",
        organic: true,
      })
    })
    toast.success(
      `${pricedItems.length} ${pricedItems.length > 1 ? "soins ajoutés" : "soin ajouté"} à votre panier.`
    )
  }

  return (
    <div className="min-h-dvh flex flex-col bg-[#FAF8F5] dark:bg-stone-950">
      {/* Compact 2027 Editorial Header */}
      <section className="pt-20 sm:pt-24 pb-6 sm:pb-8 border-b border-[#E8DFC9]/70 dark:border-stone-800/80 bg-[#FAF8F5] dark:bg-stone-950">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          {/* Breadcrumb */}
          <nav
            aria-label="Fil d'Ariane"
            className="flex items-center gap-1.5 text-xs text-[#5C493C]/70 mb-3"
          >
            <Link href="/account" className="hover:text-[#8C6542] transition-colors">
              Mon Compte
            </Link>
            <ChevronRight size={13} className="opacity-60" />
            <span className="font-medium text-[#2D241E] dark:text-stone-200">
              Mes Favoris
            </span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="font-serif text-3xl sm:text-4xl font-light tracking-tight text-[#2D241E] dark:text-stone-100">
                  Mes Favoris
                </h1>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-stone-900 border border-[#E8DFC9] dark:border-stone-800 text-xs font-medium text-[#5C493C] dark:text-stone-300 shadow-xs">
                  <Heart size={13} weight="Filled" className="text-red-500 fill-red-500" />
                  {items.length} {items.length > 1 ? "soins enregistrés" : "soin enregistré"}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#5C493C]/85 dark:text-stone-400 font-light max-w-xl leading-relaxed">
                Retrouvez ici vos coups de cœur botaniques et ajoutez-les à votre rituel en un geste.
              </p>
            </div>

            {items.length > 0 && (
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                {pricedItems.length > 0 && (
                  <Button
                    type="button"
                    onClick={handleAddAllToCart}
                    className="h-10 sm:h-11 px-5 rounded-full bg-[#2D241E] hover:bg-[#8C6542] text-white text-xs sm:text-sm font-semibold gap-2 shadow-sm cursor-pointer transition-all"
                  >
                    <ShoppingCart size={15} />
                    <span>Tout ajouter au panier</span>
                  </Button>
                )}
                <Button
                  asChild
                  variant="outline"
                  className="h-10 sm:h-11 px-5 rounded-full border-[#E8DFC9] dark:border-stone-700 bg-white dark:bg-stone-900 hover:border-[#8C6542] text-[#2D241E] dark:text-stone-100 text-xs sm:text-sm font-medium"
                >
                  <Link href="/marketplace">
                    <span>Continuer mes achats</span>
                    <ArrowRight size={14} className="ml-1.5" />
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl py-8 sm:py-12">
        {items.length > 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
            <AnimatePresence mode="popLayout">
              {items.map((product) => (
                <motion.div
                  key={product.id}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.25 }}
                  className="h-full"
                >
                  <ProductCard
                    product={{
                      id: product.id,
                      name: product.name,
                      price: product.price,
                      images: product.images,
                      category: product.category?.name || "Soin Botanique",
                      seller: product.shop?.name || "NatureCasamance",
                      description: product.description,
                      rating: product.avgRating,
                      reviews: product.reviewCount,
                    }}
                    isWishlisted={true}
                    isWishlistLoading={removingId === product.id}
                    onToggleWishlist={(e) => handleRemove(product.id, e)}
                    imageSizes="(max-width: 1023px) 46vw, 24vw"
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="bg-white dark:bg-stone-900/70 border border-[#E8DFC9] dark:border-stone-800 rounded-3xl p-10 sm:p-16 text-center max-w-xl mx-auto my-8 space-y-5 shadow-xs">
            <div className="w-16 h-16 rounded-full bg-[#FAF8F5] dark:bg-stone-800 border border-[#E8DFC9] flex items-center justify-center mx-auto text-[#8C6542]">
              <Heart size={28} />
            </div>
            <div className="space-y-2">
              <h2 className="font-serif text-2xl font-light text-[#2D241E] dark:text-stone-100">
                Votre liste de favoris est vide
              </h2>
              <p className="text-sm text-[#5C493C]/80 dark:text-stone-400 font-light max-w-sm mx-auto leading-relaxed">
                Explorez notre boutique botanique et cliquez sur le cœur d&apos;un soin pour le retrouver ici à tout moment.
              </p>
            </div>
            <Button
              asChild
              className="rounded-full px-7 h-11 bg-[#2D241E] hover:bg-[#8C6542] text-white text-xs sm:text-sm font-semibold gap-2 shadow-sm transition-all"
            >
              <Link href="/marketplace">
                <ShoppingCart size={16} />
                <span>Découvrir nos rituels</span>
              </Link>
            </Button>
          </div>
        )}
      </section>
    </div>
  )
}
