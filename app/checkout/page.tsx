"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import NextImage from "next/image"
import { useRouter, useSearchParams } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import {
    ChevronRight, ChevronDown, Lock, MapPin, CreditCard,
    ArrowLeft, CheckCircle2, ShieldCheck, Truck, Package,
    Info, Sparkles, Plus, AlertCircle, Leaf, Award, Loader2, Smartphone
} from "lucide-react"
import { ShoppingCart } from "reicon-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

import { FadeContent } from "@/components/ui/fade-content"
import { useCart } from "@/providers/cart-provider"
import { createOrder } from "@/lib/actions/order"
import { initiatePaydunyaPayment } from "@/lib/actions/paydunya"
import { toast } from "sonner"
import { useSession } from "next-auth/react"
import { formatPrice } from "@/lib/utils"

import { Suspense } from "react"

function CheckoutPageContent() {
    const { items, totalItems, clearCart } = useCart()
    const { data: session } = useSession()
    const router = useRouter()
    const searchParams = useSearchParams()
    
    const [step, setStep] = useState(1) // 1: Shipping, 2: Payment, 3: Success
    const [loading, setLoading] = useState(false)
    const [paymentMethod, setPaymentMethod] = useState<"CASH" | "PAYDUNYA">("PAYDUNYA")
    const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false)
    
    // Form States
    const [shippingData, setShippingData] = useState({
        firstName: session?.user?.name?.split(' ')[0] || "",
        lastName: session?.user?.name?.split(' ')[1] || "",
        address: "",
        city: "Dakar",
        phone: ""
    })

    const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0)
    const shipping = items.length > 0 ? 2500 : 0 // En FCFA désormais
    const tax = Math.round(subtotal * 0.05)
    const total = subtotal + shipping + tax

    useEffect(() => {
        // Si on revient de PayDunya avec succès
        if (searchParams.get("step") === "3") {
            setStep(3)
            clearCart()
        }
    }, [searchParams, clearCart])

    const handleConfirmOrder = async () => {
        if (!session) {
            toast.error("Veuillez vous connecter pour commander")
            return
        }

        if (!shippingData.address || !shippingData.phone) {
            toast.error("Veuillez remplir les informations de livraison")
            setStep(1)
            return
        }

        setLoading(true)
        
        try {
            // 1. Créer la commande dans la DB
            const orderRes = await createOrder({
                items: items.map(i => ({ id: i.id, price: i.price, quantity: i.quantity })),
                paymentMethod: paymentMethod,
                shippingAddress: shippingData.address,
                city: shippingData.city,
                phone: shippingData.phone
            })

            if (!orderRes.success) {
                toast.error(orderRes.error || "Erreur lors de la création de la commande")
                setLoading(false)
                return
            }

            // 2. Gérer le paiement
            if (paymentMethod === "PAYDUNYA") {
                const paydunyaRes = await initiatePaydunyaPayment(orderRes.orderId!, total)
                if (paydunyaRes.success && paydunyaRes.redirect_url) {
                    window.location.href = paydunyaRes.redirect_url
                } else {
                    toast.error(paydunyaRes.error || "Erreur lors de l'initiation du paiement")
                    setLoading(false)
                }
            } else {
                // Cash on Delivery
                setStep(3)
                clearCart()
                setLoading(false)
            }
        } catch (error) {
            console.error("Checkout process error:", error)
            toast.error("Une erreur inattendue est survenue")
            setLoading(false)
        }
    }

    if (step === 3) {
        return (
            <div className="min-h-dvh bg-[#FDFBF7] flex flex-col">
                <header className="w-full bg-white/80 backdrop-blur-xl border-b border-border/40 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3">
                    <div className="container mx-auto px-4 flex items-center justify-between">
                        <Link href="/" className="min-h-11 inline-flex items-center gap-2">
                            <NextImage src="/images/logo.png" alt="Moomel" width={100} height={30} className="h-8 w-auto" />
                        </Link>
                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">
                            <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
                            <span>Commande Confirmée</span>
                        </div>
                    </div>
                </header>

                <main className="flex-1 flex items-center justify-center px-4 py-12 sm:py-20">
                    <div className="w-full max-w-3xl flex flex-col items-center justify-center text-center space-y-8 sm:space-y-10">
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: "spring", stiffness: 200, damping: 20 }}
                            className="w-24 h-24 sm:w-32 sm:h-32 bg-green-50 border border-green-100 rounded-full flex items-center justify-center text-green-600 mb-2 shadow-xl"
                        >
                            <CheckCircle2 className="w-12 h-12 sm:w-16 sm:h-16" />
                        </motion.div>
                        <div className="space-y-4">
                            <Badge className="bg-green-100 text-green-700 animate-pulse transition-all">Commande #{searchParams.get("orderId")?.slice(-6).toUpperCase() || "MOOMEL"}</Badge>
                            <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-[#2D241E]">
                                Succès ! <br />
                                <span className="italic text-primary font-medium tracking-normal font-jakarta">Votre Rituel arrive bientôt.</span>
                            </h1>
                            <p className="text-base sm:text-xl text-muted-foreground max-w-2xl mx-auto italic leading-relaxed">
                                Merci d&apos;avoir choisi Moomel. Votre commande a été enregistrée avec succès. Notre équipe officielle prépare vos soins avec le plus grand soin.
                            </p>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 pt-4 sm:pt-8 w-full sm:w-auto">
                            <Button asChild size="lg" className="w-full sm:w-auto rounded-full px-6 sm:px-10 h-14 text-base sm:text-lg bg-primary hover:bg-primary/90 text-white shadow-xl shadow-primary/20 transition-all active:scale-95 group">
                                <Link href="/account?tab=orders">
                                    Suivre ma commande <Package className="w-5 h-5 ml-2 transition-transform group-hover:scale-110" />
                                </Link>
                            </Button>
                            <Button asChild variant="outline" size="lg" className="w-full sm:w-auto rounded-full px-6 sm:px-10 h-14 text-base sm:text-lg border-[#2D241E] text-[#2D241E] hover:bg-[#2D241E] hover:text-white transition-all">
                                <Link href="/marketplace">
                                    Retour au Marché
                                </Link>
                            </Button>
                        </div>

                        <div className="pt-10 sm:pt-16 opacity-30 flex gap-8 grayscale brightness-50">
                            <Sparkles className="w-10 h-10 sm:w-12 sm:h-12" />
                            <Leaf className="w-10 h-10 sm:w-12 sm:h-12" />
                            <Award className="w-10 h-10 sm:w-12 sm:h-12" />
                        </div>
                    </div>
                </main>
            </div>
        )
    }

    return (
        <div className="min-h-dvh bg-[#FDFBF7]">
            {/* Simple header for checkout */}
            <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-border/40 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3">
                <div className="container mx-auto px-4 flex items-center justify-between gap-2">
                    <Link href="/" className="min-h-11 inline-flex items-center gap-2 shrink-0">
                        <NextImage src="/images/logo.png" alt="Moomel" width={100} height={30} className="h-8 w-auto" />
                    </Link>
                    <div className="hidden md:flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">
                        <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
                        <span>Checkout Sécurisé</span>
                    </div>
                    <Link href="/cart" className="min-h-11 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#2D241E] hover:text-primary transition-colors">
                        <ArrowLeft className="w-4 h-4 shrink-0" /> Retour au panier
                    </Link>
                </div>
            </header>

            <main className="pt-24 sm:pt-28 lg:pt-32 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
                {/* Collapsible Mobile Order Summary Bar */}
                <div className="lg:hidden mb-6 bg-white rounded-2xl border border-[#E9E1D6] shadow-sm overflow-hidden">
                    <button
                        type="button"
                        onClick={() => setMobileSummaryOpen(!mobileSummaryOpen)}
                        aria-expanded={mobileSummaryOpen}
                        className="w-full min-h-14 px-4 py-3.5 flex items-center justify-between gap-3 text-left"
                    >
                        <span className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#2D241E] min-w-0">
                            <ShoppingCart size={16} className="text-primary shrink-0" />
                            <span className="truncate">
                                {mobileSummaryOpen ? "Masquer le récapitulatif" : "Voir le récapitulatif"} ({totalItems || items.length})
                            </span>
                            <ChevronDown className={`w-4 h-4 text-muted-foreground shrink-0 transition-transform duration-200 ${mobileSummaryOpen ? "rotate-180" : ""}`} />
                        </span>
                        <span className="text-base font-bold text-[#2D241E] whitespace-nowrap shrink-0">{formatPrice(total)}</span>
                    </button>

                    {mobileSummaryOpen && (
                        <div className="px-4 pb-4 pt-3 border-t border-[#E9E1D6]/60 space-y-4">
                            <div className="space-y-3">
                                {items.map((item) => (
                                    <div key={item.id} className="flex items-center gap-3">
                                        <div className="relative w-12 aspect-[4/5] rounded-lg overflow-hidden bg-muted shrink-0 flex items-center justify-center">
                                            {item.image ? (
                                                <NextImage src={item.image} alt={item.name} fill className="object-cover" sizes="64px" />
                                            ) : (
                                                <span className="text-[9px] font-serif italic text-stone-400">Moomel</span>
                                            )}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="text-xs font-bold text-[#2D241E] truncate">{item.name}</p>
                                            <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Qté: {item.quantity}</p>
                                        </div>
                                        <div className="text-xs font-semibold text-[#2D241E] shrink-0 whitespace-nowrap">
                                            {formatPrice(item.price * item.quantity)}
                                        </div>
                                    </div>
                                ))}
                                {items.length === 0 && (
                                    <p className="text-xs text-muted-foreground italic text-center py-2">Votre panier est vide.</p>
                                )}
                            </div>
                            <Separator className="bg-border/40" />
                            <div className="space-y-2 text-xs">
                                <div className="flex justify-between text-muted-foreground">
                                    <span>Sous-total</span>
                                    <span className="font-semibold text-[#2D241E] whitespace-nowrap">{formatPrice(subtotal)}</span>
                                </div>
                                <div className="flex justify-between text-muted-foreground">
                                    <span>Livraison Ritual</span>
                                    <span className="font-semibold text-[#2D241E] whitespace-nowrap">{formatPrice(shipping)}</span>
                                </div>
                                <div className="flex justify-between text-muted-foreground">
                                    <span>Taxes (5%)</span>
                                    <span className="font-semibold text-[#2D241E] whitespace-nowrap">{formatPrice(tax)}</span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="flex flex-col lg:flex-row items-start gap-8 xl:gap-14">

                    {/* Left Column: Form Sections */}
                    <div className="w-full lg:w-[58%] xl:w-[60%] min-w-0 space-y-8 sm:space-y-12">

                        <div className="flex items-center gap-3 sm:gap-4 text-xs font-bold uppercase tracking-[0.2em] mb-2 sm:mb-4">
                            <div className={`flex items-center gap-2.5 sm:gap-3 ${step >= 1 ? 'text-[#2D241E]' : 'text-muted-foreground opacity-50'}`}>
                                <span className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${step >= 1 ? 'bg-[#2D241E] text-white' : 'border border-[#2D241E] text-[#2D241E]'}`}>1</span>
                                Livraison
                            </div>
                            <div className="w-8 sm:w-10 h-[1px] bg-border/40" />
                            <div className={`flex items-center gap-2.5 sm:gap-3 ${step >= 2 ? 'text-[#2D241E]' : 'text-muted-foreground opacity-50'}`}>
                                <span className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${step >= 2 ? 'bg-[#2D241E] text-white' : 'border border-[#2D241E] text-[#2D241E]'}`}>2</span>
                                Paiement
                            </div>
                        </div>

                        <AnimatePresence mode="wait">
                            {step === 1 && (
                                <motion.div
                                    key="shipping"
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    className="space-y-8 sm:space-y-12"
                                >
                                    <div className="space-y-6 sm:space-y-8 p-5 sm:p-8 xl:p-10 bg-white rounded-[2rem] md:rounded-[3rem] shadow-2xl border border-[#E9E1D6]">
                                        <div className="flex items-center gap-4">
                                            <div className="w-11 h-11 sm:w-12 sm:h-12 shrink-0 bg-primary/10 rounded-2xl flex items-center justify-center text-primary"><MapPin className="w-5 h-5 sm:w-6 sm:h-6" /></div>
                                            <h2 className="text-2xl sm:text-3xl font-bold text-[#2D241E]">Informations de Livraison</h2>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 pt-2 sm:pt-4">
                                            <div className="space-y-2">
                                                <Label htmlFor="checkout-firstName" className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Prénom</Label>
                                                <Input 
                                                    id="checkout-firstName"
                                                    name="firstName"
                                                    autoComplete="given-name"
                                                    placeholder="Prénom" 
                                                    value={shippingData.firstName}
                                                    onChange={(e) => setShippingData({...shippingData, firstName: e.target.value})}
                                                    className="h-14 rounded-2xl border-[#E9E1D6] bg-[#FDFBF7] text-base sm:text-sm transition-all focus:bg-white" 
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="checkout-lastName" className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Nom</Label>
                                                <Input 
                                                    id="checkout-lastName"
                                                    name="lastName"
                                                    autoComplete="family-name"
                                                    placeholder="Nom"
                                                    value={shippingData.lastName}
                                                    onChange={(e) => setShippingData({...shippingData, lastName: e.target.value})}
                                                    className="h-14 rounded-2xl border-[#E9E1D6] bg-[#FDFBF7] text-base sm:text-sm transition-all focus:bg-white" 
                                                />
                                            </div>
                                            <div className="md:col-span-2 space-y-2">
                                                <Label htmlFor="checkout-address" className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Adresse Complète</Label>
                                                <Input 
                                                    id="checkout-address"
                                                    name="address"
                                                    autoComplete="street-address"
                                                    placeholder="Ex: Rue Joseph Gomis, Plateau"
                                                    value={shippingData.address}
                                                    onChange={(e) => setShippingData({...shippingData, address: e.target.value})}
                                                    className="h-14 rounded-2xl border-[#E9E1D6] bg-[#FDFBF7] text-base sm:text-sm transition-all focus:bg-white" 
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="checkout-city" className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Ville</Label>
                                                <Input 
                                                    id="checkout-city"
                                                    name="city"
                                                    autoComplete="address-level2"
                                                    placeholder="Dakar" 
                                                    value={shippingData.city}
                                                    onChange={(e) => setShippingData({...shippingData, city: e.target.value})}
                                                    className="h-14 rounded-2xl border-[#E9E1D6] bg-[#FDFBF7] text-base sm:text-sm transition-all focus:bg-white" 
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="checkout-phone" className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Téléphone</Label>
                                                <Input 
                                                    id="checkout-phone"
                                                    name="phone"
                                                    type="tel"
                                                    inputMode="tel"
                                                    autoComplete="tel"
                                                    placeholder="+221 ..." 
                                                    value={shippingData.phone}
                                                    onChange={(e) => setShippingData({...shippingData, phone: e.target.value})}
                                                    className="h-14 rounded-2xl border-[#E9E1D6] bg-[#FDFBF7] text-base sm:text-sm transition-all focus:bg-white" 
                                                />
                                            </div>
                                        </div>

                                        <div className="pt-6 sm:pt-8">
                                            <Button onClick={() => setStep(2)} className="w-full h-14 sm:h-16 rounded-2xl bg-primary hover:bg-primary/90 text-white shadow-xl shadow-primary/20 text-base sm:text-lg font-bold gap-3 transition-transform active:scale-95 group">
                                                Continuer vers le Paiement <ChevronRight className="w-5 h-5 shrink-0 transition-transform group-hover:translate-x-1" />
                                            </Button>
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {step === 2 && (
                                <motion.div
                                    key="payment"
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    className="space-y-8 sm:space-y-12"
                                >
                                    <div className="space-y-6 sm:space-y-8 p-5 sm:p-8 xl:p-10 bg-white rounded-[2rem] md:rounded-[3rem] shadow-2xl border border-[#E9E1D6]">
                                        <div className="flex items-center gap-4">
                                            <div className="w-11 h-11 sm:w-12 sm:h-12 shrink-0 bg-primary/10 rounded-2xl flex items-center justify-center text-primary"><CreditCard className="w-5 h-5 sm:w-6 sm:h-6" /></div>
                                            <h2 className="text-2xl sm:text-3xl font-bold text-[#2D241E]">Méthode de Paiement</h2>
                                        </div>

                                        <div className="space-y-6 sm:space-y-8 pt-2 sm:pt-4">
                                            <RadioGroup value={paymentMethod} onValueChange={(val) => setPaymentMethod(val as "CASH" | "PAYDUNYA")} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                <Label htmlFor="paydunya" className={`flex flex-col items-center justify-center gap-4 p-6 sm:p-8 border border-[#E9E1D6] rounded-3xl cursor-pointer hover:bg-[#FDFBF7] transition-all ${paymentMethod === 'PAYDUNYA' ? 'border-primary bg-primary/5' : ''}`}>
                                                    <RadioGroupItem value="PAYDUNYA" id="paydunya" className="sr-only" />
                                                    <Smartphone className="w-8 h-8 text-primary shrink-0" />
                                                    <div className="text-center">
                                                        <div className="text-xs font-bold uppercase tracking-widest leading-tight">Mobile Money</div>
                                                        <div className="text-[10px] text-muted-foreground mt-1 font-medium">Orange Money, Wave, Free Money</div>
                                                    </div>
                                                </Label>
                                                <Label htmlFor="cash" className={`flex flex-col items-center justify-center gap-4 p-6 sm:p-8 border border-[#E9E1D6] rounded-3xl cursor-pointer hover:bg-[#FDFBF7] transition-all ${paymentMethod === 'CASH' ? 'border-primary bg-primary/5' : ''}`}>
                                                    <RadioGroupItem value="CASH" id="cash" className="sr-only" />
                                                    <Truck className="w-8 h-8 opacity-60 shrink-0" />
                                                    <div className="text-center">
                                                        <div className="text-xs font-bold uppercase tracking-widest leading-tight">Paiement à la livraison</div>
                                                        <div className="text-[10px] text-muted-foreground mt-1 font-medium">Espèces au livreur</div>
                                                    </div>
                                                </Label>
                                            </RadioGroup>

                                            <div className="p-5 sm:p-8 bg-stone-50 rounded-3xl sm:rounded-[2.5rem] border border-stone-100 flex items-start gap-4">
                                                <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                                                <div className="text-xs text-muted-foreground leading-relaxed italic">
                                                    {paymentMethod === 'PAYDUNYA' 
                                                        ? "Vous serez redirigé vers l'interface sécurisée de PayDunya pour effectuer votre paiement mobile."
                                                        : "Veuillez préparer le montant exact de votre commande pour faciliter la livraison par nos agents."}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="pt-6 sm:pt-8 flex flex-col-reverse sm:flex-row gap-3 sm:gap-4">
                                            <Button variant="ghost" onClick={() => setStep(1)} className="h-14 sm:h-16 rounded-2xl px-6 sm:px-8 font-bold text-muted-foreground gap-2">
                                                <ArrowLeft className="w-4 h-4 shrink-0" /> Retour
                                            </Button>
                                            <Button 
                                                onClick={handleConfirmOrder}
                                                disabled={loading}
                                                className="flex-1 h-14 sm:h-16 rounded-2xl bg-[#1A1A1A] hover:bg-black text-white shadow-xl text-sm sm:text-base xl:text-lg font-bold gap-2.5 sm:gap-3 transition-transform active:scale-95 group px-4"
                                            >
                                                {loading ? (
                                                    <Loader2 className="w-5 h-5 animate-spin" />
                                                ) : (
                                                    <>
                                                        <span className="truncate">Confirmer &amp; Payer {formatPrice(total)}</span>
                                                        <Lock className="w-4 h-4 sm:w-5 sm:h-5 shrink-0 transition-transform group-hover:scale-110" />
                                                    </>
                                                )}
                                            </Button>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Right Column: Mini Summary */}
                    <aside className="w-full lg:w-[42%] xl:w-[40%] shrink-0 lg:sticky lg:top-28 h-fit">
                        <Card className="glass-panel border-none shadow-2xl rounded-[2rem] md:rounded-[3rem] overflow-hidden">
                            <div className="p-5 sm:p-8 xl:p-10 space-y-6 sm:space-y-8">
                                <div className="flex items-center justify-between gap-2">
                                    <h2 className="text-xl font-bold text-[#2D241E]">Récapitulatif</h2>
                                    <Link href="/cart" className="min-h-11 inline-flex items-center text-xs font-bold uppercase tracking-widest text-primary hover:underline">Modifier</Link>
                                </div>

                                <div className="space-y-5 sm:space-y-6">
                                    {items.map((item) => (
                                        <div key={item.id} className="flex gap-3.5 sm:gap-4 group">
                                            <div className="relative w-16 aspect-[4/5] rounded-xl overflow-hidden bg-muted shrink-0 flex items-center justify-center">
                                                {item.image ? (
                                                    <NextImage src={item.image} alt={item.name} fill className="object-cover transition-transform group-hover:scale-110 duration-700" sizes="64px" />
                                                ) : (
                                                    <div className="w-full h-full bg-stone-100 flex items-center justify-center text-[10px] font-serif italic text-stone-400">
                                                        Moomel
                                                    </div>
                                                )}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <div className="flex justify-between items-start gap-3">
                                                    <div className="min-w-0 flex-1 space-y-1">
                                                        <h4 className="text-sm font-bold truncate">{item.name}</h4>
                                                        <div className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Qté: {item.quantity} unité{item.quantity > 1 ? 's' : ''}</div>
                                                    </div>
                                                    <div className="text-sm font-light text-[#2D241E] shrink-0 whitespace-nowrap">{formatPrice(item.price * item.quantity)}</div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    {items.length === 0 && (
                                        <div className="text-center py-6">
                                            <p className="text-xs text-muted-foreground italic">Votre panier est vide.</p>
                                        </div>
                                    )}
                                </div>

                                <Separator className="bg-border/40" />

                                <div className="space-y-4">
                                    <div className="flex justify-between gap-3 text-xs font-bold uppercase tracking-widest text-muted-foreground">
                                        <span>Sous-total</span>
                                        <span className="text-[#2D241E] whitespace-nowrap">{formatPrice(subtotal)}</span>
                                    </div>
                                    <div className="flex justify-between gap-3 text-xs font-bold uppercase tracking-widest text-muted-foreground">
                                        <span>Livraison Ritual</span>
                                        <span className="text-[#2D241E] whitespace-nowrap">{formatPrice(shipping)}</span>
                                    </div>
                                    <div className="flex justify-between gap-3 text-xs font-bold uppercase tracking-widest text-muted-foreground">
                                        <span>Taxes (5%)</span>
                                        <span className="text-[#2D241E] whitespace-nowrap">{formatPrice(tax)}</span>
                                    </div>
                                    <Separator className="bg-border/40" />
                                    <div className="flex justify-between items-baseline gap-3 text-[#2D241E]">
                                        <span className="text-sm font-bold tracking-tighter uppercase italic">Total Ritual</span>
                                        <span className="text-2xl sm:text-3xl xl:text-4xl font-light tracking-tighter whitespace-nowrap">{formatPrice(total)}</span>
                                    </div>
                                </div>

                                <div className="pt-2 sm:pt-4">
                                    <div className="p-5 sm:p-6 bg-primary/5 rounded-3xl border border-primary/10 flex items-start gap-4">
                                        <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                                        <p className="text-xs text-muted-foreground leading-relaxed italic">
                                            En confirmant, vous acceptez nos <strong>Politiques Éthiques d&apos;Artisanat</strong> et nos <strong>Conditions de Retour</strong>.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    </aside>
                </div>
            </main>

        </div>
    )
}

export default function CheckoutPage() {
    return (
        <Suspense fallback={
            <div className="min-h-dvh bg-[#FDFBF7] flex items-center justify-center">
                <div className="h-12 w-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
            </div>
        }>
            <CheckoutPageContent />
        </Suspense>
    )
}
