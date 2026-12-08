"use client"

import { useState } from "react"
import Link from "next/link"
import NextImage from "next/image"
import { motion, AnimatePresence } from "framer-motion"
import {
    Trash2, Plus, Minus, ArrowRight, Heart,
    ShieldCheck, Truck, CornerDownLeft, ArrowLeft, Info, HelpCircle, Leaf
} from "lucide-react"
import { ShoppingCart } from "reicon-react"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Input } from "@/components/ui/input"
import { FadeContent } from "@/components/ui/fade-content"
import { useCart } from "@/providers/cart-provider"
import { formatPrice } from "@/lib/utils"
import { toggleWishlist } from "@/lib/actions/wishlist"
import { toast } from "sonner"

export default function CartPage() {
    const { items: cartItems, updateQuantity, removeItem, subtotal } = useCart()
    const [promoCode, setPromoCode] = useState("")
    const [savingId, setSavingId] = useState<string | null>(null)

    const shipping = cartItems.length > 0 ? 2500 : 0
    const tax = Math.round(subtotal * 0.05)
    const total = subtotal + shipping + tax

    const handleSaveToWishlist = async (productId: string) => {
        setSavingId(productId)
        try {
            const res = await toggleWishlist(productId)
            if (!res.success) {
                toast.error(res.error || "Connexion requise pour sauvegarder en favori.")
            } else {
                toast.success(
                    res.isWishlisted
                        ? "Article sauvegardé dans vos favoris."
                        : "Article retiré de vos favoris."
                )
            }
        } catch {
            toast.error("Une erreur est survenue lors de la sauvegarde.")
        } finally {
            setSavingId(null)
        }
    }

    const handleApplyPromo = () => {
        const cleaned = promoCode.trim()
        if (!cleaned) {
            toast.error("Veuillez saisir un code promotionnel.")
            return
        }
        toast.info(`Le code « ${cleaned.toUpperCase()} » n'est pas valide ou a expiré.`)
    }

    if (cartItems.length === 0) {
        return (
            <div className="min-h-dvh bg-[#FDFBF7]">
                <section className="pt-24 sm:pt-32 lg:pt-36 pb-24 px-4 flex flex-col items-center justify-center text-center space-y-8">
                    <div className="w-20 h-20 sm:w-24 sm:h-24 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-2">
                        <ShoppingCart size={36} className="w-9 h-9 sm:w-10 sm:h-10" />
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-bold text-[#2D241E]">Votre panier est vide</h1>
                    <p className="text-sm sm:text-base text-muted-foreground max-w-md italic">
                        Découvrez notre sélection premium de rituels de beauté sénégalais bio et commencez votre voyage dès aujourd&apos;hui.
                    </p>
                    <Button asChild size="lg" className="rounded-full px-8 sm:px-12 h-13 sm:h-14 text-base sm:text-lg bg-primary hover:bg-primary/90 text-white shadow-xl shadow-primary/20 transition-all active:scale-95 group">
                        <Link href="/marketplace">
                            Découvrir la Boutique <ArrowRight className="w-5 h-5 ml-2 transition-transform group-hover:translate-x-1" />
                        </Link>
                    </Button>
                </section>
            </div>
        )
    }

    return (
        <div className="min-h-dvh bg-[#FDFBF7]">

            <section className="pt-24 sm:pt-32 lg:pt-36 pb-28 lg:pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
                <div className="flex flex-col lg:flex-row items-start gap-8 xl:gap-14">

                    {/* Left Side: Cart Items */}
                    <div className="w-full lg:w-[62%] xl:w-[65%] min-w-0 space-y-10 sm:space-y-12">
                        <div className="flex items-center justify-between gap-4 pb-6 border-b border-border/40">
                            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[#2D241E]">Panier Ritual</h1>
                            <span className="text-xs sm:text-sm font-bold text-muted-foreground uppercase tracking-widest shrink-0">{cartItems.length} article{cartItems.length > 1 ? 's' : ''}</span>
                        </div>

                        <div className="space-y-6 sm:space-y-8">
                            <AnimatePresence>
                                {cartItems.map((item) => (
                                    <motion.div
                                        key={item.id}
                                        layout
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        className="group py-6 sm:py-8 first:pt-0 border-b border-border/40 last:border-none flex items-start gap-4 sm:gap-6 md:gap-8"
                                    >
                                        <Link href={`/product/${item.id}`} className="relative w-20 sm:w-24 md:w-32 aspect-[4/5] shrink-0 rounded-2xl overflow-hidden bg-muted shadow-sm hover:shadow-xl transition-shadow duration-500">
                                            {item.image ? (
                                                <NextImage src={item.image} alt={item.name} fill className="object-cover object-center" sizes="(max-width: 640px) 80px, (max-width: 768px) 96px, 128px" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-[10px] font-serif italic text-stone-400">Moomel</div>
                                            )}
                                        </Link>

                                        <div className="min-w-0 flex-1 space-y-3 sm:space-y-4">
                                            <div className="flex flex-col sm:flex-row sm:justify-between items-start gap-1.5 sm:gap-4">
                                                <div className="min-w-0 space-y-1">
                                                    <span className="text-[10px] font-bold uppercase tracking-widest text-primary italic block truncate">{item.seller}</span>
                                                    <Link href={`/product/${item.id}`} className="text-base sm:text-xl font-bold text-[#2D241E] hover:text-primary transition-colors block break-words">
                                                        {item.name}
                                                    </Link>
                                                    {item.organic && (
                                                        <div className="flex items-center gap-1 text-[10px] font-bold text-green-700 grayscale hover:grayscale-0 transition-all">
                                                            <Leaf className="w-3 h-3 shrink-0" /> 100% Bio
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="text-base sm:text-xl font-semibold sm:font-light text-[#2D241E] underline decoration-primary/20 decoration-2 underline-offset-4 whitespace-nowrap shrink-0">
                                                    {formatPrice(item.price * item.quantity)}
                                                </div>
                                            </div>

                                            <div className="flex flex-col sm:flex-row sm:items-center justify-between pt-1 sm:pt-2 gap-3 sm:gap-4">
                                                <div className="flex self-start sm:self-auto items-center border border-border/60 rounded-full p-0.5 bg-stone-50 group-hover:bg-white group-hover:border-primary/20 transition-all duration-500 shadow-sm">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        aria-label={`Diminuer la quantité de ${item.name}`}
                                                        className="w-11 h-11 rounded-full hover:bg-white"
                                                        onClick={() => updateQuantity(item.id, -1)}
                                                    >
                                                        <Minus className="w-3.5 h-3.5" />
                                                    </Button>
                                                    <span className="w-9 text-center text-sm font-bold">{item.quantity}</span>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        aria-label={`Augmenter la quantité de ${item.name}`}
                                                        className="w-11 h-11 rounded-full hover:bg-white"
                                                        onClick={() => updateQuantity(item.id, 1)}
                                                    >
                                                        <Plus className="w-3.5 h-3.5" />
                                                    </Button>
                                                </div>

                                                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="min-h-11 px-3 sm:px-4 text-muted-foreground hover:text-red-500 rounded-full text-xs font-bold uppercase tracking-widest gap-2"
                                                        onClick={() => removeItem(item.id)}
                                                    >
                                                        <Trash2 className="w-4 h-4 shrink-0" /> Supprimer
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        disabled={savingId === item.id}
                                                        onClick={() => handleSaveToWishlist(item.id)}
                                                        className="min-h-11 px-3 sm:px-4 text-primary hover:bg-primary/10 rounded-full text-xs font-bold uppercase tracking-widest gap-2"
                                                    >
                                                        <Heart className="w-4 h-4 shrink-0" /> Sauvegarder
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>

                        <div className="pt-6 sm:pt-10 space-y-6">
                            <Link href="/marketplace" className="min-h-11 inline-flex items-center gap-2 text-sm font-bold text-[#2D241E] hover:text-primary transition-colors">
                                <ArrowLeft className="w-4 h-4 shrink-0" /> Continuer mes achats
                            </Link>

                            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6 pt-6 sm:pt-10">
                                <div className="flex items-center gap-4 p-4 sm:p-5 bg-white border border-[#E9E1D6] rounded-2xl md:rounded-3xl shadow-sm hover:shadow-xl transition-all h-full">
                                    <div className="w-10 h-10 shrink-0 rounded-full bg-primary/10 flex items-center justify-center text-primary"><ShieldCheck className="w-5 h-5" /></div>
                                    <span className="text-xs font-bold uppercase tracking-widest text-[#2D241E] leading-tight">Paiement Sécurisé</span>
                                </div>
                                <div className="flex items-center gap-4 p-4 sm:p-5 bg-white border border-[#E9E1D6] rounded-2xl md:rounded-3xl shadow-sm hover:shadow-xl transition-all h-full">
                                    <div className="w-10 h-10 shrink-0 rounded-full bg-primary/10 flex items-center justify-center text-primary"><Truck className="w-5 h-5" /></div>
                                    <span className="text-xs font-bold uppercase tracking-widest text-[#2D241E] leading-tight">Logistique Rapide</span>
                                </div>
                                <div className="flex items-center gap-4 p-4 sm:p-5 bg-white border border-[#E9E1D6] rounded-2xl md:rounded-3xl shadow-sm hover:shadow-xl transition-all h-full">
                                    <div className="w-10 h-10 shrink-0 rounded-full bg-primary/10 flex items-center justify-center text-primary"><CornerDownLeft className="w-5 h-5" /></div>
                                    <span className="text-xs font-bold uppercase tracking-widest text-[#2D241E] leading-tight">Retours Faciles</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Side: Order Summary */}
                    <aside className="w-full lg:w-[38%] xl:w-[35%] shrink-0 lg:sticky lg:top-28">
                        <Card className="border-none shadow-2xl rounded-[2rem] md:rounded-[3rem] overflow-hidden bg-white">
                            <div className="p-5 sm:p-8 xl:p-10 space-y-6 sm:space-y-8">
                                <h2 className="text-2xl font-bold text-[#2D241E]">Résumé Ritual</h2>

                                <div className="space-y-5 sm:space-y-6">
                                    <div className="flex justify-between gap-3 text-muted-foreground text-sm font-medium">
                                        <span>Sous-total</span>
                                        <span className="text-[#2D241E] italic underline decoration-primary/10 decoration-2 underline-offset-4 whitespace-nowrap">{formatPrice(subtotal)}</span>
                                    </div>
                                    <div className="flex justify-between gap-3 text-muted-foreground text-sm font-medium">
                                        <div className="flex items-center gap-1.5">Livraison <HelpCircle className="w-3.5 h-3.5 opacity-50 shrink-0" /></div>
                                        <span className="text-[#2D241E] italic decoration-primary/10 underline-offset-4 decoration-2 underline whitespace-nowrap">{formatPrice(shipping)}</span>
                                    </div>
                                    <div className="flex justify-between gap-3 text-muted-foreground text-sm font-medium">
                                        <span>Taxes (5%)</span>
                                        <span className="text-[#2D241E] italic decoration-primary/10 underline-offset-4 decoration-2 underline whitespace-nowrap">{formatPrice(tax)}</span>
                                    </div>
                                    <Separator className="bg-border/40" />
                                    <div className="flex justify-between items-baseline gap-3 text-[#2D241E]">
                                        <span className="text-base sm:text-lg font-bold italic tracking-tighter uppercase">Montant Total</span>
                                        <span className="text-2xl sm:text-3xl xl:text-4xl font-light tracking-tighter decoration-primary/20 underline underline-offset-8 whitespace-nowrap">{formatPrice(total)}</span>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div className="relative group">
                                        <Input
                                            aria-label="Code promotionnel"
                                            placeholder="Code Promo"
                                            value={promoCode}
                                            onChange={(e) => setPromoCode(e.target.value)}
                                            className="h-14 rounded-2xl bg-[#FDFBF7] border-[#E9E1D6] pr-28 text-base sm:text-sm font-medium focus:ring-primary/20 transition-all duration-500 group-hover:bg-white"
                                        />
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={handleApplyPromo}
                                            className="absolute right-1.5 top-1/2 -translate-y-1/2 h-11 px-3 rounded-xl text-xs font-bold uppercase tracking-widest text-primary hover:bg-primary/5 transition-all"
                                        >
                                            Appliquer
                                        </Button>
                                    </div>
                                </div>

                                <div className="space-y-4 pt-4 sm:pt-6">
                                    <Button asChild className="w-full h-14 sm:h-16 rounded-2xl bg-primary hover:bg-primary/90 text-white shadow-xl shadow-primary/20 text-base sm:text-lg font-bold gap-3 transition-transform active:scale-95 group">
                                        <Link href="/checkout">
                                            Valider la commande <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                                        </Link>
                                    </Button>
                                    <div className="flex items-center justify-center gap-2 text-[10px] text-muted-foreground font-bold tracking-widest uppercase text-center">
                                        <Info className="w-3 h-3 shrink-0" /> Ritual Sécurisé protégé par SSL
                                    </div>
                                </div>
                            </div>

                            <div className="p-6 sm:p-8 bg-stone-50 border-t border-border/40 flex justify-center gap-6 opacity-30">
                                <div className="w-10 h-6 bg-stone-600 rounded grayscale-0" />
                                <div className="w-10 h-6 bg-stone-500 rounded grayscale-0" />
                                <div className="w-10 h-6 bg-stone-400 rounded grayscale-0" />
                            </div>
                        </Card>

                        {/* Recommendation Card */}
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 }}
                            className="mt-6 sm:mt-8 p-6 sm:p-8 xl:p-10 bg-[#2D241E] rounded-[2rem] sm:rounded-[2.5rem] text-white shadow-xl relative overflow-hidden group border border-[#2D241E] hover:border-primary/50 transition-all duration-700"
                        >
                            <div className="relative z-10 space-y-4">
                                <h3 className="text-xl font-bold italic">Parfait pour vous</h3>
                                <p className="text-white/60 text-sm leading-relaxed">
                                    Notre <span className="text-primary italic">Sérum Baobab</span> est le compagnon idéal de votre rituel au Beurre de Karité. Ajoutez-le maintenant et profitez de <strong>10% de réduction</strong> sur l&apos;ensemble de votre panier.
                                </p>
                                <Button asChild variant="outline" className="rounded-full border-white/20 text-white hover:bg-white hover:text-black mt-4 h-11 px-6 text-xs uppercase tracking-widest font-bold">
                                    <Link href="/marketplace">
                                        Découvrir + {formatPrice(15000)}
                                    </Link>
                                </Button>
                            </div>
                            {/* Decorative Pattern */}
                            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
                            <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-primary/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-1000" />
                        </motion.div>
                    </aside>
                </div>
            </section>

            {/* Sticky Mobile Bottom Checkout Bar */}
            <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E9E1D6] px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_30px_rgba(45,36,30,0.08)]">
                <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
                    <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Total TTC</p>
                        <p className="text-lg sm:text-xl font-bold text-[#2D241E] whitespace-nowrap">{formatPrice(total)}</p>
                    </div>
                    <Button asChild className="h-12 px-6 sm:px-8 rounded-full bg-primary hover:bg-primary/90 text-white font-bold text-sm shadow-lg shadow-primary/20 shrink-0 gap-2">
                        <Link href="/checkout">
                            Commander <ArrowRight className="w-4 h-4" />
                        </Link>
                    </Button>
                </div>
            </div>

        </div>
    )
}
