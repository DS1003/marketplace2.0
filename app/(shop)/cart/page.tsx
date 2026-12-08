"use client"

import { useState } from "react"
import Link from "next/link"
import NextImage from "next/image"
import { motion, AnimatePresence } from "framer-motion"
import {
    Trash2, Plus, Minus, ArrowRight, Heart,
    ShieldCheck, Truck, CornerDownLeft, ArrowLeft, Lock,
    ChevronRight, Sparkles, Leaf
} from "lucide-react"
import { ShoppingCart } from "reicon-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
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
            <div className="min-h-dvh bg-[#FDFBF7] text-[#2D241E]">
                <section className="pt-28 sm:pt-36 pb-24 px-4 flex flex-col items-center justify-center text-center">
                    <div className="max-w-md w-full bg-white rounded-3xl border border-[#E8DFC9] p-8 sm:p-10 shadow-xs space-y-6">
                        <div className="w-16 h-16 bg-[#F5EFE4] border border-[#E8DFC9] rounded-full flex items-center justify-center text-[#8C6542] mx-auto">
                            <ShoppingCart size={28} />
                        </div>
                        <div className="space-y-2">
                            <h1 className="text-2xl sm:text-3xl font-bold font-serif text-[#2D241E]">
                                Votre panier est vide
                            </h1>
                            <p className="text-sm text-[#5C493C] font-light leading-relaxed">
                                Découvrez nos soins botaniques formulés au Sénégal et composez votre routine naturelle.
                            </p>
                        </div>
                        <Button
                            asChild
                            className="w-full sm:w-auto rounded-full px-8 h-12 text-xs sm:text-sm font-bold bg-[#2D241E] hover:bg-primary text-white shadow-md transition-all group"
                        >
                            <Link href="/marketplace">
                                Découvrir la Boutique
                                <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
                            </Link>
                        </Button>
                    </div>
                </section>
            </div>
        )
    }

    return (
        <div className="min-h-dvh bg-[#FDFBF7] text-[#2D241E] selection:bg-amber-100 selection:text-amber-900">
            <div className="pt-20 pb-28 sm:pt-24 lg:pt-[92px] lg:pb-24 px-3.5 sm:px-6 lg:px-8 max-w-[1440px] mx-auto">

                {/* 1️⃣ Fil d'Ariane (aligné sur la page produit) */}
                <nav
                    aria-label="Fil d'Ariane"
                    className="flex items-center gap-1.5 sm:gap-2 mb-5 lg:mb-6 text-xs text-[#7A6452] overflow-x-auto whitespace-nowrap hide-scrollbar no-scrollbar"
                >
                    <Link href="/" className="hover:text-[#2D241E] transition-colors py-1">
                        Accueil
                    </Link>
                    <ChevronRight className="w-3.5 h-3.5 text-[#CBBBA4] shrink-0" />
                    <Link href="/marketplace" className="hover:text-[#2D241E] transition-colors py-1">
                        La Boutique
                    </Link>
                    <ChevronRight className="w-3.5 h-3.5 text-[#CBBBA4] shrink-0" />
                    <span className="text-[#2D241E] font-semibold">Mon Panier</span>
                </nav>

                {/* Page Title Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 mb-6 lg:mb-8 pb-4 border-b border-[#E8DFC9]/70">
                    <div>
                        <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#8C6542] block mb-1">
                            Sélection Botanique
                        </span>
                        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-serif tracking-tight text-[#2D241E]">
                            Mon Panier
                        </h1>
                    </div>
                    <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F5EFE4] border border-[#E8DFC9] text-xs font-semibold text-[#2D241E]">
                        <ShoppingCart size={14} className="text-[#8C6542]" />
                        {cartItems.length} article{cartItems.length > 1 ? "s" : ""}
                    </span>
                </div>

                {/* 2️⃣ Two-Column Cart Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 xl:gap-12 items-start">

                    {/* Left Column: Cart Items + Guarantees */}
                    <div className="lg:col-span-7 xl:col-span-8 space-y-5">
                        <div className="space-y-3.5">
                            <AnimatePresence>
                                {cartItems.map((item) => (
                                    <motion.div
                                        key={item.id}
                                        layout
                                        initial={{ opacity: 0, y: 12 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.96 }}
                                        className="rounded-3xl bg-white border border-[#E8DFC9] p-3.5 sm:p-5 shadow-2xs flex items-start gap-3.5 sm:gap-5"
                                    >
                                        <Link
                                            href={`/product/${item.id}`}
                                            className="relative w-20 sm:w-24 md:w-28 aspect-[4/5] shrink-0 rounded-2xl overflow-hidden bg-[#FAF8F5] border border-[#E8DFC9]/80"
                                        >
                                            {item.image ? (
                                                <NextImage
                                                    src={item.image}
                                                    alt={item.name}
                                                    fill
                                                    className="object-cover object-center"
                                                    sizes="(max-width: 640px) 80px, 112px"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-[10px] font-serif italic text-[#8C6542]">
                                                    Moomel
                                                </div>
                                            )}
                                        </Link>

                                        <div className="min-w-0 flex-1 space-y-3">
                                            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-1.5 sm:gap-4">
                                                <div className="min-w-0 space-y-1">
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100/80 border border-amber-300/60 text-[10px] font-bold text-amber-950 uppercase tracking-wider">
                                                        <Sparkles className="w-2.5 h-2.5 text-amber-700 shrink-0" />
                                                        <span className="truncate max-w-[160px]">{item.seller}</span>
                                                    </span>
                                                    <Link
                                                        href={`/product/${item.id}`}
                                                        className="block text-base sm:text-lg font-bold font-serif text-[#2D241E] hover:text-[#8C6542] transition-colors leading-snug"
                                                    >
                                                        {item.name}
                                                    </Link>
                                                    {item.organic && (
                                                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-800">
                                                            <Leaf className="w-3 h-3 shrink-0" /> 100% Botanique
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="text-lg sm:text-xl font-bold font-serif text-[#2D241E] whitespace-nowrap shrink-0">
                                                    {formatPrice(item.price * item.quantity)}
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-[#E8DFC9]/50">
                                                <div className="inline-flex items-center border border-[#E8DFC9] rounded-full p-0.5 bg-[#FDFBF7]">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        aria-label={`Diminuer la quantité de ${item.name}`}
                                                        className="w-9 h-9 rounded-full hover:bg-white text-[#2D241E] cursor-pointer"
                                                        onClick={() => updateQuantity(item.id, -1)}
                                                    >
                                                        <Minus className="w-3.5 h-3.5" />
                                                    </Button>
                                                    <span className="w-8 text-center text-sm font-bold text-[#2D241E]">
                                                        {item.quantity}
                                                    </span>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        aria-label={`Augmenter la quantité de ${item.name}`}
                                                        className="w-9 h-9 rounded-full hover:bg-white text-[#2D241E] cursor-pointer"
                                                        onClick={() => updateQuantity(item.id, 1)}
                                                    >
                                                        <Plus className="w-3.5 h-3.5" />
                                                    </Button>
                                                </div>

                                                <div className="flex items-center gap-1">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        disabled={savingId === item.id}
                                                        onClick={() => handleSaveToWishlist(item.id)}
                                                        className="h-9 px-3 rounded-full text-xs font-medium text-[#7A6452] hover:text-[#2D241E] hover:bg-[#F5EFE4] gap-1.5 cursor-pointer"
                                                    >
                                                        <Heart className="w-3.5 h-3.5 shrink-0" />
                                                        <span className="hidden min-[380px]:inline">Favoris</span>
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => removeItem(item.id)}
                                                        className="h-9 px-3 rounded-full text-xs font-medium text-[#7A6452] hover:text-rose-600 hover:bg-rose-50 gap-1.5 cursor-pointer"
                                                    >
                                                        <Trash2 className="w-3.5 h-3.5 shrink-0" />
                                                        <span className="hidden min-[380px]:inline">Supprimer</span>
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>

                        <div className="pt-1">
                            <Link
                                href="/marketplace"
                                className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#8C6542] hover:text-[#2D241E] transition-colors py-1"
                            >
                                <ArrowLeft className="w-4 h-4 shrink-0" /> Continuer mes achats
                            </Link>
                        </div>

                        {/* Garanties Moomel (alignées sur le style de la page produit) */}
                        <div className="p-2.5 sm:p-3 rounded-3xl bg-white/60 border border-[#E8DFC9]">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-2xl bg-[#FDFBF7] border border-[#E8DFC9]/80">
                                    <div className="w-8 h-8 rounded-full bg-emerald-500/12 text-emerald-800 flex items-center justify-center shrink-0">
                                        <ShieldCheck className="w-4 h-4" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#2D241E] leading-tight">
                                            Paiement sécurisé
                                        </p>
                                        <p className="text-[11px] text-[#6B5B4E] mt-0.5 leading-snug">
                                            Wave, Orange Money, Espèces
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-2xl bg-[#FDFBF7] border border-[#E8DFC9]/80">
                                    <div className="w-8 h-8 rounded-full bg-[#8C6542]/12 text-[#8C6542] flex items-center justify-center shrink-0">
                                        <Truck className="w-4 h-4" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#2D241E] leading-tight">
                                            Expédition soignée
                                        </p>
                                        <p className="text-[11px] text-[#6B5B4E] mt-0.5 leading-snug">
                                            Dakar 24h &amp; Régions
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-2xl bg-[#FDFBF7] border border-[#E8DFC9]/80">
                                    <div className="w-8 h-8 rounded-full bg-amber-500/12 text-amber-900 flex items-center justify-center shrink-0">
                                        <CornerDownLeft className="w-4 h-4" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#2D241E] leading-tight">
                                            Retours faciles
                                        </p>
                                        <p className="text-[11px] text-[#6B5B4E] mt-0.5 leading-snug">
                                            Sous 7 jours (non ouvert)
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Summary Card */}
                    <aside className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24">
                        <div className="rounded-3xl bg-white border border-[#E8DFC9] shadow-xs p-5 sm:p-7 space-y-5">
                            <h2 className="text-xl sm:text-2xl font-bold font-serif text-[#2D241E]">
                                Récapitulatif
                            </h2>

                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between gap-3 text-[#5C493C]">
                                    <span>Sous-total</span>
                                    <span className="font-semibold text-[#2D241E] whitespace-nowrap">
                                        {formatPrice(subtotal)}
                                    </span>
                                </div>
                                <div className="flex justify-between gap-3 text-[#5C493C]">
                                    <span>Livraison estimée</span>
                                    <span className="font-semibold text-[#2D241E] whitespace-nowrap">
                                        {formatPrice(shipping)}
                                    </span>
                                </div>
                                <div className="flex justify-between gap-3 text-[#5C493C]">
                                    <span>Taxes (5%)</span>
                                    <span className="font-semibold text-[#2D241E] whitespace-nowrap">
                                        {formatPrice(tax)}
                                    </span>
                                </div>

                                <Separator className="bg-[#E8DFC9]/70 my-2" />

                                <div className="flex justify-between items-baseline gap-3 pt-1">
                                    <span className="text-xs font-bold uppercase tracking-wider text-[#8C6542]">
                                        Total TTC
                                    </span>
                                    <span className="text-2xl sm:text-3xl font-bold font-serif text-[#2D241E] whitespace-nowrap">
                                        {formatPrice(total)}
                                    </span>
                                </div>
                            </div>

                            {/* Promo Code */}
                            <div className="relative">
                                <Input
                                    aria-label="Code promotionnel"
                                    placeholder="Code promo"
                                    value={promoCode}
                                    onChange={(e) => setPromoCode(e.target.value)}
                                    className="h-11 rounded-full bg-[#FAF8F5] border-[#E8DFC9] pl-4 pr-24 text-xs sm:text-sm"
                                />
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={handleApplyPromo}
                                    className="absolute right-1 top-1/2 -translate-y-1/2 h-9 px-3.5 rounded-full text-[11px] font-bold uppercase tracking-wider text-[#8C6542] hover:bg-[#F5EFE4] cursor-pointer"
                                >
                                    Appliquer
                                </Button>
                            </div>

                            {/* Primary CTA */}
                            <div className="space-y-3 pt-1">
                                <Button
                                    asChild
                                    className="w-full h-12 rounded-full bg-[#2D241E] hover:bg-primary text-white text-xs sm:text-sm font-bold gap-2 shadow-md transition-all group"
                                >
                                    <Link href="/checkout">
                                        <span>Valider la commande</span>
                                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                                    </Link>
                                </Button>
                                <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#7A6452]">
                                    <Lock className="w-3 h-3 shrink-0" />
                                    <span>Paiement sécurisé SSL</span>
                                </div>
                            </div>

                            {/* Accepted Payment Pills */}
                            <div className="pt-4 border-t border-[#E8DFC9]/60 flex flex-wrap items-center justify-center gap-1.5">
                                {["Wave", "Orange Money", "Free Money", "Espèces"].map((method) => (
                                    <span
                                        key={method}
                                        className="px-2.5 py-1 rounded-full bg-[#FAF8F5] border border-[#E8DFC9] text-[10px] font-semibold text-[#5C493C]"
                                    >
                                        {method}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </aside>
                </div>
            </div>

            {/* Sticky Mobile Bottom Checkout Bar */}
            <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E8DFC9] px-4 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_30px_rgba(45,36,30,0.08)]">
                <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
                    <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                            Total TTC
                        </p>
                        <p className="text-xl font-bold font-serif text-[#2D241E] whitespace-nowrap leading-tight">
                            {formatPrice(total)}
                        </p>
                    </div>
                    <Button
                        asChild
                        className="h-11 px-6 rounded-full bg-[#2D241E] hover:bg-primary text-white font-bold text-xs sm:text-sm shadow-md shrink-0 gap-2"
                    >
                        <Link href="/checkout">
                            Commander <ArrowRight className="w-4 h-4" />
                        </Link>
                    </Button>
                </div>
            </div>
        </div>
    )
}
