"use client"

import { useState, useMemo, useRef, useEffect } from "react"
import NextImage from "next/image"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import {
    Search, Filter, ChevronDown, Heart, ShoppingBag, Star, ShieldCheck, MapPin,
    Leaf, Package, Award, ArrowRight, X, SlidersHorizontal, Eye, Sparkles,
    RotateCcw, MessageCircle, ExternalLink, Check, ChevronLeft, ChevronRight,
    LayoutGrid, Grid3X3, Grid2X2, Tag
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Slider } from "@/components/ui/slider"
import { Separator } from "@/components/ui/separator"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
    SheetFooter,
    SheetClose
} from "@/components/ui/sheet"

import { Newsletter } from "@/components/newsletter"
import { FadeContent } from "@/components/ui/fade-content"
import { useCart } from "@/providers/cart-provider"
import { toast } from "sonner"
import { formatPrice, cn } from "@/lib/utils"

// 1. Normalized Category Hierarchy
export const CANONICAL_CATEGORIES = [
    "Tous les soins",
    "Visage",
    "Corps",
    "Savons botaniques",
    "Huiles botaniques & bien-être",
    "Cheveux",
    "Homme",
    "Formats miniatures & coffrets",
    "Accessoires",
]

export const normalizeCategory = (catName?: string | null): string => {
    if (!catName) return "Non classé"
    const lower = catName.toLowerCase().trim()
    if (lower.includes("visage")) return "Visage"
    if (lower.includes("savon")) return "Savons botaniques"
    if (lower.includes("huile")) return "Huiles botaniques & bien-être"
    if (lower.includes("corps")) return "Corps"
    if (lower.includes("cheveu") || lower.includes("capillaire")) return "Cheveux"
    if (lower.includes("homme")) return "Homme"
    if (lower.includes("miniature") || lower.includes("coffret")) return "Formats miniatures & coffrets"
    if (lower.includes("accessoire")) return "Accessoires"
    return catName
}

// 2. Botanical Actives & Ritual Tags
export const BOTANICAL_TAGS = [
    { id: "baobab", label: "Baobab", emoji: "🌿", keyword: "baobab" },
    { id: "touloucouna", label: "Touloucouna", emoji: "🪵", keyword: "touloucouna" },
    { id: "hibiscus", label: "Hibiscus", emoji: "🌺", keyword: "hibiscus" },
    { id: "karite", label: "Karité", emoji: "🧈", keyword: "karit" },
    { id: "moringa", label: "Moringa", emoji: "🍃", keyword: "moringa" },
    { id: "sidr", label: "Sidr", emoji: "🌿", keyword: "sidr" },
    { id: "miel", label: "Miel", emoji: "🍯", keyword: "miel" },
    { id: "saponifie", label: "Saponifié à froid", emoji: "🧼", keyword: "saponifi" },
    { id: "hydratation", label: "Hydratation", emoji: "💧", keyword: "hydrat" },
    { id: "sensible", label: "Peaux sensibles", emoji: "🛡️", keyword: "sensible" },
    { id: "eclat", label: "Éclat & Teint", emoji: "✨", keyword: "clat" },
    { id: "anti-age", label: "Anti-âge", emoji: "⏳", keyword: "anti-age" },
]

export const extractProductTags = (p: any): string[] => {
    const text = ((p.name || "") + " " + (p.description || "") + " " + (p.category?.name || "")).toLowerCase()
    const tags: string[] = []
    if (text.includes("baobab")) tags.push("Baobab")
    if (text.includes("touloucouna")) tags.push("Touloucouna")
    if (text.includes("hibiscus")) tags.push("Hibiscus")
    if (text.includes("karit")) tags.push("Karité")
    if (text.includes("moringa")) tags.push("Moringa")
    if (text.includes("sidr")) tags.push("Sidr")
    if (text.includes("miel")) tags.push("Miel")
    if (text.includes("saponifi")) tags.push("Saponifié à froid")
    if (text.includes("sensible")) tags.push("Peaux sensibles")
    if (text.includes("clat")) tags.push("Éclat")
    if (text.includes("hydrat")) tags.push("Hydratant")
    return tags
}

export const parseCleanDescription = (rawDesc: string = "") => {
    if (!rawDesc) return { intro: "Formulation naturelle artisanale, inspirée du patrimoine végétal africain.", format: "", scent: "" }

    // Strip out [Spécifications], [Actifs botaniques], etc.
    const firstTagIndex = rawDesc.search(/\[(Spécifications|Actifs|Bienfaits|Provenance|Rituel)/i)
    const intro = firstTagIndex !== -1 ? rawDesc.substring(0, firstTagIndex).trim() : rawDesc.trim()

    // Extract format if present e.g. Format: 175 ml
    const formatMatch = rawDesc.match(/Format:\s*([^•\n\r\[]+)/i)
    const format = formatMatch ? formatMatch[1].trim() : ""

    // Extract scent if present e.g. Senteur: Rose
    const scentMatch = rawDesc.match(/Senteur:\s*([^•\n\r\[]+)/i)
    const scent = scentMatch ? scentMatch[1].trim() : ""

    return {
        intro: intro || rawDesc,
        format,
        scent
    }
}

export default function MarketplaceClient({
    initialProducts,
    initialSellers,
    initialCategory = "Tous les soins"
}: {
    initialProducts: any[],
    initialSellers: any[],
    initialCategory?: string
}) {
    // 1. Data consolidation & Normalization
    const productsList = useMemo(() => {
        return initialProducts.map((p: any, i: number) => {
            const cat = normalizeCategory(p.category?.name)
            const tags = extractProductTags(p)
            const parsed = parseCleanDescription(p.description)
            return {
                id: p.id,
                name: p.name,
                price: p.price ?? null,
                rating: 4.9,
                reviews: (i * 17) % 90 + 10,
                seller: p.shop?.name || "Boutique Inconnue",
                shopId: p.shop?.id || p.shopId || "",
                location: (p.shop?.name || "").includes("NatureCasamance") || (p.shop?.name || "").includes("Casamance") ? "Casamance, Sénégal" : "Sénégal",
                hasRealImage: Array.isArray(p.images) && p.images.length > 0 && !!p.images[0],
                image: p.images?.[0] || "",
                organic: true,
                category: cat,
                tags,
                description: parsed.intro,
                format: parsed.format,
                scent: parsed.scent,
                rawDescription: p.description
            }
        })
    }, [initialProducts])

    // Curated categories containing all available products
    const categories = useMemo(() => {
        const presentCats = new Set(productsList.map(p => p.category).filter(Boolean))
        const ordered = CANONICAL_CATEGORIES.filter(c => c === "Tous les soins" || presentCats.has(c))
        Array.from(presentCats).forEach(c => {
            if (!ordered.includes(c)) {
                ordered.push(c)
            }
        })
        return ordered
    }, [productsList])

    const sellers = useMemo(() => {
        return initialSellers.map((s: any) => ({
            id: s.id,
            name: s.owner?.name || s.name,
            brand: s.name,
            description: s.description || "Soins minimalistes et botaniques ancrés dans les traditions sénégalaises.",
            image: s.image || s.owner?.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(s.name)}&background=2D241E&color=fff&size=400&bold=true`
        }))
    }, [initialSellers])

    const allBrands = useMemo(() => {
        const brandSet = new Set(productsList.map(p => p.seller))
        return Array.from(brandSet).filter(Boolean)
    }, [productsList])

    const maxPrice = useMemo(() => {
        const validPrices = productsList.map(p => p.price).filter((pr): pr is number => typeof pr === "number")
        if (validPrices.length === 0) return 100000
        return Math.ceil(Math.max(...validPrices) * 1.2)
    }, [productsList])

    // Category count aggregation
    const categoryCounts = useMemo(() => {
        const counts: Record<string, number> = { 
            "Tous les soins": productsList.length, 
            "Tous les produits": productsList.length 
        }
        productsList.forEach(p => {
            if (p.category) {
                counts[p.category] = (counts[p.category] || 0) + 1
            }
        })
        return counts
    }, [productsList])

    // Tag count aggregation
    const tagCounts = useMemo(() => {
        const counts: Record<string, number> = {}
        BOTANICAL_TAGS.forEach(tag => {
            const cnt = productsList.filter(p => {
                const text = (p.name + " " + p.description + " " + p.category).toLowerCase()
                return text.includes(tag.keyword)
            }).length
            counts[tag.id] = cnt
        })
        return counts
    }, [productsList])

    // 2. State management
    const resolvedInitialCat = useMemo(() => {
        if (!initialCategory || initialCategory === "Tous les produits" || initialCategory === "Tous les soins" || initialCategory === "all") {
            return "Tous les soins"
        }
        return normalizeCategory(initialCategory)
    }, [initialCategory])

    const [activeCategory, setActiveCategory] = useState<string>(resolvedInitialCat)
    const [selectedTags, setSelectedTags] = useState<string[]>([])
    const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false)
    const [priceRange, setPriceRange] = useState<[number, number]>([0, maxPrice])
    const [searchQuery, setSearchQuery] = useState("")
    const [selectedProduct, setSelectedProduct] = useState<typeof productsList[0] | null>(null)
    const [sortBy, setSortBy] = useState<string>("popular")
    const [quickFilter, setQuickFilter] = useState<"all" | "quote" | "priced" | "bio">("all")
    const [selectedBrands, setSelectedBrands] = useState<string[]>([])
    const [wishlistIds, setWishlistIds] = useState<string[]>([])
    const [gridCols, setGridCols] = useState<3 | 4>(4)

    // Ribbon horizontal scroll management
    const categoryScrollRef = useRef<HTMLDivElement>(null)
    const [canScrollLeft, setCanScrollLeft] = useState(false)
    const [canScrollRight, setCanScrollRight] = useState(true)

    const checkScrollability = () => {
        if (categoryScrollRef.current) {
            const { scrollLeft, scrollWidth, clientWidth } = categoryScrollRef.current
            setCanScrollLeft(scrollLeft > 12)
            setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 12)
        }
    }

    useEffect(() => {
        checkScrollability()
        window.addEventListener("resize", checkScrollability)
        return () => window.removeEventListener("resize", checkScrollability)
    }, [categories])

    const scrollCategories = (direction: "left" | "right") => {
        if (categoryScrollRef.current) {
            const offset = direction === "left" ? -320 : 320
            categoryScrollRef.current.scrollBy({ left: offset, behavior: "smooth" })
            setTimeout(checkScrollability, 350)
        }
    }
    
    const { addItem } = useCart()

    // 3. Multi-criteria filtering & sorting
    const filteredProducts = useMemo(() => {
        const list = productsList.filter(product => {
            const isAllCat = activeCategory === "Tous les soins" || activeCategory === "Tous les produits" || activeCategory === "all"
            const matchesCategory = isAllCat || product.category === activeCategory

            // Matches botanical tags
            const matchesTags = selectedTags.length === 0 || selectedTags.some(tagId => {
                const tagObj = BOTANICAL_TAGS.find(t => t.id === tagId)
                if (!tagObj) return true
                const text = (product.name + " " + product.description + " " + product.category).toLowerCase()
                return text.includes(tagObj.keyword)
            })
            
            const q = searchQuery.toLowerCase().trim()
            const matchesSearch = q === "" || 
                product.name.toLowerCase().includes(q) || 
                product.seller.toLowerCase().includes(q) ||
                product.category.toLowerCase().includes(q) ||
                product.description.toLowerCase().includes(q)
            
            const matchesPrice = product.price === null || (product.price >= priceRange[0] && product.price <= priceRange[1])
            
            const matchesQuick = 
                quickFilter === "all" ? true :
                quickFilter === "quote" ? product.price === null :
                quickFilter === "priced" ? typeof product.price === "number" && product.price > 0 :
                quickFilter === "bio" ? product.organic : true
            
            const matchesBrand = selectedBrands.length === 0 || selectedBrands.includes(product.seller)

            return matchesCategory && matchesTags && matchesSearch && matchesPrice && matchesQuick && matchesBrand
        })

        return list.sort((a, b) => {
            if (sortBy === "price-asc") {
                if (a.price === null) return 1
                if (b.price === null) return -1
                return a.price - b.price
            }
            if (sortBy === "price-desc") {
                if (a.price === null) return 1
                if (b.price === null) return -1
                return b.price - a.price
            }
            if (sortBy === "name-asc") {
                return a.name.localeCompare(b.name)
            }
            if (sortBy === "rating") {
                return b.rating - a.rating
            }
            return b.reviews - a.reviews
        })
    }, [productsList, activeCategory, selectedTags, searchQuery, priceRange, quickFilter, selectedBrands, sortBy])

    // Active filter counter for badge
    const activeFiltersCount = useMemo(() => {
        let count = 0
        if (activeCategory !== "Tous les soins" && activeCategory !== "Tous les produits") count++
        if (selectedTags.length > 0) count += selectedTags.length
        if (searchQuery.trim() !== "") count++
        if (quickFilter !== "all") count++
        if (selectedBrands.length > 0) count += selectedBrands.length
        if (priceRange[0] > 0 || priceRange[1] < maxPrice) count++
        return count
    }, [activeCategory, selectedTags, searchQuery, quickFilter, selectedBrands, priceRange, maxPrice])

    const handleAddToCart = (product: any, e?: React.MouseEvent) => {
        if (e) {
            e.preventDefault()
            e.stopPropagation()
        }
        if (!product.price) {
            toast.info("Tarification sur demande : contactez directement la boutique ou demandez un devis WhatsApp.", {
                description: `Référence : ${product.name}`
            })
            setSelectedProduct(product)
            return
        }
        addItem({
            id: product.id.toString(),
            name: product.name,
            price: product.price,
            image: product.image,
            seller: product.seller,
            organic: product.organic
        })
        toast.success(`${product.name} ajouté à votre rituel.`)
    }

    const toggleFavorite = (productId: string, e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()
        setWishlistIds(prev => 
            prev.includes(productId) ? prev.filter(id => id !== productId) : [...prev, productId]
        )
        toast.success(wishlistIds.includes(productId) ? "Retiré des favoris" : "Ajouté à vos favoris")
    }

    const resetFilters = () => {
        setActiveCategory("Tous les soins")
        setSelectedTags([])
        setSearchQuery("")
        setPriceRange([0, maxPrice])
        setQuickFilter("all")
        setSelectedBrands([])
        setSortBy("popular")
    }

    const toggleTag = (tagId: string) => {
        setSelectedTags(prev => 
            prev.includes(tagId) ? prev.filter(id => id !== tagId) : [...prev, tagId]
        )
    }

    return (
        <div className="min-h-screen bg-[#FDFBF7] text-[#2D241E] selection:bg-amber-100 selection:text-amber-900">

            {/* 1️⃣ Editorial Header Section — 2026 Luxury Cosmetic Style */}
            <header className="pt-24 pb-6 md:pt-32 md:pb-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
                <FadeContent blur={true} duration={0.6}>
                    <div className="flex flex-col items-center text-center max-w-3xl mx-auto">
                        <span className="text-[10px] md:text-xs font-bold uppercase tracking-[0.3em] text-[#8C6542] mb-3 inline-flex items-center gap-2">
                            <Sparkles className="w-3.5 h-3.5 text-[#8C6542]" /> Distributeur Officiel & Revendeur Agréé NatureCasamance
                        </span>
                        
                        <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-[#2D241E] mb-3 font-serif leading-tight">
                            La Boutique <span className="italic font-light text-[#8C6542]">Botanique</span>
                        </h1>
                        
                        <p className="text-muted-foreground text-xs sm:text-sm md:text-base max-w-xl font-light leading-relaxed mb-8">
                            Soins botaniques d&apos;exception de Casamance. Commandes centralisées, expédition directe et garantie d&apos;authenticité sous la supervision officielle de Moomel.
                        </p>

                        {/* Minimalist Floating Search Capsule */}
                        <div className="relative w-full max-w-xl shadow-xs hover:shadow-md transition-shadow duration-300">
                            <Search className="absolute left-4 sm:left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
                            <Input
                                placeholder="Rechercher un rituel, un actif (baobab, touloucouna, hibiscus...)"
                                className="w-full pl-11 sm:pl-12 pr-10 h-12 md:h-13 rounded-full border-[#E8DFC9] bg-white/95 backdrop-blur-md text-xs sm:text-sm placeholder:text-muted-foreground/60 focus:border-[#2D241E] focus:ring-0 transition-colors shadow-none"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                            {searchQuery && (
                                <button
                                    onClick={() => setSearchQuery("")}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-[#2D241E] p-1 cursor-pointer"
                                    aria-label="Effacer la recherche"
                                >
                                    <X className="w-3.5 h-3.5" />
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Smooth Horizontal Category Ribbon (Always starts at position 0, no negative clipping!) */}
                    <div className="relative mt-8 group/ribbon max-w-6xl mx-auto px-2 sm:px-4">
                        <button
                            type="button"
                            onClick={() => scrollCategories("left")}
                            className={cn(
                                "absolute -left-1 sm:-left-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white border border-[#E8DFC9] shadow-md flex items-center justify-center text-[#2D241E] hover:bg-[#2D241E] hover:text-white transition-all cursor-pointer",
                                !canScrollLeft && "opacity-0 pointer-events-none"
                            )}
                            aria-label="Faire défiler à gauche"
                        >
                            <ChevronLeft className="w-4 h-4" />
                        </button>

                        <div className={cn(
                            "pointer-events-none absolute left-3 top-0 bottom-0 w-8 sm:w-12 z-10 bg-gradient-to-r from-[#FDFBF7] to-transparent transition-opacity duration-300",
                            canScrollLeft ? "opacity-100" : "opacity-0"
                        )} />

                        {/* Ribbon track: w-full scroll container with inner w-max row */}
                        <div 
                            ref={categoryScrollRef}
                            onScroll={checkScrollability}
                            data-no-scrollbar
                            className="flex overflow-x-auto pb-1.5 gap-2 hide-scrollbar no-scrollbar scroll-smooth w-full px-2"
                            style={{
                                scrollbarWidth: "none",
                                msOverflowStyle: "none",
                                WebkitOverflowScrolling: "touch"
                            }}
                        >
                            <div className="flex items-center gap-2 w-max shrink-0 py-0.5">
                                {categories.map((category) => {
                                    const count = categoryCounts[category] || 0
                                    const isActive = activeCategory === category || (activeCategory === "Tous les produits" && category === "Tous les soins")
                                    return (
                                        <button
                                            key={category}
                                            type="button"
                                            onClick={() => setActiveCategory(category)}
                                            className={cn(
                                                "group inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs md:text-sm font-medium transition-all duration-300 whitespace-nowrap shrink-0 cursor-pointer",
                                                isActive
                                                    ? "bg-[#2D241E] text-white shadow-sm scale-[1.02]"
                                                    : "bg-white text-[#3A2D23] border border-[#E8DFC9] hover:bg-white hover:border-[#2D241E]/40"
                                            )}
                                        >
                                            <span>{category}</span>
                                            <span className={cn(
                                                "text-[10px] font-bold px-1.5 py-0.5 rounded-full transition-colors",
                                                isActive
                                                    ? "bg-white/20 text-white"
                                                    : "bg-[#2D241E]/5 text-muted-foreground group-hover:bg-[#2D241E]/10"
                                            )}>
                                                {count}
                                            </span>
                                        </button>
                                    )
                                })}
                            </div>
                        </div>

                        <div className={cn(
                            "pointer-events-none absolute right-3 top-0 bottom-0 w-8 sm:w-12 z-10 bg-gradient-to-l from-[#FDFBF7] to-transparent transition-opacity duration-300",
                            canScrollRight ? "opacity-100" : "opacity-0"
                        )} />

                        <button
                            type="button"
                            onClick={() => scrollCategories("right")}
                            className={cn(
                                "absolute -right-1 sm:-right-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white border border-[#E8DFC9] shadow-md flex items-center justify-center text-[#2D241E] hover:bg-[#2D241E] hover:text-white transition-all cursor-pointer",
                                !canScrollRight && "opacity-0 pointer-events-none"
                            )}
                            aria-label="Faire défiler à droite"
                        >
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                </FadeContent>
            </header>

            {/* 2️⃣ Compact & Ergonomic Action Toolbar with Botanical Tags Row */}
            <div className="sticky top-16 md:top-20 z-30 bg-[#FDFBF7]/95 backdrop-blur-md border-y border-[#E8DFC9]/70 py-2.5 px-4 sm:px-6 lg:px-8 space-y-2.5">
                <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
                    
                    {/* Left: Quick chips */}
                    <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar no-scrollbar py-0.5">
                        <button
                            onClick={() => setQuickFilter("all")}
                            className={cn(
                                "px-3 py-1.5 rounded-full text-xs font-medium transition-all shrink-0 cursor-pointer",
                                quickFilter === "all"
                                    ? "bg-[#2D241E] text-white"
                                    : "bg-white text-muted-foreground border border-[#E8DFC9] hover:text-[#2D241E]"
                            )}
                        >
                            Tous ({productsList.length})
                        </button>

                        <button
                            onClick={() => setQuickFilter("quote")}
                            className={cn(
                                "px-3 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 shrink-0 cursor-pointer",
                                quickFilter === "quote"
                                    ? "bg-amber-900 text-white"
                                    : "bg-amber-50/80 text-amber-900 border border-amber-300/60 hover:bg-amber-100"
                            )}
                        >
                            <Sparkles className="w-3 h-3 text-amber-600" />
                            Collection 2026-2027 ({productsList.filter(p => p.price === null).length})
                        </button>

                        <button
                            onClick={() => setQuickFilter("priced")}
                            className={cn(
                                "px-3 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 shrink-0 cursor-pointer",
                                quickFilter === "priced"
                                    ? "bg-[#2D241E] text-white"
                                    : "bg-white text-muted-foreground border border-[#E8DFC9] hover:text-[#2D241E]"
                            )}
                        >
                            <ShoppingBag className="w-3 h-3" />
                            Tarif immédiat ({productsList.filter(p => typeof p.price === "number").length})
                        </button>

                        <button
                            onClick={() => setQuickFilter("bio")}
                            className={cn(
                                "px-3 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 shrink-0 cursor-pointer",
                                quickFilter === "bio"
                                    ? "bg-emerald-800 text-white"
                                    : "bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100"
                            )}
                        >
                            <Leaf className="w-3 h-3 text-emerald-600" />
                            100% Bio
                        </button>
                    </div>

                    {/* Right: Filter Drawer Trigger, Sort Dropdown & Density Toggle */}
                    <div className="flex items-center gap-2.5 ml-auto">
                        
                        {/* Filter Drawer Trigger */}
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setIsFilterSheetOpen(true)}
                            className="h-9 rounded-full border-[#E8DFC9] bg-white text-xs font-semibold px-3.5 hover:bg-[#2D241E] hover:text-white transition-all cursor-pointer gap-1.5"
                        >
                            <SlidersHorizontal className="w-3.5 h-3.5 text-primary" />
                            <span>Filtres</span>
                            {activeFiltersCount > 0 && (
                                <span className="w-5 h-5 rounded-full bg-[#2D241E] text-white text-[10px] font-bold flex items-center justify-center -mr-1">
                                    {activeFiltersCount}
                                </span>
                            )}
                        </Button>

                        {/* Sort Dropdown */}
                        <Select value={sortBy} onValueChange={setSortBy}>
                            <SelectTrigger className="w-[145px] sm:w-[170px] h-9 border-[#E8DFC9] bg-white rounded-full px-3 text-xs font-medium">
                                <SelectValue placeholder="Trier" />
                            </SelectTrigger>
                            <SelectContent className="rounded-2xl border-[#E8DFC9]">
                                <SelectItem value="popular">Popularité & Avis</SelectItem>
                                <SelectItem value="rating">Mieux notés</SelectItem>
                                <SelectItem value="name-asc">Nom (A - Z)</SelectItem>
                                <SelectItem value="price-asc">Prix : Croissant</SelectItem>
                                <SelectItem value="price-desc">Prix : Décroissant</SelectItem>
                            </SelectContent>
                        </Select>

                        {/* Desktop Grid Density Toggle */}
                        <div className="hidden xl:flex items-center border border-[#E8DFC9] rounded-full p-0.5 bg-white">
                            <button
                                onClick={() => setGridCols(3)}
                                className={cn(
                                    "p-1.5 rounded-full transition-colors cursor-pointer",
                                    gridCols === 3 ? "bg-[#2D241E] text-white" : "text-muted-foreground hover:text-[#2D241E]"
                                )}
                                title="Grille aérée (3 colonnes)"
                            >
                                <Grid2X2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                                onClick={() => setGridCols(4)}
                                className={cn(
                                    "p-1.5 rounded-full transition-colors cursor-pointer",
                                    gridCols === 4 ? "bg-[#2D241E] text-white" : "text-muted-foreground hover:text-[#2D241E]"
                                )}
                                title="Grille dense (4 colonnes)"
                            >
                                <Grid3X3 className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Row 2: Rituels & Actifs Botaniques Tags Bar (Instant filter by active ingredient) */}
                <div className="max-w-7xl mx-auto pt-1.5 border-t border-[#E8DFC9]/60 flex items-center gap-2 overflow-x-auto hide-scrollbar no-scrollbar py-0.5">
                    <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-bold text-[#8C6542] uppercase tracking-wider shrink-0 mr-1">
                        <Tag className="w-3 h-3 text-[#8C6542]" />
                        <span>Tags & Actifs :</span>
                    </div>

                    <button
                        onClick={() => setSelectedTags([])}
                        className={cn(
                            "px-2.5 py-1 rounded-full text-[11px] font-medium transition-all shrink-0 cursor-pointer",
                            selectedTags.length === 0
                                ? "bg-[#2D241E] text-white"
                                : "bg-white text-muted-foreground border border-[#E8DFC9] hover:text-[#2D241E]"
                        )}
                    >
                        Tous les actifs
                    </button>

                    {BOTANICAL_TAGS.map(tag => {
                        const isSelected = selectedTags.includes(tag.id)
                        const count = tagCounts[tag.id] || 0
                        if (count === 0) return null
                        return (
                            <button
                                key={tag.id}
                                onClick={() => toggleTag(tag.id)}
                                className={cn(
                                    "px-2.5 py-1 rounded-full text-[11px] font-medium transition-all shrink-0 cursor-pointer flex items-center gap-1.5",
                                    isSelected
                                        ? "bg-amber-900 text-white shadow-xs"
                                        : "bg-white text-[#5C4533] border border-[#E8DFC9] hover:border-amber-700 hover:text-amber-900"
                                )}
                            >
                                <span>{tag.emoji}</span>
                                <span>{tag.label}</span>
                                <span className={cn(
                                    "text-[9px] font-bold px-1.5 py-0.2 rounded-full",
                                    isSelected ? "bg-white/20 text-white" : "bg-stone-100 text-muted-foreground"
                                )}>
                                    {count}
                                </span>
                            </button>
                        )
                    })}
                </div>
            </div>

            {/* 3️⃣ Main Product Canvas (Full width, breathy & spacious) */}
            <main className="py-8 px-4 sm:px-6 lg:px-8 max-w-[1550px] mx-auto">
                
                {/* Result header line with active tags */}
                <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-2 border-b border-[#E8DFC9]/50 text-xs text-muted-foreground">
                    <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-bold text-[#2D241E]">{filteredProducts.length}</span> soin{filteredProducts.length > 1 ? "s" : ""} disponible{filteredProducts.length > 1 ? "s" : ""}
                        {activeCategory !== "Tous les soins" && activeCategory !== "Tous les produits" && (
                            <span className="text-primary font-semibold">dans « {activeCategory} »</span>
                        )}
                        {selectedTags.length > 0 && (
                            <span className="inline-flex items-center gap-1 ml-1 text-amber-900 font-semibold bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full text-[11px]">
                                <Sparkles className="w-3 h-3 text-amber-600" />
                                {selectedTags.length} tag{selectedTags.length > 1 ? "s" : ""} actif{selectedTags.length > 1 ? "s" : ""}
                            </span>
                        )}
                    </div>

                    {activeFiltersCount > 0 && (
                        <button
                            onClick={resetFilters}
                            className="inline-flex items-center gap-1 text-primary hover:underline font-semibold cursor-pointer"
                        >
                            <RotateCcw className="w-3 h-3" /> Réinitialiser tous les filtres ({activeFiltersCount})
                        </button>
                    )}
                </div>

                {/* Empty State */}
                {filteredProducts.length === 0 ? (
                    <div className="bg-white rounded-3xl p-12 md:p-16 text-center border border-[#E8DFC9] my-8 max-w-xl mx-auto space-y-4 shadow-xs">
                        <div className="w-16 h-16 rounded-full bg-amber-500/10 text-amber-800 flex items-center justify-center mx-auto mb-2">
                            <Search className="w-8 h-8" />
                        </div>
                        <h3 className="text-xl font-bold font-serif text-[#2D241E]">Aucun rituel ne correspond à vos critères</h3>
                        <p className="text-sm text-muted-foreground font-light leading-relaxed">
                            Essayez de modifier vos tags, vos filtres ou de réinitialiser la sélection.
                        </p>
                        <Button 
                            onClick={resetFilters} 
                            className="rounded-full bg-[#2D241E] hover:bg-primary text-white px-6 h-11 text-xs font-bold cursor-pointer"
                        >
                            <RotateCcw className="w-3.5 h-3.5 mr-2" /> Réinitialiser les filtres
                        </Button>
                    </div>
                ) : (
                    /* Dynamic Responsive Grid */
                    <div className={cn(
                        "grid grid-cols-2 gap-3 sm:gap-5 md:gap-6",
                        gridCols === 4 
                            ? "md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-4" 
                            : "md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3"
                    )}>
                        {filteredProducts.map((product, index) => {
                            const isFavorited = wishlistIds.includes(product.id)
                            return (
                                <motion.div
                                    key={product.id}
                                    initial={{ opacity: 0, y: 16 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.35, delay: Math.min(index * 0.03, 0.3) }}
                                    className="h-full"
                                >
                                    <div className="h-full overflow-hidden border border-[#EDE6DC] bg-white hover:border-[#2D241E]/30 hover:shadow-xl hover:shadow-[#2D241E]/5 transition-all duration-500 rounded-2xl sm:rounded-[1.75rem] flex flex-col group/card relative">
                                        
                                        {/* Top Card Visual Area */}
                                        <div className="relative aspect-[4/5] overflow-hidden bg-[#FAF7F2] border-b border-[#EDE6DC]/70">
                                            
                                            {/* Wishlist Button */}
                                            <button
                                                onClick={(e) => toggleFavorite(product.id, e)}
                                                className="absolute top-2.5 right-2.5 sm:top-3.5 sm:right-3.5 z-20 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-stone-500 hover:text-red-500 hover:bg-white shadow-xs transition-all duration-300 cursor-pointer"
                                                title={isFavorited ? "Retirer des favoris" : "Ajouter aux favoris"}
                                                aria-label="Favori"
                                            >
                                                <Heart className={cn("w-3.5 h-3.5 transition-transform active:scale-125", isFavorited && "fill-red-500 text-red-500")} />
                                            </button>

                                            {/* Card Presentation */}
                                            <div 
                                                className="w-full h-full cursor-pointer"
                                                onClick={() => setSelectedProduct(product)}
                                            >
                                                {product.hasRealImage ? (
                                                    <NextImage
                                                        src={product.image}
                                                        alt={product.name}
                                                        fill
                                                        className="object-cover transition-transform duration-700 ease-out group-hover/card:scale-105"
                                                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full relative overflow-hidden bg-gradient-to-b from-[#FAF8F5] via-[#F4EFEA] to-[#EAE2D5] flex flex-col justify-between p-3.5 sm:p-5 text-center group-hover/card:scale-[1.02] transition-transform duration-700 select-none">
                                                        {/* Inset fine gold border */}
                                                        <div className="absolute inset-2.5 sm:inset-3 border border-[#D9CDBA]/60 rounded-xl sm:rounded-2xl pointer-events-none" />
                                                        
                                                        {/* Subtle sunlit aura */}
                                                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(212,175,55,0.15),transparent_65%)] pointer-events-none" />

                                                        {/* Packaging Header */}
                                                        <div className="relative z-10 flex items-center justify-between w-full">
                                                            <span className="text-[8px] sm:text-[9px] font-bold uppercase tracking-[0.2em] text-[#7A6452]">
                                                                {product.category}
                                                            </span>
                                                            <span className="inline-flex items-center gap-1 text-[8px] sm:text-[9px] font-bold text-emerald-800 bg-emerald-100/80 border border-emerald-300/40 px-1.5 sm:px-2 py-0.5 rounded-full">
                                                                <Leaf className="w-2 h-2 sm:w-2.5 sm:h-2.5 text-emerald-600" /> Bio
                                                            </span>
                                                        </div>

                                                        {/* Center Medallion with official NatureCasamance Floral Emblem */}
                                                        <div className="relative z-10 flex flex-col items-center justify-center my-auto py-1 sm:py-2">
                                                            <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-white shadow-md border border-[#D4AF37]/50 flex items-center justify-center mb-2 sm:mb-2.5 p-1.5 sm:p-2 group-hover/card:scale-110 group-hover/card:border-amber-600 transition-all duration-500 overflow-hidden">
                                                                {product.seller === "NatureCasamance" ? (
                                                                    <NextImage
                                                                        src="/images/naturecasamance-logo.png"
                                                                        alt="NatureCasamance"
                                                                        width={36}
                                                                        height={36}
                                                                        className="object-contain"
                                                                    />
                                                                ) : (
                                                                    <Leaf className="w-5 h-5 sm:w-6 sm:h-6 text-[#9E653A]" />
                                                                )}
                                                            </div>
                                                            
                                                            <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.25em] text-[#5C4533] mb-1 font-serif">
                                                                {product.seller}
                                                            </span>

                                                            <h4 className="text-[11px] sm:text-xs md:text-sm font-semibold text-[#2D241E] leading-snug line-clamp-2 max-w-[190px] px-1">
                                                                {product.name}
                                                            </h4>
                                                        </div>

                                                        {/* Packaging Bottom Seal */}
                                                        <div className="relative z-10 pt-1.5 sm:pt-2 border-t border-[#D9CDBA]/50 flex items-center justify-between text-[8px] sm:text-[9px] text-[#7A6452]">
                                                            <span className="italic font-light">Édition 2026-2027</span>
                                                            <span className="font-semibold tracking-wider uppercase text-[7px] sm:text-[8px] text-amber-900 bg-amber-500/15 border border-amber-600/20 px-1.5 sm:px-2 py-0.5 rounded-full">
                                                                {product.location.includes("Casamance") ? "Casamance" : "Sénégal"}
                                                            </span>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Hover Quick View Trigger button */}
                                            <div className="absolute inset-x-3 bottom-3 translate-y-3 opacity-0 group-hover/card:translate-y-0 group-hover/card:opacity-100 transition-all duration-300 ease-out z-10 hidden sm:flex gap-1.5">
                                                <Button
                                                    onClick={() => setSelectedProduct(product)}
                                                    className="w-full bg-white/95 hover:bg-white text-[#2D241E] backdrop-blur-md shadow-md rounded-xl h-8 sm:h-9 text-xs font-semibold gap-1.5 cursor-pointer border border-[#E8DFC9]"
                                                >
                                                    <Eye className="w-3.5 h-3.5" /> Aperçu rapide
                                                </Button>
                                            </div>
                                        </div>

                                        {/* Card Info & Details */}
                                        <div className="p-3.5 sm:p-5 flex-1 flex flex-col justify-between space-y-2.5 bg-white">
                                            <div className="space-y-1">
                                                <div className="flex items-center justify-between text-[10px] sm:text-[11px]">
                                                    <span className="font-bold text-primary/80 uppercase tracking-wider text-[9px] sm:text-[10px]">
                                                        {product.seller === "NatureCasamance" ? "NatureCasamance • Boutique Officielle" : product.seller}
                                                    </span>
                                                    <span className="text-muted-foreground flex items-center gap-0.5 text-[9px] sm:text-[10px]">
                                                        <MapPin className="w-3 h-3 text-primary/60" /> {product.location.includes("Casamance") ? "Casamance" : "Sénégal"}
                                                    </span>
                                                </div>

                                                <Link href={`/product/${product.id}`} className="block">
                                                    <h3 className="font-bold text-xs sm:text-sm md:text-base text-[#2D241E] line-clamp-1 hover:text-primary transition-colors cursor-pointer">
                                                        {product.name}
                                                    </h3>
                                                </Link>

                                                <p className="text-[11px] sm:text-xs text-muted-foreground line-clamp-2 font-light leading-relaxed">
                                                    {product.description}
                                                </p>

                                                {/* Mini Botanical Tag Chips on Card */}
                                                {product.tags && product.tags.length > 0 && (
                                                    <div className="flex flex-wrap gap-1 pt-1">
                                                        {product.tags.slice(0, 3).map((tag: string) => {
                                                            const tagObj = BOTANICAL_TAGS.find(t => t.label === tag)
                                                            const isTagActive = tagObj && selectedTags.includes(tagObj.id)
                                                            return (
                                                                <span 
                                                                    key={tag} 
                                                                    onClick={(e) => {
                                                                        e.preventDefault()
                                                                        e.stopPropagation()
                                                                        if (tagObj) toggleTag(tagObj.id)
                                                                    }}
                                                                    className={cn(
                                                                        "text-[9px] font-semibold px-2 py-0.5 rounded-full transition-colors cursor-pointer",
                                                                        isTagActive
                                                                            ? "bg-[#2D241E] text-white"
                                                                            : "bg-[#FAF5EE] text-[#6C533F] border border-[#E8DFC9] hover:border-amber-700 hover:text-amber-900"
                                                                    )}
                                                                >
                                                                    #{tag}
                                                                </span>
                                                            )
                                                        })}
                                                    </div>
                                                )}
                                            </div>

                                            {/* Footer Price & CTAs */}
                                            <div className="pt-2.5 border-t border-[#EDE6DC]/70 flex items-center justify-between gap-1.5">
                                                <div>
                                                    {product.price ? (
                                                        <div className="flex flex-col">
                                                            <span className="text-[8px] sm:text-[9px] text-muted-foreground uppercase font-bold tracking-wider">Tarif</span>
                                                            <span className="text-xs sm:text-sm md:text-base font-bold text-[#2D241E]">{formatPrice(product.price)}</span>
                                                        </div>
                                                    ) : (
                                                        <div className="flex flex-col">
                                                            <span className="text-[8px] sm:text-[9px] text-amber-800/80 uppercase font-bold tracking-wider">Tarification</span>
                                                            <span className="text-[10px] sm:text-[11px] font-bold text-amber-950 bg-amber-50 border border-amber-300/70 px-2 sm:px-2.5 py-0.5 rounded-full inline-block">
                                                                Sur devis
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="flex items-center gap-1 sm:gap-1.5">
                                                    {product.price ? (
                                                        <Button
                                                            size="sm"
                                                            className="rounded-full h-7 sm:h-8 px-2.5 sm:px-3 text-[11px] sm:text-xs font-semibold bg-[#2D241E] text-white hover:bg-primary transition-all shadow-xs cursor-pointer gap-1"
                                                            onClick={(e) => handleAddToCart(product, e)}
                                                        >
                                                            <ShoppingBag className="w-3 h-3" /> <span className="hidden sm:inline">Panier</span>
                                                        </Button>
                                                    ) : (
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            className="rounded-full h-7 sm:h-8 px-2 sm:px-3 text-[11px] sm:text-xs font-semibold border-[#E8DFC9] hover:bg-[#2D241E] hover:text-white transition-all shadow-2xs cursor-pointer gap-1"
                                                            onClick={() => setSelectedProduct(product)}
                                                        >
                                                            <Sparkles className="w-3 h-3 text-amber-600" /> <span className="hidden sm:inline">Rituel</span>
                                                        </Button>
                                                    )}
                                                    
                                                    <Link
                                                        href={`/product/${product.id}`}
                                                        className="h-7 w-7 sm:h-8 sm:w-8 rounded-full border border-[#E8DFC9] text-[#2D241E] hover:bg-[#2D241E] hover:text-white flex items-center justify-center transition-colors shrink-0"
                                                        title="Consulter le rituel complet"
                                                    >
                                                        <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                                                    </Link>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            )
                        })}
                    </div>
                )}

                {/* Footer Count & Reset */}
                <div className="flex flex-col items-center justify-center gap-2 pt-12 pb-6 border-t border-[#EDE6DC]/60 mt-12 text-center">
                    <span className="text-xs text-muted-foreground font-light">
                        Affichage de {filteredProducts.length} sur {productsList.length} créations botaniques
                    </span>
                    {filteredProducts.length < productsList.length && (
                        <Button 
                            variant="outline" 
                            onClick={resetFilters}
                            className="rounded-full px-5 h-9 border-[#E8DFC9] text-xs font-semibold hover:bg-[#2D241E] hover:text-white cursor-pointer mt-1"
                        >
                            <RotateCcw className="w-3 h-3 mr-1.5" /> Afficher l&apos;ensemble du catalogue ({productsList.length})
                        </Button>
                    )}
                </div>
            </main>

            {/* 4️⃣ Luxury Slide-Over Filter Drawer (`Sheet`) with full Category & Botanical Tags support */}
            <Sheet open={isFilterSheetOpen} onOpenChange={setIsFilterSheetOpen}>
                <SheetContent side="right" className="w-full sm:max-w-md bg-[#FDFBF7] p-0 border-l border-[#E8DFC9] flex flex-col justify-between overflow-hidden">
                    
                    {/* Drawer Header */}
                    <SheetHeader className="p-6 border-b border-[#E8DFC9]/70 bg-white">
                        <div className="flex items-center justify-between">
                            <div>
                                <SheetTitle className="text-xl font-bold font-serif text-[#2D241E]">
                                    Filtres & Préférences
                                </SheetTitle>
                                <SheetDescription className="text-xs text-muted-foreground font-light mt-0.5">
                                    Affinez votre sélection selon les terroirs, catégories et actifs botaniques.
                                </SheetDescription>
                            </div>
                            {activeFiltersCount > 0 && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={resetFilters}
                                    className="h-8 text-xs text-primary hover:text-primary/80 flex items-center gap-1 cursor-pointer"
                                >
                                    <RotateCcw className="w-3 h-3" /> Réinitialiser
                                </Button>
                            )}
                        </div>
                    </SheetHeader>

                    {/* Drawer Scrollable Body */}
                    <div className="p-6 space-y-6 overflow-y-auto hide-scrollbar no-scrollbar flex-1">
                        
                        {/* Section: Catégories de soins */}
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <h4 className="font-bold text-xs uppercase tracking-wider text-[#2D241E]">Catégories de soins</h4>
                                <span className="text-[10px] text-muted-foreground">{categories.length} catégories</span>
                            </div>
                            <div className="grid grid-cols-2 gap-1.5">
                                {categories.map(cat => {
                                    const isSelected = activeCategory === cat || (activeCategory === "Tous les produits" && cat === "Tous les soins")
                                    const count = categoryCounts[cat] || 0
                                    return (
                                        <button
                                            key={cat}
                                            onClick={() => setActiveCategory(cat)}
                                            className={cn(
                                                "p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between text-xs",
                                                isSelected
                                                    ? "bg-[#2D241E] text-white border-[#2D241E] shadow-xs"
                                                    : "bg-white border-[#E8DFC9] hover:border-[#2D241E]/40"
                                            )}
                                        >
                                            <span className="line-clamp-1">{cat}</span>
                                            <span className={cn(
                                                "text-[10px] font-bold px-1.5 py-0.5 rounded-full ml-1",
                                                isSelected ? "bg-white/20 text-white" : "bg-stone-100 text-muted-foreground"
                                            )}>
                                                {count}
                                            </span>
                                        </button>
                                    )
                                })}
                            </div>
                        </div>

                        <Separator className="bg-[#E8DFC9]/60" />

                        {/* Section: Tags & Actifs Botaniques */}
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <h4 className="font-bold text-xs uppercase tracking-wider text-[#2D241E]">
                                    Tags & Actifs Botaniques
                                </h4>
                                {selectedTags.length > 0 && (
                                    <button
                                        onClick={() => setSelectedTags([])}
                                        className="text-[10px] font-semibold text-primary hover:underline cursor-pointer"
                                    >
                                        Effacer ({selectedTags.length})
                                    </button>
                                )}
                            </div>
                            <div className="flex flex-wrap gap-1.5 p-3.5 bg-white rounded-2xl border border-[#E8DFC9]/70">
                                {BOTANICAL_TAGS.map(tag => {
                                    const isChecked = selectedTags.includes(tag.id)
                                    const count = tagCounts[tag.id] || 0
                                    if (count === 0) return null
                                    return (
                                        <button
                                            key={tag.id}
                                            onClick={() => toggleTag(tag.id)}
                                            className={cn(
                                                "px-2.5 py-1 rounded-full text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5",
                                                isChecked
                                                    ? "bg-amber-900 text-white shadow-xs"
                                                    : "bg-[#FDFBF7] text-[#5C4533] border border-[#E8DFC9] hover:border-amber-700 hover:text-amber-900"
                                            )}
                                        >
                                            <span>{tag.emoji}</span>
                                            <span>{tag.label}</span>
                                            <span className={cn(
                                                "text-[10px] font-bold px-1.5 py-0.2 rounded-full",
                                                isChecked ? "bg-white/20 text-white" : "bg-stone-200/60 text-stone-600"
                                            )}>
                                                {count}
                                            </span>
                                        </button>
                                    )
                                })}
                            </div>
                        </div>

                        <Separator className="bg-[#E8DFC9]/60" />

                        {/* Section: Disponibilité / Tarif */}
                        <div className="space-y-3">
                            <h4 className="font-bold text-xs uppercase tracking-wider text-[#2D241E]">Disponibilité & Achat</h4>
                            <div className="grid grid-cols-2 gap-2 text-xs">
                                <button
                                    onClick={() => setQuickFilter(quickFilter === "quote" ? "all" : "quote")}
                                    className={cn(
                                        "p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-1",
                                        quickFilter === "quote"
                                            ? "bg-amber-900 text-white border-amber-900 shadow-xs"
                                            : "bg-white border-[#E8DFC9] hover:border-[#2D241E]/40"
                                    )}
                                >
                                    <Sparkles className="w-4 h-4 text-amber-500" />
                                    <span className="font-semibold text-xs leading-tight">Collection 2026-2027</span>
                                    <span className="text-[10px] opacity-80">Sur devis (35)</span>
                                </button>

                                <button
                                    onClick={() => setQuickFilter(quickFilter === "priced" ? "all" : "priced")}
                                    className={cn(
                                        "p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-1",
                                        quickFilter === "priced"
                                            ? "bg-[#2D241E] text-white border-[#2D241E] shadow-xs"
                                            : "bg-white border-[#E8DFC9] hover:border-[#2D241E]/40"
                                    )}
                                >
                                    <ShoppingBag className="w-4 h-4 text-primary" />
                                    <span className="font-semibold text-xs leading-tight">Tarifs affichés</span>
                                    <span className="text-[10px] opacity-80">Commande directe (5)</span>
                                </button>
                            </div>
                        </div>

                        <Separator className="bg-[#E8DFC9]/60" />

                        {/* Section: Maison & Artisans */}
                        <div className="space-y-3">
                            <h4 className="font-bold text-xs uppercase tracking-wider text-[#2D241E]">Maison & Laboratoires</h4>
                            <div className="space-y-2 bg-white rounded-2xl p-4 border border-[#E8DFC9]/70">
                                {allBrands.map(brand => {
                                    const isChecked = selectedBrands.includes(brand)
                                    const count = productsList.filter(p => p.seller === brand).length
                                    return (
                                        <label
                                            key={brand}
                                            className="flex items-center justify-between text-xs font-medium cursor-pointer hover:text-primary transition-colors py-1"
                                        >
                                            <div className="flex items-center space-x-2.5">
                                                <Checkbox
                                                    checked={isChecked}
                                                    onCheckedChange={(checked) => {
                                                        setSelectedBrands(prev => 
                                                            checked ? [...prev, brand] : prev.filter(b => b !== brand)
                                                        )
                                                    }}
                                                    className="rounded-[5px] border-[#E8DFC9] data-[state=checked]:bg-[#2D241E] data-[state=checked]:border-[#2D241E]"
                                                />
                                                <span className="line-clamp-1">{brand}</span>
                                            </div>
                                            <span className="text-[10px] text-muted-foreground font-bold px-2 py-0.5 rounded-full bg-stone-100">
                                                {count}
                                            </span>
                                        </label>
                                    )
                                })}
                            </div>
                        </div>

                        <Separator className="bg-[#E8DFC9]/60" />

                        {/* Section: Fourchette de prix */}
                        <div className="space-y-3">
                            <h4 className="font-bold text-xs uppercase tracking-wider text-[#2D241E]">Fourchette de prix</h4>
                            <div className="bg-white rounded-2xl p-4 border border-[#E8DFC9]/70 space-y-4">
                                <Slider
                                    defaultValue={[0, maxPrice]}
                                    max={maxPrice}
                                    step={500}
                                    value={priceRange}
                                    onValueChange={(val) => setPriceRange([val[0], val[1]])}
                                    className="my-2"
                                />
                                <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground bg-[#FDFBF7] p-2.5 rounded-xl border border-[#E8DFC9]/60">
                                    <span>{formatPrice(priceRange[0])}</span>
                                    <span>—</span>
                                    <span>{formatPrice(priceRange[1])}</span>
                                </div>
                            </div>
                        </div>

                        <Separator className="bg-[#E8DFC9]/60" />

                        {/* Section: Garanties Éthiques */}
                        <div className="space-y-3">
                            <h4 className="font-bold text-xs uppercase tracking-wider text-[#2D241E]">Garanties & Terroir</h4>
                            <div className="space-y-2 text-xs">
                                <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-white border border-[#E8DFC9]/70 text-emerald-900 font-medium">
                                    <Leaf className="w-4 h-4 text-emerald-600 shrink-0" />
                                    <span>100% Ingrédients naturels & botaniques</span>
                                </div>
                                <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-white border border-[#E8DFC9]/70 text-amber-950 font-medium">
                                    <Award className="w-4 h-4 text-amber-700 shrink-0" />
                                    <span>Formulé et fabriqué en Casamance</span>
                                </div>
                                <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-white border border-[#E8DFC9]/70 text-stone-800 font-medium">
                                    <ShieldCheck className="w-4 h-4 text-stone-600 shrink-0" />
                                    <span>Traçabilité éthique & circuits courts</span>
                                </div>
                            </div>
                        </div>

                    </div>

                    {/* Drawer Footer CTA */}
                    <div className="p-4 border-t border-[#E8DFC9]/70 bg-white flex gap-2">
                        <Button 
                            onClick={() => setIsFilterSheetOpen(false)}
                            className="flex-1 bg-[#2D241E] hover:bg-primary text-white rounded-full h-12 text-sm font-bold shadow-md cursor-pointer"
                        >
                            Afficher les {filteredProducts.length} rituels
                        </Button>
                    </div>

                </SheetContent>
            </Sheet>

            {/* 5️⃣ Quick View Dialog Modal */}
            <Dialog open={!!selectedProduct} onOpenChange={(open) => !open && setSelectedProduct(null)}>
                <DialogContent className="sm:max-w-[850px] p-0 overflow-hidden rounded-[2.5rem] border-none bg-white shadow-2xl">
                    <DialogTitle className="sr-only">{selectedProduct?.name}</DialogTitle>
                    {selectedProduct && (
                        <div className="flex flex-col md:flex-row h-full">
                            
                            {/* Visual on the Left */}
                            <div className="relative w-full md:w-1/2 aspect-square md:aspect-auto min-h-[300px] md:min-h-[460px] bg-[#FAF8F5]">
                                {selectedProduct.hasRealImage ? (
                                    <NextImage 
                                        src={selectedProduct.image} 
                                        alt={selectedProduct.name} 
                                        fill 
                                        className="object-cover" 
                                    />
                                ) : (
                                    <div className="w-full h-full relative overflow-hidden bg-gradient-to-b from-[#FAF8F5] via-[#F4EFEA] to-[#EAE2D5] flex flex-col justify-between p-8 text-center select-none">
                                        <div className="absolute inset-4 border border-[#D9CDBA]/70 rounded-2xl pointer-events-none" />
                                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(212,175,55,0.18),transparent_65%)] pointer-events-none" />

                                        <div className="relative z-10 flex items-center justify-between w-full">
                                            <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#7A6452]">
                                                {selectedProduct.category}
                                            </span>
                                            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 bg-emerald-100/90 border border-emerald-300/40 px-3 py-1 rounded-full shadow-2xs">
                                                <Leaf className="w-3 h-3 text-emerald-600" /> 100% Bio
                                            </span>
                                        </div>

                                        <div className="relative z-10 flex flex-col items-center justify-center my-auto py-4">
                                            <div className="w-20 h-20 rounded-full bg-white shadow-lg border-2 border-[#D4AF37]/60 flex items-center justify-center mb-4 p-3.5 overflow-hidden">
                                                {selectedProduct.seller === "NatureCasamance" ? (
                                                    <NextImage
                                                        src="/images/naturecasamance-logo.png"
                                                        alt="NatureCasamance"
                                                        width={56}
                                                        height={56}
                                                        className="object-contain"
                                                    />
                                                ) : (
                                                    <Leaf className="w-10 h-10 text-[#9E653A]" />
                                                )}
                                            </div>
                                            <span className="text-xs font-bold uppercase tracking-[0.28em] text-[#5C4533] mb-2 font-serif">
                                                {selectedProduct.seller}
                                            </span>
                                            <h3 className="text-lg md:text-xl font-bold text-[#2D241E] max-w-[280px]">
                                                {selectedProduct.name}
                                            </h3>
                                        </div>

                                        <div className="relative z-10 pt-3 border-t border-[#D9CDBA]/50 flex items-center justify-between text-xs text-[#7A6452]">
                                            <span className="italic font-light">Collection 2026-2027</span>
                                            <span className="font-semibold tracking-wider uppercase text-[9px] text-amber-900 bg-amber-500/15 border border-amber-600/20 px-2.5 py-0.5 rounded-full">
                                                {selectedProduct.location}
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Details on the Right */}
                            <div className="w-full md:w-1/2 p-6 md:p-8 flex flex-col justify-between bg-white space-y-5">
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-bold text-primary uppercase tracking-wider">
                                            {selectedProduct.seller === "NatureCasamance" ? "NatureCasamance • Vente Officielle Directe" : selectedProduct.seller}
                                        </span>
                                        <span className="flex items-center text-xs text-muted-foreground gap-1">
                                            <MapPin className="w-3.5 h-3.5 text-primary/70" /> {selectedProduct.location}
                                        </span>
                                    </div>

                                    <h2 className="text-2xl font-bold font-serif text-[#2D241E] leading-snug">
                                        {selectedProduct.name}
                                    </h2>

                                    <div className="flex items-center gap-2">
                                        <div className="flex items-center text-amber-500">
                                            {[1, 2, 3, 4, 5].map((s) => (
                                                <Star key={s} className="w-4 h-4 fill-current" />
                                            ))}
                                        </div>
                                        <span className="text-xs font-bold">{selectedProduct.rating}</span>
                                        <span className="text-xs text-muted-foreground">({selectedProduct.reviews} avis clients)</span>
                                    </div>

                                    <p className="text-sm text-muted-foreground leading-relaxed font-light line-clamp-3 pt-1">
                                        &laquo; {selectedProduct.description} &raquo;
                                    </p>

                                    {/* Format & Scent badges if available */}
                                    {(selectedProduct.format || selectedProduct.scent) && (
                                        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                                            {selectedProduct.format && (
                                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FAF5EE] text-[#5C4533] border border-[#E8DFC9] font-medium text-[11px]">
                                                    Contenance : {selectedProduct.format}
                                                </span>
                                            )}
                                            {selectedProduct.scent && (
                                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FAF5EE] text-[#5C4533] border border-[#E8DFC9] font-medium text-[11px]">
                                                    Senteur : {selectedProduct.scent}
                                                </span>
                                            )}
                                        </div>
                                    )}

                                    {/* Botanical tags in modal */}
                                    {selectedProduct.tags && selectedProduct.tags.length > 0 && (
                                        <div className="flex flex-wrap gap-1.5 pt-1">
                                            {selectedProduct.tags.map((t: string) => (
                                                <span key={t} className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200">
                                                    #{t}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <div className="pt-4 border-t border-[#E8DFC9]/70 space-y-4">
                                    {selectedProduct.price ? (
                                        <div className="flex items-baseline justify-between">
                                            <span className="text-xs text-muted-foreground uppercase font-bold">Prix indicatif</span>
                                            <span className="text-2xl font-bold text-[#2D241E]">{formatPrice(selectedProduct.price)}</span>
                                        </div>
                                    ) : (
                                        <div className="bg-amber-50/80 border border-amber-200/80 rounded-2xl p-3.5 space-y-1">
                                            <div className="flex items-center gap-2 text-amber-900 font-bold text-xs uppercase tracking-wider">
                                                <Sparkles className="w-3.5 h-3.5 text-amber-600" /> Collection 2026-2027
                                            </div>
                                            <p className="text-xs text-amber-900/80 font-light">
                                                Disponible sur devis pour particuliers, professionnels et établissements hôteliers.
                                            </p>
                                        </div>
                                    )}

                                    <div className="flex flex-col gap-2 pt-1">
                                        {selectedProduct.price ? (
                                             <Button
                                                onClick={() => {
                                                    handleAddToCart(selectedProduct)
                                                    setSelectedProduct(null)
                                                }}
                                                className="w-full h-12 rounded-full bg-[#2D241E] hover:bg-primary text-white font-bold transition-all cursor-pointer"
                                            >
                                                <ShoppingBag className="w-4 h-4 mr-2" /> Ajouter au panier
                                            </Button>
                                        ) : (
                                            <a
                                                href={`https://wa.me/221773864301?text=${encodeURIComponent(`Bonjour Moomel, je souhaite commander / recevoir un devis officiel pour le soin NatureCasamance : ${selectedProduct.name} (Réf: ${selectedProduct.id})`)}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="w-full"
                                            >
                                                <Button className="w-full h-12 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white font-bold shadow-md transition-all gap-2 cursor-pointer">
                                                    <MessageCircle className="w-4 h-4" /> Demander un devis WhatsApp (+221 77 386 43 01)
                                                </Button>
                                            </a>
                                        )}

                                        <Link 
                                            href={`/product/${selectedProduct.id}`}
                                            onClick={() => setSelectedProduct(null)}
                                            className="w-full"
                                        >
                                            <Button 
                                                variant="outline" 
                                                className="w-full h-11 rounded-full border-[#E8DFC9] hover:bg-[#FDFBF7] font-semibold text-xs cursor-pointer"
                                            >
                                                Consulter la fiche rituelle complète <ArrowRight className="w-3.5 h-3.5 ml-2" />
                                            </Button>
                                        </Link>
                                    </div>
                                </div>
                            </div>

                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* 6️⃣ Featured Sellers / Artisans à la une (Editorial Section) */}
            <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-[#E8DFC9]/60">
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-10">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-2">
                            <Award className="w-3.5 h-3.5" /> Le Collectif
                        </div>
                        <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-[#2D241E] font-serif">
                            Maisons & Artisans à la une
                        </h2>
                        <p className="text-muted-foreground text-sm md:text-base font-light mt-1">
                            Découvrez les créateurs et laboratoires d&apos;exception derrière la magie botanique sénégalaise.
                        </p>
                    </div>
                    <Link href="/sellers" className="hidden md:inline-flex items-center text-primary font-bold text-sm hover:underline mt-4 md:mt-0">
                        Voir toutes les maisons <ArrowRight className="w-4 h-4 ml-1" />
                    </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {sellers.slice(0, 3).map((seller, idx) => (
                        <motion.div
                            key={seller.id}
                            initial={{ opacity: 0, scale: 0.96 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.4, delay: idx * 0.1 }}
                        >
                            <Link href={`/sellers/${seller.id}`} className="block h-full group">
                                <Card className="bg-white border-[#E8DFC9] shadow-xs hover:shadow-xl hover:shadow-[#2D241E]/5 transition-all duration-500 h-full rounded-[2rem] overflow-hidden flex flex-col justify-between">
                                    <div className="relative h-48 w-full overflow-hidden bg-stone-100">
                                        <NextImage 
                                            src={seller.image} 
                                            alt={seller.name} 
                                            fill 
                                            className="object-cover group-hover:scale-105 transition-transform duration-700" 
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                                        <div className="absolute bottom-4 left-5 text-white">
                                            <span className="text-[10px] uppercase font-bold tracking-widest text-amber-200 block mb-0.5">Maison Créatrice</span>
                                            <h3 className="text-xl font-bold font-serif">{seller.name}</h3>
                                        </div>
                                    </div>
                                    <CardContent className="p-6 flex-1 flex flex-col justify-between space-y-4">
                                        <p className="text-xs text-muted-foreground font-light leading-relaxed line-clamp-3">
                                            {seller.description}
                                        </p>
                                        <div className="flex font-semibold text-xs items-center text-primary group-hover:underline pt-2 border-t border-[#E8DFC9]/60">
                                            Explorer la maison <ArrowRight className="w-3.5 h-3.5 ml-1" />
                                        </div>
                                    </CardContent>
                                </Card>
                            </Link>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* 7️⃣ Trust Section */}
            <section className="py-12 px-4 bg-white border-y border-[#E8DFC9]/60">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8 divide-x-0 md:divide-x divide-[#E8DFC9]/60">
                        <div className="flex flex-col items-center text-center px-4">
                            <div className="w-12 h-12 bg-amber-500/10 text-amber-800 rounded-full flex items-center justify-center mb-3">
                                <Leaf className="w-6 h-6" />
                            </div>
                            <h4 className="font-bold text-sm mb-1 text-[#2D241E]">100% Botanique</h4>
                            <p className="text-xs text-muted-foreground font-light">Ingrédients nobles & éthiques</p>
                        </div>
                        <div className="flex flex-col items-center text-center px-4">
                            <div className="w-12 h-12 bg-amber-500/10 text-amber-800 rounded-full flex items-center justify-center mb-3">
                                <Award className="w-6 h-6" />
                            </div>
                            <h4 className="font-bold text-sm mb-1 text-[#2D241E]">Terroir Sénégalais</h4>
                            <p className="text-xs text-muted-foreground font-light">Casamance, Dakar & Thiès</p>
                        </div>
                        <div className="flex flex-col items-center text-center px-4">
                            <div className="w-12 h-12 bg-amber-500/10 text-amber-800 rounded-full flex items-center justify-center mb-3">
                                <ShieldCheck className="w-6 h-6" />
                            </div>
                            <h4 className="font-bold text-sm mb-1 text-[#2D241E]">Origine Certifiée</h4>
                            <p className="text-xs text-muted-foreground font-light">Laboratoires vérifiés</p>
                        </div>
                        <div className="flex flex-col items-center text-center px-4">
                            <div className="w-12 h-12 bg-amber-500/10 text-amber-800 rounded-full flex items-center justify-center mb-3">
                                <Package className="w-6 h-6" />
                            </div>
                            <h4 className="font-bold text-sm mb-1 text-[#2D241E]">Livraison Soignée</h4>
                            <p className="text-xs text-muted-foreground font-light">Sénégal & International</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* 8️⃣ Newsletter */}
            <Newsletter />

        </div>
    )
}
