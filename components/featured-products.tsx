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
import { ProductCard } from "@/components/product-card"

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
                className="flex flex-col h-full"
              >
                <ProductCard
                  product={product}
                  isWishlisted={isWishlisted}
                  isWishlistLoading={isLoadingWishlist === product.id}
                  onToggleWishlist={(e) => handleToggleWishlist(product.id, e)}
                  onAddToCart={(e) => handleAddToCart(product, e)}
                  imageSizes="(max-width: 1023px) 46vw, 24vw"
                />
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
