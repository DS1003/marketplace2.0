"use client"

import { useState } from "react"
import Link from "next/link"
import NextImage from "next/image"
import { useRouter } from "next/navigation"
import {
  ArrowLeft, Eye, Copy, Trash, Add, Minus, TickCircle, Danger, Box
} from "reicon-react"
import { ArrowLeft as ChevronLeftIcon, ArrowRight as ChevronRightIcon, Code2, Sparkles, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import {
  createAdminProduct,
  updateAdminProduct,
  duplicateAdminProduct,
  deleteProduct,
} from "@/lib/actions/admin"

interface SpecItem {
  label: string
  value: string
}

interface ParsedDescription {
  intro: string
  specs: SpecItem[]
  actives: string[]
  benefits: string[]
  provenance: string
}

function parseDescriptionForEditor(raw?: string | null): ParsedDescription {
  if (!raw) {
    return { intro: "", specs: [], actives: [], benefits: [], provenance: "" }
  }

  const lines = raw.split(/\r?\n/)
  let section: "intro" | "specs" | "actives" | "benefits" | "provenance" = "intro"

  const introLines: string[] = []
  const specsLines: string[] = []
  const activesLines: string[] = []
  const benefitsLines: string[] = []
  const provenanceLines: string[] = []

  for (const rawLine of lines) {
    const line = rawLine.trim()
    const lower = line.toLowerCase()

    if (lower.includes("[spécifications]") || lower.includes("[specifications]")) {
      section = "specs"
      continue
    }
    if (lower.includes("[actifs botaniques]") || lower.includes("[actifs]")) {
      section = "actives"
      continue
    }
    if (lower.includes("[bienfaits]")) {
      section = "benefits"
      continue
    }
    if (lower.includes("[provenance]") || lower.includes("[rituel]")) {
      section = "provenance"
      continue
    }

    if (!line) continue

    if (section === "intro") introLines.push(line)
    else if (section === "specs") specsLines.push(line)
    else if (section === "actives") activesLines.push(line)
    else if (section === "benefits") benefitsLines.push(line)
    else if (section === "provenance") provenanceLines.push(line)
  }

  const specs: SpecItem[] = []
  specsLines
    .join(" • ")
    .split("•")
    .forEach((part) => {
      const idx = part.indexOf(":")
      if (idx > -1) {
        const label = part.slice(0, idx).trim()
        const value = part.slice(idx + 1).trim()
        if (label || value) specs.push({ label, value })
      } else if (part.trim()) {
        specs.push({ label: part.trim(), value: "" })
      }
    })

  const actives = activesLines
    .join(", ")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)

  const benefits = benefitsLines
    .join(", ")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)

  return {
    intro: introLines.join("\n").trim(),
    specs,
    actives,
    benefits,
    provenance: provenanceLines.join(" • ").trim(),
  }
}

function serializeDescription(data: ParsedDescription): string {
  const parts: string[] = []
  if (data.intro.trim()) parts.push(data.intro.trim())

  const validSpecs = data.specs.filter((s) => s.label.trim() || s.value.trim())
  if (validSpecs.length > 0) {
    const formatted = validSpecs
      .map((s) => (s.value.trim() ? `${s.label.trim()}: ${s.value.trim()}` : s.label.trim()))
      .join(" • ")
    parts.push(`[Spécifications]\n${formatted}`)
  }

  if (data.actives.length > 0) {
    parts.push(`[Actifs botaniques]\n${data.actives.join(", ")}`)
  }

  if (data.benefits.length > 0) {
    parts.push(`[Bienfaits]\n${data.benefits.join(", ")}`)
  }

  if (data.provenance.trim()) {
    parts.push(`[Provenance]\n${data.provenance.trim()}`)
  }

  return parts.join("\n\n")
}

export default function AdminProductEditor({
  product,
  shops = [],
  categories = [],
}: {
  product?: any | null
  shops?: any[]
  categories?: any[]
}) {
  const router = useRouter()
  const isEditing = !!product?.id

  const initialParsed = parseDescriptionForEditor(product?.description)

  const [name, setName] = useState(product?.name || "")
  const [shopId, setShopId] = useState(product?.shopId || product?.shop?.id || shops[0]?.id || "")
  const [categoryId, setCategoryId] = useState(product?.categoryId || product?.category?.id || "")
  const [status, setStatus] = useState<"ACTIVE" | "SUSPENDED">(
    product?.status === "SUSPENDED" ? "SUSPENDED" : "ACTIVE"
  )
  const [isQuoteOnly, setIsQuoteOnly] = useState(product ? product.price == null : false)
  const [price, setPrice] = useState(product?.price != null ? String(product.price) : "")
  const [stock, setStock] = useState(String(product?.stock ?? 10))
  const [images, setImages] = useState<string[]>(Array.isArray(product?.images) ? product.images : [])
  const [newImageUrl, setNewImageUrl] = useState("")

  // Structured description states
  const [rawMode, setRawMode] = useState(false)
  const [rawDescription, setRawDescription] = useState(product?.description || "")
  const [intro, setIntro] = useState(initialParsed.intro)
  const [specs, setSpecs] = useState<SpecItem[]>(initialParsed.specs)
  const [actives, setActives] = useState<string[]>(initialParsed.actives)
  const [benefits, setBenefits] = useState<string[]>(initialParsed.benefits)
  const [provenance, setProvenance] = useState(initialParsed.provenance)

  const [newActiveInput, setNewActiveInput] = useState("")
  const [newBenefitInput, setNewBenefitInput] = useState("")
  const [newSpecLabel, setNewSpecLabel] = useState("")
  const [newSpecValue, setNewSpecValue] = useState("")

  const [saving, setSaving] = useState(false)
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)

  const toggleMode = () => {
    if (!rawMode) {
      setRawDescription(serializeDescription({ intro, specs, actives, benefits, provenance }))
      setRawMode(true)
    } else {
      const parsed = parseDescriptionForEditor(rawDescription)
      setIntro(parsed.intro)
      setSpecs(parsed.specs)
      setActives(parsed.actives)
      setBenefits(parsed.benefits)
      setProvenance(parsed.provenance)
      setRawMode(false)
    }
  }

  const addActive = () => {
    const val = newActiveInput.trim()
    if (!val) return
    if (!actives.includes(val)) setActives((prev) => [...prev, val])
    setNewActiveInput("")
  }

  const addBenefit = () => {
    const val = newBenefitInput.trim()
    if (!val) return
    if (!benefits.includes(val)) setBenefits((prev) => [...prev, val])
    setNewBenefitInput("")
  }

  const addSpec = () => {
    if (!newSpecLabel.trim() && !newSpecValue.trim()) return
    setSpecs((prev) => [...prev, { label: newSpecLabel.trim(), value: newSpecValue.trim() }])
    setNewSpecLabel("")
    setNewSpecValue("")
  }

  const addImage = () => {
    const url = newImageUrl.trim()
    if (!url) return
    setImages((prev) => [...prev, url])
    setNewImageUrl("")
  }

  const moveImage = (idx: number, dir: -1 | 1) => {
    const target = idx + dir
    if (target < 0 || target >= images.length) return
    const next = [...images]
    const [item] = next.splice(idx, 1)
    next.splice(target, 0, item)
    setImages(next)
  }

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error("Le nom du produit est obligatoire.")
      return
    }
    if (!shopId) {
      toast.error("Veuillez sélectionner une boutique / un artisan.")
      return
    }

    const parsedPrice = isQuoteOnly
      ? null
      : price.trim() === ""
        ? null
        : Number(price)

    if (!isQuoteOnly && (parsedPrice === null || Number.isNaN(parsedPrice) || parsedPrice < 0)) {
      toast.error("Veuillez saisir un prix valide ou activer « Sur devis ».")
      return
    }

    const finalDescription = rawMode
      ? rawDescription
      : serializeDescription({ intro, specs, actives, benefits, provenance })

    setSaving(true)
    try {
      const payload = {
        name: name.trim(),
        description: finalDescription,
        price: parsedPrice,
        stock: Math.max(0, Number(stock || 0)),
        shopId,
        categoryId: categoryId || null,
        status,
        images,
      }

      if (isEditing) {
        await updateAdminProduct(product.id, payload)
        toast.success("Toutes les modifications ont été enregistrées.")
        router.refresh()
      } else {
        const res = await createAdminProduct(payload)
        toast.success("Produit créé avec succès.")
        router.push(`/admin/products/${res.product.id}`)
      }
    } catch {
      toast.error("Erreur lors de l'enregistrement du produit.")
    } finally {
      setSaving(false)
    }
  }

  const handleDuplicate = async () => {
    if (!isEditing) return
    setSaving(true)
    try {
      const res = await duplicateAdminProduct(product.id)
      toast.success("Produit dupliqué (statut Suspendu).")
      router.push(`/admin/products/${res.product.id}`)
    } catch {
      toast.error("Impossible de dupliquer le produit.")
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!isEditing) return
    setSaving(true)
    try {
      const res = await deleteProduct(product.id)
      if (res?.archived) {
        toast.info("Produit archivé (Suspendu) car il figure dans des commandes existantes.")
        setDeleteConfirmOpen(false)
        router.refresh()
      } else {
        toast.success("Produit supprimé définitivement.")
        router.push("/admin/products")
      }
    } catch {
      toast.error("Erreur lors de la suppression.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Sticky Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200/80">
        <div className="flex items-center gap-3 min-w-0">
          <Button
            asChild
            variant="outline"
            size="icon"
            className="h-10 w-10 rounded-xl border-zinc-200 bg-white shrink-0"
          >
            <Link href="/admin/products" aria-label="Retour au catalogue">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 truncate">
                {isEditing ? name || "Modifier le produit" : "Nouveau produit"}
              </h1>
              {isEditing && (
                <Badge
                  className={cn(
                    "uppercase text-[10px] font-bold border-none shrink-0",
                    status === "ACTIVE" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
                  )}
                >
                  {status === "ACTIVE" ? "Actif" : "Suspendu"}
                </Badge>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {isEditing ? `Référence #${product.id.slice(0, 10)}` : "Créez un nouveau soin dans le catalogue Moomel"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isEditing && (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => window.open(`/product/${product.id}`, "_blank")}
                className="h-10 rounded-xl border-zinc-200 bg-white text-xs font-semibold gap-2 cursor-pointer"
              >
                <Eye className="h-4 w-4" /> Voir en ligne
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={saving}
                onClick={handleDuplicate}
                className="h-10 rounded-xl border-zinc-200 bg-white text-xs font-semibold gap-2 cursor-pointer"
              >
                <Copy className="h-4 w-4" /> Dupliquer
              </Button>
            </>
          )}
          <Button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="h-10 rounded-xl bg-[#2D241E] hover:bg-[#3F3127] text-white text-xs font-bold px-6 shadow-sm cursor-pointer"
          >
            {saving ? "Enregistrement..." : isEditing ? "Enregistrer les modifications" : "Créer le produit"}
          </Button>
        </div>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 8 Columns: Core Details, Botanical Structure, Gallery */}
        <div className="lg:col-span-8 space-y-6">
          {/* Identité & Description */}
          <Card className="p-5 sm:p-6 rounded-2xl border-zinc-200/70 bg-white shadow-2xs space-y-5">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800">
                Informations générales
              </h2>
              <button
                type="button"
                onClick={toggleMode}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8C6542] hover:text-[#2D241E] cursor-pointer"
              >
                <Code2 className="w-3.5 h-3.5" />
                {rawMode ? "Passer en mode structuré" : "Mode texte brut"}
              </button>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Nom du produit *
                </label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex : Fluide Homme"
                  className="h-11 rounded-xl text-base font-medium"
                />
              </div>

              {rawMode ? (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    Description complète (format brut avec balises)
                  </label>
                  <Textarea
                    rows={14}
                    value={rawDescription}
                    onChange={(e) => setRawDescription(e.target.value)}
                    className="rounded-xl font-mono text-xs leading-relaxed"
                  />
                </div>
              ) : (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    Courte description / Accroche (affichée sous le titre)
                  </label>
                  <Textarea
                    rows={3}
                    value={intro}
                    onChange={(e) => setIntro(e.target.value)}
                    placeholder="Soin complet hydratant et éclat. Niacinamide et acide azélaïque..."
                    className="rounded-xl resize-y"
                  />
                </div>
              )}
            </div>
          </Card>

          {/* Structured Botanical Sections (hidden in Raw mode) */}
          {!rawMode && (
            <Card className="p-5 sm:p-6 rounded-2xl border-zinc-200/70 bg-white shadow-2xs space-y-6">
              <div className="flex items-center gap-2 border-b border-zinc-100 pb-3">
                <Sparkles className="w-4 h-4 text-[#8C6542]" />
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800">
                  Composition, Actifs &amp; Fiche Technique
                </h2>
              </div>

              {/* Actifs botaniques */}
              <div className="space-y-2.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-600 block">
                  Actifs botaniques (onglet Actifs &amp; badges)
                </label>
                <div className="flex flex-wrap gap-2">
                  {actives.map((item, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5EFE4] border border-[#E8DFC9] text-xs font-medium text-[#2D241E]"
                    >
                      <span>{item}</span>
                      <button
                        type="button"
                        aria-label={`Retirer ${item}`}
                        onClick={() => setActives((prev) => prev.filter((_, i) => i !== idx))}
                        className="text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input
                    value={newActiveInput}
                    onChange={(e) => setNewActiveInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addActive())}
                    placeholder="Ajouter un actif (ex : Niacinamide, Beurre de Karité...)"
                    className="h-10 rounded-xl flex-1"
                  />
                  <Button type="button" variant="outline" onClick={addActive} className="h-10 rounded-xl px-4 text-xs font-semibold cursor-pointer">
                    Ajouter
                  </Button>
                </div>
              </div>

              {/* Bienfaits */}
              <div className="space-y-2.5 pt-2 border-t border-zinc-100">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-600 block">
                  Bienfaits clés
                </label>
                <div className="flex flex-wrap gap-2">
                  {benefits.map((item, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-900"
                    >
                      <span>{item}</span>
                      <button
                        type="button"
                        aria-label={`Retirer ${item}`}
                        onClick={() => setBenefits((prev) => prev.filter((_, i) => i !== idx))}
                        className="text-emerald-600 hover:text-rose-600 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input
                    value={newBenefitInput}
                    onChange={(e) => setNewBenefitInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addBenefit())}
                    placeholder="Ajouter un bienfait (ex : Hydratation intense, Éclat...)"
                    className="h-10 rounded-xl flex-1"
                  />
                  <Button type="button" variant="outline" onClick={addBenefit} className="h-10 rounded-xl px-4 text-xs font-semibold cursor-pointer">
                    Ajouter
                  </Button>
                </div>
              </div>

              {/* Spécifications / Fiches Techniques */}
              <div className="space-y-3 pt-2 border-t border-zinc-100">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-600 block">
                  Spécifications &amp; Fiches techniques
                </label>
                <div className="space-y-2">
                  {specs.map((spec, idx) => (
                    <div key={idx} className="grid grid-cols-1 sm:grid-cols-[1fr_1.4fr_auto] gap-2 items-center">
                      <Input
                        value={spec.label}
                        onChange={(e) =>
                          setSpecs((prev) =>
                            prev.map((s, i) => (i === idx ? { ...s, label: e.target.value } : s))
                          )
                        }
                        placeholder="Paramètre (ex : Format)"
                        className="h-9 rounded-lg text-xs"
                      />
                      <Input
                        value={spec.value}
                        onChange={(e) =>
                          setSpecs((prev) =>
                            prev.map((s, i) => (i === idx ? { ...s, value: e.target.value } : s))
                          )
                        }
                        placeholder="Valeur (ex : 100 ml)"
                        className="h-9 rounded-lg text-xs"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label="Supprimer cette spécification"
                        onClick={() => setSpecs((prev) => prev.filter((_, i) => i !== idx))}
                        className="h-9 w-9 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-[1fr_1.4fr_auto] gap-2 items-center pt-1">
                  <Input
                    value={newSpecLabel}
                    onChange={(e) => setNewSpecLabel(e.target.value)}
                    placeholder="Nouveau critère (ex : Contenance)"
                    className="h-10 rounded-xl text-xs"
                  />
                  <Input
                    value={newSpecValue}
                    onChange={(e) => setNewSpecValue(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSpec())}
                    placeholder="Valeur (ex : 100 ml)"
                    className="h-10 rounded-xl text-xs"
                  />
                  <Button type="button" variant="outline" onClick={addSpec} className="h-10 rounded-xl px-4 text-xs font-semibold cursor-pointer">
                    Ajouter
                  </Button>
                </div>
              </div>

              {/* Provenance */}
              <div className="space-y-1.5 pt-2 border-t border-zinc-100">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Provenance &amp; Traçabilité
                </label>
                <Textarea
                  rows={2}
                  value={provenance}
                  onChange={(e) => setProvenance(e.target.value)}
                  placeholder="Collection 2026-2027 • Laboratoire cosmétique botanique Made in Casamance (Sénégal)"
                  className="rounded-xl resize-y text-xs"
                />
              </div>
            </Card>
          )}

          {/* Galerie Images */}
          <Card className="p-5 sm:p-6 rounded-2xl border-zinc-200/70 bg-white shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800">
                Galerie photos ({images.length})
              </h2>
              <span className="text-[11px] text-slate-400">
                La première image est la photo principale
              </span>
            </div>

            <div className="flex gap-2">
              <Input
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addImage())}
                placeholder="https://res.cloudinary.com/... ou /images/..."
                className="h-10 rounded-xl flex-1"
              />
              <Button type="button" variant="outline" onClick={addImage} className="h-10 rounded-xl px-4 text-xs font-semibold cursor-pointer">
                Ajouter l&apos;image
              </Button>
            </div>

            {images.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-1">
                {images.map((url, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      "group relative rounded-2xl overflow-hidden border bg-slate-50",
                      idx === 0 ? "border-[#8C6542] ring-2 ring-[#8C6542]/20" : "border-zinc-200"
                    )}
                  >
                    <div className="relative aspect-[4/5] w-full">
                      <NextImage src={url} alt={`Photo ${idx + 1}`} fill sizes="180px" className="object-cover" />
                    </div>
                    {idx === 0 && (
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#2D241E]/85 text-white text-[9px] font-bold uppercase tracking-wider">
                        Principale
                      </span>
                    )}
                    <div className="flex items-center justify-between p-1.5 bg-white border-t border-zinc-100">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveImage(idx, -1)}
                          aria-label="Déplacer à gauche"
                          className="h-7 w-7 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                        >
                          <ChevronLeftIcon className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === images.length - 1}
                          onClick={() => moveImage(idx, 1)}
                          aria-label="Déplacer à droite"
                          className="h-7 w-7 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                        >
                          <ChevronRightIcon className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                        aria-label="Supprimer l'image"
                        className="h-7 w-7 rounded-lg flex items-center justify-center text-rose-500 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-10 rounded-2xl border border-dashed border-zinc-200 flex flex-col items-center justify-center text-slate-400 gap-2">
                <Box className="w-7 h-7" />
                <span className="text-xs font-medium">Aucune image ajoutée</span>
              </div>
            )}
          </Card>
        </div>

        {/* Right 4 Columns: Status, Pricing, Inventory, Organisation, Danger Zone */}
        <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-20">
          {/* Statut & Visibilité */}
          <Card className="p-5 rounded-2xl border-zinc-200/70 bg-white shadow-2xs space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800 border-b border-zinc-100 pb-3">
              Statut &amp; Visibilité
            </h2>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setStatus("ACTIVE")}
                className={cn(
                  "flex items-center justify-center gap-2 h-11 rounded-xl border text-xs font-bold transition-all cursor-pointer",
                  status === "ACTIVE"
                    ? "bg-emerald-50 border-emerald-500 text-emerald-800"
                    : "bg-white border-zinc-200 text-slate-500 hover:bg-slate-50"
                )}
              >
                <TickCircle className="w-4 h-4" /> Actif
              </button>
              <button
                type="button"
                onClick={() => setStatus("SUSPENDED")}
                className={cn(
                  "flex items-center justify-center gap-2 h-11 rounded-xl border text-xs font-bold transition-all cursor-pointer",
                  status === "SUSPENDED"
                    ? "bg-rose-50 border-rose-500 text-rose-800"
                    : "bg-white border-zinc-200 text-slate-500 hover:bg-slate-50"
                )}
              >
                <Danger className="w-4 h-4" /> Suspendu
              </button>
            </div>
          </Card>

          {/* Tarification & Stock */}
          <Card className="p-5 rounded-2xl border-zinc-200/70 bg-white shadow-2xs space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800 border-b border-zinc-100 pb-3">
              Prix &amp; Inventaire
            </h2>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Prix (F CFA)
                </label>
                <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isQuoteOnly}
                    onChange={(e) => setIsQuoteOnly(e.target.checked)}
                    className="rounded border-zinc-300 accent-[#2D241E]"
                  />
                  Sur devis
                </label>
              </div>
              <Input
                type="number"
                min="0"
                disabled={isQuoteOnly}
                value={isQuoteOnly ? "" : price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder={isQuoteOnly ? "Sur devis" : "Ex : 8500"}
                className="h-11 rounded-xl font-bold text-base"
              />
            </div>

            <div className="space-y-2 pt-2 border-t border-zinc-100">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600 block">
                Stock disponible
              </label>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => setStock((s) => String(Math.max(0, Number(s || 0) - 1)))}
                  className="h-11 w-11 rounded-xl shrink-0 cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </Button>
                <Input
                  type="number"
                  min="0"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  className="h-11 rounded-xl text-center font-bold text-base"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => setStock((s) => String(Math.max(0, Number(s || 0) + 1)))}
                  className="h-11 w-11 rounded-xl shrink-0 cursor-pointer"
                >
                  <Add className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </Card>

          {/* Organisation (Artisan & Catégorie) */}
          <Card className="p-5 rounded-2xl border-zinc-200/70 bg-white shadow-2xs space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800 border-b border-zinc-100 pb-3">
              Organisation
            </h2>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Boutique / Artisan *
              </label>
              <select
                value={shopId}
                onChange={(e) => setShopId(e.target.value)}
                className="w-full h-11 rounded-xl border border-input bg-background px-3 text-sm font-medium"
              >
                <option value="">Sélectionner une boutique</option>
                {shops.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Catégorie
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full h-11 rounded-xl border border-input bg-background px-3 text-sm font-medium"
              >
                <option value="">Sans catégorie</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </Card>

          {/* Statistiques & Suppression */}
          {isEditing && (
            <Card className="p-5 rounded-2xl border-zinc-200/70 bg-white shadow-2xs space-y-4">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800 border-b border-zinc-100 pb-3">
                Activité &amp; Zone sensible
              </h2>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2.5 rounded-xl bg-slate-50">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Cmd</span>
                  <span className="text-base font-bold text-slate-900">{product._count?.orderItems ?? 0}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Avis</span>
                  <span className="text-base font-bold text-slate-900">{product._count?.reviews ?? 0}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Favoris</span>
                  <span className="text-base font-bold text-slate-900">{product._count?.wishlistedBy ?? 0}</span>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                disabled={saving}
                onClick={() => setDeleteConfirmOpen(true)}
                className="w-full h-10 rounded-xl border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold gap-2 cursor-pointer"
              >
                <Trash className="w-4 h-4" /> Supprimer ce produit
              </Button>
            </Card>
          )}
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl bg-white border-none shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-slate-900">Supprimer ce produit ?</DialogTitle>
            <DialogDescription className="text-slate-500">
              Si ce produit figure dans des commandes existantes, il sera archivé en statut Suspendu pour préserver l&apos;historique. Sinon, il sera supprimé définitivement.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="ghost"
              className="rounded-xl font-semibold text-slate-500 cursor-pointer"
              onClick={() => setDeleteConfirmOpen(false)}
            >
              Annuler
            </Button>
            <Button
              disabled={saving}
              onClick={handleDelete}
              className="rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold cursor-pointer"
            >
              {saving ? "Traitement..." : "Confirmer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
