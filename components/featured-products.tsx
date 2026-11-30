"use client"

import NextImage from "next/image"
import Link from "next/link"
import { motion, useInView, AnimatePresence } from "framer-motion"
import { useRef, useState, useEffect } from "react"
import { Star, Bag2, Heart, ArrowRight, Sparkles } from "reicon-react"
import { Button } from "@/components/ui/button"
import { usePathname, useRouter } from "next/navigation"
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
  const pathname = usePathname()
  const router = useRouter()
  const products = (limit ? initialProducts.slice(0, limit) : initialProducts).map((p: any) => ({
    id: p.id,
    name: p.name,
    price: p.price,
    originalPrice: typeof p.price === 'number' ? p.price * 1.2 : null,
    rating: p.avgRating || 5,
    reviews: p.reviewCount || 12,
    image: (Array.isArray(p.images) && p.images[0]) ? p.images[0] : "/images/product-1.jpg",
    category: p.category?.name || "Soin Botanique Casamance",
    seller: "Maison Moomel",
    badge: "Signature",
  }))

  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true, amount: 0.15 })
  const [hoveredId, setHoveredId] = useState<string | null>(null)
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
      toast.info("Ce soin est en cours de tarification pour la récolte actuelle.")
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
    } catch (error) {
      toast.error("Une erreur est survenue")
    } finally {
      setIsLoadingWishlist(null)
    }
  }

  return (
    <section ref={ref} className="py-16 md:py-28 bg-[#FAF8F5]/80 dark:bg-stone-950/60 relative overflow-hidden">
      <div className="container mx-auto px-4 lg:px-8 relative z-10 max-w-7xl">
        {/* Section Header */}
        {!hideHeader && (
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 md:mb-16 gap-6">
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
              className="hidden md:block"
            >
              <Button 
                variant="outline" 
                onClick={() => router.push('/marketplace')}
                className="group rounded-full px-6 py-5 border-stone-300 dark:border-stone-700 hover:border-foreground transition-all duration-300 text-sm font-medium"
              >
                <span>Découvrir la Boutique</span>
                <ArrowRight size={16} className="ml-2 transition-transform duration-300 group-hover:translate-x-1" />
              </Button>
            </motion.div>
          </div>
        )}

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {products.map((product, idx) => {
            const isWishlisted = wishlistIds.includes(product.id)
            return (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 24 }}
                animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
                transition={{
                  duration: 0.6,
                  delay: idx * 0.1,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="group flex flex-col h-full"
              >
                <div 
                  className="relative flex flex-col h-full rounded-[1.75rem] border border-stone-200/70 dark:border-stone-800/70 bg-white dark:bg-stone-900/60 overflow-hidden shadow-sm transition-all duration-500 hover:shadow-xl hover:border-stone-400/50"
                  onMouseEnter={() => setHoveredId(product.id)}
                  onMouseLeave={() => setHoveredId(null)}
                >
                  {/* Product Image Area */}
                  <div className="relative aspect-[4/5] w-full overflow-hidden bg-stone-100 dark:bg-stone-950/60">
                    <Link href={`/product/${product.id}`} className="block w-full h-full">
                      <NextImage
                        src={product.image}
                        alt={product.name}
                        fill
                        className="object-cover transition-transform duration-700 ease-[0.22,1,0.36,1] group-hover:scale-105"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      />
                    </Link>

                    {/* Tag badge */}
                    {product.badge && (
                      <div className="absolute top-4 left-4 z-10">
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/90 dark:bg-stone-900/90 backdrop-blur-md text-foreground text-[10px] font-semibold tracking-widest uppercase border border-stone-200/50 shadow-sm">
                          {product.badge}
                        </span>
                      </div>
                    )}

                    {/* Wishlist Button */}
                    <button
                      type="button"
                      aria-label="Ajouter aux favoris"
                      disabled={isLoadingWishlist === product.id}
                      onClick={(e) => handleToggleWishlist(product.id, e)}
                      className={cn(
                        "absolute top-4 right-4 z-20 flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-md transition-all duration-300 shadow-sm",
                        isWishlisted
                          ? "bg-red-500 text-white"
                          : "bg-white/80 dark:bg-stone-900/80 text-stone-700 dark:text-stone-300 hover:bg-white hover:text-red-500 border border-stone-200/40"
                      )}
                    >
                      <Heart 
                        size={17} 
                        weight={isWishlisted ? "Filled" : "Outline"}
                        className={cn("transition-transform", isWishlisted && "scale-110")}
                      />
                    </button>

                    {/* Quick Add Overlay on desktop */}
                    <div className="absolute inset-x-4 bottom-4 z-20 hidden md:block">
                      <AnimatePresence>
                        {hoveredId === product.id && (
                          <motion.div
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 12 }}
                            transition={{ duration: 0.25, ease: "easeOut" }}
                          >
                            <Button
                              onClick={(e) => handleAddToCart(product, e)}
                              className="w-full h-11 rounded-full bg-stone-950 text-white hover:bg-stone-800 dark:bg-white dark:text-stone-950 dark:hover:bg-stone-100 font-medium text-xs tracking-wider uppercase shadow-xl transition-all flex items-center justify-center gap-2"
                            >
                              <Bag2 size={16} />
                              <span>Ajouter au Rituel</span>
                            </Button>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  {/* Product Details */}
                  <div className="p-5 flex flex-col flex-1 justify-between">
                    <div>
                      {/* Botanical Category */}
                      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8C6542] dark:text-[#D4A574] mb-1.5 line-clamp-1">
                        {product.category}
                      </p>

                      {/* Product Name */}
                      <Link href={`/product/${product.id}`}>
                        <h3 className="font-serif text-lg font-normal text-foreground hover:text-[#8C6542] transition-colors line-clamp-1 tracking-tight">
                          {product.name}
                        </h3>
                      </Link>
                    </div>

                    <div className="pt-4 mt-2 border-t border-stone-100 dark:border-stone-800/80 flex items-center justify-between">
                      {/* Price */}
                      <div>
                        <p className="text-base font-semibold text-foreground tracking-tight">
                          {formatPrice(product.price)}
                        </p>
                      </div>

                      {/* Rating & Reviews */}
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Star size={13} weight="Filled" className="text-amber-500 fill-amber-500" />
                        <span className="font-medium text-foreground text-[11px]">{product.rating.toFixed(1)}</span>
                        <span className="text-[10px] text-muted-foreground">({product.reviews})</span>
                      </div>
                    </div>

                    {/* Mobile Quick Add */}
                    <div className="mt-4 md:hidden">
                      <Button
                        onClick={(e) => handleAddToCart(product, e)}
                        variant="secondary"
                        size="sm"
                        className="w-full rounded-full text-xs font-medium py-2 flex items-center justify-center gap-1.5"
                      >
                        <Bag2 size={14} />
                        <span>Ajouter au Panier</span>
                      </Button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* Mobile View All Button */}
        <div className="mt-10 text-center md:hidden">
          <Button 
            variant="outline" 
            onClick={() => router.push('/marketplace')}
            className="w-full max-w-xs rounded-full py-5 border-stone-300 dark:border-stone-700 text-sm font-medium"
          >
            <span>Découvrir toute la Boutique</span>
            <ArrowRight size={16} className="ml-2" />
          </Button>
        </div>
      </div>
    </section>
  )
}
