"use client"

import NextImage from "next/image"
import Link from "next/link"
import { Heart, Eye, Sparkles, Leaf, Location, ShoppingCart, Star, X } from "reicon-react"
import { Button } from "@/components/ui/button"
import { useCart } from "@/providers/cart-provider"
import { toast } from "sonner"
import { cn, formatPrice } from "@/lib/utils"

export interface ProductCardData {
  id: string
  name: string
  price: number | null | undefined
  image?: string
  images?: string[]
  hasRealImage?: boolean
  category?: string | { name?: string | null } | null
  seller?: string
  shop?: { name?: string | null } | null
  description?: string | null
  badge?: string | null
  rating?: number | null
  reviews?: number | null
}

interface ProductCardProps {
  product: ProductCardData
  isWishlisted?: boolean
  isWishlistLoading?: boolean
  onToggleWishlist?: (e: React.MouseEvent) => void
  onRemoveWishlist?: (e: React.MouseEvent) => void
  onAddToCart?: (e: React.MouseEvent) => void
  onQuickView?: () => void
  imageSizes?: string
  className?: string
}

export function ProductCard({
  product,
  isWishlisted = false,
  isWishlistLoading = false,
  onToggleWishlist,
  onRemoveWishlist,
  onAddToCart,
  onQuickView,
  imageSizes = "(max-width: 1023px) 46vw, 24vw",
  className,
}: ProductCardProps) {
  const { addItem } = useCart()

  const imageSrc =
    product.image ||
    (Array.isArray(product.images) && product.images[0] ? product.images[0] : "")
  const hasRealImage = product.hasRealImage ?? Boolean(imageSrc)

  const categoryLabel =
    typeof product.category === "string"
      ? product.category
      : product.category?.name || "Soin Botanique"

  const sellerLabel = product.seller || product.shop?.name || "NatureCasamance"
  const numericPrice =
    typeof product.price === "number" && product.price > 0 ? product.price : null

  const handleDefaultAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (onAddToCart) {
      onAddToCart(e)
      return
    }

    if (!numericPrice) return

    addItem({
      id: product.id.toString(),
      name: product.name,
      price: numericPrice,
      image: imageSrc || "/placeholder.jpg",
      seller: sellerLabel,
      organic: true,
    })
    toast.success(`${product.name} ajouté à votre panier.`)
  }

  return (
    <div
      className={cn(
        "h-full overflow-hidden border border-[#E8DFC9]/80 dark:border-stone-800/80 bg-white dark:bg-stone-900/70 hover:border-[#8C6542]/45 dark:hover:border-stone-600 hover:shadow-[0_14px_34px_-12px_rgba(45,36,30,0.12)] transition-all duration-500 rounded-2xl sm:rounded-3xl flex flex-col group/card relative",
        className
      )}
    >
      {/* Top Card Visual Area (Strict 4:5 Portrait) */}
      <div className="relative aspect-[4/5] overflow-hidden bg-[#FAF8F5] dark:bg-stone-950">
        {/* Optional Badge */}
        {product.badge && (
          <div className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 z-10 pointer-events-none">
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/92 dark:bg-stone-900/90 backdrop-blur-md text-[#2D241E] dark:text-stone-100 text-[8.5px] sm:text-[9.5px] font-semibold tracking-wider uppercase border border-[#E8DFC9]/70 shadow-xs">
              {product.badge}
            </span>
          </div>
        )}

        {/* Wishlist / Remove Action */}
        {onRemoveWishlist ? (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              onRemoveWishlist(e)
            }}
            aria-label={`Retirer ${product.name} des favoris`}
            title="Retirer des favoris"
            className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 z-20 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/90 dark:bg-stone-900/90 backdrop-blur-md flex items-center justify-center text-rose-500 hover:bg-rose-500 hover:text-white shadow-xs transition-all duration-300 cursor-pointer border border-[#E8DFC9]/60"
          >
            <X size={14} />
          </button>
        ) : onToggleWishlist ? (
          <button
            type="button"
            disabled={isWishlistLoading}
            onClick={onToggleWishlist}
            className={cn(
              "absolute top-2.5 right-2.5 sm:top-3 sm:right-3 z-20 w-8 h-8 sm:w-9 sm:h-9 rounded-full backdrop-blur-md flex items-center justify-center shadow-xs transition-all duration-300 cursor-pointer border border-[#E8DFC9]/60",
              isWishlisted
                ? "bg-red-500 text-white border-red-500"
                : "bg-white/90 dark:bg-stone-900/90 text-[#5C493C] hover:text-red-500"
            )}
            title={isWishlisted ? "Retirer des favoris" : "Ajouter aux favoris"}
            aria-label={isWishlisted ? "Retirer des favoris" : "Ajouter aux favoris"}
          >
            <Heart
              size={15}
              weight={isWishlisted ? "Filled" : "Outline"}
              className={cn(
                "transition-transform active:scale-125",
                isWishlisted && "fill-current"
              )}
            />
          </button>
        ) : null}

        {/* Product Image / Botanical Medallion Fallback */}
        <Link href={`/product/${product.id}`} className="block w-full h-full">
          {hasRealImage ? (
            <NextImage
              src={imageSrc}
              alt={product.name}
              fill
              className="object-cover object-center transition-transform duration-500 ease-out group-hover/card:scale-[1.03]"
              sizes={imageSizes}
            />
          ) : (
            <div className="w-full h-full relative overflow-hidden bg-gradient-to-b from-[#FAF8F5] via-[#F4EFEA] to-[#EAE2D5] dark:from-stone-900 dark:via-stone-950 dark:to-stone-950 flex flex-col justify-between p-3.5 sm:p-6 text-center group-hover/card:scale-[1.02] transition-transform duration-700 select-none">
              <div className="absolute inset-2.5 sm:inset-3 border border-[#D9CDBA]/50 dark:border-stone-800 rounded-2xl pointer-events-none" />

              <div className="relative z-10 flex items-center justify-between gap-1 w-full pr-10">
                <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#8C6542] dark:text-[#D4A574] truncate">
                  {categoryLabel}
                </span>
              </div>

              <div className="relative z-10 flex flex-col items-center justify-center my-auto py-1.5">
                <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-white dark:bg-stone-900 shadow-md border border-[#8C6542]/30 flex items-center justify-center mb-2 p-2 group-hover/card:scale-110 transition-all duration-500 overflow-hidden">
                  {sellerLabel.includes("NatureCasamance") ? (
                    <NextImage
                      src="/images/naturecasamance-logo.png"
                      alt="NatureCasamance"
                      width={40}
                      height={40}
                      className="object-contain"
                    />
                  ) : (
                    <Leaf size={20} className="text-[#8C6542]" />
                  )}
                </div>

                <span className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground mb-1 truncate max-w-full">
                  {sellerLabel}
                </span>

                <p className="font-serif text-xs sm:text-sm font-normal text-foreground leading-snug line-clamp-2 max-w-[200px] px-1">
                  {product.name}
                </p>
              </div>

              <div className="relative z-10 pt-2 border-t border-[#D9CDBA]/40 dark:border-stone-800 flex items-center justify-between text-[9px] text-muted-foreground">
                <span className="italic font-light">Casamance</span>
                <span className="font-medium tracking-wider uppercase text-[8px] text-[#8C6542] bg-[#8C6542]/10 px-2 py-0.5 rounded-full">
                  100% Bio
                </span>
              </div>
            </div>
          )}
        </Link>

        {/* Hover Quick View Trigger on Desktop */}
        {onQuickView && (
          <div className="absolute inset-x-3 bottom-3 translate-y-2 opacity-0 group-hover/card:translate-y-0 group-hover/card:opacity-100 group-focus-within/card:translate-y-0 group-focus-within/card:opacity-100 transition-all duration-300 ease-out z-10 hidden lg:flex">
            <Button
              type="button"
              onClick={onQuickView}
              className="w-full bg-white/95 dark:bg-stone-900/95 hover:bg-white text-[#2D241E] dark:text-stone-100 backdrop-blur-md shadow-md rounded-full h-9 text-xs font-medium gap-1.5 cursor-pointer border border-[#E8DFC9]/80 dark:border-stone-700"
            >
              <Eye size={14} /> Aperçu rapide
            </Button>
          </div>
        )}
      </div>

      {/* Card Info & Details (2027 Clean Editorial Structure) */}
      <div className="p-2.5 sm:p-4 flex-1 flex flex-col justify-between gap-2.5 bg-white dark:bg-stone-900">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-1.5">
            <span className="font-semibold text-[#8C6542] dark:text-[#D4A574] uppercase tracking-[0.14em] text-[9px] sm:text-[10px] truncate">
              {categoryLabel}
            </span>
            {product.reviews && product.reviews > 0 && product.rating ? (
              <span className="hidden sm:inline-flex items-center gap-0.5 text-[10px] text-[#5C493C] dark:text-stone-300 font-medium shrink-0">
                <Star size={11} weight="Filled" className="text-amber-500 fill-amber-500" />
                {Number(product.rating).toFixed(1)}
              </span>
            ) : (
              <span className="hidden sm:inline-flex items-center gap-0.5 text-[10px] text-[#5C493C]/70 dark:text-stone-400 shrink-0">
                <Location size={11} className="text-[#8C6542]/70" /> Casamance
              </span>
            )}
          </div>

          <Link href={`/product/${product.id}`} className="block">
            <h3 className="font-serif text-[13px] sm:text-[15px] font-medium text-[#2D241E] dark:text-stone-100 line-clamp-2 min-h-[2.5em] leading-snug group-hover/card:text-[#8C6542] transition-colors cursor-pointer">
              {product.name}
            </h3>
          </Link>

          {product.description && (
            <p className="hidden sm:line-clamp-2 text-[11px] sm:text-xs text-[#5C493C]/80 dark:text-stone-400 font-light leading-relaxed">
              {product.description}
            </p>
          )}
        </div>

        {/* Zero-Overflow Footer */}
        <div className="pt-2.5 border-t border-[#E8DFC9]/60 dark:border-stone-800 flex flex-wrap items-center justify-between gap-2">
          {numericPrice ? (
            <span className="text-sm sm:text-base font-bold font-serif text-[#2D241E] dark:text-stone-100 whitespace-nowrap">
              {formatPrice(numericPrice)}
            </span>
          ) : (
            <span className="text-[10px] font-semibold text-[#8C6542] bg-[#8C6542]/10 px-2.5 py-0.5 rounded-full inline-block whitespace-nowrap">
              Sur devis
            </span>
          )}

          {numericPrice ? (
            <Button
              size="sm"
              aria-label={`Ajouter ${product.name} au panier`}
              className="h-8 sm:h-9 px-3 sm:px-3.5 rounded-full bg-[#2D241E] hover:bg-[#8C6542] dark:bg-white dark:text-stone-950 text-white text-[11px] sm:text-xs font-semibold transition-all shadow-xs cursor-pointer gap-1.5 shrink-0"
              onClick={handleDefaultAddToCart}
            >
              <ShoppingCart size={13} /> <span>Ajouter</span>
            </Button>
          ) : onQuickView ? (
            <Button
              size="sm"
              variant="outline"
              aria-label={`Découvrir ${product.name}`}
              className="h-8 sm:h-9 px-3 sm:px-3.5 rounded-full border-[#E8DFC9] dark:border-stone-700 hover:border-[#8C6542] text-[#2D241E] dark:text-stone-100 text-[11px] sm:text-xs font-semibold transition-all cursor-pointer gap-1.5 shrink-0"
              onClick={onQuickView}
            >
              <Sparkles size={13} className="text-[#8C6542]" /> <span>Découvrir</span>
            </Button>
          ) : (
            <Button
              asChild
              size="sm"
              variant="outline"
              aria-label={`Découvrir ${product.name}`}
              className="h-8 sm:h-9 px-3 sm:px-3.5 rounded-full border-[#E8DFC9] dark:border-stone-700 hover:border-[#8C6542] text-[#2D241E] dark:text-stone-100 text-[11px] sm:text-xs font-semibold transition-all cursor-pointer gap-1.5 shrink-0"
            >
              <Link href={`/product/${product.id}`}>
                <Sparkles size={13} className="text-[#8C6542]" /> <span>Découvrir</span>
              </Link>
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
