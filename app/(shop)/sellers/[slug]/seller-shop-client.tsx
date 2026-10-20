"use client"

import { useState, useMemo } from "react"
import NextImage from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import {
    Search, Heart, ShoppingBag, Star, MapPin,
    Package, ArrowRight, Globe, Facebook, Instagram, Twitter,
    CheckCircle2, Truck, ShieldCheck, Leaf, Quote, Award, Sparkles,
    Phone, Mail, Building2, GraduationCap
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { FadeContent } from "@/components/ui/fade-content"
import { formatPrice } from "@/lib/utils"

// --- Data ---
const sellerData = {
    "koba-skin": {
        name: "Anta Diouf",
        brand: "Koba Skin",
        role: "Gardien de la Tradition",
        location: "Dakar, Sénégal",
        banner: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?q=80&w=1600&auto=format&fit=crop",
        logo: "https://images.unsplash.com/photo-1531123414780-f74242c2b052?q=80&w=400&auto=format&fit=crop",
        bio: "Koba Skin est une marque de soins minimaliste ancrée dans les traditions sénégalaises. Nous croyons au pouvoir des ingrédients simples et de haute qualité, provenant directement de coopératives locales.",
        founderQuote: "Notre mission est d'élever les soins traditionnels africains vers un standard de luxe mondial tout en valorisant les femmes qui récoltent nos ingrédients.",
        rating: 4.9,
        reviews: 420,
        joined: "Mars 2023",
        stats: {
            sales: "5k+",
            shipTime: "1-2 jours",
            identity: "Artisan Vérifié"
        },
        featuredProduct: {
            id: 1,
            name: "Beurre de Karité Pur - Réserve d'Or",
            description: "Notre beurre de karité fouetté emblématique, filtré plusieurs fois pendant 48 heures pour une texture veloutée inégalée.",
            price: 27500,
            image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?q=80&w=800"
        }
    },
    // For demo purposes, we define the other sellers as well to avoid undefined errors
    "baobab-essence": {
        name: "Malick Sow",
        brand: "Baobab Essence",
        role: "Innovateur Durable",
        location: "Thiès, Sénégal",
        banner: "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?q=80&w=1600&auto=format&fit=crop",
        logo: "https://images.unsplash.com/photo-1507152832244-10d45c7eda57?q=80&w=400&auto=format&fit=crop",
        bio: "Baobab Essence exploite les propriétés bienfaisantes du baobab. Nos produits sont 100% traçables et soutiennent les communautés locales.",
        founderQuote: "La durabilité est l'âme de notre marque. Chaque goutte d'huile soutient une famille à Thiès.",
        rating: 4.8,
        reviews: 310,
        joined: "Juin 2023",
        stats: {
            sales: "2.5k+",
            shipTime: "2-3 jours",
            identity: "Leader Communautaire"
        },
        featuredProduct: {
            id: 2,
            name: "Sérum à l'Huile de Baobab Premium",
            description: "Pressé à froid dans les 24 heures suivant la récolte pour préserver une densité nutritionnelle maximale.",
            price: 35000,
            image: "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?q=80&w=800"
        }
    },
    "arona-naturals": {
        name: "Fatou Ndiaye",
        brand: "Arona Naturals",
        role: "Artiste Botanique",
        location: "Saint-Louis, Sénégal",
        banner: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?q=80&w=1600&auto=format&fit=crop",
        logo: "https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?q=80&w=400&auto=format&fit=crop",
        bio: "Arona Naturals mélange des profils botaniques complexes dans des rituels de soins puissants, fabriqués à la main à Saint-Louis.",
        founderQuote: "Nous croyons que le soin de la peau est un rituel sacré, un moment de connexion entre la nature et soi-même.",
        rating: 4.7,
        reviews: 280,
        joined: "Janvier 2023",
        stats: {
            sales: "1.2k+",
            shipTime: "1-3 jours",
            identity: "Maître Herboriste"
        },
        featuredProduct: {
            id: 3,
            name: "Masque au Rituel d'Hibiscus et d'Argile",
            description: "Un masque profondément purifiant qui revitalise les peaux fatiguées en utilisant d'anciennes recettes d'argile sénégalaises.",
            price: 22500,
            image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?q=80&w=800"
        }
    }
}

const fullSellerData: any = {
    ...sellerData,
}

const allProducts = [
    // Koba Skin
    { id: 1, name: "Pure Shea Butter", price: 15500, rating: 4.9, reviews: 128, sellerId: "koba-skin", category: "Creams", image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?q=80&w=600", organic: true },
    { id: 4, name: "Neem Healing Soap", price: 7500, rating: 4.9, reviews: 210, sellerId: "koba-skin", category: "Cleansers", image: "https://images.unsplash.com/photo-1600857062241-98e5dba7f214?q=80&w=600", organic: false },
    { id: 6, name: "Deep Cleansing Butter", price: 18500, rating: 4.6, reviews: 189, sellerId: "koba-skin", category: "Creams", image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?q=80&w=600", organic: true },
    { id: 7, name: "Desert Rose Mist", price: 12500, rating: 5.0, reviews: 45, sellerId: "koba-skin", category: "Toners", image: "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?q=80&w=600", organic: true },

    // Baobab Essence
    { id: 2, name: "Baobab Oil Serum", price: 23500, rating: 4.8, reviews: 94, sellerId: "baobab-essence", category: "Oils", image: "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?q=80&w=600", organic: true },
    { id: 8, name: "Age-Defying Baobab Jam", price: 25000, rating: 4.9, reviews: 32, sellerId: "baobab-essence", category: "Creams", image: "https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?q=80&w=600", organic: true },
    { id: 9, name: "Radiance Fruit Mask", price: 17500, rating: 4.7, reviews: 78, sellerId: "baobab-essence", category: "Masks", image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?q=80&w=600", organic: true },
    { id: 10, name: "Superseed Night Oil", price: 32000, rating: 5.0, reviews: 12, sellerId: "baobab-essence", category: "Oils", image: "https://images.unsplash.com/photo-1629198688000-71f23e74567e?q=80&w=600", organic: true },

    // Arona Naturals
    { id: 3, name: "Hibiscus Clay Mask", price: 18500, rating: 4.7, reviews: 65, sellerId: "arona-naturals", category: "Masks", image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?q=80&w=600", organic: true },
    { id: 5, name: "Moringa Glow Oil", price: 29000, rating: 4.9, reviews: 55, sellerId: "arona-naturals", category: "Oils", image: "https://images.unsplash.com/photo-1629198688000-71f23e74567e?q=80&w=600", organic: true },
    { id: 11, name: "Saint-Louis Floral Water", price: 12500, rating: 4.8, reviews: 91, sellerId: "arona-naturals", category: "Toners", image: "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?q=80&w=600", organic: true },
    { id: 12, name: "Exfoliating Coffee Scrub", price: 15000, rating: 4.6, reviews: 140, sellerId: "arona-naturals", category: "Scrubs", image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?q=80&w=600", organic: false }
]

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

    if (!seller) return <div className="min-h-screen flex items-center justify-center italic">Chargement du Rituel...</div>

    return (
        <div className="min-h-screen bg-[#FDFBF7] text-[#2D241E]">

            {/* Immersive Banner */}
            <div className="relative h-[250px] md:h-[350px] w-full group overflow-hidden">
                <NextImage
                    src={seller.banner}
                    alt={seller.brand}
                    fill
                    className="object-cover transition-transform duration-1000 group-hover:scale-105"
                    priority
                />
                <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-[#FDFBF7]" />

                {/* Banner Breadcrumbs */}
                <div className="absolute top-32 left-4 md:left-12 flex items-center gap-2 text-white/80 text-sm font-medium z-30">
                    <span className="hover:text-white cursor-pointer transition-colors" onClick={() => router.push('/sellers')}>Artisans</span>
                    <ArrowRight className="w-3 h-3" />
                    <span className="text-white font-bold">{seller.brand}</span>
                </div>
            </div>

            {/* Seller Identity Card */}
            <section className="relative -mt-20 md:-mt-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto z-40">
                <div className="bg-white/80 backdrop-blur-3xl rounded-[2rem] p-5 md:p-8 shadow-2xl shadow-primary/10 border border-white/60 flex flex-col items-center">

                    {/* Logo & Main Identity */}
                    <div className="relative group -mt-12 md:-mt-16 mb-3">
                        <div className="absolute inset-0 bg-primary/30 rounded-full blur-2xl group-hover:bg-primary/40 transition-colors animate-pulse" />
                        <div className="relative h-20 w-20 md:h-24 md:w-24 rounded-full border-[3px] border-white overflow-hidden shadow-2xl transition-transform duration-700 group-hover:scale-105 bg-white">
                            <NextImage src={seller.logo} alt={seller.brand} fill className="object-contain p-1" />
                        </div>
                    </div>

                    <div className="text-center space-y-3 max-w-4xl mx-auto w-full">
                        <div className="space-y-1.5">
                            <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5 font-bold px-3 py-0.5 rounded-full text-xs">{seller.role}</Badge>
                            <h1 className="text-2xl md:text-4xl font-bold tracking-tighter leading-none italic">{seller.brand}</h1>
                            <div className="flex flex-wrap items-center justify-center gap-6 text-muted-foreground font-semibold text-base md:text-lg">
                                <span className="flex items-center gap-2 bg-primary/5 px-4 py-1.5 rounded-full"><MapPin className="w-5 h-5 text-primary" /> {seller.location}</span>
                                <span className="flex items-center gap-2 font-bold text-[#2D241E]">
                                    <Award className="w-5 h-5 text-primary" />
                                    Dirigé par {seller.name}
                                </span>
                            </div>
                        </div>

                        <div className="relative py-2">
                            <Quote className="absolute -top-2 -left-2 w-5 h-5 text-primary/10 -scale-x-100" />
                            <p className="text-sm md:text-base text-[#4A3D36] leading-relaxed font-medium italic">
                                "{seller.founderQuote}"
                            </p>
                            <Quote className="absolute -bottom-2 -right-2 w-5 h-5 text-primary/10" />
                        </div>

                        <Separator className="bg-primary/10 w-24 mx-auto" />

                        <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl mx-auto font-light">
                            {seller.bio}
                        </p>

                        <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
                            <div className="flex bg-white/50 backdrop-blur-md rounded-full p-1 border border-primary/20 shadow-inner gap-0.5">
                                <Button size="icon" variant="ghost" className="rounded-full h-8 w-8 hover:bg-primary hover:text-white transition-all"><Facebook className="w-3.5 h-3.5" /></Button>
                                <Button size="icon" variant="ghost" className="rounded-full h-8 w-8 hover:bg-primary hover:text-white transition-all"><Instagram className="w-3.5 h-3.5" /></Button>
                                <Button size="icon" variant="ghost" className="rounded-full h-8 w-8 hover:bg-primary hover:text-white transition-all"><Twitter className="w-3.5 h-3.5" /></Button>
                            </div>
                            <Button size="sm" className="rounded-full h-10 px-5 text-sm shadow-md shadow-primary/20 group hover:scale-105 transition-transform">
                                Suivre la Marque <Heart className="w-3.5 h-3.5 ml-1.5 group-hover:fill-current" />
                            </Button>
                        </div>
                    </div>

                    {/* Trust Badges - Compact Inline version */}
                    <div className="flex flex-wrap justify-center gap-6 md:gap-12 w-full mt-6 pt-5 border-t border-primary/10">
                        <div className="flex items-center gap-3 group">
                            <div className="p-2 rounded-xl bg-primary/5 text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                                <ShieldCheck className="w-5 h-5" />
                            </div>
                            <div className="text-left">
                                <div className="text-sm font-bold text-[#2D241E]">{seller.stats.identity}</div>
                                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Origine Vérifiée</div>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 group">
                            <div className="p-2 rounded-xl bg-primary/5 text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                                <Package className="w-5 h-5" />
                            </div>
                            <div className="text-left">
                                <div className="text-sm font-bold text-[#2D241E]">{seller.stats.shipTime}</div>
                                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Livraison Rapide</div>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 group">
                            <div className="p-2 rounded-xl bg-primary/5 text-primary group-hover:bg-primary group-hover:text-white transition-colors">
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
            <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
                <div className="bg-[#2D241E] rounded-[3rem] overflow-hidden flex flex-col lg:flex-row items-center">
                    <div className="relative w-full lg:w-1/2 aspect-square lg:aspect-auto h-[300px] lg:h-[400px]">
                        {seller.featuredProduct.image ? (
                            <NextImage
                                src={seller.featuredProduct.image}
                                alt={seller.featuredProduct.name}
                                fill
                                className="object-cover"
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
                        <div className="absolute top-6 left-6">
                            <Badge className="bg-primary text-white h-8 px-4 rounded-full border-none shadow-lg">Focus Boutique</Badge>
                        </div>
                    </div>
                    <div className="w-full lg:w-1/2 p-8 md:p-12 text-white space-y-6">
                        <div className="space-y-3">
                            <h2 className="text-3xl md:text-5xl font-bold leading-tight">{seller.featuredProduct.name}</h2>
                            <p className="text-white/70 text-base md:text-lg font-light">
                                {seller.featuredProduct.description}
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-4">
                            <div className="text-3xl md:text-4xl font-bold text-primary">{formatPrice(seller.featuredProduct.price)}</div>
                            <Button size="lg" className="bg-white text-[#2D241E] hover:bg-primary hover:text-white rounded-full h-14 px-8 text-lg font-bold transition-all shadow-xl">
                                <ShoppingBag className="w-6 h-6 mr-3" /> J&apos;en profite
                            </Button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Shop Experience */}
            <main className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">

                {/* Search & Category Ribbon */}
                <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                    <div className="space-y-2">
                        <h2 className="text-2xl font-bold flex items-center gap-3">
                            <Package className="w-6 h-6 text-primary" />
                            La Collection
                        </h2>
                        <p className="text-muted-foreground">{filteredProducts.length} articles disponibles chez {seller.brand}</p>
                    </div>

                    <div className="w-full md:w-auto flex flex-col sm:flex-row gap-4">
                        <div className="relative group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                            <Input
                                placeholder="Rechercher des produits..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-11 pr-4 h-10 rounded-full w-full sm:w-64 border-primary/10 bg-white/50 focus:bg-white shadow-sm transition-all"
                            />
                        </div>
                        <div className="flex gap-2 overflow-x-auto pb-2 hide-scrollbar">
                            {productCategories.map(cat => (
                                <Button
                                    key={cat}
                                    variant={activeCategory === cat ? "default" : "outline"}
                                    onClick={() => setActiveCategory(cat)}
                                    className="rounded-full h-10 px-5 text-sm whitespace-nowrap transition-all"
                                >
                                    {cat}
                                </Button>
                            ))}
                        </div>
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
                                            <div className="absolute top-4 left-4 z-10 flex items-center gap-1.5 px-3 py-1 bg-white/90 backdrop-blur-md text-[#2D5A27] text-[10px] font-bold uppercase tracking-widest rounded-full shadow-sm border border-white/50">
                                                <Leaf className="w-3.5 h-3.5" /> Bio & Botanique
                                            </div>
                                        )}
                                        {product.hasRealImage ? (
                                            <NextImage
                                                src={product.image}
                                                alt={product.name}
                                                fill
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
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                                        <button className="absolute top-4 right-4 z-10 h-10 w-10 rounded-full bg-white/80 backdrop-blur-md flex items-center justify-center opacity-0 group-hover:opacity-100 translate-x-4 group-hover:translate-x-0 transition-all duration-300">
                                            <Heart className="w-5 h-5 text-muted-foreground hover:text-red-500 transition-colors" />
                                        </button>

                                        <div className="absolute inset-x-4 bottom-4 translate-y-[120%] group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-500">
                                            <Link href={`/product/${product.id}`} className="w-full block">
                                                <Button className="w-full bg-white text-primary hover:bg-primary hover:text-white rounded-xl h-10 shadow-xl backdrop-blur-md font-semibold text-xs">
                                                    <Sparkles className="w-4 h-4 mr-2" /> Découvrir le rituel
                                                </Button>
                                            </Link>
                                        </div>
                                    </div>

                                    <CardContent className="p-5 flex flex-col flex-grow space-y-2">
                                        <div className="flex items-center justify-between text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                                            <span>{product.category}</span>
                                            <div className="flex items-center gap-1 text-amber-500">
                                                <Star className="w-3 h-3 fill-current" /> {product.rating}
                                            </div>
                                        </div>
                                        <Link href={`/product/${product.id}`}>
                                            <h3 className="text-base font-bold group-hover:text-primary transition-colors line-clamp-2 leading-tight">
                                                {product.name}
                                            </h3>
                                        </Link>
                                        <div className="mt-auto pt-3 flex items-center justify-between">
                                            <span className="text-base font-bold text-primary">
                                                {product.price ? formatPrice(product.price) : "Prix sur demande"}
                                            </span>
                                            {product.price ? (
                                                <Badge variant="outline" className="text-[9px] font-bold border-primary/10 px-1.5">{product.reviews} avis</Badge>
                                            ) : (
                                                <Badge variant="outline" className="text-[9px] font-bold bg-amber-50 text-amber-700 border-amber-200 px-2 py-0.5">Collection 2026-2027</Badge>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>

                {/* Section B2B, Hôtellerie & Ateliers (NatureCasamance) */}
                {isNatureCasamance && (
                    <section className="mt-24 pt-16 border-t border-[#E9E1D6]">
                        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
                            <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5 font-bold px-3 py-1 rounded-full text-xs">
                                Offres Professionnelles & Ateliers
                            </Badge>
                            <h2 className="text-3xl md:text-4xl font-light tracking-tight text-[#2D241E]">
                                Services Spécialisés & Prestations sur Devis
                            </h2>
                            <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
                                Au-delà de notre collection de soins individuels, le laboratoire NatureCasamance accompagne les professionnels de l'hôtellerie, les revendeurs et les porteurs de projets cosmétiques.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            <Card className="rounded-3xl border-[#E9E1D6] bg-white/70 p-6 space-y-4 hover:shadow-xl transition-all">
                                <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold">
                                    <Building2 className="w-6 h-6" />
                                </div>
                                <h3 className="text-lg font-bold text-[#2D241E]">Soin d’Accueil Hôtelier</h3>
                                <p className="text-xs text-muted-foreground leading-relaxed">
                                    Shampoing ultra doux à l’hibiscus, gel douche tonique aux feuilles de neem en flacons pompe 250ml ou recharge au litre. Mini-savons et shampoings solides 18/20g (MOQ 50 pièces).
                                </p>
                                <span className="inline-block text-[10px] uppercase font-bold text-primary tracking-widest">
                                    Hôtels & Lodges
                                </span>
                            </Card>

                            <Card className="rounded-3xl border-[#E9E1D6] bg-white/70 p-6 space-y-4 hover:shadow-xl transition-all">
                                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
                                    <Globe className="w-6 h-6" />
                                </div>
                                <h3 className="text-lg font-bold text-[#2D241E]">Tarifs Revendeurs & Boutiques</h3>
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
                                <h3 className="text-lg font-bold text-[#2D241E]">Formulation & Conseil Pro</h3>
                                <p className="text-xs text-muted-foreground leading-relaxed">
                                    Développement de formules sur mesure adaptées à votre cahier des charges, valorisation des botaniques africaines et accompagnement réglementaire.
                                </p>
                                <span className="inline-block text-[10px] uppercase font-bold text-primary tracking-widest">
                                    Marques & Projets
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
                                    Formation & Transmission
                                </span>
                            </Card>
                        </div>

                        {/* Contact & Demande de Devis */}
                        <div className="mt-12 bg-[#2D241E] text-white rounded-[2.5rem] p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8">
                            <div className="space-y-3 max-w-xl text-center md:text-left">
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-amber-300 text-xs font-bold">
                                    <Sparkles className="w-3.5 h-3.5" /> Contacts officiels NatureCasamance
                                </div>
                                <h3 className="text-2xl md:text-3xl font-light">Une demande sur mesure ou un devis professionnel ?</h3>
                                <p className="text-sm text-stone-300 leading-relaxed">
                                    Échangez directement avec le laboratoire pour recevoir le catalogue Hospitality, les tarifs de distribution ou un devis de formulation.
                                </p>
                            </div>
                            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                                <a
                                    href="https://wa.me/221773864301?text=Bonjour,%20je%20vous%20contacte%20concernant%20NatureCasamance."
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-full sm:w-auto"
                                >
                                    <Button className="w-full sm:w-auto h-12 rounded-full bg-[#25D366] hover:bg-[#20ba59] text-white font-medium text-xs gap-2 px-6 shadow-lg">
                                        <Phone className="w-4 h-4" /> WhatsApp (+221 77 386 43 01)
                                    </Button>
                                </a>
                                <a
                                    href="mailto:naturecasamance@gmail.com?subject=Demande%20d'information%20NatureCasamance"
                                    className="w-full sm:w-auto"
                                >
                                    <Button variant="outline" className="w-full sm:w-auto h-12 rounded-full border-white/30 text-white hover:bg-white/10 font-medium text-xs gap-2 px-6">
                                        <Mail className="w-4 h-4" /> naturecasamance@gmail.com
                                    </Button>
                                </a>
                            </div>
                        </div>
                    </section>
                )}
            </main>

        </div>
    )
}
