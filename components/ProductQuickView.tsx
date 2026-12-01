"use client"

import { useState, useEffect } from "react"
import NextImage from "next/image"
import Link from "next/link"
import { Star, ShieldCheck, Box, Leaf, Sparkles, ArrowRight } from "reicon-react"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { getProductFullDetails } from "@/lib/actions/public"
import { formatPrice, cleanCatalogIntro } from "@/lib/utils"

interface ProductQuickViewProps {
  productId: string | null
  onClose: () => void
}

export function ProductQuickView({ productId, onClose }: ProductQuickViewProps) {
  const [product, setProduct] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (productId) {
      setLoading(true)
      getProductFullDetails(productId)
        .then((res: any) => {
          if (res.success) {
            setProduct(res.data)
          }
        })
        .finally(() => setLoading(false))
    } else {
      setProduct(null)
    }
  }, [productId])

  const hasRealImage = Boolean(product?.images?.[0])

  return (
    <Dialog open={Boolean(productId)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-[calc(100vw-1.5rem)] sm:max-w-3xl max-h-[90dvh] overflow-y-auto md:overflow-hidden p-0 rounded-3xl sm:rounded-[2.25rem] border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-stone-900 shadow-2xl">
        <DialogTitle className="sr-only">
          {product?.name || "Aperçu du soin"}
        </DialogTitle>

        {loading ? (
          <div className="flex flex-col items-center justify-center p-12 min-h-[340px]">
            <div className="h-10 w-10 border-2 border-[#8C6542]/30 border-t-[#8C6542] rounded-full animate-spin mb-4" />
            <p className="text-muted-foreground font-medium uppercase tracking-[0.2em] text-[10px]">Chargement du Soin...</p>
          </div>
        ) : !product ? (
          <div className="p-12 text-center flex flex-col items-center justify-center min-h-[260px]">
            <Box size={40} className="text-stone-300 mb-3" />
            <p className="text-stone-600 dark:text-stone-400 font-medium">Soin introuvable.</p>
          </div>
        ) : (
          <div className="flex flex-col md:flex-row md:items-stretch">
            {/* Image Gallery Column (Strict 4:5 Portrait) */}
            <div className="w-full max-w-[340px] mx-auto md:mx-0 md:max-w-none md:w-[42%] aspect-[4/5] bg-[#FAF8F5] dark:bg-stone-950 relative shrink-0">
              {hasRealImage ? (
                <NextImage 
                  src={product.images[0]} 
                  alt={product.name} 
                  fill 
                  className="object-cover object-center"
                  sizes="(max-width: 767px) 340px, 360px"
                  priority
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-b from-[#FAF8F5] via-[#F4EFEA] to-[#EAE2D5]">
                  <div className="w-16 h-16 rounded-full bg-white shadow-md border border-[#8C6542]/30 flex items-center justify-center mb-3 p-3">
                    <Leaf size={26} className="text-[#8C6542]" />
                  </div>
                  <p className="font-serif text-base text-stone-800">{product.name}</p>
                </div>
              )}
            </div>

            {/* Details Column */}
            <div className="flex-1 min-w-0 flex flex-col justify-between bg-white dark:bg-stone-900 md:max-h-[90dvh] md:overflow-y-auto p-5 sm:p-7 space-y-5">
              <div className="space-y-4">
                <div className="space-y-2 pr-8">
                  <Badge className="bg-[#8C6542]/10 text-[#8C6542] dark:text-[#D4A574] border-none px-3 py-0.5 text-[10px] uppercase font-semibold tracking-widest">
                    {product.category?.name || "Casamance Botanique"}
                  </Badge>
                  <h2 className="font-serif text-xl sm:text-2xl font-normal text-foreground leading-snug">
                    {product.name}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div>
                    <p className="text-[10px] uppercase font-semibold tracking-widest text-muted-foreground mb-0.5">Tarif Officiel</p>
                    <p className="text-xl sm:text-2xl font-serif font-normal text-foreground">
                      {product.price ? formatPrice(product.price) : "Sur devis"}
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-full text-xs font-medium">
                    <ShieldCheck size={14} /> Garantie Botanique
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs">
                  {product.reviewCount > 0 ? (
                    <div className="flex items-center gap-1.5">
                      <div className="flex text-amber-500">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} size={14} weight={i < Math.round(product.avgRating) ? "Filled" : "Outline"} className={i < Math.round(product.avgRating) ? "fill-amber-500" : "text-stone-300"} />
                        ))}
                      </div>
                      <span className="font-semibold text-foreground">{product.avgRating.toFixed(1)}</span>
                      <span className="text-muted-foreground">({product.reviewCount} avis)</span>
                    </div>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[#8C6542] font-medium">
                      <Sparkles size={13} /> Nouveau rituel
                    </span>
                  )}
                </div>

                <Separator className="bg-stone-200/60 dark:bg-stone-800/60" />

                <div className="space-y-1.5">
                  <h3 className="text-[10px] uppercase font-semibold tracking-widest text-muted-foreground">Description & Actifs</h3>
                  <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed font-light">
                    {cleanCatalogIntro(product.description)}
                  </p>
                </div>

                {Array.isArray(product.reviews) && product.reviews.length > 0 && (
                  <div className="space-y-2.5 pt-2">
                    <h3 className="text-[10px] uppercase font-semibold tracking-widest text-muted-foreground">Derniers Avis</h3>
                    <div className="space-y-2">
                      {product.reviews.slice(0, 2).map((r: any) => (
                        <div key={r.id} className="p-3 bg-[#FAF8F5] dark:bg-stone-800/40 rounded-2xl border border-stone-200/50 dark:border-stone-800/50 space-y-1.5">
                          <div className="flex justify-between items-center gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <div className="h-6 w-6 rounded-full bg-stone-900 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                                {(r.user?.name || "C").charAt(0).toUpperCase()}
                              </div>
                              <span className="text-xs font-semibold text-foreground truncate">{r.user?.name || "Client vérifié"}</span>
                            </div>
                            <span className="text-[11px] font-semibold text-amber-600 shrink-0">★ {r.rating}/5</span>
                          </div>
                          {r.comment && <p className="text-xs text-muted-foreground italic line-clamp-2">&ldquo;{r.comment}&rdquo;</p>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-stone-200/60 dark:border-stone-800/60 flex flex-col sm:flex-row gap-2.5">
                <Button asChild className="flex-1 h-11 rounded-full bg-stone-950 text-white hover:bg-stone-800 text-xs font-semibold">
                  <Link href={`/product/${product.id}`} onClick={onClose}>
                    <span>Voir la fiche complète</span>
                    <ArrowRight size={14} className="ml-1.5" />
                  </Link>
                </Button>
                <Button onClick={onClose} variant="outline" className="h-11 rounded-full px-5 text-xs font-medium">
                  Fermer
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

export default ProductQuickView
