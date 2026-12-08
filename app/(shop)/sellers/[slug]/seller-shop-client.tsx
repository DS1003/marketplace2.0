"use client"

import { useState, useMemo } from "react"
import NextImage from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import {
    Search, Heart, Star, MapPin,
    Package, ArrowRight, Globe, Facebook, Instagram, Twitter,
    CheckCircle2, Truck, ShieldCheck, Leaf, Quote, Award, Sparkles,
    Phone, Mail, Building2, GraduationCap
} from "lucide-react"
import { ShoppingCart } from "reicon-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { FadeContent } from "@/components/ui/fade-content"
import { formatPrice } from "@/lib/utils"

export default function SellerShopClient({ initialSeller }: { initialSeller: any }) {
    const router = useRouter()
    
    const isNatureCasamance = (initialSeller.name || "").toLowerCase().includes("naturecasamance") || (initialSeller.name || "").toLowerCase().includes("casamance")

    // Convert real DB data to match the UI shape, maximizing dynamic values
    const seller = {
        id: initialSeller.id,
        name: initialSeller.owner?.name || "Laboratoire NatureCasamance",
        brand: initialSeller.name,
        role: isNatureCasamance ? "Laboratoire Cosmétique Botanique" : "Artisan Partenaire",
        location: isNatureCasamance ? "Ziguinchor & Bissary, Casamance (Sénégal)" : "Sénégal", 
        banner: initialSeller.products?.[0]?.images?.[0] || "https://images.unsplash.com/photo-1544816155-12df9643f363?q=80&w=1600&auto=format&fit=crop", 
        logo: initialSeller.image || initialSeller.owner?.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(initialSeller.name)}&background=2D241E&color=fff&size=400&bold=true`,
        bio: initialSeller.description || (isNatureCasamance ? "NatureCasamance formule et fabrique des soins inspirés des ressources botaniques africaines, en associant connaissance des plantes, expertise de formulation cosmétique et transformation locale." : "Un artisan passionné par les produits naturels et le bien-être de ses clients."),
        founderQuote: isNatureCasamance ? "Des botaniques. Des formules. Un territoire. Une sélection d'ingrédients issus du patrimoine botanique africain, formulés et fabriqués localement en Casamance." : (initialSeller.description ? initialSeller.description.slice(0, 100) + (initialSeller.description.length > 100 ? "..." : "") : "Chaque produit est fabriqué avec amour et respect pour la nature."),
        rating: (() => {
            let totalRating = 0;
            let totalReviews = 0;
            initialSeller.products?.forEach((p: any) => {
                if (p.reviews && p.reviews.length > 0) {
                    totalRating += p.reviews.reduce((acc: number, r: any) => acc + r.rating, 0);
                    totalReviews += p.reviews.length;
                }
            });
            return totalReviews > 0 ? (totalRating / totalReviews).toFixed(1) : "4.9";
        })(), 
        reviews: initialSeller.products?.reduce((acc: number, p: any) => acc + (p.reviews?.length || 0), 0) || 0, 
        joined: new Date(initialSeller.createdAt || Date.now()).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }),
        stats: {
            sales: isNatureCasamance ? "Collection 2026-2027" : `${(initialSeller.products?.length || 1) * 15}+`,
            shipTime: isNatureCasamance ? "Casamance & Export" : "1-3 jours",
            identity: isNatureCasamance ? "GIE Familial & Éthique" : "Artisan Vérifié"
        },
        featuredProduct: initialSeller.products?.[0] ? {
            id: initialSeller.products[0].id,
            name: initialSeller.products[0].name,
            description: initialSeller.products[0].description || "Notre produit vedette. Conçu avec soin pour vous offrir le meilleur.",
            price: initialSeller.products[0].price,
            image: initialSeller.products[0].images?.[0] || ""
        } : {
            id: "fake", name: "Bientôt disponible", description: "Cet artisan prépare ses meilleurs produits.", price: 0, image: ""
        }
    }

    const [activeCategory, setActiveCategory] = useState("Tous")
    const [searchQuery, setSearchQuery] = useState("")

    const productCategories = useMemo(() => {
        if (!initialSeller.products) return ["Tous"]
        const cats = initialSeller.products.map((p: any) => p.category?.name || "Non classé")
        return ["Tous", ...Array.from(new Set(cats))] as string[]
    }, [initialSeller])

    const filteredProducts = useMemo(() => {
        const products = initialSeller.products || []
        return products.filter((p: any) => {
            const catName = p.category?.name || "Non classé"
            const matchesCategory = activeCategory === "Tous" || catName === activeCategory
            const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase())
            return matchesCategory && matchesSearch
        }).map((p: any) => ({
            id: p.id,
            name: p.name,
            price: p.price,
            hasRealImage: Array.isArray(p.images) && p.images.length > 0 && !!p.images[0],
            image: p.images?.[0] || "",
            category: p.category?.name || "Non classé",
            rating: p.reviews?.length > 0 ? p.reviews.reduce((acc: number, r: any) => acc + r.rating, 0) / p.reviews.length : 4.9,
            reviews: p.reviews?.length || 0,
            organic: true,
            status: p.status,
            isSuspendedOrUnpriced: !p.price || p.status === "SUSPENDED"
        }))
    }, [initialSeller, activeCategory, searchQuery])

    if (!seller) return <div className="min-h-dvh flex items-center justify-center italic">Chargement du Rituel...</div>

    const spotlightHref = seller.featuredProduct.id !== "fake" ? `/product/${seller.featuredProduct.id}` : "/marketplace"

    return (
        <div className="min-h-dvh bg-[#FDFBF7] text-[#2D241E]">

            {/* Immersive Banner */}
            <div className="relative h-[280px] sm:h-[320px] md:h-[360px] w-full group overflow-hidden">
                <NextImage
                    src={seller.banner}
                    alt={seller.brand}
                    fill
                    sizes="100vw"
                    className="object-cover transition-transform duration-1000 group-hover:scale-105"
                    priority
                />
                <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/20 to-[#FDFBF7]" />

                {/* Banner Breadcrumbs */}
                <nav aria-label="Fil d'Ariane" className="absolute top-20 sm:top-24 left-4 sm:left-8 md:left-12 flex items-center gap-2 text-white/90 text-xs sm:text-sm font-medium z-30 max-w-[calc(100%-2rem)]">
                    <Link href="/sellers" className="min-h-11 inline-flex items-center hover:text-white transition-colors shrink-0">
                        Artisans
                    </Link>
                    <ArrowRight className="w-3 h-3 shrink-0" />
                    <span className="text-white font-bold truncate">{seller.brand}</span>
                </nav>
            </div>

            {/* Seller Identity Card */}
            <section className="relative -mt-14 sm:-mt-20 md:-mt-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto z-40">
                <div className="bg-white/85 backdrop-blur-3xl rounded-[2rem] p-5 sm:p-8 shadow-2xl shadow-primary/10 border border-white/60 flex flex-col items-center">

                    {/* Logo & Main Identity */}
                    <div className="relative group -mt-12 sm:-mt-14 mb-3">
                        <div className="absolute inset-0 bg-primary/30 rounded-full blur-2xl group-hover:bg-primary/40 transition-colors animate-pulse" />
                        <div className="relative h-20 w-20 sm:h-24 sm:w-24 rounded-full border-[3px] border-white overflow-hidden shadow-2xl transition-transform duration-700 group-hover:scale-105 bg-white">
                            <NextImage src={seller.logo} alt={seller.brand} fill sizes="96px" className="object-contain p-1" />
                        </div>
                    </div>

                    <div className="text-center space-y-3 max-w-4xl mx-auto w-full">
                        <div className="space-y-2">
                            <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5 font-bold px-3 py-0.5 rounded-full text-xs">{seller.role}</Badge>
                            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tighter leading-tight italic">{seller.brand}</h1>
                            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 text-muted-foreground font-semibold text-sm sm:text-base md:text-lg">
                                <span className="flex items-center gap-2 bg-primary/5 px-3.5 sm:px-4 py-1.5 rounded-full"><MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-primary shrink-0" /> {seller.location}</span>
                                <span className="flex items-center gap-2 font-bold text-[#2D241E]">
                                    <Award className="w-4 h-4 sm:w-5 sm:h-5 text-primary shrink-0" />
                                    Dirigé par {seller.name}
                                </span>
                            </div>
                        </div>

                        <div className="relative py-2 px-2">
                            <Quote className="absolute -top-2 -left-1 w-5 h-5 text-primary/10 -scale-x-100" />
                            <p className="text-sm md:text-base text-[#4A3D36] leading-relaxed font-medium italic">
                                &quot;{seller.founderQuote}&quot;
                            </p>
                            <Quote className="absolute -bottom-2 -right-1 w-5 h-5 text-primary/10" />
                        </div>

                        <Separator className="bg-primary/10 w-24 mx-auto" />

                        <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl mx-auto font-light">
                            {seller.bio}
                        </p>

                        <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
                            <div className="flex bg-white/50 backdrop-blur-md rounded-full p-1 border border-primary/20 shadow-inner gap-1">
                                <Button size="icon" variant="ghost" aria-label={`Page Facebook de ${seller.brand}`} className="rounded-full h-11 w-11 hover:bg-primary hover:text-white transition-all"><Facebook className="w-4 h-4" /></Button>
                                <Button size="icon" variant="ghost" aria-label={`Compte Instagram de ${seller.brand}`} className="rounded-full h-11 w-11 hover:bg-primary hover:text-white transition-all"><Instagram className="w-4 h-4" /></Button>
                                <Button size="icon" variant="ghost" aria-label={`Compte X de ${seller.brand}`} className="rounded-full h-11 w-11 hover:bg-primary hover:text-white transition-all"><Twitter className="w-4 h-4" /></Button>
                            </div>
                            <Button className="rounded-full h-11 px-6 text-sm shadow-md shadow-primary/20 group hover:scale-105 transition-transform">
                                Suivre la Marque <Heart className="w-4 h-4 ml-1.5 group-hover:fill-current" />
                            </Button>
                        </div>
                    </div>

                    {/* Trust Badges - Compact Inline version */}
                    <div className="flex flex-wrap justify-center gap-6 md:gap-12 w-full mt-6 pt-5 border-t border-primary/10">
                        <div className="flex items-center gap-3 group">
                            <div className="p-2 rounded-xl bg-primary/5 text-primary group-hover:bg-primary group-hover:text-white transition-colors shrink-0">
                                <ShieldCheck className="w-5 h-5" />
                            </div>
                            <div className="text-left">
                                <div className="text-sm font-bold text-[#2D241E]">{seller.stats.identity}</div>
                                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Origine Vérifiée</div>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 group">
                            <div className="p-2 rounded-xl bg-primary/5 text-primary group-hover:bg-primary group-hover:text-white transition-colors shrink-0">
                                <Package className="w-5 h-5" />
                            </div>
                            <div className="text-left">
                                <div className="text-sm font-bold text-[#2D241E]">{seller.stats.shipTime}</div>
                                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Livraison Rapide</div>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 group">
                            <div className="p-2 rounded-xl bg-primary/5 text-primary group-hover:bg-primary group-hover:text-white transition-colors shrink-0">
                                <Star className="w-5 h-5" />
                            </div>
                            <div className="text-left">
                                <div className="text-sm font-bold text-[#2D241E]">{seller.rating} / 5.0</div>
                                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Avis Clients</div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Featured Product Spotlight */}
            <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
                <div className="bg-[#2D241E] rounded-[2rem] sm:rounded-[3rem] overflow-hidden flex flex-col lg:flex-row items-center">
                    <Link href={spotlightHref} className="relative w-full lg:w-[360px] xl:w-[420px] aspect-[4/5] shrink-0 overflow-hidden block group">
                        {seller.featuredProduct.image ? (
                            <NextImage
                                src={seller.featuredProduct.image}
                                alt={seller.featuredProduct.name}
                                fill
                                sizes="(max-width: 1024px) 100vw, 420px"
                                className="object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                        ) : (
                            <div className="w-full h-full bg-gradient-to-br from-[#2D241E] via-[#382C24] to-[#1F1813] text-white flex flex-col items-center justify-center p-8 text-center relative overflow-hidden">
                                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(200,160,110,0.15),transparent_70%)]" />
                                <div className="w-16 h-16 rounded-full bg-white/10 border border-white/20 flex items-center justify-center mb-4 shadow-inner">
                                    <Leaf className="w-8 h-8 text-amber-200" />
                                </div>
                                <span className="text-[10px] tracking-[0.25em] uppercase font-bold text-amber-200/80 mb-2">{seller.brand}</span>
                                <h3 className="text-xl font-light text-stone-100">{seller.featuredProduct.name}</h3>
                                <Badge variant="outline" className="mt-4 border-white/20 text-stone-300 text-xs">Collection 2026-2027</Badge>
                            </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-r from-black/40 to-transparent" />
                        <div className="absolute top-4 left-4 sm:top-6 sm:left-6">
                            <Badge className="bg-primary text-white h-8 px-4 rounded-full border-none shadow-lg">Focus Boutique</Badge>
                        </div>
                    </Link>
                    <div className="w-full flex-1 p-6 sm:p-10 lg:p-12 text-white space-y-6">
                        <div className="space-y-3">
                            <h2 className="text-2xl sm:text-4xl md:text-5xl font-bold leading-tight">{seller.featuredProduct.name}</h2>
                            <p className="text-white/70 text-sm sm:text-base md:text-lg font-light leading-relaxed">
                                {seller.featuredProduct.description}
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-4">
                            <div className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary whitespace-nowrap">
                                {seller.featuredProduct.price ? formatPrice(seller.featuredProduct.price) : "Prix sur demande"}
                            </div>
                            <Button asChild size="lg" className="bg-white text-[#2D241E] hover:bg-primary hover:text-white rounded-full h-13 sm:h-14 px-6 sm:px-8 text-base sm:text-lg font-bold transition-all shadow-xl">
                                <Link href={spotlightHref}>
                                    <ShoppingCart size={18} className="mr-2.5 shrink-0" /> J&apos;en profite
                                </Link>
                            </Button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Shop Experience */}
            <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8 sm:space-y-10">

                {/* Search & Category Ribbon */}
                <div className="space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                        <div className="space-y-1">
                            <h2 className="text-2xl font-bold flex items-center gap-3">
                                <Package className="w-6 h-6 text-primary shrink-0" />
                                La Collection
                            </h2>
                            <p className="text-sm text-muted-foreground">{filteredProducts.length} article{filteredProducts.length > 1 ? "s" : ""} disponible{filteredProducts.length > 1 ? "s" : ""} chez {seller.brand}</p>
                        </div>

                        <div className="relative group w-full sm:w-72 shrink-0">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors pointer-events-none" />
                            <Input
                                type="search"
                                aria-label="Rechercher des produits dans la boutique"
                                placeholder="Rechercher des produits..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-11 pr-4 h-11 rounded-full w-full text-base sm:text-sm border-primary/15 bg-white focus:bg-white shadow-sm transition-all"
                            />
                        </div>
                    </div>

                    <div className="w-full min-w-0 flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                        {productCategories.map(cat => (
                            <Button
                                key={cat}
                                variant={activeCategory === cat ? "default" : "outline"}
                                onClick={() => setActiveCategory(cat)}
                                className="rounded-full h-11 px-5 text-xs sm:text-sm whitespace-nowrap shrink-0 transition-all"
                            >
                                {cat}
                            </Button>
                        ))}
                    </div>
                </div>

                {/* Boutique Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    <AnimatePresence mode="popLayout">
                        {filteredProducts.map((product: any, index: number) => (
                            <motion.div
                                key={product.id}
                                layout
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                transition={{ duration: 0.5, delay: index * 0.05 }}
                            >
                                <Card className="h-full group overflow-hidden border-primary/5 bg-white hover:shadow-2xl hover:shadow-primary/5 transition-all duration-500 rounded-3xl flex flex-col">
                                    <div className="relative aspect-[4/5] overflow-hidden bg-stone-100">
                                        {product.organic && (
                                            <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-10 flex items-center gap-1.5 px-3 py-1 bg-white/90 backdrop-blur-md text-[#2D5A27] text-[10px] font-bold uppercase tracking-widest rounded-full shadow-sm border border-white/50 pointer-events-none">
                                                <Leaf className="w-3.5 h-3.5 shrink-0" /> Bio &amp; Botanique
                                            </div>
                                        )}
                                        <Link href={`/product/${product.id}`} className="block w-full h-full">
                                            {product.hasRealImage ? (
                                                <NextImage
                                                    src={product.image}
                                                    alt={product.name}
                                                    fill
                                                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
                                                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                                                />
                                            ) : (
                                                <div className="w-full h-full bg-gradient-to-b from-[#FAF8F5] via-[#F4EFEA] to-[#EAE2D5] text-[#2D241E] flex flex-col items-center justify-between p-6 text-center relative overflow-hidden group-hover:scale-105 transition-transform duration-700 select-none">
                                                    <div className="absolute inset-3 border border-[#D9CDBA]/70 rounded-2xl pointer-events-none" />
                                                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(212,175,55,0.15),transparent_65%)] pointer-events-none" />
                                                    
                                                    <div className="relative z-10 w-full flex items-center justify-between text-[9px] font-bold text-[#7A6452] uppercase tracking-wider">
                                                        <span>{product.category?.name || "Botanique"}</span>
                                                        <span className="text-emerald-800 bg-emerald-100/80 px-2 py-0.5 rounded-full">Bio</span>
                                                    </div>

                                                    <div className="relative z-10 flex flex-col items-center my-auto py-2">
                                                        <div className="w-16 h-16 rounded-full bg-white shadow-md border-2 border-[#D4AF37]/50 flex items-center justify-center mb-3 p-2.5 overflow-hidden group-hover:scale-110 transition-transform duration-500">
                                                            {isNatureCasamance ? (
                                                                <NextImage
                                                                    src="/images/naturecasamance-logo.png"
                                                                    alt="NatureCasamance"
                                                                    width={44}
                                                                    height={44}
                                                                    className="object-contain"
                                                                />
                                                            ) : (
                                                                <Leaf className="w-8 h-8 text-[#9E653A]" />
                                                            )}
                                                        </div>
                                                        <span className="text-[10px] tracking-[0.25em] uppercase font-bold text-[#5C4533] mb-1 font-serif">
                                                            {seller.brand}
                                                        </span>
                                                        <h4 className="text-xs font-semibold text-[#2D241E] line-clamp-2 px-1 max-w-[200px]">
                                                            {product.name}
                                                        </h4>
                                                    </div>

                                                    <div className="relative z-10 w-full pt-2 border-t border-[#D9CDBA]/50 flex items-center justify-between text-[9px] text-[#7A6452]">
                                                        <span className="italic font-light">Collection 2026-2027</span>
                                                        <span className="font-semibold text-amber-900 bg-amber-500/15 px-2 py-0.5 rounded-full">
                                                            Casamance
                                                        </span>
                                                    </div>
                                                </div>
                                            )}
                                        </Link>
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 lg:group-hover:opacity-100 transition-opacity pointer-events-none" />

                                        <button
                                            type="button"
                                            aria-label={`Ajouter ${product.name} aux favoris`}
                                            className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 h-11 w-11 rounded-full bg-white/90 backdrop-blur-md shadow-sm flex items-center justify-center opacity-100 lg:opacity-0 lg:group-hover:opacity-100 lg:translate-x-2 lg:group-hover:translate-x-0 transition-all duration-300"
                                        >
                                            <Heart className="w-5 h-5 text-muted-foreground hover:text-red-500 transition-colors" />
                                        </button>

                                        <div className="hidden lg:block absolute inset-x-4 bottom-4 z-20 translate-y-[120%] group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-500">
                                            <Button asChild className="w-full bg-white text-primary hover:bg-primary hover:text-white rounded-xl h-11 shadow-xl backdrop-blur-md font-semibold text-xs">
                                                <Link href={`/product/${product.id}`}>
                                                    <Sparkles className="w-4 h-4 mr-2 shrink-0" /> Découvrir le rituel
                                                </Link>
                                            </Button>
                                        </div>
                                    </div>

                                    <CardContent className="p-5 flex flex-col flex-grow space-y-2">
                                        <div className="flex items-center justify-between gap-2 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                                            <span className="truncate">{product.category}</span>
                                            <div className="flex items-center gap-1 text-amber-500 shrink-0">
                                                <Star className="w-3 h-3 fill-current" /> {Number(product.rating).toFixed(1)}
                                            </div>
                                        </div>
                                        <Link href={`/product/${product.id}`}>
                                            <h3 className="text-base font-bold group-hover:text-primary transition-colors line-clamp-2 leading-tight">
                                                {product.name}
                                            </h3>
                                        </Link>
                                        <div className="mt-auto pt-3 flex items-center justify-between gap-2">
                                            <span className="text-base font-bold text-primary whitespace-nowrap">
                                                {product.price ? formatPrice(product.price) : "Prix sur demande"}
                                            </span>
                                            {product.price ? (
                                                <Badge variant="outline" className="text-[9px] font-bold border-primary/10 px-1.5 shrink-0">{product.reviews} avis</Badge>
                                            ) : (
                                                <Badge variant="outline" className="text-[9px] font-bold bg-amber-50 text-amber-700 border-amber-200 px-2 py-0.5 shrink-0">Collection 2026-2027</Badge>
                                            )}
                                        </div>
                                        <div className="pt-2 lg:hidden">
                                            <Button asChild variant="secondary" className="w-full h-11 rounded-full font-semibold text-xs gap-1.5">
                                                <Link href={`/product/${product.id}`}>
                                                    <Sparkles className="w-3.5 h-3.5 shrink-0" /> Découvrir le rituel
                                                </Link>
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>

                {/* Section B2B, Hôtellerie & Ateliers (NatureCasamance) */}
                {isNatureCasamance && (
                    <section className="mt-16 sm:mt-24 pt-12 sm:pt-16 border-t border-[#E9E1D6]">
                        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16 space-y-3">
                            <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5 font-bold px-3 py-1 rounded-full text-xs">
                                Offres Professionnelles &amp; Ateliers
                            </Badge>
                            <h2 className="text-2xl sm:text-3xl md:text-4xl font-light tracking-tight text-[#2D241E]">
                                Services Spécialisés &amp; Prestations sur Devis
                            </h2>
                            <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
                                Au-delà de notre collection de soins individuels, le laboratoire NatureCasamance accompagne les professionnels de l&apos;hôtellerie, les revendeurs et les porteurs de projets cosmétiques.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            <Card className="rounded-3xl border-[#E9E1D6] bg-white/70 p-6 space-y-4 hover:shadow-xl transition-all">
                                <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold">
                                    <Building2 className="w-6 h-6" />
                                </div>
                                <h3 className="text-lg font-bold text-[#2D241E]">Soin d’Accueil Hôtelier</h3>
                                <p className="text-xs text-muted-foreground leading-relaxed">
                                    Shampoing ultra doux à l’hibiscus, gel douche tonique aux feuilles de neem en flacons pompe 250ml ou recharge au litre. Mini-savons et shampoings solides 18/20g (MOQ 50 pièces).
                                </p>
                                <span className="inline-block text-[10px] uppercase font-bold text-primary tracking-widest">
                                    Hôtels &amp; Lodges
                                </span>
                            </Card>

                            <Card className="rounded-3xl border-[#E9E1D6] bg-white/70 p-6 space-y-4 hover:shadow-xl transition-all">
                                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
                                    <Globe className="w-6 h-6" />
                                </div>
                                <h3 className="text-lg font-bold text-[#2D241E]">Tarifs Revendeurs &amp; Boutiques</h3>
                                <p className="text-xs text-muted-foreground leading-relaxed">
                                    Assortiment Découverte, Assortiment Essentiel et Assortiment Collection avec outils de présentation, suivi commercial et réassort sur mesure.
                                </p>
                                <span className="inline-block text-[10px] uppercase font-bold text-primary tracking-widest">
                                    Distribution B2B
                                </span>
                            </Card>

                            <Card className="rounded-3xl border-[#E9E1D6] bg-white/70 p-6 space-y-4 hover:shadow-xl transition-all">
                                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center font-bold">
                                    <Leaf className="w-6 h-6" />
                                </div>
                                <h3 className="text-lg font-bold text-[#2D241E]">Formulation &amp; Conseil Pro</h3>
                                <p className="text-xs text-muted-foreground leading-relaxed">
                                    Développement de formules sur mesure adaptées à votre cahier des charges, valorisation des botaniques africaines et accompagnement réglementaire.
                                </p>
                                <span className="inline-block text-[10px] uppercase font-bold text-primary tracking-widest">
                                    Marques &amp; Projets
                                </span>
                            </Card>

                            <Card className="rounded-3xl border-[#E9E1D6] bg-white/70 p-6 space-y-4 hover:shadow-xl transition-all">
                                <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-700 flex items-center justify-center font-bold">
                                    <GraduationCap className="w-6 h-6" />
                                </div>
                                <h3 className="text-lg font-bold text-[#2D241E]">Stages Savonnerie à Froid</h3>
                                <p className="text-xs text-muted-foreground leading-relaxed">
                                    Depuis 2015, formation professionnelle en savonnerie à froid, vente et modules de fabrication artisanale dispensés en Casamance.
                                </p>
                                <span className="inline-block text-[10px] uppercase font-bold text-primary tracking-widest">
                                    Formation &amp; Transmission
                                </span>
                            </Card>
                        </div>

                        {/* Contact & Demande de Devis */}
                        <div className="mt-10 sm:mt-12 bg-[#2D241E] text-white rounded-[2rem] sm:rounded-[2.5rem] p-5 sm:p-8 md:p-12 flex flex-col lg:flex-row items-center justify-between gap-6 sm:gap-8 overflow-hidden">
                            <div className="space-y-3 max-w-xl text-center lg:text-left">
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-amber-300 text-xs font-bold">
                                    <Sparkles className="w-3.5 h-3.5 shrink-0" /> Contacts officiels NatureCasamance
                                </div>
                                <h3 className="text-xl sm:text-2xl md:text-3xl font-light">Une demande sur mesure ou un devis professionnel ?</h3>
                                <p className="text-sm text-stone-300 leading-relaxed">
                                    Échangez directement avec le laboratoire pour recevoir le catalogue Hospitality, les tarifs de distribution ou un devis de formulation.
                                </p>
                            </div>
                            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto min-w-0">
                                <a
                                    href="https://wa.me/221773864301?text=Bonjour,%20je%20vous%20contacte%20concernant%20NatureCasamance."
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-full sm:w-auto min-w-0"
                                >
                                    <Button className="w-full sm:w-auto h-12 rounded-full bg-[#25D366] hover:bg-[#20ba59] text-white font-medium text-xs gap-2 px-4 sm:px-6 shadow-lg max-w-full">
                                        <Phone className="w-4 h-4 shrink-0" />
                                        <span className="truncate">WhatsApp (+221 77 386 43 01)</span>
                                    </Button>
                                </a>
                                <a
                                    href="mailto:naturecasamance@gmail.com?subject=Demande%20d'information%20NatureCasamance"
                                    className="w-full sm:w-auto min-w-0"
                                >
                                    <Button variant="outline" className="w-full sm:w-auto h-12 rounded-full border-white/30 text-white hover:bg-white/10 font-medium text-xs gap-2 px-4 sm:px-6 max-w-full">
                                        <Mail className="w-4 h-4 shrink-0" />
                                        <span className="truncate">naturecasamance@gmail.com</span>
                                    </Button>
                                </a>
                            </div>
                        </div>
                    </section>
                )}
            </section>

        </div>
    )
}
