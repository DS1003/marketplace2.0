"use client"

import { useState, useMemo, useRef } from "react"
import { useRouter } from "next/navigation"
import NextImage from "next/image"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import {
    Star, Heart, ShoppingBag, ArrowLeft, ShieldCheck, Leaf, Globe,
    Truck, CornerDownLeft, ChevronRight, Share2, Plus, Minus, Info, Award,
    MapPin, ArrowRight, Loader2, Sparkles, MessageCircle, Phone, Mail, Check,
    ZoomIn, Eye, Tag, RotateCcw, CheckCircle2, Clock
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { FadeContent } from "@/components/ui/fade-content"
import { getProductReviews, addReview } from "@/lib/actions/reviews"
import { useCart } from "@/providers/cart-provider"
import { toast } from "sonner"
import { formatPrice, cleanCatalogIntro, cn } from "@/lib/utils"
import { toggleWishlist } from "@/lib/actions/wishlist"
import { useSession } from "next-auth/react"

// Botanical Actives Extraction
const BOTANICAL_KEYWORDS: Record<string, { label: string; emoji: string }> = {
    baobab: { label: "Baobab", emoji: "🌿" },
    touloucouna: { label: "Touloucouna", emoji: "🪵" },
    hibiscus: { label: "Hibiscus", emoji: "🌺" },
    karit: { label: "Karité", emoji: "🧈" },
    moringa: { label: "Moringa", emoji: "🍃" },
    sidr: { label: "Sidr", emoji: "🌿" },
    miel: { label: "Miel", emoji: "🍯" },
    caf: { label: "Café", emoji: "☕" },
    saponifi: { label: "Saponifié à froid", emoji: "🧼" },
    sensible: { label: "Peaux sensibles", emoji: "🛡️" },
    clat: { label: "Éclat & Teint", emoji: "✨" },
    hydrat: { label: "Hydratant", emoji: "💧" },
}

// Haute Botanical Passports with Latin Binomials & Authentic Terroir Knowledge
const BOTANICAL_PASSPORTS: Record<string, { latin: string; title: string; origin: string; property: string }> = {
    hibiscus: {
        latin: "Hibiscus Sabdariffa",
        title: "Karkadé & Fleur de Bissap",
        origin: "Casamance & Bassin Fleuri",
        property: "Riche en acides de fruits (AHA), anthocyanes & vitamine C. Décuple la brillance capillaire, fortifie les longueurs et affine le grain de peau."
    },
    moringa: {
        latin: "Moringa Oleifera",
        title: "Arbre d'Or Végétal",
        origin: "Bissary & Vallée du Fleuve",
        property: "46 antioxydants et 90+ micronutriments protecteurs. Bouclier antipollution et régénérateur cellulaire d'exception."
    },
    baobab: {
        latin: "Adansonia Digitata",
        title: "Arbre de Vie Millénaire",
        origin: "Forêts Préservées de Casamance",
        property: "Omégas 3, 6, 9 et provitamine A. Nutrition lipidique profonde, renforce l'élasticité cutanée et restaure la souplesse."
    },
    touloucouna: {
        latin: "Carapa Procera",
        title: "Huile Sacrée Mandingue",
        origin: "Forêts Sauvages de Basse Casamance",
        property: "Limonoïdes amers & acides gras nobles. Apaisant souverain des épidermes réactifs et réparateur cellulaire légendaire."
    },
    karit: {
        latin: "Vitellaria Paradoxa",
        title: "Or Blanc Sauvage",
        origin: "Savanes d'Afrique de l'Ouest",
        property: "Beurre brut pur non raffiné aux insaponifiables protecteurs. Ciment lipidique naturel contre le dessèchement extrême."
    },
    sidr: {
        latin: "Ziziphus Spina-Christi",
        title: "Jujubier Sauvage Ancestral",
        origin: "Terroirs Préservés du Sénégal",
        property: "Saponines végétales adoucissantes et tanins doux. Nettoie sans décaper, gaine la fibre capillaire et apaise le cuir chevelu."
    },
    miel: {
        latin: "Mel Botanicum",
        title: "Nectar de Mangrove Sauvage",
        origin: "Bolongs et Îles de Casamance",
        property: "Humectant naturel biologique aux enzymes réparatrices. Retient l'hydratation au cœur des tissus et confère un toucher soyeux."
    },
    caf: {
        latin: "Coffea Arabica",
        title: "Grain Torréfié Artisanal",
        origin: "Terroirs Caféiers",
        property: "Caféine pure stimulante et antioxydante. Active la microcirculation cutanée, tonifie et défatigue immédiatement les tissus."
    }
}

function parseProductDescription(rawDescription?: string | null) {
    if (!rawDescription) {
        return {
            intro: "Formulation botanique artisanale, confectionnée dans le respect du terroir et des savoir-faire ancestraux du Sénégal.",
            detailedDescription: "",
            ritualSteps: [] as string[],
            specs: [] as { label: string; value: string }[],
            actives: [] as string[],
            activesDetails: [] as { name: string; description?: string }[],
            ingredients: [] as string[],
            benefits: [] as string[],
            provenance: [] as string[]
        }
    }

    const lines = rawDescription.split("\n")
    let currentSection: "intro" | "detailed" | "ritual" | "specs" | "actives" | "ingredients" | "benefits" | "provenance" = "intro"

    const introLines: string[] = []
    const detailedLines: string[] = []
    const ritualLines: string[] = []
    const specsLines: string[] = []
    const activesLines: string[] = []
    const ingredientsLines: string[] = []
    const benefitsLines: string[] = []
    const provenanceLines: string[] = []

    for (const rawLine of lines) {
        const line = rawLine.trim()
        if (!line) continue

        const lower = line.toLowerCase()
        if (lower.includes("[description détaillée]") || lower.includes("[description detaillee]")) {
            currentSection = "detailed"
            continue
        }
        if (lower.includes("[rituel]") || lower.includes("[conseils d'utilisation]") || lower.includes("[conseils d’utilisation]")) {
            currentSection = "ritual"
            continue
        }
        if (lower.includes("[spécifications]") || lower.includes("[specifications]")) {
            currentSection = "specs"
            continue
        }
        if (lower.includes("[actifs botaniques]") || lower.includes("[actifs]")) {
            currentSection = "actives"
            continue
        }
        if (lower.includes("[ingrédients]") || lower.includes("[ingredients]") || lower.includes("[inci]")) {
            currentSection = "ingredients"
            continue
        }
        if (lower.includes("[bienfaits]")) {
            currentSection = "benefits"
            continue
        }
        if (lower.includes("[provenance]")) {
            currentSection = "provenance"
            continue
        }

        if (currentSection === "intro") introLines.push(line)
        else if (currentSection === "detailed") detailedLines.push(line)
        else if (currentSection === "ritual") ritualLines.push(line)
        else if (currentSection === "specs") specsLines.push(line)
        else if (currentSection === "actives") activesLines.push(line)
        else if (currentSection === "ingredients") ingredientsLines.push(line)
        else if (currentSection === "benefits") benefitsLines.push(line)
        else if (currentSection === "provenance") provenanceLines.push(line)
    }

    const specs: { label: string; value: string }[] = []
    specsLines.join(" • ").split("•").forEach(part => {
        const [k, ...v] = part.split(":")
        if (k && v.length > 0) {
            specs.push({ label: k.trim(), value: v.join(":").trim() })
        }
    })

    const activesDetails: { name: string; description?: string }[] = []
    const hasDetailedActives = activesLines.some(l => l.includes(":"))
    if (hasDetailedActives) {
        activesLines.forEach(line => {
            const idx = line.indexOf(":")
            if (idx > -1) {
                activesDetails.push({
                    name: line.slice(0, idx).trim(),
                    description: line.slice(idx + 1).trim()
                })
            } else {
                activesDetails.push({ name: line.trim() })
            }
        })
    }

    const actives = hasDetailedActives
        ? activesDetails.map(a => a.name)
        : activesLines.join(", ").split(",").map(s => s.trim()).filter(Boolean)

    const ingredients = ingredientsLines.join(", ").split(",").map(s => s.trim()).filter(Boolean)
    const benefits = benefitsLines.join(", ").split(",").map(s => s.trim()).filter(Boolean)
    const provenance = provenanceLines.join(" • ").split("•").map(s => s.trim()).filter(Boolean)

    return {
        intro: cleanCatalogIntro(introLines.join(" ").trim()),
        detailedDescription: detailedLines.join(" ").trim(),
        ritualSteps: ritualLines,
        specs,
        actives,
        activesDetails,
        ingredients,
        benefits,
        provenance
    }
}

export default function ProductClient({
    product,
    relatedProducts = [],
    initialReviews = []
}: {
    product: any,
    relatedProducts: any[],
    initialReviews: any[]
}) {
    const router = useRouter()
    const { data: session } = useSession()
    const { addItem } = useCart()

    const [selectedImage, setSelectedImage] = useState(0)
    const [quantity, setQuantity] = useState(1)
    const [isLiked, setIsLiked] = useState(!!product.isWishlisted)
    const [reviews, setReviews] = useState<any[]>(initialReviews)
    const [isZoomOpen, setIsZoomOpen] = useState(false)

    const [newReviewRating, setNewReviewRating] = useState(5)
    const [newReviewComment, setNewReviewComment] = useState("")
    const [submittingReview, setSubmittingReview] = useState(false)
    const [togglingWishlist, setTogglingWishlist] = useState(false)
    const [dossierTab, setDossierTab] = useState<"rituel" | "actifs" | "expedition">("rituel")

    // Parse structured botanical descriptions
    const parsedData = useMemo(() => {
        return parseProductDescription(product.description)
    }, [product.description])

    // Detect tags in product title & cleaned botanical fields (excluding raw provenance notes)
    const detectedTags = useMemo(() => {
        const fullText = [
            product.name || "",
            parsedData.intro || "",
            parsedData.actives.join(" "),
            parsedData.benefits.join(" ")
        ].join(" ").toLowerCase()
        const tags: { id: string; label: string; emoji: string }[] = []
        Object.entries(BOTANICAL_KEYWORDS).forEach(([key, val]) => {
            if (fullText.includes(key)) {
                tags.push({ id: key, ...val })
            }
        })
        return tags
    }, [product.name, parsedData])

    const hasPrice = typeof product.price === "number" && product.price > 0
    const isQuoteOnly = !hasPrice || product.status === "SUSPENDED"

    const isNatureCasamance =
        (product.shop?.name || "").toLowerCase().includes("naturecasamance") ||
        (product.shop?.name || "").toLowerCase().includes("casamance")

    // Comprehensive category and usage profile
    const productProfile = useMemo(() => {
        const text = ((product.name || "") + " " + (product.description || "")).toLowerCase()

        const isHair = text.includes("cheveu") || text.includes("capill") || text.includes("shamp") ||
            text.includes("apres-shamp") || text.includes("après-shamp") || text.includes("démêl") ||
            text.includes("cuir chevelu") || text.includes("masque capillaire")

        const isSoap = text.includes("savon") || text.includes("saponifi") || text.includes("pain de")

        const isOil = text.includes("huile") || text.includes("sérum") || text.includes("serum") ||
            text.includes("élixir") || text.includes("elixir")

        const isButter = text.includes("beurre") || text.includes("karit") || text.includes("baume")

        const isFace = text.includes("visage") || text.includes("teint") || text.includes("rides") ||
            text.includes("anti-âge") || text.includes("anti-age") || text.includes("yeux") || text.includes("lèvres")

        let categoryType: "hair" | "soap" | "oil" | "butter" | "face" | "body" = "body"
        if (isHair) categoryType = "hair"
        else if (isSoap) categoryType = "soap"
        else if (isOil) categoryType = "oil"
        else if (isButter) categoryType = "butter"
        else if (isFace) categoryType = "face"

        return { categoryType, isHair, isSoap, isOil, isButter, isFace }
    }, [product.name, product.description])

    // Fallback botanical specs if description does not contain [spécifications]
    const effectiveSpecs = useMemo(() => {
        if (parsedData.specs.length > 0) return parsedData.specs

        if (productProfile.isHair) {
            return [
                { label: "Rituel d'Usage", value: "1 à 2 fois par semaine sur cheveux mouillés, émulsionner puis rincer" },
                { label: "Texture & Sensation", value: "Mousse fine & onctueuse, rinçage soyeux sans alourdir la fibre" },
                { label: "Origine Botanique", value: isNatureCasamance ? "Terroir de Casamance (Bissary & Ziguinchor)" : "Terroir du Sénégal" },
                { label: "Nature des Cheveux", value: "Tous types de cheveux (secs, texturés, ternes, ondulés ou crépus)" },
                { label: "Charte Végétale", value: "100% végétal, sans sulfates, sans silicones & biodégradable" },
                { label: "Conservation", value: "Flacon à conserver au sec, à l'abri de l'eau stagnante" }
            ]
        }

        if (productProfile.isSoap) {
            return [
                { label: "Rituel d'Usage", value: "Usage quotidien matin et soir pour la toilette du visage et du corps" },
                { label: "Texture & Sensation", value: "Pain surgras, mousse dense et onctueuse au toucher soyeux" },
                { label: "Origine Botanique", value: isNatureCasamance ? "Terroir de Casamance (Bissary & Ziguinchor)" : "Terroir du Sénégal" },
                { label: "Type d'Épiderme", value: "Toutes peaux, y compris les plus sensibles, réactives et délicates" },
                { label: "Charte Végétale", value: "Saponifié à froid, glycérine naturelle préservée, 100% pur végétal" },
                { label: "Conservation", value: "Sur un porte-savon ajouré au sec pour préserver sa durabilité" }
            ]
        }

        if (productProfile.isOil) {
            return [
                { label: "Rituel d'Usage", value: "3 à 5 gouttes matin & soir sur peau nettoyée et légèrement humide" },
                { label: "Texture & Sensation", value: "Huile satinée précieuse, fini soyeux sec et non comédogène" },
                { label: "Origine Botanique", value: isNatureCasamance ? "Terroir de Casamance (Bissary & Ziguinchor)" : "Terroir du Sénégal" },
                { label: "Cible & Épiderme", value: "Peaux en quête d'éclat, fatiguées, matures ou déshydratées" },
                { label: "Charte Végétale", value: "100% pure et vierge, première pression à froid sans solvant" },
                { label: "Conservation", value: "Flacon opaque au sec, à l'abri de la lumière et de la chaleur" }
            ]
        }

        if (productProfile.isButter) {
            return [
                { label: "Rituel d'Usage", value: "Faire fondre une noisette au creux des mains avant massage doux" },
                { label: "Texture & Sensation", value: "Baume fondant ultra-généreux, nutrition intense et réconfortante" },
                { label: "Origine Botanique", value: isNatureCasamance ? "Terroir de Casamance (Bissary & Ziguinchor)" : "Terroir du Sénégal" },
                { label: "Cible & Épiderme", value: "Zones très sèches, coudes, talons, pointes sèches et lèvres" },
                { label: "Charte Végétale", value: "Beurre brut pur non raffiné, cueillette sauvage équitable" },
                { label: "Conservation", value: "Au frais et au sec pour préserver son onctuosité naturelle" }
            ]
        }

        return [
            { label: "Rituel d'Usage", value: "Application quotidienne matin et soir sur les zones ciblées" },
            { label: "Texture & Sensation", value: "Émulsion fine et soyeuse, pénétration rapide sans film gras" },
            { label: "Origine Botanique", value: isNatureCasamance ? "Terroir de Casamance (Bissary & Ziguinchor)" : "Terroir du Sénégal" },
            { label: "Type d'Épiderme", value: "Tous types de peaux, particulièrement exigeantes ou sensibles" },
            { label: "Charte Végétale", value: "100% végétal, cueillette raisonnée sans additifs de synthèse" },
            { label: "Conservation", value: "Au sec, à l'abri des variations thermiques et de l'humidité" }
        ]
    }, [parsedData.specs, productProfile, isNatureCasamance])

    // Fallback benefits if description does not contain [bienfaits]
    const effectiveBenefits = useMemo(() => {
        if (parsedData.benefits.length > 0) return parsedData.benefits

        if (productProfile.isHair) {
            return [
                "Fortifie la fibre capillaire de la racine jusqu'aux pointes",
                "Décuple la brillance naturelle et ravive la vitalité des mèches",
                "Stimule et purifie le cuir chevelu en douceur sans décaper",
                "Garantie pureté absolue : sans sulfates, silicones ni tensioactifs synthétiques"
            ]
        }

        if (productProfile.isSoap) {
            return [
                "Nettoie l'épiderme en douceur sans altérer le film hydrolipidique",
                "Nourrit intensément grâce à la glycérine native issue de la saponification à froid",
                "Apaise instantanément les sensations de tiraillement et d'inconfort",
                "Formule biodégradable éco-conçue, bienfaisante pour la peau et la nature"
            ]
        }

        if (productProfile.isOil) {
            return [
                "Régénère le ciment lipidique et restaure la souplesse épidermique",
                "Illumine le teint d'un éclat satiné naturel sans film occlusif",
                "Protège activement contre le stress oxydatif et les agressions extérieures",
                "Pénétration soyeuse en parfaite affinité biomimétique avec la peau"
            ]
        }

        if (productProfile.isButter) {
            return [
                "Répare en profondeur les zones asséchées et agressées",
                "Forme un bouclier lipidique protecteur contre les intempéries",
                "Adoucit et assouplit durablement les peaux les plus rêches",
                "Soin universel réconfortant pour toute la famille"
            ]
        }

        return [
            "Nourrit en profondeur et renforce la barrière cutanée naturelle",
            "Illumine le teint et affine visiblement la texture de peau",
            "Apaise les sensations d'inconfort et préserve la jeunesse cellulaire",
            "Formulation pure garantie sans sulfates, parabènes ni dérivés pétrochimiques"
        ]
    }, [parsedData.benefits, productProfile])

    // Tailored Application Ritual for Accordion
    const applicationRitual = useMemo(() => {
        if (productProfile.isHair) {
            return "Mouiller abondamment la chevelure à l'eau tiède. Prélever une quantité adaptée et émulsionner délicatement du bout des doigts sur l'ensemble du cuir chevelu. Masser par mouvements circulaires pendant 2 minutes pour stimuler la microcirculation et l'oxygénation des follicules, puis étirer la mousse sur les longueurs. Rincer abondamment à l'eau fraîche pour refermer les écailles et décupler la brillance naturelle."
        }
        if (productProfile.isSoap) {
            return "Faire mousser le pain surgras entre les mains avec de l'eau tiède jusqu'à formation d'une crème onctueuse. Appliquer délicatement sur le visage et le corps par caresses circulaires. Rincer abondamment à l'eau claire, puis déposer le savon sur un porte-savon ajouré pour lui permettre de sécher entre chaque rituel."
        }
        if (productProfile.isOil) {
            return "Chauffer 3 à 4 gouttes au creux des paumes préalablement réchauffées. Appliquer par légers effleurages ascendants sur le visage, le cou et le décolleté préalablement tonifiés par une eau florale. Peut également s'appliquer en bain d'huile sur les longueurs et pointes des cheveux avant le shampooing."
        }
        if (productProfile.isButter) {
            return "Prélever une petite noisette de baume et la faire fondre entre les mains pour la liquéfier en huile précieuse. Masser délicatement sur les zones sèches du corps, du visage ou sur les pointes de cheveux jusqu'à absorption complète."
        }
        return "Appliquer délicatement sur une peau préalablement nettoyée avec une eau florale ou un savon saponifié à froid. Masser par mouvements circulaires ascendants pour favoriser la pénétration des actifs précieux et stimuler la microcirculation."
    }, [productProfile])

    // Fallback actives
    const effectiveActives = useMemo(() => {
        if (parsedData.actives.length > 0) return parsedData.actives
        if (detectedTags.length > 0) return detectedTags.map(t => `${t.emoji} ${t.label}`)
        return ["Extrait botanique pur", "Huiles précieuses du Sénégal", "Actifs antioxydants naturels"]
    }, [parsedData.actives, detectedTags])

    // 3 concise horizontal advantages for the hero preview
    const topAdvantages = useMemo(() => {
        if (parsedData.benefits.length >= 3) {
            return parsedData.benefits.slice(0, 3).map((b) =>
                b.charAt(0).toUpperCase() + b.slice(1)
            )
        }
        if (productProfile.isHair) {
            return ["Fortifie la fibre", "Brillance naturelle", "Sans sulfates"]
        }
        if (productProfile.isSoap) {
            return ["Saponifié à froid", "Surgras nourrissant", "Peaux sensibles"]
        }
        if (productProfile.isOil) {
            return ["1ère pression à froid", "Fini soyeux sec", "Régénérant pur"]
        }
        if (productProfile.isButter) {
            return ["Nutrition intense", "Texture fondante", "Beurre brut pur"]
        }
        return ["100% Botanique", "Haute tolérance", "Actifs de Casamance"]
    }, [parsedData.benefits, productProfile])

    const handleAddToCart = () => {
        if (!product) return

        if (isQuoteOnly) {
            toast.info("Tarification sur devis : contactez directement la maison via WhatsApp.", {
                description: `Référence : ${product.name}`
            })
            return
        }

        for (let i = 0; i < quantity; i++) {
            addItem({
                id: product.id.toString(),
                name: product.name,
                price: Number(product.price),
                image: product.images?.[0] || "",
                seller: product.shop?.name || "Boutique Artisanale",
                organic: true
            })
        }

        toast.success(`${quantity} ${product.name} ajouté à votre rituel.`, {
            action: {
                label: "Voir le panier",
                onClick: () => router.push("/cart")
            }
        })
    }

    const handleToggleWishlist = async () => {
        if (!session) {
            toast.error("Veuillez vous connecter pour enregistrer vos favoris.")
            router.push("/account")
            return
        }

        if (!product || togglingWishlist) return

        setTogglingWishlist(true)
        try {
            const res = await toggleWishlist(product.id)
            if (res.success) {
                setIsLiked(!!res.isWishlisted)
                toast.success(res.isWishlisted ? "Ajouté à vos rituels favoris" : "Retiré des favoris")
            } else {
                toast.error(res.error)
            }
        } catch {
            toast.error("Une erreur est survenue")
        } finally {
            setTogglingWishlist(false)
        }
    }

    const handleShare = async () => {
        if (navigator.share) {
            try {
                await navigator.share({
                    title: `${product.name} | Moomel`,
                    text: `Découvrez ce rituel botanique : ${product.name}`,
                    url: window.location.href,
                })
            } catch {
                // Ignore cancel
            }
        } else {
            navigator.clipboard.writeText(window.location.href)
            toast.success("Lien copié dans le presse-papier !")
        }
    }

    const reviewsCount = reviews.length
    const rating = reviewsCount > 0
        ? (reviews.reduce((acc, curr) => acc + curr.rating, 0) / reviewsCount).toFixed(1)
        : "5.0"

    const whatsappMessage = encodeURIComponent(
        `Bonjour Moomel, je souhaite commander / recevoir un devis officiel pour le soin NatureCasamance : ${product.name} (Réf: ${product.id}).`
    )

    return (
        <div className="min-h-dvh bg-[#FDFBF7] text-[#2D241E] selection:bg-amber-100 selection:text-amber-900">

                <div className="pt-22 pb-24 sm:pt-24 lg:pt-[92px] xl:pt-24 lg:pb-24 px-4 sm:px-6 lg:px-8 max-w-[1440px] mx-auto">

                    {/* 1️⃣ Fil d'Ariane */}
                    <nav
                        aria-label="Fil d'Ariane"
                        className="flex items-center gap-1.5 sm:gap-2 mb-4 lg:mb-5 text-xs text-[#7A6452] overflow-x-auto whitespace-nowrap hide-scrollbar no-scrollbar"
                    >
                        <Link href="/" className="hover:text-[#2D241E] transition-colors py-1">
                            Accueil
                        </Link>
                        <ChevronRight className="w-3.5 h-3.5 text-[#CBBBA4] shrink-0" />
                        <Link href="/marketplace" className="hover:text-[#2D241E] transition-colors py-1">
                            La Boutique
                        </Link>
                        {product.category?.name && (
                            <>
                                <ChevronRight className="w-3.5 h-3.5 text-[#CBBBA4] shrink-0" />
                                <Link
                                    href={`/marketplace?category=${encodeURIComponent(product.category.name)}`}
                                    className="hover:text-[#2D241E] transition-colors py-1"
                                >
                                    {product.category.name}
                                </Link>
                            </>
                        )}
                        <ChevronRight className="w-3.5 h-3.5 text-[#CBBBA4] shrink-0" />
                        <span className="text-[#2D241E] font-semibold truncate max-w-[180px] sm:max-w-[320px]">
                            {product.name}
                        </span>
                    </nav>

                    {/* 2️⃣ Main Product Showcase (Mobile-First & 13" Laptop Optimized 2-column layout) */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 xl:gap-14 items-start">

                        {/* 📸 Left Column: Packaging & Product Visual Gallery */}
                            <div className="lg:col-span-6 xl:col-span-6 space-y-3 lg:sticky lg:top-22 lg:self-start [--media-w:min(100%,440px)] lg:[--media-w:min(100%,calc((100dvh-8.5rem)*0.76))]">

                                <motion.div
                                    initial={{ opacity: 0, scale: 0.98 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ duration: 0.4 }}
                                    className="relative aspect-[4/5] w-full max-w-[var(--media-w)] rounded-[1.75rem] sm:rounded-[2.5rem] overflow-hidden bg-[#FAF8F5] border border-[#E8DFC9] shadow-md shadow-[#2D241E]/5 group mx-auto"
                                >
                                    <AnimatePresence mode="wait">
                                        <motion.div
                                            key={selectedImage}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            transition={{ duration: 0.3 }}
                                            className="w-full h-full cursor-zoom-in focus-visible:outline-none"
                                            role="button"
                                            tabIndex={0}
                                            aria-label={`Agrandir le visuel de ${product.name}`}
                                            onClick={() => setIsZoomOpen(true)}
                                            onKeyDown={(e) => {
                                                if (e.key === "Enter" || e.key === " ") {
                                                    e.preventDefault()
                                                    setIsZoomOpen(true)
                                                }
                                            }}
                                        >
                                            {product.images && product.images.length > 0 && product.images[selectedImage] ? (
                                                <NextImage
                                                    src={product.images[selectedImage]}
                                                    alt={product.name}
                                                    fill
                                                    priority
                                                    className="object-cover object-center"
                                                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 520px, 45vw"
                                                />
                                            ) : (
                                                /* Signature Botanical Apothecary Presentation Box */
                                                <div className="w-full h-full relative overflow-hidden bg-gradient-to-b from-[#FAF8F5] via-[#F4EFEA] to-[#EAE2D5] text-[#2D241E] flex flex-col justify-between p-6 sm:p-10 text-center select-none">
                                                    {/* Inset Gold Filigree Border */}
                                                    <div className="absolute inset-3 sm:inset-5 border border-[#D9CDBA]/80 rounded-2xl sm:rounded-3xl pointer-events-none" />
                                                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(212,175,55,0.18),transparent_65%)] pointer-events-none" />

                                                    {/* Header Seal */}
                                                    <div className="relative z-10 flex items-center justify-between w-full">
                                                        <span className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.25em] text-[#7A6452]">
                                                            {product.category?.name || "Soin Botanique"}
                                                        </span>
                                                        <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-bold text-emerald-900 bg-emerald-100/90 border border-emerald-300/40 px-3 py-1 rounded-full shadow-2xs">
                                                            <Leaf className="w-3 h-3 text-emerald-600" /> 100% Bio & Éthique
                                                        </span>
                                                    </div>

                                                    {/* Center Medallion with official floral logo */}
                                                    <div className="relative z-10 flex flex-col items-center justify-center my-auto py-4">
                                                        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-white shadow-xl border-2 border-[#D4AF37]/60 flex items-center justify-center mb-3 sm:mb-4 p-3.5 sm:p-4 overflow-hidden group-hover:scale-105 transition-transform duration-500">
                                                            {isNatureCasamance ? (
                                                                <NextImage
                                                                    src="/images/naturecasamance-logo.png"
                                                                    alt="NatureCasamance"
                                                                    width={72}
                                                                    height={72}
                                                                    className="object-contain"
                                                                />
                                                            ) : (
                                                                <Leaf className="w-10 h-10 text-[#9E653A]" />
                                                            )}
                                                        </div>

                                                        <span className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.3em] font-serif text-[#5C4533] mb-2">
                                                            {product.shop?.name || "NatureCasamance"}
                                                        </span>

                                                        <p className="text-lg sm:text-2xl md:text-3xl font-bold font-serif max-w-sm leading-snug text-[#2D241E] px-2">
                                                            {product.name}
                                                        </p>
                                                    </div>

                                                    {/* Footer Seal */}
                                                    <div className="relative z-10 pt-3 border-t border-[#D9CDBA]/50 flex items-center justify-between text-[10px] sm:text-xs text-[#7A6452]">
                                                        <span className="italic font-light">Collection Botanique 2026-2027</span>
                                                        <span className="font-semibold tracking-wider uppercase text-[9px] sm:text-[10px] text-amber-900 bg-amber-500/15 border border-amber-600/20 px-2.5 py-0.5 rounded-full">
                                                            {isNatureCasamance ? "Casamance • Ziguinchor & Bissary" : "Sénégal"}
                                                        </span>
                                                    </div>
                                                </div>
                                            )}
                                        </motion.div>
                                    </AnimatePresence>

                                    {/* Floating Top Badges */}
                                    <div className="absolute top-4 left-4 z-20 flex flex-col gap-1.5 pointer-events-none">
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 backdrop-blur-md text-[11px] font-bold text-emerald-800 shadow-xs border border-emerald-200">
                                            <Leaf className="w-3 h-3 text-emerald-600" /> 100% Qualité Rituel
                                        </span>
                                        {isQuoteOnly && (
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-950/90 text-amber-100 backdrop-blur-md text-[11px] font-semibold shadow-xs">
                                                <Sparkles className="w-3 h-3 text-amber-400" /> Édition 2026-2027
                                            </span>
                                        )}
                                    </div>

                                    {/* Top Right Wishlist & Zoom Actions (44x44 touch targets) */}
                                    <div className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 z-20 flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setIsZoomOpen(true)}
                                            className="w-11 h-11 rounded-full bg-white/92 backdrop-blur-md flex items-center justify-center text-stone-600 hover:text-[#2D241E] hover:bg-white shadow-xs transition-all cursor-pointer"
                                            title="Agrandir l'écrin"
                                            aria-label="Agrandir la photo du produit"
                                        >
                                            <ZoomIn className="w-4 h-4" />
                                        </button>
                                        <button
                                            type="button"
                                            disabled={togglingWishlist}
                                            onClick={handleToggleWishlist}
                                            className="w-11 h-11 rounded-full bg-white/92 backdrop-blur-md flex items-center justify-center text-stone-500 hover:text-red-500 hover:bg-white shadow-xs transition-all cursor-pointer"
                                            title={isLiked ? "Retirer des favoris" : "Ajouter aux favoris"}
                                            aria-label={isLiked ? "Retirer des favoris" : "Ajouter aux favoris"}
                                        >
                                            <Heart className={cn("w-4 h-4 transition-transform active:scale-125", isLiked && "fill-red-500 text-red-500")} />
                                        </button>
                                    </div>
                                </motion.div>

                                {/* Thumbnails Row (if multiple images) */}
                                {product.images && product.images.length > 1 && (
                                    <div className="flex gap-3 overflow-x-auto pb-2 hide-scrollbar no-scrollbar w-full max-w-[var(--media-w)] mx-auto">
                                        {product.images.map((img: string, idx: number) => (
                                            <button
                                                key={idx}
                                                type="button"
                                                aria-label={`Voir la photo ${idx + 1}`}
                                                aria-pressed={selectedImage === idx}
                                                onClick={() => setSelectedImage(idx)}
                                                className={cn(
                                                    "relative w-16 sm:w-20 aspect-[4/5] rounded-2xl overflow-hidden shrink-0 border transition-all duration-300 cursor-pointer",
                                                    selectedImage === idx
                                                        ? "border-[#2D241E] ring-2 ring-[#2D241E]/20 scale-95"
                                                        : "border-[#E8DFC9] opacity-70 hover:opacity-100"
                                                )}
                                            >
                                                <NextImage src={img} alt={`${product.name} vue ${idx + 1}`} fill className="object-cover" sizes="80px" />
                                            </button>
                                        ))}
                                    </div>
                                )}

                            </div>

                            {/* 🌿 Right Column: Nom -> Courte description -> Notes (étoiles) -> Badges (actifs) -> Prix & CTA */}
                            <div className="lg:col-span-6 xl:col-span-6 flex flex-col justify-start">
                                <FadeContent blur={true} duration={0.5} className="space-y-3.5 lg:space-y-4 xl:space-y-5">

                                    {/* Maison */}
                                    <div>
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100/80 border border-amber-300/60 text-[10px] sm:text-xs font-bold text-amber-950 uppercase tracking-[0.14em] sm:tracking-[0.18em]">
                                            <Sparkles className="w-3 h-3 text-amber-700 shrink-0" />
                                            <span>{isNatureCasamance ? "NatureCasamance" : (product.shop?.name || "Boutique Officielle")}</span>
                                        </span>
                                    </div>

                                    {/* 1. Nom */}
                                    <h1 className="text-[clamp(1.65rem,2vw+0.8rem,2.65rem)] font-bold tracking-tight text-[#2D241E] font-serif leading-[1.14] text-balance">
                                        {product.name}
                                    </h1>

                                    {/* 2. Courte description */}
                                    {parsedData.intro && (
                                        <p className="text-base sm:text-[17px] text-[#5C493C] font-normal leading-relaxed">
                                            {parsedData.intro}
                                        </p>
                                    )}

                                    {/* 3. Les notes (étoiles) */}
                                    <div>
                                        <a
                                            href="#avis-clients"
                                            className="inline-flex items-center gap-2 group w-fit py-0.5 cursor-pointer"
                                        >
                                            <div className="flex items-center gap-0.5" aria-hidden="true">
                                                {[1, 2, 3, 4, 5].map((star) => (
                                                    <Star
                                                        key={star}
                                                        className={cn(
                                                            "w-4 h-4 transition-colors",
                                                            reviewsCount > 0 && star <= Math.round(Number(rating))
                                                                ? "fill-amber-500 text-amber-500"
                                                                : "fill-amber-100/70 text-amber-500/80"
                                                        )}
                                                    />
                                                ))}
                                            </div>
                                            {reviewsCount > 0 ? (
                                                <span className="text-xs sm:text-sm font-bold text-[#2D241E]">
                                                    {rating}{" "}
                                                    <span className="font-normal text-muted-foreground group-hover:text-[#2D241E] transition-colors">
                                                        ({reviewsCount} avis)
                                                    </span>
                                                </span>
                                            ) : (
                                                <span className="text-xs font-semibold text-[#8C6542] group-hover:text-[#2D241E] transition-colors underline underline-offset-4 decoration-[#E8DFC9]">
                                                    Donner le 1er avis
                                                </span>
                                            )}
                                        </a>
                                    </div>

                                    {/* 4. Les badges (actifs / avantages) */}
                                    <div className="flex flex-wrap items-center gap-2.5">
                                        {(parsedData.benefits.length >= 3
                                            ? parsedData.benefits.slice(0, 3).map((b, idx) => ({
                                                key: `benefit-${idx}`,
                                                label: b.charAt(0).toUpperCase() + b.slice(1),
                                                emoji: idx === 0 ? "🌿" : idx === 1 ? "✨" : "🛡️"
                                            }))
                                            : detectedTags.length > 0
                                                ? detectedTags.slice(0, 4).map((t) => ({ key: t.id, label: t.label, emoji: t.emoji }))
                                                : topAdvantages.slice(0, 3).map((adv, idx) => ({
                                                    key: `adv-${idx}`,
                                                    label: adv,
                                                    emoji: idx === 0 ? "🌿" : idx === 1 ? "✨" : "💧"
                                                }))
                                        ).map((badge) => (
                                            <span
                                                key={badge.key}
                                                className="inline-flex items-center gap-2.5 px-5 py-2 rounded-full bg-[#F5EFE4] border border-[#E8DFC9] text-sm sm:text-[15px] font-medium text-[#2D241E]"
                                            >
                                                {badge.emoji && <span aria-hidden="true" className="text-lg leading-none">{badge.emoji}</span>}
                                                <span>{badge.label}</span>
                                            </span>
                                        ))}
                                    </div>

                                    {/* 5. Zone Prix & CTA */}
                                    <div className="p-4 sm:p-5 xl:p-6 rounded-3xl bg-white border border-[#E8DFC9] shadow-xs space-y-3.5 xl:space-y-4">
                                        <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 xl:pb-4 border-b border-[#E8DFC9]/70">
                                            <div>
                                                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-0.5">
                                                    {hasPrice ? "Prix du soin" : "Tarification"}
                                                </span>
                                                <div className="text-3xl sm:text-4xl xl:text-5xl font-bold font-serif text-[#2D241E] tracking-tight whitespace-nowrap">
                                                    {hasPrice ? formatPrice(product.price) : "Sur devis"}
                                                </div>
                                            </div>

                                            {isQuoteOnly ? (
                                                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold text-amber-900 bg-amber-50 border border-amber-300">
                                                    <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" /> Collection 2026-2027
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold text-emerald-900 bg-emerald-50 border border-emerald-300">
                                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> {product.stock > 0 ? "En stock" : "Disponible"}
                                                </span>
                                            )}
                                        </div>
                                        {isQuoteOnly ? (
                                            <div className="space-y-3">
                                                <p className="text-xs text-muted-foreground font-light leading-relaxed">
                                                    {isNatureCasamance
                                                        ? "Ce soin est distribué en direct par notre boutique officielle pour NatureCasamance. Toutes les commandes et devis sont gérés sur WhatsApp (+221 77 386 43 01) avec garantie d'authenticité."
                                                        : "Ce soin est issu de notre collection officielle 2026-2027. Les tarifs sont personnalisés pour particuliers, instituts de beauté et professionnels."}
                                                </p>

                                                <div className="grid grid-cols-[1fr_auto] sm:flex sm:flex-wrap gap-2.5">
                                                    <a
                                                        href={`https://wa.me/221773864301?text=${whatsappMessage}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="col-span-2 sm:flex-1 min-w-[200px]"
                                                    >
                                                        <Button className="w-full h-12 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white font-bold text-xs gap-2 shadow-md cursor-pointer transition-all px-5">
                                                            <MessageCircle className="w-4 h-4 shrink-0" />
                                                            <span>Demander un devis WhatsApp</span>
                                                        </Button>
                                                    </a>

                                                    <a
                                                        href={`mailto:naturecasamance@gmail.com?subject=Demande%20de%20devis%20-%20${encodeURIComponent(product.name)}`}
                                                        className="flex-1 sm:flex-initial"
                                                    >
                                                        <Button
                                                            variant="outline"
                                                            className="w-full sm:w-auto h-12 rounded-full border-[#E8DFC9] hover:bg-[#FDFBF7] text-xs font-semibold px-4 cursor-pointer gap-2"
                                                        >
                                                            <Mail className="w-4 h-4 text-primary shrink-0" /> Par email
                                                        </Button>
                                                    </a>

                                                    <Button
                                                        variant="outline"
                                                        size="icon"
                                                        onClick={handleShare}
                                                        className="w-12 h-12 rounded-full border-[#E8DFC9] hover:bg-[#FDFBF7] cursor-pointer shrink-0"
                                                        title="Partager ce soin"
                                                        aria-label="Partager ce soin"
                                                    >
                                                        <Share2 className="w-4 h-4 text-[#2D241E]" />
                                                    </Button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="space-y-4">
                                                <div className="flex flex-wrap items-center justify-between gap-3">
                                                    <div className="flex items-center border border-[#E8DFC9] rounded-full p-1 bg-[#FDFBF7]">
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            aria-label="Diminuer la quantité"
                                                            className="rounded-full w-10 h-10 hover:bg-white text-[#2D241E] cursor-pointer"
                                                            onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                                            disabled={quantity <= 1}
                                                        >
                                                            <Minus className="w-3.5 h-3.5" />
                                                        </Button>
                                                        <span className="w-10 text-center font-bold text-sm">{quantity}</span>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            aria-label="Augmenter la quantité"
                                                            className="rounded-full w-10 h-10 hover:bg-white text-[#2D241E] cursor-pointer"
                                                            onClick={() => setQuantity(quantity + 1)}
                                                            disabled={product.stock > 0 && quantity >= product.stock}
                                                        >
                                                            <Plus className="w-3.5 h-3.5" />
                                                        </Button>
                                                    </div>

                                                    <div className="text-right">
                                                        <span className="text-[10px] text-muted-foreground uppercase font-bold block">Sous-total</span>
                                                        <span className="text-xl sm:text-2xl font-bold text-[#2D241E] font-serif whitespace-nowrap">
                                                            {formatPrice(Number(product.price) * quantity)}
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="flex gap-2.5">
                                                    <Button
                                                        onClick={handleAddToCart}
                                                        className="flex-1 h-12 rounded-full bg-[#2D241E] hover:bg-primary text-white text-xs sm:text-sm font-bold gap-2 shadow-md cursor-pointer transition-all px-5"
                                                    >
                                                        <ShoppingBag className="w-4 h-4 shrink-0" />
                                                        <span>Ajouter au panier</span>
                                                    </Button>

                                                    <Button
                                                        variant="outline"
                                                        size="icon"
                                                        onClick={handleShare}
                                                        className="w-12 h-12 rounded-full border-[#E8DFC9] hover:bg-[#FDFBF7] cursor-pointer shrink-0"
                                                        title="Partager ce soin"
                                                        aria-label="Partager ce soin"
                                                    >
                                                        <Share2 className="w-4 h-4 text-[#2D241E]" />
                                                    </Button>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* 6. Garanties (promesses de la marque) */}
                                        <div className="p-2 lg:p-2.5 xl:p-3 rounded-3xl bg-white/60 border border-[#E8DFC9]">
                                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                                        <div className="flex items-center gap-2 xl:gap-2.5 px-2.5 xl:px-3 py-2 xl:py-2.5 rounded-2xl bg-[#FDFBF7] border border-[#E8DFC9]/80">
                                                            <div className="w-7 h-7 xl:w-8 xl:h-8 rounded-full bg-emerald-500/12 text-emerald-800 flex items-center justify-center shrink-0">
                                                                <Leaf className="w-3.5 h-3.5" />
                                                            </div>
                                                            <div className="min-w-0">
                                                                    <p className="text-[9.5px] xl:text-[10px] font-bold uppercase tracking-wider text-[#2D241E] leading-tight">
                                                                        Cosmétiques naturels
                                                                    </p>
                                                                        <p className="text-[10.5px] xl:text-[11px] text-[#6B5B4E] mt-0.5 leading-snug">
                                                                            100% végétal pur
                                                                        </p>
                                                                    </div>
                                                            </div>

                                                                    <div className="flex items-center gap-2 xl:gap-2.5 px-2.5 xl:px-3 py-2 xl:py-2.5 rounded-2xl bg-[#FDFBF7] border border-[#E8DFC9]/80">
                                                                        <div className="w-7 h-7 xl:w-8 xl:h-8 rounded-full bg-[#8C6542]/12 text-[#8C6542] flex items-center justify-center shrink-0">
                                                                            <Award className="w-3.5 h-3.5" />
                                                                        </div>
                                                                        <div className="min-w-0">
                                                                                <p className="text-[9.5px] xl:text-[10px] font-bold uppercase tracking-wider text-[#2D241E] leading-tight">
                                                                                    Made in Senegal
                                                                                </p>
                                                                                    <p className="text-[10.5px] xl:text-[11px] text-[#6B5B4E] mt-0.5 leading-snug">
                                                                                        Savoir-faire local
                                                                                    </p>
                                                                                </div>
                                                                        </div>

                                                                                <div className="flex items-center gap-2 xl:gap-2.5 px-2.5 xl:px-3 py-2 xl:py-2.5 rounded-2xl bg-[#FDFBF7] border border-[#E8DFC9]/80">
                                                                                    <div className="w-7 h-7 xl:w-8 xl:h-8 rounded-full bg-amber-500/12 text-amber-900 flex items-center justify-center shrink-0">
                                                                                        <MapPin className="w-3.5 h-3.5" />
                                                                                    </div>
                                                                                    <div className="min-w-0">
                                                                                            <p className="text-[9.5px] xl:text-[10px] font-bold uppercase tracking-wider text-[#2D241E] leading-tight">
                                                                                                Terroir Casamance
                                                                                            </p>
                                                                                                <p className="text-[10.5px] xl:text-[11px] text-[#6B5B4E] mt-0.5 leading-snug">
                                                                                                    Ferme de Bissary
                                                                                                </p>
                                                                                            </div>
                                                                                    </div>
                                                                                </div>
                                                                            </div>

                                                                        </FadeContent>
                                                                    </div>
                                                                </div>

                                                                {/* 2️⃣ Partie d'informations complémentaires */}
                                                                <section aria-label="Informations complémentaires" className="mt-12 md:mt-16 pt-10 md:pt-12 border-t border-[#E8DFC9]/70 space-y-6">
                                                                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                                                                        <div>
                                                                            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#8C6542] block mb-1">
                                                                                Dossier Apothicaire
                                                                            </span>
                                                                            <h2 className="text-2xl sm:text-3xl font-bold font-serif text-[#2D241E]">
                                                                                Informations complémentaires
                                                                            </h2>
                                                                        </div>
                                                                    </div>

                                                                    {/* 3 Interactive Tabs: Rituel / Actifs / Expédition */}
                                                                    <div
                                                                        role="tablist"
                                                                        aria-label="Informations complémentaires"
                                                                        className="w-full grid grid-cols-1 min-[360px]:grid-cols-3 gap-1.5 p-1.5 bg-[#FAF8F5] rounded-2xl sm:rounded-full border border-[#E8DFC9]"
                                                                    >
                                                                        <button
                                                                            type="button"
                                                                            role="tab"
                                                                            aria-selected={dossierTab === "rituel"}
                                                                            onClick={() => setDossierTab("rituel")}
                                                                            className={cn(
                                                                                "min-h-11 px-3 rounded-xl sm:rounded-full text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2",
                                                                                dossierTab === "rituel" ? "bg-[#2D241E] text-white shadow-xs" : "text-[#7A6452] hover:text-[#2D241E] hover:bg-white/80"
                                                                            )}
                                                                        >
                                                                            <Sparkles className="w-3.5 h-3.5 shrink-0" />
                                                                            <span>Rituel</span>
                                                                        </button>
                                                                        <button
                                                                            type="button"
                                                                            role="tab"
                                                                            aria-selected={dossierTab === "actifs"}
                                                                            onClick={() => setDossierTab("actifs")}
                                                                            className={cn(
                                                                                "min-h-11 px-3 rounded-xl sm:rounded-full text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2",
                                                                                dossierTab === "actifs" ? "bg-[#2D241E] text-white shadow-xs" : "text-[#7A6452] hover:text-[#2D241E] hover:bg-white/80"
                                                                            )}
                                                                        >
                                                                            <Leaf className="w-3.5 h-3.5 shrink-0" />
                                                                            <span>Actifs</span>
                                                                        </button>
                                                                        <button
                                                                            type="button"
                                                                            role="tab"
                                                                            aria-selected={dossierTab === "expedition"}
                                                                            onClick={() => setDossierTab("expedition")}
                                                                            className={cn(
                                                                                "min-h-11 px-3 rounded-xl sm:rounded-full text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2",
                                                                                dossierTab === "expedition" ? "bg-[#2D241E] text-white shadow-xs" : "text-[#7A6452] hover:text-[#2D241E] hover:bg-white/80"
                                                                            )}
                                                                        >
                                                                            <Truck className="w-3.5 h-3.5 shrink-0" />
                                                                            <span>Expédition</span>
                                                                        </button>
                                                                    </div>

                                                                    {/* Tab Panel Content */}
                                                                    <div role="tabpanel" className="bg-white rounded-3xl border border-[#E8DFC9] p-5 sm:p-8 shadow-xs">
                                                                        <AnimatePresence mode="wait">
                                                                            {dossierTab === "rituel" && (
                                                                                <motion.div
                                                                                    key="rituel"
                                                                                    initial={{ opacity: 0, y: 6 }}
                                                                                    animate={{ opacity: 1, y: 0 }}
                                                                                    exit={{ opacity: 0, y: -6 }}
                                                                                    transition={{ duration: 0.2 }}
                                                                                    className="space-y-5"
                                                                                >
                                                                                    <div className="flex items-center justify-between border-b border-[#E8DFC9]/60 pb-3">
                                                                                        <div className="flex items-center gap-2 text-[#8C6542]">
                                                                                            <Sparkles className="w-4 h-4 text-amber-600" />
                                                                                            <span className="text-[11px] font-bold uppercase tracking-[0.22em]">
                                                                                                Conseils d&apos;utilisation &amp; Gestuelle
                                                                                            </span>
                                                                                        </div>
                                                                                        <span className="text-[10px] text-amber-900 bg-amber-50 border border-amber-300 px-2.5 py-0.5 rounded-full font-bold">
                                                                                            Rituel Maison
                                                                                        </span>
                                                                                    </div>

                                                                                    <div className="flex flex-col items-center justify-center text-center gap-2.5 py-2">
                                                                                        <div className="relative w-16 h-16 sm:w-20 sm:h-20">
                                                                                            <NextImage
                                                                                                src={
                                                                                                    isNatureCasamance
                                                                                                        ? "/images/naturecasamance-logo.png"
                                                                                                        : (product.shop?.image || "/images/logo.png")
                                                                                                }
                                                                                                alt={isNatureCasamance ? "Logo NatureCasamance" : (product.shop?.name || "Logo Moomel")}
                                                                                                fill
                                                                                                className="object-contain"
                                                                                                sizes="80px"
                                                                                            />
                                                                                        </div>
                                                                                        <h3 className="text-lg sm:text-xl font-bold font-serif text-[#2D241E]">
                                                                                            {isNatureCasamance ? "NatureCasamance" : (product.shop?.name || "Moomel")}
                                                                                        </h3>
                                                                                    </div>

                                                                                    {parsedData.detailedDescription && (
                                                                                        <div className="p-5 rounded-2xl bg-[#FAF8F5] border border-[#E8DFC9] space-y-2">
                                                                                            <h3 className="text-xs font-bold uppercase tracking-wider text-[#2D241E]">
                                                                                                Description détaillée
                                                                                            </h3>
                                                                                            <p className="text-xs sm:text-sm text-[#3F3127] font-light leading-relaxed">
                                                                                                {parsedData.detailedDescription}
                                                                                            </p>
                                                                                        </div>
                                                                                    )}

                                                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                                                        <div className="p-5 rounded-2xl bg-[#FAF8F5] border border-[#E8DFC9] space-y-2.5">
                                                                                            <h3 className="text-xs font-bold uppercase tracking-wider text-[#2D241E] flex items-center gap-2">
                                                                                                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                                                                                                Conseils d&apos;utilisation
                                                                                            </h3>
                                                                                            {parsedData.ritualSteps.length > 0 ? (
                                                                                                <ol className="space-y-2 text-xs sm:text-sm text-[#3F3127] font-light leading-relaxed">
                                                                                                    {parsedData.ritualSteps.map((step, i) => (
                                                                                                        <li key={i} className="flex items-start gap-2.5">
                                                                                                            <span className="w-5 h-5 rounded-full bg-[#8C6542]/15 text-[#8C6542] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                                                                                                                {i + 1}
                                                                                                            </span>
                                                                                                            <span>{step}</span>
                                                                                                        </li>
                                                                                                    ))}
                                                                                                </ol>
                                                                                            ) : (
                                                                                                <p className="text-xs sm:text-sm text-[#3F3127] font-light leading-relaxed">
                                                                                                    {applicationRitual}
                                                                                                </p>
                                                                                            )}
                                                                                        </div>

                                                                                        <div className="p-5 rounded-2xl bg-[#FAF8F5] border border-[#E8DFC9] space-y-2">
                                                                                            <h3 className="text-xs font-bold uppercase tracking-wider text-[#2D241E] flex items-center gap-2">
                                                                                                <MapPin className="w-3.5 h-3.5 text-primary" />
                                                                                                Précautions &amp; Conservation
                                                                                            </h3>
                                                                                            <p className="text-xs sm:text-sm text-[#3F3127] font-light leading-relaxed">
                                                                                                Conserver à l&apos;abri de la chaleur directe et de l&apos;humidité pour préserver l&apos;intégrité des actifs végétaux pressés à froid. Usage externe uniquement.
                                                                                            </p>
                                                                                        </div>
                                                                                    </div>
                                                                                </motion.div>
                                                                            )}

                                                                            {dossierTab === "actifs" && (
                                                                                <motion.div
                                                                                    key="actifs"
                                                                                    initial={{ opacity: 0, y: 6 }}
                                                                                    animate={{ opacity: 1, y: 0 }}
                                                                                    exit={{ opacity: 0, y: -6 }}
                                                                                    transition={{ duration: 0.2 }}
                                                                                    className="space-y-6"
                                                                                >
                                                                                    <div className="space-y-3">
                                                                                        <div className="flex items-center justify-between border-b border-[#E8DFC9]/60 pb-3">
                                                                                            <div className="flex items-center gap-2 text-[#8C6542]">
                                                                                                <Leaf className="w-4 h-4 text-emerald-700" />
                                                                                                <span className="text-[11px] font-bold uppercase tracking-[0.22em]">
                                                                                                    Ingrédients &amp; Actifs Botaniques
                                                                                                </span>
                                                                                            </div>
                                                                                            <span className="text-[10px] text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full font-bold">
                                                                                                100% Végétal Pur
                                                                                            </span>
                                                                                        </div>

                                                                                        {parsedData.activesDetails.length > 0 ? (
                                                                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                                                                {parsedData.activesDetails.map((item, idx) => (
                                                                                                    <div
                                                                                                        key={idx}
                                                                                                        className="p-4 sm:p-5 rounded-2xl bg-[#FAF8F5] border border-[#E8DFC9] flex items-start gap-4"
                                                                                                    >
                                                                                                        <div className="w-11 h-11 rounded-2xl bg-white border border-[#E8DFC9] flex items-center justify-center text-xl shrink-0 shadow-xs">
                                                                                                            {idx === 0 ? "🌺" : "✨"}
                                                                                                        </div>
                                                                                                        <div className="space-y-1 flex-1 min-w-0">
                                                                                                            <h3 className="text-sm font-bold font-serif text-[#2D241E]">
                                                                                                                {item.name}
                                                                                                            </h3>
                                                                                                            {item.description && (
                                                                                                                <p className="text-xs text-[#5C493C] font-light leading-relaxed">
                                                                                                                    {item.description}
                                                                                                                </p>
                                                                                                            )}
                                                                                                        </div>
                                                                                                    </div>
                                                                                                ))}
                                                                                            </div>
                                                                                        ) : detectedTags.length > 0 ? (
                                                                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                                                                {detectedTags.map((tag) => {
                                                                                                    const passport = BOTANICAL_PASSPORTS[tag.id]
                                                                                                    return (
                                                                                                        <div
                                                                                                            key={tag.id}
                                                                                                            className="p-4 sm:p-5 rounded-2xl bg-[#FAF8F5] border border-[#E8DFC9] flex items-start gap-4"
                                                                                                        >
                                                                                                            <div className="w-12 h-12 rounded-2xl bg-white border border-[#E8DFC9] flex items-center justify-center text-2xl shrink-0 shadow-xs">
                                                                                                                {tag.emoji}
                                                                                                            </div>
                                                                                                            <div className="space-y-1 flex-1 min-w-0">
                                                                                                                <h3 className="text-sm font-bold font-serif text-[#2D241E]">
                                                                                                                    {passport?.title || tag.label}
                                                                                                                </h3>
                                                                                                                <p className="text-xs text-[#8C6542] font-semibold italic">
                                                                                                                    {passport?.latin || "Extrait Botanique Pur"} • {passport?.origin || (isNatureCasamance ? "Casamance" : "Sénégal")}
                                                                                                                </p>
                                                                                                                <p className="text-xs text-muted-foreground font-light leading-relaxed">
                                                                                                                    {passport?.property || "Riche en nutriments essentiels et principes actifs précieux."}
                                                                                                                </p>
                                                                                                            </div>
                                                                                                        </div>
                                                                                                    )
                                                                                                })}
                                                                                            </div>
                                                                                        ) : (
                                                                                            <div className="flex flex-wrap gap-2.5">
                                                                                                {effectiveActives.map((active, i) => (
                                                                                                    <span
                                                                                                        key={i}
                                                                                                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E8DFC9] text-xs font-medium text-[#2D241E]"
                                                                                                    >
                                                                                                        <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                                                                                                        <span>{active}</span>
                                                                                                    </span>
                                                                                                ))}
                                                                                            </div>
                                                                                        )}
                                                                                    </div>

                                                                                    {parsedData.ingredients.length > 0 && (
                                                                                        <div className="space-y-3 pt-2 border-t border-[#E8DFC9]/60">
                                                                                            <div className="flex items-center gap-2 text-[#8C6542]">
                                                                                                <Leaf className="w-4 h-4 text-emerald-700" />
                                                                                                <span className="text-[11px] font-bold uppercase tracking-[0.22em]">
                                                                                                    Ingrédients complémentaires (INCI)
                                                                                                </span>
                                                                                            </div>
                                                                                            <div className="flex flex-wrap gap-2">
                                                                                                {parsedData.ingredients.map((ing, i) => (
                                                                                                    <span
                                                                                                        key={i}
                                                                                                        className="px-3 py-1.5 rounded-full bg-[#FAF8F5] border border-[#E8DFC9] text-xs font-medium text-[#2D241E]"
                                                                                                    >
                                                                                                        {ing}
                                                                                                    </span>
                                                                                                ))}
                                                                                            </div>
                                                                                        </div>
                                                                                    )}

                                                                                    <div className="space-y-4 pt-2 border-t border-[#E8DFC9]/60">
                                                                                        <div className="flex items-center gap-2 text-[#8C6542]">
                                                                                            <Award className="w-4 h-4 text-primary" />
                                                                                            <span className="text-[11px] font-bold uppercase tracking-[0.22em]">
                                                                                                Fiches Techniques
                                                                                            </span>
                                                                                        </div>
                                                                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-4">
                                                                                            {effectiveSpecs.map((spec, i) => (
                                                                                                <div key={i} className="space-y-1 pb-3 border-b border-[#E8DFC9]/40">
                                                                                                    <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-[#8C6542]">
                                                                                                        <span className="w-1.5 h-1.5 rounded-full bg-amber-600 shrink-0" />
                                                                                                        <span>{spec.label}</span>
                                                                                                    </div>
                                                                                                    <p className="text-xs font-medium text-[#2D241E] leading-relaxed">
                                                                                                        {spec.value}
                                                                                                    </p>
                                                                                                </div>
                                                                                            ))}
                                                                                        </div>
                                                                                    </div>
                                                                                </motion.div>
                                                                            )}

                                                                            {dossierTab === "expedition" && (
                                                                                <motion.div
                                                                                    key="expedition"
                                                                                    initial={{ opacity: 0, y: 6 }}
                                                                                    animate={{ opacity: 1, y: 0 }}
                                                                                    exit={{ opacity: 0, y: -6 }}
                                                                                    transition={{ duration: 0.2 }}
                                                                                    className="space-y-5"
                                                                                >
                                                                                    <div className="flex items-center justify-between border-b border-[#E8DFC9]/60 pb-3">
                                                                                        <div className="flex items-center gap-2 text-[#8C6542]">
                                                                                            <Truck className="w-4 h-4 text-amber-700" />
                                                                                            <span className="text-[11px] font-bold uppercase tracking-[0.22em]">
                                                                                                Commandes, Paiement &amp; Livraison
                                                                                            </span>
                                                                                        </div>
                                                                                    </div>

                                                                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                                                        <div className="p-5 rounded-2xl bg-[#FAF8F5] border border-[#E8DFC9] space-y-2">
                                                                                            <h3 className="text-xs font-bold uppercase tracking-wider text-[#2D241E] flex items-center gap-2">
                                                                                                <Truck className="w-4 h-4 text-[#8C6542]" />
                                                                                                Livraison Express
                                                                                            </h3>
                                                                                            <p className="text-xs text-[#3F3127] leading-relaxed">
                                                                                                Expédition en <strong>24h à Dakar</strong> et sous <strong>48h à 72h</strong> dans les autres régions du Sénégal (Thiès, Saint-Louis, Ziguinchor, Saly...).
                                                                                            </p>
                                                                                        </div>

                                                                                        <div className="p-5 rounded-2xl bg-[#FAF8F5] border border-[#E8DFC9] space-y-2">
                                                                                            <h3 className="text-xs font-bold uppercase tracking-wider text-[#2D241E] flex items-center gap-2">
                                                                                                <ShieldCheck className="w-4 h-4 text-emerald-700" />
                                                                                                Paiement Sécurisé
                                                                                            </h3>
                                                                                            <p className="text-xs text-[#3F3127] leading-relaxed">
                                                                                                Réglez en toute confiance par <strong>Wave, Orange Money, Free Money</strong> via PayDunya ou en <strong>espèces à la livraison</strong>.
                                                                                            </p>
                                                                                        </div>

                                                                                        <div className="p-5 rounded-2xl bg-[#FAF8F5] border border-[#E8DFC9] space-y-2">
                                                                                            <h3 className="text-xs font-bold uppercase tracking-wider text-[#2D241E] flex items-center gap-2">
                                                                                                <RotateCcw className="w-4 h-4 text-[#8C6542]" />
                                                                                                Suivi &amp; Retours
                                                                                            </h3>
                                                                                            <p className="text-xs text-[#3F3127] leading-relaxed">
                                                                                                Colis préparés avec soin. Retours acceptés sous 7 jours pour tout produit non ouvert. Service client réactif sur WhatsApp.
                                                                                            </p>
                                                                                        </div>
                                                                                    </div>
                                                                                </motion.div>
                                                                            )}
                                                                        </AnimatePresence>
                                                                    </div>
                                                                </section>

                                                                {/* 3️⃣ Reviews Section */}
                                                                <section id="avis-clients" className="mt-12 md:mt-16 pt-10 md:pt-12 border-t border-[#E8DFC9]/70 scroll-mt-24">
                                                                    <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
                                                                        <div>
                                                                            <span className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#8C6542] mb-1 block">
                                                                                Retours d&apos;Expérience
                                                                            </span>
                                                                            <h2 className="text-3xl md:text-4xl font-bold font-serif text-[#2D241E]">
                                                                                Ce que dit notre communauté
                                                                            </h2>
                                                                        </div>

                                                                        {reviewsCount > 0 ? (
                                                                            <div className="flex items-center gap-4 bg-white p-4 rounded-2xl border border-[#E8DFC9]">
                                                                                <div className="text-4xl font-serif font-bold text-[#2D241E]">{rating}</div>
                                                                                <div>
                                                                                    <div className="flex items-center text-amber-500 mb-0.5">
                                                                                        {[1, 2, 3, 4, 5].map(s => (
                                                                                            <Star
                                                                                                key={s}
                                                                                                className={cn("w-3.5 h-3.5", s <= Math.round(Number(rating)) ? "fill-amber-500 text-amber-500" : "text-stone-300")}
                                                                                            />
                                                                                        ))}
                                                                                    </div>
                                                                                    <span className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">
                                                                                        Basé sur {reviewsCount} avis vérifié{reviewsCount > 1 ? "s" : ""}
                                                                                    </span>
                                                                                </div>
                                                                            </div>
                                                                        ) : (
                                                                            <div className="inline-flex items-center gap-2.5 bg-white px-4 py-3 rounded-2xl border border-[#E8DFC9]">
                                                                                <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                                                                                <span className="text-xs font-medium text-[#7A6452]">Nouveau soin • Partagez le premier avis</span>
                                                                            </div>
                                                                        )}
                                                                    </div>

                                                                    {/* Submit Review Card */}
                                                                    <div className="mb-12 bg-white p-5 sm:p-8 rounded-3xl border border-[#E8DFC9] space-y-4">
                                                                        <h3 className="text-base font-bold font-serif text-[#2D241E]">Partager votre rituel avec ce soin</h3>
                                                                        <div className="flex flex-col gap-3">
                                                                            <div className="flex flex-wrap items-center gap-2">
                                                                                <span className="text-xs text-muted-foreground">Votre note :</span>
                                                                                <div className="flex items-center">
                                                                                    {[1, 2, 3, 4, 5].map((star) => (
                                                                                        <button
                                                                                            key={star}
                                                                                            type="button"
                                                                                            aria-label={`Noter ${star} sur 5`}
                                                                                            onClick={() => setNewReviewRating(star)}
                                                                                            className={cn("w-10 h-10 flex items-center justify-center transition-colors cursor-pointer", newReviewRating >= star ? "text-amber-500" : "text-stone-300")}
                                                                                        >
                                                                                            <Star fill="currentColor" className="w-5 h-5" />
                                                                                        </button>
                                                                                    ))}
                                                                                </div>
                                                                            </div>
                                                                            <textarea
                                                                                className="w-full min-h-[100px] p-4 rounded-2xl border border-[#E8DFC9] bg-[#FDFBF7] text-base sm:text-sm focus:outline-none focus:border-[#2D241E] transition-colors font-light placeholder:text-muted-foreground/60"
                                                                                placeholder="Partagez vos impressions sur la texture, les senteurs botaniques et les bienfaits ressentis..."
                                                                                value={newReviewComment}
                                                                                onChange={(e) => setNewReviewComment(e.target.value)}
                                                                            />
                                                                            <Button
                                                                                onClick={async () => {
                                                                                    if (!newReviewComment.trim()) { toast.error("Veuillez rédiger un commentaire."); return; }
                                                                                    setSubmittingReview(true);
                                                                                    const res = await addReview(product.id, newReviewRating, newReviewComment);
                                                                                    if (res.success) {
                                                                                        toast.success("Votre avis a été publié avec succès !");
                                                                                        setNewReviewRating(5);
                                                                                        setNewReviewComment("");
                                                                                        const rRes = await getProductReviews(product.id);
                                                                                        if (rRes.success) setReviews(rRes.data || []);
                                                                                    } else {
                                                                                        toast.error(res.error || "Une erreur s'est produite.");
                                                                                    }
                                                                                    setSubmittingReview(false);
                                                                                }}
                                                                                disabled={submittingReview}
                                                                                className="w-full sm:w-fit px-6 h-11 rounded-full bg-[#2D241E] hover:bg-primary text-white text-xs font-bold cursor-pointer"
                                                                            >
                                                                                {submittingReview ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-2" /> : null}
                                                                                Publier mon avis
                                                                            </Button>
                                                                        </div>
                                                                    </div>

                                                                    {/* Reviews List */}
                                                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                                                                        {reviews.length > 0 ? reviews.map((review, i) => (
                                                                            <Card key={i} className="border border-[#E8DFC9] bg-white rounded-3xl p-6 shadow-xs flex flex-col justify-between">
                                                                                <div className="space-y-3">
                                                                                    <div className="flex justify-between items-center">
                                                                                        <div className="flex items-center text-amber-500">
                                                                                            {[1, 2, 3, 4, 5].map(s => (
                                                                                                <Star
                                                                                                    key={s}
                                                                                                    className={cn("w-3 h-3", s <= review.rating ? "fill-amber-500 text-amber-500" : "text-stone-300")}
                                                                                                />
                                                                                            ))}
                                                                                        </div>
                                                                                        <span className="text-[10px] text-muted-foreground">
                                                                                            {new Date(review.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                                                                                        </span>
                                                                                    </div>
                                                                                    <p className="text-xs text-muted-foreground leading-relaxed font-light italic">
                                                                                        &laquo; {review.comment} &raquo;
                                                                                    </p>
                                                                                </div>
                                                                                <div className="flex items-center gap-2.5 pt-4 border-t border-[#E8DFC9]/60 mt-4">
                                                                                    <div className="w-7 h-7 rounded-full bg-[#2D241E] text-white flex items-center justify-center font-bold text-[10px]">
                                                                                        {review.user?.name?.[0] || "U"}
                                                                                    </div>
                                                                                    <div className="flex items-center gap-2">
                                                                                        <span className="text-xs font-bold text-[#2D241E]">{review.user?.name || "Client vérifié"}</span>
                                                                                        <span className="text-[9px] text-emerald-800 bg-emerald-100/80 px-2 py-0.5 rounded-full font-bold">
                                                                                            Acheteur vérifié
                                                                                        </span>
                                                                                    </div>
                                                                                </div>
                                                                            </Card>
                                                                        )) : (
                                                                            <div className="col-span-full text-center py-8 bg-white rounded-3xl border border-[#E8DFC9] p-8">
                                                                                <p className="text-xs text-muted-foreground italic">
                                                                                    Aucun avis déposé pour l&apos;instant. Soyez le premier à partager votre rituel !
                                                                                </p>
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                </section>

                                                                {/* 4️⃣ Related Products Recommendation Carousel */}
                                                                <section className="mt-12 md:mt-16 pt-10 md:pt-12 border-t border-[#E8DFC9]/70">
                                                                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-10 gap-4">
                                                                        <div>
                                                                            <span className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#8C6542] mb-1 block">
                                                                                Rituels Complémentaires
                                                                            </span>
                                                                            <h2 className="text-3xl font-bold font-serif text-[#2D241E]">
                                                                                Complétez votre rituel
                                                                            </h2>
                                                                        </div>
                                                                        <Button
                                                                            variant="link"
                                                                            className="text-primary font-bold text-xs p-0 group cursor-pointer"
                                                                            onClick={() => router.push('/marketplace')}
                                                                        >
                                                                            Explorer toute la collection <ArrowRight className="w-3.5 h-3.5 ml-1.5 transition-transform group-hover:translate-x-1" />
                                                                        </Button>
                                                                    </div>

                                                                    <div className="grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                                                                        {relatedProducts.slice(0, 4).map((p: any) => {
                                                                            const isRelatedNC = (p.shop?.name || "").includes("NatureCasamance")
                                                                            const hasRealRelImage = Array.isArray(p.images) && p.images.length > 0 && !!p.images[0]
                                                                            return (
                                                                                <Link
                                                                                    key={p.id}
                                                                                    href={`/product/${p.id}`}
                                                                                    className="group/card block h-full"
                                                                                >
                                                                                    <Card className="h-full border border-[#E8DFC9] bg-white rounded-2xl sm:rounded-3xl overflow-hidden hover:shadow-xl hover:shadow-[#2D241E]/5 transition-all duration-500 flex flex-col justify-between">
                                                                                        <div className="relative aspect-[4/5] bg-[#FAF8F5] overflow-hidden border-b border-[#E8DFC9]/70">
                                                                                            {hasRealRelImage ? (
                                                                                                <NextImage
                                                                                                    src={p.images[0]}
                                                                                                    alt={p.name}
                                                                                                    fill
                                                                                                    className="object-cover object-center transition-transform duration-500 group-hover/card:scale-[1.02]"
                                                                                                    sizes="(max-width: 359px) 92vw, (max-width: 1023px) 46vw, 24vw"
                                                                                                />
                                                                                            ) : (
                                                                                                <div className="w-full h-full p-4 flex flex-col justify-between items-center text-center bg-gradient-to-b from-[#FAF8F5] via-[#F4EFEA] to-[#EAE2D5] select-none">
                                                                                                    <span className="text-[8px] font-bold uppercase tracking-wider text-[#7A6452]">Édition 2026-2027</span>
                                                                                                    <div className="w-12 h-12 rounded-full bg-white shadow-md border border-[#D4AF37]/50 flex items-center justify-center p-2">
                                                                                                        {isRelatedNC ? (
                                                                                                            <NextImage src="/images/naturecasamance-logo.png" alt="NC" width={32} height={32} className="object-contain" />
                                                                                                        ) : (
                                                                                                            <Leaf className="w-5 h-5 text-[#9E653A]" />
                                                                                                        )}
                                                                                                    </div>
                                                                                                    <span className="text-[9px] font-bold text-[#5C4533] uppercase tracking-wider">{p.shop?.name || "NatureCasamance"}</span>
                                                                                                </div>
                                                                                            )}
                                                                                        </div>

                                                                                        <div className="p-4 space-y-1.5 flex-1 flex flex-col justify-between">
                                                                                            <div>
                                                                                                <span className="text-[9px] font-bold uppercase tracking-wider text-primary/80 block mb-0.5 truncate">
                                                                                                    {isRelatedNC ? "NatureCasamance" : (p.shop?.name || "Boutique Officielle")}
                                                                                                </span>
                                                                                                <h3 className="font-bold text-xs sm:text-sm text-[#2D241E] line-clamp-2 min-h-[2.5em] leading-snug group-hover/card:text-primary transition-colors">
                                                                                                    {p.name}
                                                                                                </h3>
                                                                                            </div>
                                                                                            <div className="text-xs sm:text-sm font-bold text-[#2D241E] pt-1">
                                                                                                {p.price ? formatPrice(p.price) : <span className="text-[10px] text-amber-900 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">Sur devis</span>}
                                                                                            </div>
                                                                                        </div>
                                                                                    </Card>
                                                                                </Link>
                                                                            )
                                                                        })}
                                                                    </div>
                                                                </section>
                                                            </div>

                                                            {/* 5️⃣ Sticky Mobile Purchase Bar (Fixed at bottom on phones/tablets with Safe-Area) */}
                                                            <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E8DFC9] pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] flex items-center justify-between gap-3 shadow-2xl lg:hidden">
                                                                <div className="flex flex-col min-w-0">
                                                                    <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">
                                                                        {isQuoteOnly ? "Tarif" : "Prix"}
                                                                    </span>
                                                                    <span className="text-sm sm:text-base font-bold text-[#2D241E] truncate font-serif">
                                                                        {hasPrice ? formatPrice(product.price) : "Sur devis"}
                                                                    </span>
                                                                </div>

                                                                <div className="flex items-center gap-2 shrink-0">
                                                                    {isQuoteOnly ? (
                                                                        <a
                                                                            href={`https://wa.me/221773864301?text=${whatsappMessage}`}
                                                                            target="_blank"
                                                                            rel="noopener noreferrer"
                                                                        >
                                                                            <Button className="h-11 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs font-bold px-4 gap-1.5 shadow-md">
                                                                                <MessageCircle className="w-4 h-4 shrink-0" /> Devis WhatsApp
                                                                            </Button>
                                                                        </a>
                                                                    ) : (
                                                                        <Button
                                                                            onClick={handleAddToCart}
                                                                            className="h-11 rounded-full bg-[#2D241E] hover:bg-primary text-white text-xs font-bold px-4 sm:px-5 gap-1.5 shadow-md"
                                                                        >
                                                                            <ShoppingBag className="w-4 h-4 shrink-0" /> Ajouter
                                                                        </Button>
                                                                    )}

                                                                    <Button
                                                                        variant="outline"
                                                                        size="icon"
                                                                        aria-label={isLiked ? "Retirer des favoris" : "Ajouter aux favoris"}
                                                                        onClick={handleToggleWishlist}
                                                                        className="h-11 w-11 rounded-full border-[#E8DFC9] bg-white shrink-0"
                                                                    >
                                                                        <Heart className={cn("w-4 h-4", isLiked && "fill-red-500 text-red-500")} />
                                                                    </Button>
                                                                </div>
                                                            </div>

                                                            {/* 6️⃣ Lightbox Modal Dialog (Inspect packaging details in HD) */}
                                                            <Dialog open={isZoomOpen} onOpenChange={setIsZoomOpen}>
                                                                <DialogContent className="w-[calc(100vw-1.5rem)] sm:max-w-[min(560px,calc((100dvh-4rem)*0.8))] p-0 overflow-hidden rounded-[1.75rem] sm:rounded-[2.5rem] border-none bg-white shadow-2xl">
                                                                    <DialogTitle className="sr-only">Aperçu haute définition de {product.name}</DialogTitle>
                                                                    <div className="relative aspect-[4/5] w-full max-h-[90dvh] bg-[#FAF8F5]">
                                                                        {product.images && product.images.length > 0 && product.images[selectedImage] ? (
                                                                            <NextImage
                                                                                src={product.images[selectedImage]}
                                                                                alt={product.name}
                                                                                fill
                                                                                className="object-contain"
                                                                                sizes="(max-width: 640px) 100vw, 560px"
                                                                            />
                                                                        ) : (
                                                                            <div className="w-full h-full p-10 flex flex-col justify-between items-center text-center bg-gradient-to-b from-[#FAF8F5] via-[#F4EFEA] to-[#EAE2D5] select-none">
                                                                                <div className="w-24 h-24 rounded-full bg-white shadow-xl border-2 border-[#D4AF37]/60 flex items-center justify-center p-4">
                                                                                    {isNatureCasamance ? (
                                                                                        <NextImage src="/images/naturecasamance-logo.png" alt="NC" width={72} height={72} className="object-contain" />
                                                                                    ) : (
                                                                                        <Leaf className="w-12 h-12 text-[#9E653A]" />
                                                                                    )}
                                                                                </div>
                                                                                <div className="space-y-2">
                                                                                    <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#5C4533]">{product.shop?.name || "NatureCasamance"}</span>
                                                                                    <h3 className="text-2xl font-bold font-serif text-[#2D241E]">{product.name}</h3>
                                                                                    <p className="text-xs text-muted-foreground font-light max-w-sm mx-auto">{parsedData.intro}</p>
                                                                                </div>
                                                                                <span className="text-xs text-amber-900 bg-amber-500/15 border border-amber-600/20 px-3 py-1 rounded-full font-semibold">
                                                                                    Collection Botanique 2026-2027 • Casamance
                                                                                </span>
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                </DialogContent>
                                                            </Dialog>

                                                        </div>
                                                        )
}
