"use client"

import { useState, useMemo, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import NextImage from "next/image"
import Link from "next/link"
import { motion } from "framer-motion"
import {
    Search, SliderHorizontal, ChevronLeft, ChevronRight,
    Heart, Bag2, Star, ShieldCheck, Location, Leaf, Box, MedalStar,
    ArrowRight, X, Eye, Sparkles, RotateLeft, MessageCircle,
    Grid, Grid2, Tag
} from "reicon-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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
} from "@/components/ui/sheet"

import { FadeContent } from "@/components/ui/fade-content"
import { useCart } from "@/providers/cart-provider"
import { toggleWishlist } from "@/lib/actions/wishlist"
import { toast } from "sonner"
import { formatPrice, cleanCatalogIntro, cn } from "@/lib/utils"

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
    const intro = cleanCatalogIntro(
        rawDesc,
        "Formulation botanique vivante et artisanale, inspirée du patrimoine végétal sénégalais."
    )

    const formatMatch = rawDesc.match(/Format:\s*([^•\n\r\[]+)/i)
    const format = formatMatch ? formatMatch[1].trim() : ""

    const scentMatch = rawDesc.match(/Senteur:\s*([^•\n\r\[]+)/i)
    const scent = scentMatch ? scentMatch[1].trim() : ""

    return {
        intro,
        format,
        scent
    }
}

export default function MarketplaceClient({
    initialProducts,
    initialSellers,
    initialCategory = "Tous les soins",
    initialTag = "",
    initialQuery = "",
    pageTitle = "La Boutique",
    pageHighlight = "Botanique",
    pageSubtitle = "Soins botaniques vivants nés de la flore sauvage de Casamance. Formulations pures, saines et pressées à froid pour magnifier l'éclat de votre peau.",
    defaultSort = "preserve",
}: {
    initialProducts: any[],
    initialSellers: any[],
    initialCategory?: string,
    initialTag?: string,
    initialQuery?: string,
    pageTitle?: string,
    pageHighlight?: string,
    pageSubtitle?: string,
    defaultSort?: string,
}) {
    const router = useRouter()
    const { data: session } = useSession()

    // 1. Data consolidation & Normalization (real ratings, reviews & wishlist state)
    const productsList = useMemo(() => {
        return initialProducts.map((p: any, idx: number) => {
            const cat = normalizeCategory(p.category?.name)
            const parsed = parseCleanDescription(p.description || "")
            const tags = extractProductTags({ ...p, description: parsed.intro })
            return {
                id: p.id,
                orderIndex: idx,
                name: p.name,
                price: typeof p.price === "number" && p.price > 0 ? p.price : null,
                stock: p.stock ?? 0,
                rating: p.avgRating || 0,
                reviews: p.reviewCount || 0,
                isWishlisted: Boolean(p.isWishlisted),
                seller: p.shop?.name || "Maison Moomel",
                shopId: p.shop?.id || p.shopId || "",
                location: "Casamance, Sénégal",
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
    const [selectedTags, setSelectedTags] = useState<string[]>(initialTag ? [initialTag] : [])
    const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false)
    const [priceRange, setPriceRange] = useState<[number, number]>([0, maxPrice])
    const [searchQuery, setSearchQuery] = useState(initialQuery)
    const [selectedProduct, setSelectedProduct] = useState<typeof productsList[0] | null>(null)
    const [sortBy, setSortBy] = useState<string>(defaultSort)
    const [quickFilter, setQuickFilter] = useState<"all" | "quote" | "priced" | "bio">("all")
    const [selectedBrands, setSelectedBrands] = useState<string[]>([])
    const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
        initialProducts.filter((p: any) => p.isWishlisted).map((p: any) => p.id)
    )
    const [gridCols, setGridCols] = useState<3 | 4>(4)

    useEffect(() => {
        setActiveCategory(resolvedInitialCat)
    }, [resolvedInitialCat])

    useEffect(() => {
        if (initialTag) setSelectedTags([initialTag])
    }, [initialTag])

    useEffect(() => {
        if (initialQuery !== undefined) setSearchQuery(initialQuery)
    }, [initialQuery])

    useEffect(() => {
        setPriceRange([0, maxPrice])
    }, [maxPrice])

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

            const isPriceFiltered = priceRange[0] > 0 || priceRange[1] < maxPrice
            const matchesPrice = isPriceFiltered
                ? typeof product.price === "number" && product.price >= priceRange[0] && product.price <= priceRange[1]
                : product.price === null || (product.price >= priceRange[0] && product.price <= priceRange[1])

            const matchesQuick =
                quickFilter === "all" ? true :
                    quickFilter === "quote" ? product.price === null :
                        quickFilter === "priced" ? typeof product.price === "number" && product.price > 0 :
                            quickFilter === "bio" ? product.organic : true

            const matchesBrand = selectedBrands.length === 0 || selectedBrands.includes(product.seller)

            return matchesCategory && matchesTags && matchesSearch && matchesPrice && matchesQuick && matchesBrand
        })

        return list.sort((a, b) => {
            if (sortBy === "preserve") {
                return a.orderIndex - b.orderIndex
            }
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
    }, [productsList, activeCategory, selectedTags, searchQuery, priceRange, maxPrice, quickFilter, selectedBrands, sortBy])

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

    const toggleFavorite = async (productId: string, e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()
        if (!session) {
            toast.error("Veuillez vous connecter pour enregistrer vos favoris.")
            router.push("/account")
            return
        }
        try {
            const res = await toggleWishlist(productId)
            if (res.success) {
                setWishlistIds(prev =>
                    res.isWishlisted ? [...prev, productId] : prev.filter(id => id !== productId)
                )
                toast.success(res.isWishlisted ? "Ajouté à vos favoris" : "Retiré des favoris")
            } else {
                toast.error(res.error || "Une erreur est survenue")
            }
        } catch {
            toast.error("Une erreur est survenue")
        }
    }

    const resetFilters = () => {
        setActiveCategory("Tous les soins")
        setSelectedTags([])
        setSearchQuery("")
        setPriceRange([0, maxPrice])
        setQuickFilter("all")
        setSelectedBrands([])
        setSortBy(defaultSort)
    }

    const toggleTag = (tagId: string) => {
        setSelectedTags(prev =>
            prev.includes(tagId) ? prev.filter(id => id !== tagId) : [...prev, tagId]
        )
    }

    const quoteCount = useMemo(() => productsList.filter(p => p.price === null).length, [productsList])
    const pricedCount = useMemo(() => productsList.filter(p => typeof p.price === "number" && p.price > 0).length, [productsList])

    return (
        <div className="min-h-dvh bg-[#FAF8F5] text-stone-900 selection:bg-amber-100 selection:text-amber-900 transition-colors">

            {/* 1️⃣ Editorial Header Section — Mobile-First Luxury */}
            <header className="pt-22 pb-6 sm:pt-28 md:pt-32 md:pb-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
                {/* 1️⃣ Editorial Header Section — Mobile-First & 11"/13" Laptop Optimized */}
                <header className="pt-22 pb-5 sm:pt-24 lg:pt-[92px] lg:pb-6 xl:pt-28 xl:pb-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
                    <FadeContent blur={true} duration={0.6}>
                        <div className="flex flex-col items-center text-center max-w-3xl mx-auto">
                            <span className="text-[10px] md:text-xs font-semibold uppercase tracking-[0.18em] sm:tracking-[0.25em] text-[#8C6542] dark:text-[#D4A574] mb-3 inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#8C6542]/10 border border-[#8C6542]/20 max-w-full">
                                <span className="text-[10px] md:text-xs font-semibold uppercase tracking-[0.18em] sm:tracking-[0.25em] text-[#8C6542] dark:text-[#D4A574] mb-2.5 inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#8C6542]/10 border border-[#8C6542]/20 max-w-full">
                                    <Sparkles size={13} className="text-[#8C6542] shrink-0" />
                                    <span className="truncate">Haute Cosmétique Botanique • Casamance</span>
                                </span>

                                <h1 className="text-[clamp(2.1rem,4.5vw+0.9rem,3.75rem)] font-light tracking-tight text-foreground mb-3.5 font-serif leading-[1.12] text-balance">
                                    <h1 className="text-[clamp(1.9rem,3.6vw+0.7rem,3.4rem)] font-light tracking-tight text-foreground mb-2.5 font-serif leading-[1.12] text-balance">
                                        {pageTitle} <span className="italic font-normal text-[#8C6542] dark:text-[#D4A574]">{pageHighlight}</span>
                                    </h1>

                                    <p className="text-muted-foreground text-xs sm:text-sm md:text-base max-w-xl font-light leading-relaxed mb-7">
                                        <p className="text-muted-foreground text-xs sm:text-sm md:text-base max-w-xl font-light leading-relaxed mb-5 lg:mb-6">
                                            {pageSubtitle}
                                        </p>

                                        {/* Minimalist Search Capsule (16px on mobile to prevent iOS Safari zoom) */}
                                        <div className="relative w-full max-w-xl">
                                            <Search size={18} className="absolute left-4 sm:left-5 top-1/2 -translate-y-1/2 text-muted-foreground/60 pointer-events-none" />
                                            <Input
                                                type="search"
                                                inputMode="search"
                                                aria-label="Rechercher un soin ou un actif"
                                                placeholder="Rechercher un soin, un actif (baobab, hibiscus...)"
                                                className="w-full pl-11 sm:pl-12 pr-12 h-12 md:h-13 rounded-full border-stone-200/80 dark:border-stone-800 bg-white dark:bg-stone-900 text-base sm:text-sm placeholder:text-muted-foreground/60 focus:border-stone-950 dark:focus:border-stone-100 focus:ring-0 transition-colors shadow-xs"
                                                value={searchQuery}
                                                onChange={(e) => setSearchQuery(e.target.value)}
                                            />
                                            {searchQuery && (
                                                <button
                                                    type="button"
                                                    onClick={() => setSearchQuery("")}
                                                    className="absolute right-1.5 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
                                                    aria-label="Effacer la recherche"
                                                >
                                                    <X size={16} />
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    {/* Smooth Horizontal Category Ribbon */}
                                    <div className="relative mt-7 max-w-6xl mx-auto px-1 sm:px-4">
                                        <div className="relative mt-5 lg:mt-6 max-w-6xl mx-auto px-1 sm:px-4">
                                            <button
                                                type="button"
                                                onClick={() => scrollCategories("left")}
                                                className={cn(
                                                    "hidden sm:flex absolute -left-2 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-md items-center justify-center text-foreground hover:bg-stone-950 hover:text-white dark:hover:bg-white dark:hover:text-stone-950 transition-all cursor-pointer",
                                                    !canScrollLeft && "opacity-0 pointer-events-none"
                                                )}
                                                aria-label="Faire défiler à gauche"
                                            >
                                                <ChevronLeft size={16} />
                                            </button>

                                            <div className={cn(
                                                "pointer-events-none absolute left-1 sm:left-3 top-0 bottom-0 w-6 sm:w-12 z-10 bg-gradient-to-r from-[#FAF8F5] dark:from-stone-950 to-transparent transition-opacity duration-300",
                                                canScrollLeft ? "opacity-100" : "opacity-0"
                                            )} />

                                            <div
                                                ref={categoryScrollRef}
                                                onScroll={checkScrollability}
                                                className="flex overflow-x-auto pb-1.5 gap-2 hide-scrollbar scroll-smooth w-full px-1 sm:px-2"
                                                style={{
                                                    scrollbarWidth: "none",
                                                    msOverflowStyle: "none",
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
                                                                    "group inline-flex items-center gap-2 rounded-full px-4 min-h-11 text-xs md:text-sm font-medium transition-all duration-300 whitespace-nowrap shrink-0 cursor-pointer",
                                                                    isActive
                                                                        ? "bg-stone-950 text-white dark:bg-white dark:text-stone-950 shadow-sm"
                                                                        : "bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 border border-stone-200/80 dark:border-stone-800 hover:border-stone-400"
                                                                )}
                                                            >
                                                                <span>{category}</span>
                                                                <span className={cn(
                                                                    "text-[10px] font-bold px-1.5 py-0.5 rounded-full transition-colors",
                                                                    isActive
                                                                        ? "bg-white/20 text-white dark:bg-stone-900/20 dark:text-stone-950"
                                                                        : "bg-stone-100 dark:bg-stone-800 text-muted-foreground"
                                                                )}>
                                                                    {count}
                                                                </span>
                                                            </button>
                                                        )
                                                    })}
                                                </div>
                                            </div>

                                            <div className={cn(
                                                "pointer-events-none absolute right-1 sm:right-3 top-0 bottom-0 w-6 sm:w-12 z-10 bg-gradient-to-l from-[#FAF8F5] dark:from-stone-950 to-transparent transition-opacity duration-300",
                                                canScrollRight ? "opacity-100" : "opacity-0"
                                            )} />

                                            <button
                                                type="button"
                                                onClick={() => scrollCategories("right")}
                                                className={cn(
                                                    "hidden sm:flex absolute -right-2 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-md items-center justify-center text-foreground hover:bg-stone-950 hover:text-white dark:hover:bg-white dark:hover:text-stone-950 transition-all cursor-pointer",
                                                    !canScrollRight && "opacity-0 pointer-events-none"
                                                )}
                                                aria-label="Faire défiler à droite"
                                            >
                                                <ChevronRight size={16} />
                                            </button>
                                        </div>
                                    </FadeContent>
                                </header>

                                {/* 2️⃣ Ergonomic Sticky Action Toolbar (exact header height offset: top-16 on <lg, top-[68px] on lg+) */}
                                <div className="sticky top-16 lg:top-[68px] z-30 bg-[#FDFBF7]/95 dark:bg-stone-950/95 backdrop-blur-xl border-b border-[#E8DFC9]/75 dark:border-stone-800/60 py-2.5 px-4 sm:px-6 lg:px-8 space-y-2">
                                    <div className="max-w-7xl mx-auto flex items-center justify-between gap-2.5">

                                        {/* Left: Scrollable Quick chips */}
                                        <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar py-0.5 min-w-0 flex-1">
                                            <button
                                                type="button"
                                                onClick={() => setQuickFilter("all")}
                                                className={cn(
                                                    "px-3.5 min-h-10 rounded-full text-xs font-medium transition-all shrink-0 cursor-pointer",
                                                    quickFilter === "all"
                                                        ? "bg-stone-950 text-white dark:bg-white dark:text-stone-950"
                                                        : "bg-white dark:bg-stone-900 text-muted-foreground border border-stone-200/80 dark:border-stone-800 hover:text-foreground"
                                                )}
                                            >
                                                Tous ({productsList.length})
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => setQuickFilter("priced")}
                                                className={cn(
                                                    "px-3.5 min-h-10 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 shrink-0 cursor-pointer",
                                                    quickFilter === "priced"
                                                        ? "bg-stone-950 text-white dark:bg-white dark:text-stone-950"
                                                        : "bg-white dark:bg-stone-900 text-muted-foreground border border-stone-200/80 dark:border-stone-800 hover:text-foreground"
                                                )}
                                            >
                                                <Bag2 size={13} />
                                                Tarif direct ({pricedCount})
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => setQuickFilter("quote")}
                                                className={cn(
                                                    "px-3.5 min-h-10 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 shrink-0 cursor-pointer",
                                                    quickFilter === "quote"
                                                        ? "bg-[#8C6542] text-white"
                                                        : "bg-[#8C6542]/10 text-[#8C6542] dark:text-[#D4A574] border border-[#8C6542]/20 hover:bg-[#8C6542]/20"
                                                )}
                                            >
                                                <Sparkles size={13} />
                                                Sur devis ({quoteCount})
                                            </button>
                                        </div>

                                        {/* Right: Filter Drawer Trigger, Sort Dropdown & Density Toggle */}
                                        <div className="flex items-center gap-2 shrink-0">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setIsFilterSheetOpen(true)}
                                                className="h-10 rounded-full border-stone-200/80 dark:border-stone-800 bg-white dark:bg-stone-900 text-xs font-semibold px-3.5 hover:border-foreground transition-all cursor-pointer gap-1.5"
                                            >
                                                <SliderHorizontal size={14} className="text-[#8C6542] dark:text-[#D4A574]" />
                                                <span>Filtres</span>
                                                {activeFiltersCount > 0 && (
                                                    <span className="w-5 h-5 rounded-full bg-stone-950 text-white dark:bg-white dark:text-stone-950 text-[10px] font-bold flex items-center justify-center -mr-1">
                                                        {activeFiltersCount}
                                                    </span>
                                                )}
                                            </Button>

                                            <div className="hidden sm:block">
                                                <Select value={sortBy} onValueChange={setSortBy}>
                                                    <SelectTrigger aria-label="Trier les soins" className="w-[160px] h-10 border-stone-200/80 dark:border-stone-800 bg-white dark:bg-stone-900 rounded-full px-3.5 text-xs font-medium">
                                                        <SelectValue placeholder="Trier" />
                                                    </SelectTrigger>
                                                    <SelectContent className="rounded-2xl border-stone-200 dark:border-stone-800">
                                                        <SelectItem value="preserve">Sélection Maison</SelectItem>
                                                        <SelectItem value="popular">Plus commentés</SelectItem>
                                                        <SelectItem value="rating">Mieux notés</SelectItem>
                                                        <SelectItem value="name-asc">Nom (A - Z)</SelectItem>
                                                        <SelectItem value="price-asc">Prix : Croissant</SelectItem>
                                                        <SelectItem value="price-desc">Prix : Décroissant</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>

                                            <div className="hidden xl:flex items-center border border-stone-200/80 dark:border-stone-800 rounded-full p-0.5 bg-white dark:bg-stone-900">
                                                <button
                                                    type="button"
                                                    aria-label="Grille 3 colonnes"
                                                    aria-pressed={gridCols === 3}
                                                    onClick={() => setGridCols(3)}
                                                    className={cn(
                                                        "p-2 rounded-full transition-colors cursor-pointer",
                                                        gridCols === 3 ? "bg-stone-950 text-white dark:bg-white dark:text-stone-950" : "text-muted-foreground hover:text-foreground"
                                                    )}
                                                    title="Grille aérée (3 colonnes)"
                                                >
                                                    <Grid2 size={15} />
                                                </button>
                                                <button
                                                    type="button"
                                                    aria-label="Grille 4 colonnes"
                                                    aria-pressed={gridCols === 4}
                                                    onClick={() => setGridCols(4)}
                                                    className={cn(
                                                        "p-2 rounded-full transition-colors cursor-pointer",
                                                        gridCols === 4 ? "bg-stone-950 text-white dark:bg-white dark:text-stone-950" : "text-muted-foreground hover:text-foreground"
                                                    )}
                                                    title="Grille dense (4 colonnes)"
                                                >
                                                    <Grid size={15} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Botanical Tags Row (visible from md+ so mobile sticky bar stays sleek; accessible inside Filter Sheet on mobile) */}
                                    <div className="hidden md:flex max-w-7xl mx-auto pt-2 border-t border-stone-200/50 dark:border-stone-800/50 items-center gap-2 overflow-x-auto hide-scrollbar py-0.5">
                                        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#8C6542] dark:text-[#D4A574] uppercase tracking-wider shrink-0 mr-1">
                                            <Tag size={13} />
                                            <span>Actifs :</span>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => setSelectedTags([])}
                                            className={cn(
                                                "px-3 min-h-8 rounded-full text-[11px] font-medium transition-all shrink-0 cursor-pointer",
                                                selectedTags.length === 0
                                                    ? "bg-stone-950 text-white dark:bg-white dark:text-stone-950"
                                                    : "bg-white dark:bg-stone-900 text-muted-foreground border border-stone-200/80 dark:border-stone-800 hover:text-foreground"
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
                                                    type="button"
                                                    onClick={() => toggleTag(tag.id)}
                                                    className={cn(
                                                        "px-3 min-h-8 rounded-full text-[11px] font-medium transition-all shrink-0 cursor-pointer flex items-center gap-1.5",
                                                        isSelected
                                                            ? "bg-[#8C6542] text-white shadow-xs"
                                                            : "bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 border border-stone-200/80 dark:border-stone-800 hover:border-[#8C6542]"
                                                    )}
                                                >
                                                    <span>{tag.emoji}</span>
                                                    <span>{tag.label}</span>
                                                    <span className={cn(
                                                        "text-[9px] font-bold px-1.5 py-0.2 rounded-full",
                                                        isSelected ? "bg-white/20 text-white" : "bg-stone-100 dark:bg-stone-800 text-muted-foreground"
                                                    )}>
                                                        {count}
                                                    </span>
                                                </button>
                                            )
                                        })}
                                    </div>
                                </div>

                                {/* 3️⃣ Main Product Canvas */}
                                <section aria-label="Catalogue des soins" className="py-8 sm:py-10 px-4 sm:px-6 lg:px-8 max-w-[1550px] mx-auto">
                                    <h2 className="sr-only">Catalogue des soins botaniques</h2>

                                    {/* Result header line with active tags */}
                                    <div className="flex flex-wrap items-center justify-between gap-3 mb-8 pb-3 border-b border-stone-200/60 dark:border-stone-800/60 text-xs text-muted-foreground">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="font-semibold text-foreground">{filteredProducts.length}</span> soin{filteredProducts.length > 1 ? "s" : ""} disponible{filteredProducts.length > 1 ? "s" : ""}
                                            {activeCategory !== "Tous les soins" && activeCategory !== "Tous les produits" && (
                                                <span className="text-[#8C6542] dark:text-[#D4A574] font-medium">dans « {activeCategory} »</span>
                                            )}
                                            {selectedTags.length > 0 && (
                                                <span className="inline-flex items-center gap-1 ml-1 text-[#8C6542] dark:text-[#D4A574] font-medium bg-[#8C6542]/10 border border-[#8C6542]/20 px-2.5 py-0.5 rounded-full text-[11px]">
                                                    <Sparkles size={11} />
                                                    {selectedTags.length} actif{selectedTags.length > 1 ? "s" : ""} sélectionné{selectedTags.length > 1 ? "s" : ""}
                                                </span>
                                            )}
                                        </div>

                                        {activeFiltersCount > 0 && (
                                            <button
                                                onClick={resetFilters}
                                                className="inline-flex items-center gap-1.5 text-[#8C6542] dark:text-[#D4A574] hover:underline font-medium cursor-pointer"
                                            >
                                                <RotateLeft size={13} /> Réinitialiser les filtres ({activeFiltersCount})
                                            </button>
                                        )}
                                    </div>

                                    {/* Empty State */}
                                    {filteredProducts.length === 0 ? (
                                        <div className="bg-white dark:bg-stone-900 rounded-3xl p-12 md:p-16 text-center border border-stone-200/80 dark:border-stone-800 my-8 max-w-xl mx-auto space-y-4 shadow-sm">
                                            <div className="w-14 h-14 rounded-full bg-[#8C6542]/10 text-[#8C6542] dark:text-[#D4A574] flex items-center justify-center mx-auto mb-2">
                                                <Search size={24} />
                                            </div>
                                            <h3 className="text-xl font-normal font-serif text-foreground">Aucun soin ne correspond à vos critères</h3>
                                            <p className="text-sm text-muted-foreground font-light leading-relaxed">
                                                Essayez de modifier vos actifs sélectionnés ou de réinitialiser la recherche.
                                            </p>
                                            <Button
                                                onClick={resetFilters}
                                                className="rounded-full bg-stone-950 text-white hover:bg-stone-800 dark:bg-white dark:text-stone-950 px-6 h-11 text-xs font-medium cursor-pointer"
                                            >
                                                <RotateLeft size={14} className="mr-2" /> Réinitialiser les filtres
                                            </Button>
                                        </div>
                                    ) : (
                                        /* Dynamic Mobile-First Responsive Grid */
                                        <div className={cn(
                                            "grid grid-cols-1 min-[380px]:grid-cols-2 gap-4 sm:gap-6 md:gap-7",
                                            gridCols === 4
                                                ? "lg:grid-cols-3 xl:grid-cols-4"
                                                : "lg:grid-cols-3 xl:grid-cols-3"
                                        )}>
                                            {filteredProducts.map((product, index) => {
                                                const isFavorited = wishlistIds.includes(product.id)
                                                return (
                                                    <motion.div
                                                        key={product.id}
                                                        initial={{ opacity: 0, y: 16 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        transition={{ duration: 0.35, delay: Math.min(index * 0.03, 0.3) }}
                                                        className="h-full flex flex-col"
                                                    >
                                                        <div className="h-full overflow-hidden border border-stone-200/80 dark:border-stone-800/80 bg-white dark:bg-stone-900/60 hover:border-stone-400 dark:hover:border-stone-600 hover:shadow-xl transition-all duration-500 rounded-3xl flex flex-col group/card relative">

                                                            {/* Top Card Visual Area (Strict 4:5 Portrait) */}
                                                            <div className="relative aspect-[4/5] overflow-hidden bg-[#FAF8F5] dark:bg-stone-950 border-b border-stone-100 dark:border-stone-800/60">

                                                                {/* Wishlist Button (44x44 touch target) */}
                                                                <button
                                                                    type="button"
                                                                    onClick={(e) => toggleFavorite(product.id, e)}
                                                                    className="absolute top-2.5 right-2.5 sm:top-3.5 sm:right-3.5 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/90 dark:bg-stone-900/90 backdrop-blur-md flex items-center justify-center text-stone-500 hover:text-red-500 shadow-xs transition-all duration-300 cursor-pointer border border-stone-200/40"
                                                                    title={isFavorited ? "Retirer des favoris" : "Ajouter aux favoris"}
                                                                    aria-label={isFavorited ? "Retirer des favoris" : "Ajouter aux favoris"}
                                                                >
                                                                    <Heart
                                                                        size={17}
                                                                        weight={isFavorited ? "Filled" : "Outline"}
                                                                        className={cn("transition-transform active:scale-125", isFavorited && "text-red-500 fill-red-500")}
                                                                    />
                                                                </button>

                                                                {/* Card Presentation */}
                                                                <Link
                                                                    href={`/product/${product.id}`}
                                                                    className="block w-full h-full"
                                                                >
                                                                    {product.hasRealImage ? (
                                                                        <NextImage
                                                                            src={product.image}
                                                                            alt={product.name}
                                                                            fill
                                                                            className="object-cover object-center transition-transform duration-500 ease-out group-hover/card:scale-[1.02]"
                                                                            sizes={
                                                                                gridCols === 3
                                                                                    ? "(max-width: 379px) 92vw, (max-width: 1023px) 46vw, 31vw"
                                                                                    : "(max-width: 379px) 92vw, (max-width: 1023px) 46vw, (max-width: 1279px) 31vw, 23vw"
                                                                            }
                                                                        />
                                                                    ) : (
                                                                        <div className="w-full h-full relative overflow-hidden bg-gradient-to-b from-[#FAF8F5] via-[#F4EFEA] to-[#EAE2D5] dark:from-stone-900 dark:via-stone-950 dark:to-stone-950 flex flex-col justify-between p-3.5 sm:p-6 text-center group-hover/card:scale-[1.02] transition-transform duration-700 select-none">
                                                                            <div className="absolute inset-2.5 sm:inset-3 border border-[#D9CDBA]/50 dark:border-stone-800 rounded-2xl pointer-events-none" />

                                                                            {/* Packaging Header */}
                                                                            <div className="relative z-10 flex items-center justify-between gap-1 w-full pr-10">
                                                                                <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#8C6542] dark:text-[#D4A574] truncate">
                                                                                    {product.category}
                                                                                </span>
                                                                            </div>

                                                                            {/* Center Medallion */}
                                                                            <div className="relative z-10 flex flex-col items-center justify-center my-auto py-1.5">
                                                                                <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-white dark:bg-stone-900 shadow-md border border-[#8C6542]/30 flex items-center justify-center mb-2 p-2 group-hover/card:scale-110 transition-all duration-500 overflow-hidden">
                                                                                    {product.seller === "NatureCasamance" ? (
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
                                                                                    {product.seller}
                                                                                </span>

                                                                                <p className="font-serif text-xs sm:text-sm font-normal text-foreground leading-snug line-clamp-2 max-w-[200px] px-1">
                                                                                    {product.name}
                                                                                </p>
                                                                            </div>

                                                                            {/* Packaging Bottom Seal */}
                                                                            <div className="relative z-10 pt-2 border-t border-[#D9CDBA]/40 dark:border-stone-800 flex items-center justify-between text-[9px] text-muted-foreground">
                                                                                <span className="italic font-light">Casamance</span>
                                                                                <span className="font-medium tracking-wider uppercase text-[8px] text-[#8C6542] bg-[#8C6542]/10 px-2 py-0.5 rounded-full">
                                                                                    100% Bio
                                                                                </span>
                                                                            </div>
                                                                        </div>
                                                                    )}
                                                                </Link>

                                                                {/* Hover Quick View Trigger button */}
                                                                <div className="absolute inset-x-3.5 bottom-3.5 translate-y-2 opacity-0 group-hover/card:translate-y-0 group-hover/card:opacity-100 group-focus-within/card:translate-y-0 group-focus-within/card:opacity-100 transition-all duration-300 ease-out z-10 hidden lg:flex gap-1.5">
                                                                    <Button
                                                                        type="button"
                                                                        onClick={() => setSelectedProduct(product)}
                                                                        className="w-full bg-white/95 dark:bg-stone-900/95 hover:bg-white text-stone-900 dark:text-stone-100 backdrop-blur-md shadow-md rounded-full h-10 text-xs font-medium gap-1.5 cursor-pointer border border-stone-200/60 dark:border-stone-700"
                                                                    >
                                                                        <Eye size={14} /> Aperçu rapide
                                                                    </Button>
                                                                </div>
                                                            </div>

                                                            {/* Card Info & Details */}
                                                            <div className="p-3.5 sm:p-5 flex-1 flex flex-col justify-between space-y-3 bg-white dark:bg-stone-900">
                                                                <div className="space-y-1.5">
                                                                    <div className="flex items-center justify-between gap-2 text-[10px] sm:text-[11px]">
                                                                        <span className="font-semibold text-[#8C6542] dark:text-[#D4A574] uppercase tracking-wider text-[9px] sm:text-[10px] truncate">
                                                                            {product.category}
                                                                        </span>
                                                                        <span className="hidden sm:flex text-muted-foreground items-center gap-0.5 text-[9px] shrink-0">
                                                                            <Location size={11} className="text-[#8C6542]/70" /> Casamance
                                                                        </span>
                                                                    </div>

                                                                    <Link href={`/product/${product.id}`} className="block">
                                                                        <h3 className="font-serif text-sm sm:text-base font-normal text-foreground line-clamp-2 min-h-[2.5em] leading-snug hover:text-[#8C6542] transition-colors cursor-pointer">
                                                                            {product.name}
                                                                        </h3>
                                                                    </Link>

                                                                    <p className="text-[11px] sm:text-xs text-muted-foreground line-clamp-2 font-light leading-relaxed">
                                                                        {product.description}
                                                                    </p>

                                                                    {/* Mini Botanical Tag Chips on Card */}
                                                                    {product.tags && product.tags.length > 0 && (
                                                                        <div className="hidden sm:flex flex-wrap gap-1 pt-1">
                                                                            {product.tags.slice(0, 3).map((tag: string) => (
                                                                                <span
                                                                                    key={tag}
                                                                                    className="text-[9px] font-medium px-2 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300"
                                                                                >
                                                                                    #{tag}
                                                                                </span>
                                                                            ))}
                                                                        </div>
                                                                    )}
                                                                </div>

                                                                {/* Footer Price & CTAs (stacks cleanly on narrow cards, side-by-side when spacious) */}
                                                                <div className="pt-3 border-t border-stone-100 dark:border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                                                                    <div>
                                                                        {product.price ? (
                                                                            <span className="text-sm md:text-base font-semibold text-foreground whitespace-nowrap">
                                                                                {formatPrice(product.price)}
                                                                            </span>
                                                                        ) : (
                                                                            <span className="text-[10px] font-semibold text-[#8C6542] bg-[#8C6542]/10 px-2.5 py-0.5 rounded-full inline-block">
                                                                                Sur devis
                                                                            </span>
                                                                        )}
                                                                    </div>

                                                                    <div className="flex items-center gap-1.5 w-full sm:w-auto">
                                                                        {product.price ? (
                                                                            <Button
                                                                                size="sm"
                                                                                aria-label={`Ajouter ${product.name} au panier`}
                                                                                className="flex-1 sm:flex-initial rounded-full h-9 sm:h-9 px-3.5 text-xs font-medium bg-stone-950 text-white hover:bg-stone-800 dark:bg-white dark:text-stone-950 transition-all shadow-xs cursor-pointer gap-1.5"
                                                                                onClick={(e) => handleAddToCart(product, e)}
                                                                            >
                                                                                <Bag2 size={13} /> <span>Ajouter</span>
                                                                            </Button>
                                                                        ) : (
                                                                            <Button
                                                                                size="sm"
                                                                                variant="outline"
                                                                                aria-label={`Voir l'aperçu de ${product.name}`}
                                                                                className="flex-1 sm:flex-initial rounded-full h-9 sm:h-9 px-3.5 text-xs font-medium border-stone-200 dark:border-stone-700 hover:border-foreground transition-all cursor-pointer gap-1.5"
                                                                                onClick={() => setSelectedProduct(product)}
                                                                            >
                                                                                <Sparkles size={13} className="text-[#8C6542]" /> <span>Rituel</span>
                                                                            </Button>
                                                                        )}

                                                                        <Link
                                                                            href={`/product/${product.id}`}
                                                                            aria-label={`Consulter la fiche de ${product.name}`}
                                                                            className="h-9 w-9 rounded-full border border-stone-200 dark:border-stone-800 text-foreground hover:bg-stone-100 dark:hover:bg-stone-800 flex items-center justify-center transition-colors shrink-0"
                                                                            title="Consulter le soin"
                                                                        >
                                                                            <ArrowRight size={14} />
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
                                    <div className="flex flex-col items-center justify-center gap-2 pt-14 pb-8 border-t border-stone-200/60 dark:border-stone-800/60 mt-14 text-center">
                                        <span className="text-xs text-muted-foreground font-light">
                                            Affichage de {filteredProducts.length} sur {productsList.length} créations botaniques
                                        </span>
                                        {filteredProducts.length < productsList.length && (
                                            <Button
                                                variant="outline"
                                                onClick={resetFilters}
                                                className="rounded-full px-6 h-11 border-stone-300 dark:border-stone-700 text-xs font-medium hover:border-foreground cursor-pointer mt-2"
                                            >
                                                <RotateLeft size={14} className="mr-1.5" /> Afficher tout le catalogue ({productsList.length})
                                            </Button>
                                        )}
                                    </div>
                                </section>

                                {/* 4️⃣ Slide-Over Filter Drawer (`Sheet`) */}
                                <Sheet open={isFilterSheetOpen} onOpenChange={setIsFilterSheetOpen}>
                                    <SheetContent side="right" className="w-full sm:max-w-md h-dvh max-h-dvh bg-[#FAF8F5] dark:bg-stone-950 p-0 border-l border-stone-200/80 dark:border-stone-800 flex flex-col justify-between overflow-hidden">

                                        {/* Drawer Header (pr-12 prevents collision with Sheet close X button) */}
                                        <SheetHeader className="p-5 sm:p-6 pr-12 border-b border-stone-200/70 dark:border-stone-800 bg-white dark:bg-stone-900 text-left">
                                            <SheetTitle className="text-xl font-normal font-serif text-foreground">
                                                Filtres & Préférences
                                            </SheetTitle>
                                            <SheetDescription className="text-xs text-muted-foreground font-light mt-0.5">
                                                Affinez votre sélection selon les rituels et actifs botaniques.
                                            </SheetDescription>
                                        </SheetHeader>

                                        {/* Drawer Scrollable Body */}
                                        <div className="p-5 sm:p-6 space-y-6 overflow-y-auto overscroll-contain hide-scrollbar flex-1">

                                            {/* Mobile Sort Selector */}
                                            <div className="sm:hidden space-y-2.5">
                                                <h4 className="font-semibold text-xs uppercase tracking-wider text-foreground">Trier par</h4>
                                                <Select value={sortBy} onValueChange={setSortBy}>
                                                    <SelectTrigger aria-label="Trier les soins" className="w-full h-11 border-stone-200/80 dark:border-stone-800 bg-white dark:bg-stone-900 rounded-2xl px-4 text-sm font-medium">
                                                        <SelectValue placeholder="Trier" />
                                                    </SelectTrigger>
                                                    <SelectContent className="rounded-2xl border-stone-200 dark:border-stone-800">
                                                        <SelectItem value="preserve">Sélection Maison</SelectItem>
                                                        <SelectItem value="popular">Plus commentés</SelectItem>
                                                        <SelectItem value="rating">Mieux notés</SelectItem>
                                                        <SelectItem value="name-asc">Nom (A - Z)</SelectItem>
                                                        <SelectItem value="price-asc">Prix : Croissant</SelectItem>
                                                        <SelectItem value="price-desc">Prix : Décroissant</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <Separator className="bg-stone-200/60 dark:bg-stone-800/60 mt-4" />
                                            </div>

                                            {/* Section: Catégories de soins */}
                                            <div className="space-y-3">
                                                <div className="flex items-center justify-between">
                                                    <h4 className="font-semibold text-xs uppercase tracking-wider text-foreground">Catégories de soins</h4>
                                                    <span className="text-[10px] text-muted-foreground">{categories.length} catégories</span>
                                                </div>
                                                <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-2">
                                                    {categories.map(cat => {
                                                        const isSelected = activeCategory === cat || (activeCategory === "Tous les produits" && cat === "Tous les soins")
                                                        const count = categoryCounts[cat] || 0
                                                        return (
                                                            <button
                                                                key={cat}
                                                                type="button"
                                                                onClick={() => setActiveCategory(cat)}
                                                                className={cn(
                                                                    "p-3 min-h-11 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 text-xs",
                                                                    isSelected
                                                                        ? "bg-stone-950 text-white dark:bg-white dark:text-stone-950 border-transparent shadow-xs"
                                                                        : "bg-white dark:bg-stone-900 border-stone-200/80 dark:border-stone-800 hover:border-stone-400"
                                                                )}
                                                            >
                                                                <span className="leading-snug">{cat}</span>
                                                                <span className={cn(
                                                                    "text-[10px] font-bold px-1.5 py-0.5 rounded-full shrink-0",
                                                                    isSelected ? "bg-white/20 text-white dark:bg-stone-900/20 dark:text-stone-950" : "bg-stone-100 dark:bg-stone-800 text-muted-foreground"
                                                                )}>
                                                                    {count}
                                                                </span>
                                                            </button>
                                                        )
                                                    })}
                                                </div>
                                            </div>

                                            <Separator className="bg-stone-200/60 dark:bg-stone-800/60" />

                                            {/* Section: Tags & Actifs Botaniques */}
                                            <div className="space-y-3">
                                                <div className="flex items-center justify-between">
                                                    <h4 className="font-semibold text-xs uppercase tracking-wider text-foreground">
                                                        Actifs Botaniques
                                                    </h4>
                                                    {selectedTags.length > 0 && (
                                                        <button
                                                            type="button"
                                                            onClick={() => setSelectedTags([])}
                                                            className="text-[10px] font-semibold text-[#8C6542] hover:underline cursor-pointer"
                                                        >
                                                            Effacer ({selectedTags.length})
                                                        </button>
                                                    )}
                                                </div>
                                                <div className="flex flex-wrap gap-2 p-3.5 bg-white dark:bg-stone-900 rounded-2xl border border-stone-200/80 dark:border-stone-800">
                                                    {BOTANICAL_TAGS.map(tag => {
                                                        const isChecked = selectedTags.includes(tag.id)
                                                        const count = tagCounts[tag.id] || 0
                                                        if (count === 0) return null
                                                        return (
                                                            <button
                                                                key={tag.id}
                                                                type="button"
                                                                onClick={() => toggleTag(tag.id)}
                                                                className={cn(
                                                                    "px-3 min-h-9 rounded-full text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5",
                                                                    isChecked
                                                                        ? "bg-[#8C6542] text-white shadow-xs"
                                                                        : "bg-[#FAF8F5] dark:bg-stone-800 text-stone-700 dark:text-stone-300 border border-stone-200/80 dark:border-stone-700 hover:border-[#8C6542]"
                                                                )}
                                                            >
                                                                <span>{tag.emoji}</span>
                                                                <span>{tag.label}</span>
                                                                <span className={cn(
                                                                    "text-[10px] font-bold px-1.5 py-0.2 rounded-full",
                                                                    isChecked ? "bg-white/20 text-white" : "bg-stone-200/60 dark:bg-stone-700 text-stone-600 dark:text-stone-300"
                                                                )}>
                                                                    {count}
                                                                </span>
                                                            </button>
                                                        )
                                                    })}
                                                </div>
                                            </div>

                                            <Separator className="bg-stone-200/60 dark:bg-stone-800/60" />

                                            {/* Section: Disponibilité / Tarif */}
                                            <div className="space-y-3">
                                                <h4 className="font-semibold text-xs uppercase tracking-wider text-foreground">Disponibilité & Tarification</h4>
                                                <div className="grid grid-cols-2 gap-2 text-xs">
                                                    <button
                                                        type="button"
                                                        onClick={() => setQuickFilter(quickFilter === "quote" ? "all" : "quote")}
                                                        className={cn(
                                                            "p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-1",
                                                            quickFilter === "quote"
                                                                ? "bg-[#8C6542] text-white border-[#8C6542] shadow-xs"
                                                                : "bg-white dark:bg-stone-900 border-stone-200/80 dark:border-stone-800 hover:border-stone-400"
                                                        )}
                                                    >
                                                        <Sparkles size={16} className={quickFilter === "quote" ? "text-white" : "text-[#8C6542]"} />
                                                        <span className="font-semibold text-xs leading-tight">Collection 2026-2027</span>
                                                        <span className="text-[10px] opacity-80">Sur devis ({quoteCount})</span>
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => setQuickFilter(quickFilter === "priced" ? "all" : "priced")}
                                                        className={cn(
                                                            "p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-1",
                                                            quickFilter === "priced"
                                                                ? "bg-stone-950 text-white dark:bg-white dark:text-stone-950 border-transparent shadow-xs"
                                                                : "bg-white dark:bg-stone-900 border-stone-200/80 dark:border-stone-800 hover:border-stone-400"
                                                        )}
                                                    >
                                                        <Bag2 size={16} />
                                                        <span className="font-semibold text-xs leading-tight">Tarifs affichés</span>
                                                        <span className="text-[10px] opacity-80">Commande directe ({pricedCount})</span>
                                                    </button>
                                                </div>
                                            </div>

                                            <Separator className="bg-stone-200/60 dark:bg-stone-800/60" />

                                            {/* Section: Fourchette de prix */}
                                            <div className="space-y-3">
                                                <h4 className="font-semibold text-xs uppercase tracking-wider text-foreground">Fourchette de prix</h4>
                                                <div className="bg-white dark:bg-stone-900 rounded-2xl p-4 border border-stone-200/80 dark:border-stone-800 space-y-4">
                                                    <Slider
                                                        defaultValue={[0, maxPrice]}
                                                        max={maxPrice}
                                                        step={500}
                                                        value={priceRange}
                                                        onValueChange={(val) => setPriceRange([val[0], val[1]])}
                                                        className="my-2"
                                                    />
                                                    <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground bg-[#FAF8F5] dark:bg-stone-950 p-2.5 rounded-xl border border-stone-200/60 dark:border-stone-800">
                                                        <span>{formatPrice(priceRange[0])}</span>
                                                        <span>—</span>
                                                        <span>{formatPrice(priceRange[1])}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <Separator className="bg-stone-200/60 dark:border-stone-800/60" />

                                            {/* Section: Garanties Éthiques */}
                                            <div className="space-y-3">
                                                <h4 className="font-semibold text-xs uppercase tracking-wider text-foreground">Garanties & Terroir</h4>
                                                <div className="space-y-2 text-xs">
                                                    <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 text-emerald-900 dark:text-emerald-300 font-medium">
                                                        <Leaf size={16} className="text-emerald-600 shrink-0" />
                                                        <span>100% Ingrédients naturels & botaniques</span>
                                                    </div>
                                                    <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 text-[#8C6542] dark:text-[#D4A574] font-medium">
                                                        <MedalStar size={16} className="shrink-0" />
                                                        <span>Formulé et fabriqué en Casamance</span>
                                                    </div>
                                                    <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 text-stone-700 dark:text-stone-300 font-medium">
                                                        <ShieldCheck size={16} className="shrink-0" />
                                                        <span>Traçabilité éthique & circuits courts</span>
                                                    </div>
                                                </div>
                                            </div>

                                        </div>

                                        {/* Drawer Footer CTA (with safe-area bottom inset & clean reset action) */}
                                        <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-stone-200/80 dark:border-stone-800 bg-white dark:bg-stone-900 flex items-center gap-2.5">
                                            {activeFiltersCount > 0 && (
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    onClick={resetFilters}
                                                    className="rounded-full h-12 px-4 text-xs font-medium border-stone-200 cursor-pointer shrink-0"
                                                >
                                                    <RotateLeft size={14} className="mr-1.5" /> Réinitialiser
                                                </Button>
                                            )}
                                            <Button
                                                type="button"
                                                onClick={() => setIsFilterSheetOpen(false)}
                                                className="flex-1 bg-stone-950 text-white hover:bg-stone-800 dark:bg-white dark:text-stone-950 rounded-full h-12 text-sm font-medium shadow-md cursor-pointer"
                                            >
                                                Afficher ({filteredProducts.length})
                                            </Button>
                                        </div>

                                    </SheetContent>
                                </Sheet>

                                {/* 5️⃣ Quick View Dialog Modal */}
                                <Dialog open={!!selectedProduct} onOpenChange={(open) => !open && setSelectedProduct(null)}>
                                    <DialogContent className="w-[calc(100vw-1.5rem)] sm:max-w-[850px] max-h-[90dvh] overflow-y-auto md:overflow-hidden p-0 rounded-[1.75rem] sm:rounded-[2.5rem] border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-stone-900 shadow-2xl">
                                        <DialogTitle className="sr-only">{selectedProduct?.name}</DialogTitle>
                                        {selectedProduct && (
                                            <div className="flex flex-col md:flex-row md:items-stretch">

                                                {/* Visual on the Left (4:5 portrait, never cropped) */}
                                                <div className="relative w-full max-w-[360px] mx-auto md:mx-0 md:max-w-none md:w-[42%] aspect-[4/5] shrink-0 bg-stone-100 dark:bg-stone-950">
                                                    {selectedProduct.hasRealImage ? (
                                                        <NextImage
                                                            src={selectedProduct.image}
                                                            alt={selectedProduct.name}
                                                            fill
                                                            className="object-cover object-center"
                                                            sizes="(max-width: 768px) 360px, 360px"
                                                        />
                                                    ) : (
                                                        <div className="w-full h-full relative overflow-hidden bg-gradient-to-b from-[#FAF8F5] via-[#F4EFEA] to-[#EAE2D5] dark:from-stone-900 dark:via-stone-950 dark:to-stone-950 flex flex-col justify-between p-8 text-center select-none">
                                                            <div className="absolute inset-4 border border-[#D9CDBA]/60 dark:border-stone-800 rounded-2xl pointer-events-none" />

                                                            <div className="relative z-10 flex items-center justify-between w-full">
                                                                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8C6542] dark:text-[#D4A574]">
                                                                    {selectedProduct.category}
                                                                </span>
                                                                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-800 dark:text-emerald-300 bg-emerald-100/90 dark:bg-emerald-950/70 border border-emerald-300/40 px-3 py-1 rounded-full shadow-2xs">
                                                                    <Leaf size={12} /> 100% Bio
                                                                </span>
                                                            </div>

                                                            <div className="relative z-10 flex flex-col items-center justify-center my-auto py-4">
                                                                <div className="w-18 h-18 rounded-full bg-white dark:bg-stone-900 shadow-lg border border-[#8C6542]/30 flex items-center justify-center mb-4 p-3.5 overflow-hidden">
                                                                    {selectedProduct.seller === "NatureCasamance" ? (
                                                                        <NextImage
                                                                            src="/images/naturecasamance-logo.png"
                                                                            alt="NatureCasamance"
                                                                            width={52}
                                                                            height={52}
                                                                            className="object-contain"
                                                                        />
                                                                    ) : (
                                                                        <Leaf size={32} className="text-[#8C6542]" />
                                                                    )}
                                                                </div>
                                                                <span className="text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground mb-2">
                                                                    {selectedProduct.seller}
                                                                </span>
                                                                <h3 className="font-serif text-lg md:text-xl font-normal text-foreground max-w-[280px]">
                                                                    {selectedProduct.name}
                                                                </h3>
                                                            </div>

                                                            <div className="relative z-10 pt-3 border-t border-[#D9CDBA]/40 dark:border-stone-800 flex items-center justify-between text-xs text-muted-foreground">
                                                                <span className="italic font-light">Casamance</span>
                                                                <span className="font-medium tracking-wider uppercase text-[9px] text-[#8C6542] bg-[#8C6542]/10 px-2.5 py-0.5 rounded-full">
                                                                    Édition Pure
                                                                </span>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Details on the Right */}
                                                <div className="w-full md:flex-1 min-w-0 p-5 sm:p-6 md:p-8 flex flex-col justify-between bg-white dark:bg-stone-900 space-y-5">
                                                    <div className="space-y-3">
                                                        <div className="flex items-center justify-between">
                                                            <span className="text-xs font-semibold text-[#8C6542] dark:text-[#D4A574] uppercase tracking-wider">
                                                                {selectedProduct.category}
                                                            </span>
                                                            <span className="flex items-center text-xs text-muted-foreground gap-1">
                                                                <Location size={13} className="text-[#8C6542]" /> Casamance
                                                            </span>
                                                        </div>

                                                        <h2 className="font-serif text-2xl font-normal text-foreground leading-snug">
                                                            {selectedProduct.name}
                                                        </h2>

                                                        {selectedProduct.reviews > 0 ? (
                                                            <div className="flex items-center gap-2">
                                                                <div className="flex items-center text-amber-500">
                                                                    {[1, 2, 3, 4, 5].map((s) => (
                                                                        <Star key={s} size={15} weight={s <= Math.round(selectedProduct.rating) ? "Filled" : "Outline"} className={s <= Math.round(selectedProduct.rating) ? "fill-amber-500 text-amber-500" : "text-stone-300"} />
                                                                    ))}
                                                                </div>
                                                                <span className="text-xs font-semibold">{selectedProduct.rating.toFixed(1)}</span>
                                                                <span className="text-xs text-muted-foreground">({selectedProduct.reviews} avis)</span>
                                                            </div>
                                                        ) : (
                                                            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8C6542]">
                                                                <Sparkles size={13} /> Collection Botanique Casamance
                                                            </div>
                                                        )}

                                                        <p className="text-sm text-muted-foreground leading-relaxed font-light line-clamp-3 pt-1">
                                                            &ldquo;{selectedProduct.description}&rdquo;
                                                        </p>

                                                        {/* Format & Scent badges */}
                                                        {(selectedProduct.format || selectedProduct.scent) && (
                                                            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                                                                {selectedProduct.format && (
                                                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 font-medium text-[11px]">
                                                                        Contenance : {selectedProduct.format}
                                                                    </span>
                                                                )}
                                                                {selectedProduct.scent && (
                                                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 font-medium text-[11px]">
                                                                        Senteur : {selectedProduct.scent}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        )}

                                                        {/* Botanical tags */}
                                                        {selectedProduct.tags && selectedProduct.tags.length > 0 && (
                                                            <div className="flex flex-wrap gap-1.5 pt-1">
                                                                {selectedProduct.tags.map((t: string) => (
                                                                    <span key={t} className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-[#8C6542]/10 text-[#8C6542] dark:text-[#D4A574]">
                                                                        #{t}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>

                                                    <div className="pt-4 border-t border-stone-200/80 dark:border-stone-800 space-y-4">
                                                        {selectedProduct.price ? (
                                                            <div className="flex items-baseline justify-between">
                                                                <span className="text-xs text-muted-foreground uppercase font-semibold">Tarif</span>
                                                                <span className="font-serif text-2xl font-normal text-foreground">{formatPrice(selectedProduct.price)}</span>
                                                            </div>
                                                        ) : (
                                                            <div className="bg-[#8C6542]/10 border border-[#8C6542]/20 rounded-2xl p-3.5 space-y-1">
                                                                <div className="flex items-center gap-2 text-[#8C6542] dark:text-[#D4A574] font-semibold text-xs uppercase tracking-wider">
                                                                    <Sparkles size={14} /> Collection 2026-2027
                                                                </div>
                                                                <p className="text-xs text-muted-foreground font-light">
                                                                    Disponible sur demande auprès de notre apothicaire.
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
                                                                    className="w-full h-12 rounded-full bg-stone-950 text-white hover:bg-stone-800 dark:bg-white dark:text-stone-950 font-medium transition-all cursor-pointer flex items-center justify-center gap-2"
                                                                >
                                                                    <Bag2 size={16} /> Ajouter au panier
                                                                </Button>
                                                            ) : (
                                                                <a
                                                                    href={`https://wa.me/221773864301?text=${encodeURIComponent(`Bonjour Moomel, je souhaite commander / recevoir un devis officiel pour le soin : ${selectedProduct.name} (Réf: ${selectedProduct.id})`)}`}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="w-full"
                                                                >
                                                                    <Button className="w-full h-12 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white font-medium shadow-md transition-all gap-2 cursor-pointer">
                                                                        <MessageCircle size={16} /> Demander un devis WhatsApp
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
                                                                    className="w-full h-11 rounded-full border-stone-200 dark:border-stone-700 hover:border-foreground font-medium text-xs cursor-pointer flex items-center justify-center gap-2"
                                                                >
                                                                    <span>Consulter la fiche complète</span>
                                                                    <ArrowRight size={14} />
                                                                </Button>
                                                            </Link>
                                                        </div>
                                                    </div>
                                                </div>

                                            </div>
                                        )}
                                    </DialogContent>
                                </Dialog>

                                {/* 6️⃣ Terroir & Savoir-Faire Botanique */}
                                <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-stone-200/60 dark:border-stone-800/60">
                                    <div className="text-center max-w-2xl mx-auto mb-14">
                                        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#8C6542]/10 border border-[#8C6542]/20 text-[#8C6542] dark:text-[#D4A574] text-xs font-semibold mb-3">
                                            <MedalStar size={14} /> Terroir & Savoir-Faire
                                        </div>
                                        <h2 className="text-3xl md:text-4xl font-light tracking-tight text-foreground font-serif">
                                            Les Trésors Botaniques de Casamance
                                        </h2>
                                        <p className="text-muted-foreground text-sm md:text-base font-light mt-2">
                                            Des matières premières d&apos;exception cueillies dans le respect des cycles vivants et façonnées selon des rituels ancestraux.
                                        </p>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
                                        {[
                                            {
                                                title: "L'Huile de Baobab Doré",
                                                desc: "Riche en acides gras essentiels et antioxydants, elle nourrit profondément sans obstruer les pores.",
                                                tag: "Arbre de Vie",
                                                image: "/images/category-oils.jpg"
                                            },
                                            {
                                                title: "Le Touloucouna Sauvage",
                                                desc: "Un actif réparateur puissant issu des forêts denses de Casamance, réputé pour apaiser les peaux réactives.",
                                                tag: "Élixir Réparateur",
                                                image: "/images/category-skincare.jpg"
                                            },
                                            {
                                                title: "Le Karité Brut Non Raffiné",
                                                desc: "Extraction artisanale conservant toutes ses vitamines A et E pour une hydratation incomparable.",
                                                tag: "Beurre Noble",
                                                image: "/images/category-accessories.jpg"
                                            }
                                        ].map((item, idx) => (
                                            <div key={item.title} className="group relative overflow-hidden rounded-3xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-stone-900 shadow-sm transition-all duration-500 hover:shadow-xl hover:border-stone-400">
                                                <div className="relative aspect-[16/10] w-full overflow-hidden bg-stone-100 dark:bg-stone-950">
                                                    <NextImage
                                                        src={item.image}
                                                        alt={item.title}
                                                        fill
                                                        sizes="(max-width: 767px) 92vw, 31vw"
                                                        className="object-cover group-hover:scale-105 transition-transform duration-700"
                                                    />
                                                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                                                    <div className="absolute bottom-4 left-5 text-white">
                                                        <span className="text-[10px] uppercase font-semibold tracking-widest text-[#E8DFC9] block mb-0.5">{item.tag}</span>
                                                        <h3 className="text-lg font-serif font-normal">{item.title}</h3>
                                                    </div>
                                                </div>
                                                <div className="p-6">
                                                    <p className="text-xs text-muted-foreground font-light leading-relaxed">
                                                        {item.desc}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </section>

                                {/* 7️⃣ Botanical Trust Ribbon */}
                                <section className="py-12 px-4 bg-white dark:bg-stone-900/60 border-t border-stone-200/60 dark:border-stone-800/60">
                                    <div className="max-w-7xl mx-auto">
                                        <div className="grid grid-cols-1 min-[380px]:grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
                                            <div className="flex flex-col items-center text-center px-3">
                                                <div className="w-12 h-12 bg-[#8C6542]/10 text-[#8C6542] dark:text-[#D4A574] rounded-2xl flex items-center justify-center mb-3">
                                                    <Leaf size={22} />
                                                </div>
                                                <h4 className="font-semibold text-sm mb-1 text-foreground">100% Botanique</h4>
                                                <p className="text-xs text-muted-foreground font-light">Sans conservateurs de synthèse</p>
                                            </div>
                                            <div className="flex flex-col items-center text-center px-3">
                                                <div className="w-12 h-12 bg-[#8C6542]/10 text-[#8C6542] dark:text-[#D4A574] rounded-2xl flex items-center justify-center mb-3">
                                                    <MedalStar size={22} />
                                                </div>
                                                <h4 className="font-semibold text-sm mb-1 text-foreground">Savoir-Faire Artisanal</h4>
                                                <p className="text-xs text-muted-foreground font-light">Pression à froid & saponification</p>
                                            </div>
                                            <div className="flex flex-col items-center text-center px-3">
                                                <div className="w-12 h-12 bg-[#8C6542]/10 text-[#8C6542] dark:text-[#D4A574] rounded-2xl flex items-center justify-center mb-3">
                                                    <ShieldCheck size={22} />
                                                </div>
                                                <h4 className="font-semibold text-sm mb-1 text-foreground">Haute Tolérance</h4>
                                                <p className="text-xs text-muted-foreground font-light">Adapté aux peaux délicates</p>
                                            </div>
                                            <div className="flex flex-col items-center text-center px-3">
                                                <div className="w-12 h-12 bg-[#8C6542]/10 text-[#8C6542] dark:text-[#D4A574] rounded-2xl flex items-center justify-center mb-3">
                                                    <Box size={22} />
                                                </div>
                                                <h4 className="font-semibold text-sm mb-1 text-foreground">Expédition Soignée</h4>
                                                <p className="text-xs text-muted-foreground font-light">Livraison sécurisée et suivie</p>
                                            </div>
                                        </div>
                                    </div>
                                </section>

                        </div>
                        )
}
