"use client"

import NextImage from "next/image"
import Link from "next/link"
import { motion, useInView } from "framer-motion"
import { useRef, useState, useEffect } from "react"
import { Star, ShoppingCart, Heart, ArrowRight, Sparkles, Leaf } from "reicon-react"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { useCart } from "@/providers/cart-provider"
import { toast } from "sonner"
import { formatPrice, cn } from "@/lib/utils"
import { toggleWishlist } from "@/lib/actions/wishlist"
import { useSession } from "next-auth/react"

export function FeaturedProducts({ 
  initialProducts, 
  limit = 4, 
  title = "Nos Soins Signatures",
  subtitle = "Une sélection d'élixirs botaniques, de savons surgras et de baumes purs formulés au Sénégal.",
  hideHeader = false
}: { 
  initialProducts: any[], 
  limit?: number | null, 
  title?: string | null,
  subtitle?: string | null,
  hideHeader?: boolean
}) {
  const router = useRouter()
  const products = (limit ? initialProducts.slice(0, limit) : initialProducts).map((p: any) => ({
    id: p.id,
    name: p.name,
    price: typeof p.price === "number" && p.price > 0 ? p.price : null,
    rating: p.avgRating || 0,
    reviews: p.reviewCount || 0,
    hasRealImage: Array.isArray(p.images) && Boolean(p.images[0]),
    image: (Array.isArray(p.images) && p.images[0]) ? p.images[0] : "",
    category: p.category?.name || "Soin Botanique Casamance",
    seller: p.shop?.name || "NatureCasamance",
    badge: "Signature",
  }))

  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true, amount: 0.1 })
  const [wishlistIds, setWishlistIds] = useState<string[]>([])
  const [isLoadingWishlist, setIsLoadingWishlist] = useState<string | null>(null)
  const { data: session } = useSession()
  const { addItem } = useCart()

  useEffect(() => {
    if (initialProducts) {
      const ids = initialProducts.filter((p: any) => p.isWishlisted).map((p: any) => p.id)
      setWishlistIds(ids)
    }
  }, [initialProducts])

  const handleAddToCart = (product: any, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault()
      e.stopPropagation()
    }
    if (!product.price) {
      router.push(`/product/${product.id}`)
      return
    }
    addItem({
      id: product.id.toString(),
      name: product.name,
      price: product.price,
      image: product.image,
      seller: product.seller,
      organic: true
    })
    toast.success(`${product.name} ajouté à votre rituel.`)
  }

  const handleToggleWishlist = async (productId: string, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (!session) {
      toast.error("Veuillez vous connecter pour enregistrer vos favoris.")
      router.push("/account")
      return
    }

    setIsLoadingWishlist(productId)
    try {
      const result = await toggleWishlist(productId)
      if (result.success) {
        if (result.isWishlisted) {
          setWishlistIds(prev => [...prev, productId])
          toast.success("Ajouté à vos soins favoris")
        } else {
          setWishlistIds(prev => prev.filter(id => id !== productId))
          toast.success("Retiré de vos favoris")
        }
      } else {
        toast.error(result.error)
      }
    } catch {
      toast.error("Une erreur est survenue")
    } finally {
      setIsLoadingWishlist(null)
    }
  }

  return (
    <section
      ref={ref}
      className={cn(
        "relative overflow-hidden",
        hideHeader ? "py-4" : "py-16 md:py-24 lg:py-28 bg-[#FAF8F5]/80 dark:bg-stone-950/60"
      )}
    >
      <div className={cn("relative z-10", !hideHeader && "container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl")}>
        {/* Section Header */}
        {!hideHeader && (
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 md:mb-14 gap-6">
            <div className="max-w-2xl">
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 15 }}
                transition={{ duration: 0.6 }}
                className="inline-flex items-center gap-2 mb-3 px-3.5 py-1 rounded-full bg-[#8C6542]/10 border border-[#8C6542]/20 text-[#8C6542] dark:text-[#D4A574]"
              >
                <Sparkles size={13} />
                <span className="text-[10px] md:text-xs font-semibold uppercase tracking-[0.2em]">
                  Sélection Exclusive
                </span>
              </motion.div>

              {title && (
                <motion.h2
                  initial={{ opacity: 0, y: 20 }}
                  animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                  transition={{ duration: 0.7, delay: 0.1 }}
                  className="font-serif text-3xl sm:text-4xl md:text-5xl font-light text-foreground tracking-tight"
                >
                  {title}
                </motion.h2>
              )}

              {subtitle && (
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                  transition={{ duration: 0.7, delay: 0.2 }}
                  className="text-muted-foreground mt-3 text-sm md:text-base font-light max-w-lg"
                >
                  {subtitle}
                </motion.p>
              )}
            </div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: 20 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="hidden md:block shrink-0"
            >
              <Button
                asChild
                variant="outline"
                className="group rounded-full px-6 h-12 border-stone-300 dark:border-stone-700 hover:border-foreground transition-all duration-300 text-sm font-medium"
              >
                <Link href="/marketplace">
                  <span>Découvrir la Boutique</span>
                  <ArrowRight size={16} className="ml-2 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </Button>
            </motion.div>
          </div>
        )}

        {/* Mobile-First Products Grid (Always 2 cards per row on mobile) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5 lg:gap-6">
          {products.map((product, idx) => {
            const isWishlisted = wishlistIds.includes(product.id)
            return (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 24 }}
                animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
                transition={{
                  duration: 0.6,
                  delay: Math.min(idx * 0.08, 0.32),
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="group flex flex-col h-full"
              >
                <div className="relative flex flex-col h-full rounded-2xl sm:rounded-3xl border border-stone-200/70 dark:border-stone-800/70 bg-white dark:bg-stone-900/60 overflow-hidden shadow-xs transition-all duration-500 hover:shadow-xl hover:border-stone-400/50">
                  {/* Product Image Area (Strict 4:5 Portrait) */}
                  <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#FAF8F5] dark:bg-stone-950/60">
                    <Link href={`/product/${product.id}`} className="block w-full h-full">
                      {product.hasRealImage ? (
                        <NextImage
                          src={product.image}
                          alt={product.name}
                          fill
                          className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                          sizes="(max-width: 419px) 92vw, (max-width: 1023px) 46vw, 24vw"
                        />
                      ) : (
                        <div className="w-full h-full relative overflow-hidden bg-gradient-to-b from-[#FAF8F5] via-[#F4EFEA] to-[#EAE2D5] flex flex-col justify-between p-4 sm:p-5 text-center select-none">
                          <div className="absolute inset-2.5 border border-[#D9CDBA]/60 rounded-2xl pointer-events-none" />
                          <span className="relative z-10 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#8C6542] self-start">
                            {product.category}
                          </span>
                          <div className="relative z-10 flex flex-col items-center justify-center my-auto py-2">
                            <div className="w-12 h-12 rounded-full bg-white shadow-md border border-[#8C6542]/30 flex items-center justify-center mb-2 p-2">
                              {product.seller.includes("NatureCasamance") ? (
                                <NextImage src="/images/naturecasamance-logo.png" alt="NatureCasamance" width={34} height={34} className="object-contain" />
                              ) : (
                                <Leaf size={20} className="text-[#8C6542]" />
                              )}
                            </div>
                            <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">{product.seller}</span>
                          </div>
                          <span className="relative z-10 text-[9px] italic text-muted-foreground">Casamance</span>
                        </div>
                      )}
                    </Link>

                    {/* Tag badge */}
                    {product.badge && (
                      <div className="absolute top-2 left-2 sm:top-4 sm:left-4 z-10 pointer-events-none">
                        <span className="inline-block px-2 sm:px-2.5 py-0.5 rounded-full bg-white/92 dark:bg-stone-900/90 backdrop-blur-md text-foreground text-[8.5px] sm:text-[10px] font-semibold tracking-wider sm:tracking-widest uppercase border border-stone-200/50 shadow-xs">
                          {product.badge}
                        </span>
                      </div>
                    )}

                    {/* Wishlist Button */}
                    <button
                      type="button"
                      aria-label={isWishlisted ? "Retirer des favoris" : "Ajouter aux favoris"}
                      disabled={isLoadingWishlist === product.id}
                      onClick={(e) => handleToggleWishlist(product.id, e)}
                      className={cn(
                        "absolute top-2 right-2 sm:top-3.5 sm:right-3.5 z-20 flex h-8 w-8 sm:h-11 sm:w-11 items-center justify-center rounded-full backdrop-blur-md transition-all duration-300 shadow-xs cursor-pointer",
                        isWishlisted
                          ? "bg-red-500 text-white"
                          : "bg-white/85 dark:bg-stone-900/85 text-stone-700 dark:text-stone-300 hover:bg-white hover:text-red-500 border border-stone-200/40"
                      )}
                    >
                      <Heart 
                        size={15} 
                        weight={isWishlisted ? "Filled" : "Outline"}
                        className={cn("transition-transform sm:w-[18px] sm:h-[18px]", isWishlisted && "scale-110")}
                      />
                    </button>

                    {/* Desktop Hover & Keyboard-Focus Overlay */}
                    <div className="absolute inset-x-3.5 bottom-3.5 z-20 hidden lg:block opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0 transition-all duration-250">
                      {product.price ? (
                        <Button
                          onClick={(e) => handleAddToCart(product, e)}
                          className="w-full h-11 rounded-full bg-stone-950 text-white hover:bg-stone-800 dark:bg-white dark:text-stone-950 font-medium text-xs tracking-wider uppercase shadow-xl flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <ShoppingCart size={15} />
                          <span>Ajouter au Rituel</span>
                        </Button>
                      ) : (
                        <Button
                          asChild
                          className="w-full h-11 rounded-full bg-white/95 text-stone-950 hover:bg-white font-medium text-xs tracking-wider uppercase shadow-xl flex items-center justify-center gap-2"
                        >
                          <Link href={`/product/${product.id}`}>
                            <Sparkles size={15} className="text-[#8C6542]" />
                            <span>Découvrir le Soin</span>
                          </Link>
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Product Details */}
                  <div className="p-2.5 sm:p-5 flex flex-col flex-1 justify-between">
                    <div>
                      <p className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.12em] sm:tracking-[0.16em] text-[#8C6542] dark:text-[#D4A574] mb-0.5 sm:mb-1 truncate">
                        {product.category}
                      </p>

                      <Link href={`/product/${product.id}`}>
                        <h3 className="font-serif text-[13px] sm:text-lg font-normal text-foreground hover:text-[#8C6542] transition-colors line-clamp-2 min-h-[2.5em] leading-snug tracking-tight">
                          {product.name}
                        </h3>
                      </Link>
                    </div>

                    <div className="pt-2 sm:pt-3.5 mt-1.5 sm:mt-2 border-t border-stone-100 dark:border-stone-800/80 flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
                      <div>
                        {product.price ? (
                          <p className="text-xs sm:text-base font-bold sm:font-semibold text-foreground tracking-tight whitespace-nowrap">
                            {formatPrice(product.price)}
                          </p>
                        ) : (
                          <span className="inline-block text-[10px] sm:text-[11px] font-semibold text-[#8C6542] bg-[#8C6542]/10 px-2 sm:px-2.5 py-0.5 rounded-full">
                            Sur devis
                          </span>
                        )}
                      </div>

                      {product.reviews > 0 && (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Star size={12} weight="Filled" className="text-amber-500 fill-amber-500" />
                          <span className="font-medium text-foreground text-[10px] sm:text-[11px]">{product.rating.toFixed(1)}</span>
                        </div>
                      )}
                    </div>

                    {/* Mobile & Tablet Touch Quick Action (< 1024px) */}
                    <div className="mt-2.5 sm:mt-3.5 lg:hidden">
                      {product.price ? (
                        <Button
                          onClick={(e) => handleAddToCart(product, e)}
                          variant="secondary"
                          className="w-full h-9 sm:h-11 rounded-full text-[11px] sm:text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer px-2 sm:px-4"
                        >
                          <ShoppingCart size={14} className="shrink-0" />
                          <span className="truncate">Ajouter</span>
                        </Button>
                      ) : (
                        <Button
                          asChild
                          variant="outline"
                          className="w-full h-9 sm:h-11 rounded-full text-[11px] sm:text-xs font-medium flex items-center justify-center gap-1.5 border-stone-200 px-2 sm:px-4"
                        >
                          <Link href={`/product/${product.id}`}>
                            <Sparkles size={13} className="text-[#8C6542] shrink-0" />
                            <span className="truncate">Découvrir</span>
                          </Link>
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* Mobile View All Button (only when header is shown) */}
        {!hideHeader && (
          <div className="mt-10 text-center md:hidden">
            <Button
              asChild
              variant="outline"
              className="w-full max-w-xs h-12 rounded-full border-stone-300 dark:border-stone-700 text-sm font-medium"
            >
              <Link href="/marketplace">
                <span>Découvrir toute la Boutique</span>
                <ArrowRight size={16} className="ml-2" />
              </Link>
            </Button>
          </div>
        )}
      </div>
    </section>
  )
}
