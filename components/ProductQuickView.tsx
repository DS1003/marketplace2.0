"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { X, Star, Box, MessageCircle, Clock, CheckCircle, ChevronRight, Bag2 } from "reicon-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import NextImage from "next/image"
import { getProductFullDetails } from "@/lib/actions/public"
import { formatPrice } from "@/lib/utils"
import Link from "next/link"

interface ProductQuickViewProps {
  productId: string
  onClose: () => void
}

export default function ProductQuickView({ productId, onClose }: ProductQuickViewProps) {
  const [product, setProduct] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      setLoading(true)
      const res = await getProductFullDetails(productId)
      if (res.success) {
        setProduct(res.data)
      }
      setLoading(false)
    }
    loadData()
  }, [productId])

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((s) => (
          <Star 
            key={s} 
            size={12}
            weight={s <= rating ? "Filled" : "Outline"}
            className={s <= rating ? 'text-amber-500 fill-amber-500' : 'text-stone-300 dark:text-stone-600'} 
          />
        ))}
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 md:p-8">
      {/* Backdrop */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/50 backdrop-blur-md"
      />

      {/* Modal */}
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 15 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 15 }}
        className="relative w-full max-w-4xl bg-[#FAF8F5] dark:bg-stone-900 rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col md:flex-row max-h-[90vh] border border-stone-200/80 dark:border-stone-800"
      >
        <button 
          onClick={onClose}
          aria-label="Fermer"
          className="absolute top-4 right-4 z-20 h-9 w-9 bg-white/90 dark:bg-stone-800/90 backdrop-blur-md rounded-full flex items-center justify-center text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 transition-all shadow-sm"
        >
          <X size={18} />
        </button>

        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center p-12 min-h-[400px]">
            <div className="h-10 w-10 border-2 border-[#8C6542]/30 border-t-[#8C6542] rounded-full animate-spin mb-4" />
            <p className="text-muted-foreground font-medium uppercase tracking-[0.2em] text-[10px]">Chargement du Soin...</p>
          </div>
        ) : !product ? (
          <div className="flex-1 p-12 text-center flex flex-col items-center justify-center">
             <Box size={40} className="text-stone-300 mb-3" />
             <p className="text-stone-600 dark:text-stone-400 font-medium">Soin introuvable.</p>
          </div>
        ) : (
          <>
            {/* Image Gallery Column */}
            <div className="w-full md:w-[45%] h-64 md:h-auto bg-stone-100 dark:bg-stone-950 relative shrink-0">
              <NextImage 
                src={product.images?.[0] || "/images/product-1.jpg"} 
                alt={product.name} 
                fill 
                className="object-cover"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
              
              <div className="absolute bottom-6 left-6 right-6">
                <Badge className="bg-white/90 dark:bg-stone-900/90 backdrop-blur-md text-stone-900 dark:text-stone-100 border-none px-3 py-1 text-[10px] uppercase font-semibold tracking-widest mb-2 shadow-sm">
                  {product.category?.name || "Casamance Botanique"}
                </Badge>
                <h3 className="text-white font-serif text-2xl font-normal leading-tight drop-shadow-sm">{product.name}</h3>
              </div>
            </div>

            {/* Details Column */}
            <div className="flex-1 flex flex-col bg-white dark:bg-stone-900 overflow-y-auto">
              {/* Product Header */}
              <div className="p-8 pb-4">
                <div className="flex justify-between items-start mb-4">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-[#8C6542] dark:text-[#D4A574]">Garantie Botanique</p>
                    <div className="flex items-center gap-1.5">
                       <span className="text-xs font-semibold text-stone-800 dark:text-stone-200">{product.category?.name || "Casamance Terroir"}</span>
                       <CheckCircle size={15} className="text-emerald-500" />
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-1">Prix du soin</p>
                    <p className="text-2xl font-serif font-normal text-foreground">{formatPrice(product.price)}</p>
                  </div>
                </div>

                <div className="bg-[#FAF8F5] dark:bg-stone-950/60 rounded-2xl p-4 flex gap-6 border border-stone-200/60 dark:border-stone-800">
                   <div className="space-y-1">
                      <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">Note Globale</p>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-foreground">{product.avgRating.toFixed(1)}</span>
                        {renderStars(Math.round(product.avgRating))}
                      </div>
                   </div>
                   <div className="w-px h-8 bg-stone-200 dark:bg-stone-800 self-center" />
                   <div className="space-y-1">
                      <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">Avis</p>
                      <p className="text-sm font-semibold text-foreground flex items-center gap-1.5 leading-none">
                        <MessageCircle size={14} className="text-[#8C6542]" /> {product.reviewCount}
                      </p>
                   </div>
                </div>
              </div>

              {/* Description */}
              <div className="px-8 py-3">
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-foreground mb-2">Description du Soin</h4>
                <p className="text-sm text-muted-foreground leading-relaxed italic border-l-2 border-[#8C6542]/30 pl-4 py-1">
                  &ldquo;{product.description || 'Formulation botanique pure élaborée au cœur des forêts de Casamance.'}&rdquo;
                </p>
              </div>

              {/* Reviews Section */}
              <div className="px-8 py-5 bg-[#FAF8F5]/60 dark:bg-stone-950/30 flex-1">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-foreground">Avis des Clients</h4>
                  <span className="text-[9px] font-semibold bg-white dark:bg-stone-900 px-2.5 py-1 rounded-full border border-stone-200/60 dark:border-stone-800 text-muted-foreground">Rituels Partagés</span>
                </div>

                <div className="space-y-2.5">
                  {product.reviews?.length > 0 ? (
                    product.reviews.map((r: any) => (
                      <div key={r.id} className="bg-white dark:bg-stone-900 p-3.5 rounded-2xl border border-stone-200/60 dark:border-stone-800 shadow-xs">
                        <div className="flex justify-between items-start mb-1.5">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-stone-100 overflow-hidden relative">
                               <NextImage src={r.user?.image || "/images/founder-1.jpg"} alt={r.user?.name || "Client"} fill className="object-cover" />
                            </div>
                            <div>
                               <p className="text-xs font-semibold text-foreground leading-none">{r.user?.name}</p>
                               <div className="flex items-center gap-1.5 mt-1">
                                  {renderStars(r.rating)}
                                  <span className="text-[8px] text-muted-foreground uppercase font-mono">{new Date(r.createdAt).toLocaleDateString()}</span>
                               </div>
                            </div>
                          </div>
                        </div>
                        <p className="text-xs text-muted-foreground leading-normal pl-8 italic">
                          &ldquo;{r.comment}&rdquo;
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-6">
                       <Clock size={28} className="text-stone-300 dark:text-stone-700 mx-auto mb-2" />
                       <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Aucun avis pour l&apos;instant</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Modal Footer/Actions */}
              <div className="p-6 bg-white dark:bg-stone-900 border-t border-stone-200/60 dark:border-stone-800 flex gap-3">
                <Button onClick={onClose} variant="outline" className="flex-1 rounded-full h-11 uppercase text-[10px] font-bold tracking-widest border-stone-300 dark:border-stone-700">
                  Fermer
                </Button>
                <Button asChild className="flex-1 rounded-full h-11 bg-stone-950 text-white hover:bg-stone-800 dark:bg-white dark:text-stone-950 uppercase text-[10px] font-bold tracking-widest">
                  <Link href={`/product/${product.id}`} onClick={onClose} className="flex items-center justify-center gap-1">
                    <span>Voir en Boutique</span>
                    <ChevronRight size={14} />
                  </Link>
                </Button>
              </div>
            </div>
          </>
        )}
      </motion.div>
    </div>
  )
}
