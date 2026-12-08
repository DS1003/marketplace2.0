"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import NextImage from "next/image"
import { useRouter } from "next/navigation"
import {
  Box, Add, SearchNormal, More, Filter, Eye, Edit2, Trash, Tag,
  TickCircle, Danger, Shop, Copy, Minus
} from "reicon-react"
import { Download, Link2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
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
  updateProductStatus,
  deleteProduct,
  createAdminProduct,
  updateAdminProduct,
  duplicateAdminProduct,
  bulkUpdateProductStatus,
  bulkDeleteProducts,
} from "@/lib/actions/admin"

type StatusFilter = "ALL" | "ACTIVE" | "SUSPENDED" | "OUT_OF_STOCK" | "QUOTE"

interface ProductFormState {
  id?: string
  name: string
  description: string
  price: string
  isQuoteOnly: boolean
  stock: string
  shopId: string
  categoryId: string
  status: "ACTIVE" | "SUSPENDED"
  images: string[]
}

function ProductThumb({ src, alt }: { src?: string; alt: string }) {
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    return (
      <div className="h-12 w-12 rounded-xl bg-stone-100 border border-stone-200/70 flex items-center justify-center text-stone-400 shrink-0">
        <Box className="h-5 w-5" />
      </div>
    )
  }

  return (
    <div className="relative h-12 w-12 rounded-xl overflow-hidden bg-stone-100 border border-stone-200/70 shrink-0">
      <NextImage
        src={src}
        alt={alt}
        fill
        sizes="48px"
        className="object-cover"
        onError={() => setFailed(true)}
      />
    </div>
  )
}

export default function AdminProductsClient({
  initialProducts = [],
  shops = [],
  categories = [],
}: {
  initialProducts?: any[]
  shops?: any[]
  categories?: any[]
}) {
  const router = useRouter()

  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL")
  const [categoryFilter, setCategoryFilter] = useState("ALL")
  const [shopFilter, setShopFilter] = useState("ALL")
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [isUpdating, setIsUpdating] = useState(false)

  const [suspendDialog, setSuspendDialog] = useState<{ open: boolean; productId: string; reason: string }>({
    open: false,
    productId: "",
    reason: "",
  })

  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; ids: string[]; label: string }>({
    open: false,
    ids: [],
    label: "",
  })

  const [editorOpen, setEditorOpen] = useState(false)
  const [newImageUrl, setNewImageUrl] = useState("")
  const [form, setForm] = useState<ProductFormState>({
    name: "",
    description: "",
    price: "",
    isQuoteOnly: false,
    stock: "10",
    shopId: shops[0]?.id || "",
    categoryId: categories[0]?.id || "",
    status: "ACTIVE",
    images: [],
  })

  // KPI metrics
  const stats = useMemo(() => {
    const total = initialProducts.length
    const active = initialProducts.filter((p) => p.status === "ACTIVE").length
    const suspended = initialProducts.filter((p) => p.status === "SUSPENDED").length
    const attention = initialProducts.filter((p) => p.stock === 0 || p.price == null).length
    return { total, active, suspended, attention }
  }, [initialProducts])

  // Unique category and shop names for filter dropdowns
  const categoryOptions = useMemo(() => {
    const names = Array.from(new Set(initialProducts.map((p) => p.category?.name).filter(Boolean)))
    return ["ALL", ...names]
  }, [initialProducts])

  const shopOptions = useMemo(() => {
    const names = Array.from(new Set(initialProducts.map((p) => p.shop?.name).filter(Boolean)))
    return ["ALL", ...names]
  }, [initialProducts])

  // Filtered list
  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase()
    return initialProducts.filter((product) => {
      const matchesSearch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.id.toLowerCase().includes(q) ||
        product.shop?.name?.toLowerCase().includes(q) ||
        product.category?.name?.toLowerCase().includes(q)

      const matchesCategory = categoryFilter === "ALL" || product.category?.name === categoryFilter
      const matchesShop = shopFilter === "ALL" || product.shop?.name === shopFilter

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && product.status === "ACTIVE") ||
        (statusFilter === "SUSPENDED" && product.status === "SUSPENDED") ||
        (statusFilter === "OUT_OF_STOCK" && product.stock === 0) ||
        (statusFilter === "QUOTE" && product.price == null)

      return matchesSearch && matchesCategory && matchesShop && matchesStatus
    })
  }, [initialProducts, search, categoryFilter, shopFilter, statusFilter])

  const allFilteredSelected =
    filteredProducts.length > 0 && filteredProducts.every((p) => selectedIds.includes(p.id))

  const toggleSelectAll = () => {
    if (allFilteredSelected) {
      setSelectedIds([])
    } else {
      setSelectedIds(filteredProducts.map((p) => p.id))
    }
  }

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const openCreateModal = () => {
    setNewImageUrl("")
    setForm({
      name: "",
      description: "",
      price: "",
      isQuoteOnly: false,
      stock: "10",
      shopId: shops[0]?.id || "",
      categoryId: categories[0]?.id || "",
      status: "ACTIVE",
      images: [],
    })
    setEditorOpen(true)
  }

  const openEditModal = (product: any) => {
    setNewImageUrl("")
    setForm({
      id: product.id,
      name: product.name || "",
      description: product.description || "",
      price: product.price != null ? String(product.price) : "",
      isQuoteOnly: product.price == null,
      stock: String(product.stock ?? 0),
      shopId: product.shopId || product.shop?.id || shops[0]?.id || "",
      categoryId: product.categoryId || product.category?.id || "",
      status: product.status === "SUSPENDED" ? "SUSPENDED" : "ACTIVE",
      images: Array.isArray(product.images) ? product.images : [],
    })
    setEditorOpen(true)
  }

  const handleSaveProduct = async () => {
    if (!form.name.trim()) {
      toast.error("Le nom du produit est requis.")
      return
    }
    if (!form.shopId) {
      toast.error("Veuillez sélectionner une boutique / un artisan.")
      return
    }

    const parsedPrice = form.isQuoteOnly
      ? null
      : form.price.trim() === ""
        ? null
        : Number(form.price)

    if (!form.isQuoteOnly && (parsedPrice === null || Number.isNaN(parsedPrice) || parsedPrice < 0)) {
      toast.error("Veuillez saisir un prix valide ou cocher « Sur devis ».")
      return
    }

    setIsUpdating(true)
    try {
      const payload = {
        name: form.name,
        description: form.description,
        price: parsedPrice,
        stock: Number(form.stock || 0),
        shopId: form.shopId,
        categoryId: form.categoryId || null,
        status: form.status,
        images: form.images,
      }

      if (form.id) {
        await updateAdminProduct(form.id, payload)
        toast.success("Produit mis à jour avec succès.")
      } else {
        await createAdminProduct(payload)
        toast.success("Produit créé avec succès.")
      }
      setEditorOpen(false)
      router.refresh()
    } catch {
      toast.error("Erreur lors de l'enregistrement du produit.")
    } finally {
      setIsUpdating(false)
    }
  }

  const handleQuickStock = async (product: any, delta: number) => {
    const nextStock = Math.max(0, (product.stock ?? 0) + delta)
    if (nextStock === product.stock) return
    setIsUpdating(true)
    try {
      await updateAdminProduct(product.id, { stock: nextStock })
      toast.success(`Stock mis à jour : ${nextStock}`)
      router.refresh()
    } catch {
      toast.error("Impossible de mettre à jour le stock.")
    } finally {
      setIsUpdating(false)
    }
  }

  const handleUpdateStatus = async (id: string, newStatus: "ACTIVE" | "SUSPENDED", reason?: string) => {
    setIsUpdating(true)
    try {
      await updateProductStatus(id, newStatus, reason)
      toast.success(newStatus === "ACTIVE" ? "Produit activé" : "Produit suspendu")
      if (newStatus === "SUSPENDED") {
        setSuspendDialog({ open: false, productId: "", reason: "" })
      }
      router.refresh()
    } catch {
      toast.error("Erreur lors de la mise à jour du statut")
    } finally {
      setIsUpdating(false)
    }
  }

  const handleDuplicate = async (id: string) => {
    setIsUpdating(true)
    try {
      await duplicateAdminProduct(id)
      toast.success("Produit dupliqué (en statut Suspendu)")
      router.refresh()
    } catch {
      toast.error("Erreur lors de la duplication")
    } finally {
      setIsUpdating(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (deleteDialog.ids.length === 0) return
    setIsUpdating(true)
    try {
      if (deleteDialog.ids.length === 1) {
        const res = await deleteProduct(deleteDialog.ids[0])
        if (res?.archived) {
          toast.info("Produit archivé (Suspendu) car il figure dans des commandes existantes.")
        } else {
          toast.success("Produit supprimé")
        }
      } else {
        const res = await bulkDeleteProducts(deleteDialog.ids)
        if (res?.archivedCount && res.deletedCount) {
          toast.info(`${res.deletedCount} supprimé(s), ${res.archivedCount} archivé(s) (liés à des commandes).`)
        } else if (res?.archivedCount) {
          toast.info(`${res.archivedCount} produit(s) archivé(s) (liés à des commandes existantes).`)
        } else {
          toast.success(`${deleteDialog.ids.length} produits supprimés`)
        }
      }
      setSelectedIds((prev) => prev.filter((id) => !deleteDialog.ids.includes(id)))
      setDeleteDialog({ open: false, ids: [], label: "" })
      router.refresh()
    } catch {
      toast.error("Erreur lors de la suppression")
    } finally {
      setIsUpdating(false)
    }
  }

  const handleBulkStatus = async (status: "ACTIVE" | "SUSPENDED") => {
    if (selectedIds.length === 0) return
    setIsUpdating(true)
    try {
      await bulkUpdateProductStatus(selectedIds, status)
      toast.success(
        `${selectedIds.length} produit(s) ${status === "ACTIVE" ? "activé(s)" : "suspendu(s)"}`
      )
      setSelectedIds([])
      router.refresh()
    } catch {
      toast.error("Erreur lors de l'action groupée")
    } finally {
      setIsUpdating(false)
    }
  }

  const handleExportCsv = () => {
    const headers = ["ID", "Nom", "Artisan", "Catégorie", "Prix (FCFA)", "Stock", "Statut"]
    const rows = filteredProducts.map((p) => [
      p.id,
      `"${String(p.name || "").replace(/"/g, '""')}"`,
      `"${String(p.shop?.name || "").replace(/"/g, '""')}"`,
      `"${String(p.category?.name || "Sans Catégorie").replace(/"/g, '""')}"`,
      p.price != null ? p.price : "Sur devis",
      p.stock ?? 0,
      p.status,
    ])
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `moomel-catalogue-${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    URL.revokeObjectURL(url)
    toast.success("Export CSV téléchargé")
  }

  const resetFilters = () => {
    setSearch("")
    setStatusFilter("ALL")
    setCategoryFilter("ALL")
    setShopFilter("ALL")
  }

  const hasActiveFilters =
    search !== "" || statusFilter !== "ALL" || categoryFilter !== "ALL" || shopFilter !== "ALL"

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Catalogue Produits</h1>
          <p className="text-xs sm:text-[13px] text-slate-500 mt-0.5">
            Pilotez l&apos;ensemble du catalogue, les prix, les stocks et la visibilité des soins.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            onClick={handleExportCsv}
            className="h-10 rounded-xl border-zinc-200 bg-white text-slate-700 hover:bg-slate-50 text-xs font-semibold px-4 gap-2 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" /> Exporter CSV
          </Button>
          <Button
            asChild
            className="h-10 rounded-xl bg-[#2D241E] hover:bg-[#3F3127] text-white font-semibold text-xs px-5 shadow-xs gap-2 cursor-pointer"
          >
            <Link href="/admin/products/new">
              <Add className="h-4 w-4" /> Ajouter un produit
            </Link>
          </Button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => setStatusFilter("ALL")}
          className={cn(
            "text-left p-4 rounded-2xl border bg-white transition-all cursor-pointer",
            statusFilter === "ALL" ? "border-slate-900 ring-1 ring-slate-900/10 shadow-xs" : "border-zinc-200/70 hover:border-zinc-300"
          )}
        >
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Total Catalogue</span>
          <p className="text-2xl font-bold text-slate-900 mt-1">{stats.total}</p>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("ACTIVE")}
          className={cn(
            "text-left p-4 rounded-2xl border bg-white transition-all cursor-pointer",
            statusFilter === "ACTIVE" ? "border-emerald-600 ring-1 ring-emerald-600/20 shadow-xs" : "border-zinc-200/70 hover:border-zinc-300"
          )}
        >
          <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-600">En ligne (Actifs)</span>
          <p className="text-2xl font-bold text-slate-900 mt-1">{stats.active}</p>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("SUSPENDED")}
          className={cn(
            "text-left p-4 rounded-2xl border bg-white transition-all cursor-pointer",
            statusFilter === "SUSPENDED" ? "border-rose-500 ring-1 ring-rose-500/20 shadow-xs" : "border-zinc-200/70 hover:border-zinc-300"
          )}
        >
          <span className="text-[10px] font-bold uppercase tracking-widest text-rose-500">Suspendus</span>
          <p className="text-2xl font-bold text-slate-900 mt-1">{stats.suspended}</p>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("OUT_OF_STOCK")}
          className={cn(
            "text-left p-4 rounded-2xl border bg-white transition-all cursor-pointer",
            statusFilter === "OUT_OF_STOCK" ? "border-amber-500 ring-1 ring-amber-500/20 shadow-xs" : "border-zinc-200/70 hover:border-zinc-300"
          )}
        >
          <span className="text-[10px] font-bold uppercase tracking-widest text-amber-600">Rupture / Sur devis</span>
          <p className="text-2xl font-bold text-slate-900 mt-1">{stats.attention}</p>
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white p-3.5 rounded-2xl border border-zinc-200/70 shadow-2xs space-y-3">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
          <div className="relative flex-1">
            <SearchNormal className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Rechercher par nom, ID, artisan ou catégorie..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-slate-50/70 border-zinc-200/70 rounded-xl h-10 pl-10 text-xs sm:text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Category Filter */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="h-10 rounded-xl px-4 gap-2 border-zinc-200 text-xs font-semibold bg-white text-slate-700 cursor-pointer">
                  <Filter className="h-3.5 w-3.5 text-slate-400" />
                  <span className="max-w-[140px] truncate">
                    {categoryFilter === "ALL" ? "Catégorie" : categoryFilter}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-xl shadow-xl max-h-72 overflow-y-auto">
                {categoryOptions.map((cat) => (
                  <DropdownMenuItem
                    key={cat}
                    onClick={() => setCategoryFilter(cat)}
                    className={cn("text-xs font-medium cursor-pointer", categoryFilter === cat && "bg-slate-100 font-bold")}
                  >
                    {cat === "ALL" ? "Toutes les catégories" : cat}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Shop Filter */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="h-10 rounded-xl px-4 gap-2 border-zinc-200 text-xs font-semibold bg-white text-slate-700 cursor-pointer">
                  <Shop className="h-3.5 w-3.5 text-slate-400" />
                  <span className="max-w-[140px] truncate">
                    {shopFilter === "ALL" ? "Artisan" : shopFilter}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-xl shadow-xl max-h-72 overflow-y-auto">
                {shopOptions.map((s) => (
                  <DropdownMenuItem
                    key={s}
                    onClick={() => setShopFilter(s)}
                    className={cn("text-xs font-medium cursor-pointer", shopFilter === s && "bg-slate-100 font-bold")}
                  >
                    {s === "ALL" ? "Tous les artisans" : s}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {hasActiveFilters && (
              <Button
                variant="ghost"
                onClick={resetFilters}
                className="h-10 rounded-xl px-3 text-xs font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                Réinitialiser
              </Button>
            )}
          </div>
        </div>

        {/* Status Pills */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-zinc-100">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "ALL", label: "Tous" },
                { id: "ACTIVE", label: "Actifs" },
                { id: "SUSPENDED", label: "Suspendus" },
                { id: "OUT_OF_STOCK", label: "Rupture (0)" },
                { id: "QUOTE", label: "Sur devis" },
              ] as { id: StatusFilter; label: string }[]
            ).map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setStatusFilter(pill.id)}
                className={cn(
                  "px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer",
                  statusFilter === pill.id
                    ? "bg-[#2D241E] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
                )}
              >
                {pill.label}
              </button>
            ))}
          </div>
          <span className="text-xs text-slate-400 font-medium">
            {filteredProducts.length} résultat{filteredProducts.length > 1 ? "s" : ""}
          </span>
        </div>
      </div>

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-[#2D241E] text-white shadow-md">
          <span className="text-xs font-semibold">
            {selectedIds.length} produit{selectedIds.length > 1 ? "s" : ""} sélectionné{selectedIds.length > 1 ? "s" : ""}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              disabled={isUpdating}
              onClick={() => handleBulkStatus("ACTIVE")}
              className="h-8 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
            >
              Activer
            </Button>
            <Button
              size="sm"
              variant="secondary"
              disabled={isUpdating}
              onClick={() => handleBulkStatus("SUSPENDED")}
              className="h-8 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold cursor-pointer"
            >
              Suspendre
            </Button>
            <Button
              size="sm"
              variant="secondary"
              disabled={isUpdating}
              onClick={() =>
                setDeleteDialog({
                  open: true,
                  ids: selectedIds,
                  label: `${selectedIds.length} produit(s) sélectionné(s)`,
                })
              }
              className="h-8 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold cursor-pointer"
            >
              Supprimer
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setSelectedIds([])}
              className="h-8 rounded-lg text-white/75 hover:text-white hover:bg-white/10 text-xs cursor-pointer"
            >
              Annuler
            </Button>
          </div>
        </div>
      )}

      {/* Products Table */}
      <Card className="border-zinc-200/70 shadow-2xs rounded-2xl bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left bg-slate-50/70 border-b border-zinc-100">
                <th className="pl-5 pr-2 py-3.5 w-10">
                  <input
                    type="checkbox"
                    aria-label="Tout sélectionner"
                    checked={allFilteredSelected}
                    onChange={toggleSelectAll}
                    className="h-4 w-4 rounded border-zinc-300 accent-[#2D241E] cursor-pointer"
                  />
                </th>
                <th className="px-4 py-3.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">Produit</th>
                <th className="px-4 py-3.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">Catégorie / Artisan</th>
                <th className="px-4 py-3.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">Prix</th>
                <th className="px-4 py-3.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">Stock</th>
                <th className="px-4 py-3.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">Statut</th>
                <th className="px-5 py-3.5 text-right text-[10px] font-bold uppercase tracking-widest text-slate-400">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filteredProducts.map((product) => {
                const isSelected = selectedIds.includes(product.id)
                return (
                  <tr
                    key={product.id}
                    className={cn(
                      "group transition-colors",
                      isSelected ? "bg-amber-50/40" : "hover:bg-slate-50/60"
                    )}
                  >
                    <td className="pl-5 pr-2 py-3.5">
                      <input
                        type="checkbox"
                        aria-label={`Sélectionner ${product.name}`}
                        checked={isSelected}
                        onChange={() => toggleSelect(product.id)}
                        className="h-4 w-4 rounded border-zinc-300 accent-[#2D241E] cursor-pointer"
                      />
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3.5">
                        <ProductThumb src={product.images?.[0]} alt={product.name} />
                        <div className="min-w-0 max-w-[240px]">
                          <Link
                            href={`/admin/products/${product.id}`}
                            className="text-left text-sm font-semibold text-slate-900 hover:text-[#8C6542] transition-colors truncate block w-full"
                          >
                            {product.name}
                          </Link>
                          <div className="flex items-center gap-2 mt-0.5 text-[10px] text-slate-400 font-medium">
                            <span className="uppercase tracking-wider">#{product.id.slice(0, 8)}</span>
                            {product._count?.orderItems > 0 && (
                              <span>• {product._count.orderItems} cmd</span>
                            )}
                            {product._count?.reviews > 0 && (
                              <span>• {product._count.reviews} avis</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex flex-col gap-1">
                        <Badge className="w-fit h-5 rounded-md bg-slate-100 text-slate-700 font-semibold text-[10px] px-2 border-none">
                          <Tag className="mr-1 h-3 w-3" /> {product.category?.name || "Sans Catégorie"}
                        </Badge>
                        <span className="text-xs flex items-center text-slate-500 font-medium">
                          <Shop className="h-3 w-3 mr-1 text-slate-400" /> {product.shop?.name || "Inconnu"}
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap">
                      {product.price != null ? (
                        <span className="text-sm font-bold text-slate-900">
                          {Number(product.price).toLocaleString("fr-SN")} FCFA
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                          Sur devis
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5 bg-slate-50 border border-zinc-200/70 rounded-full px-1.5 py-0.5">
                        <button
                          type="button"
                          aria-label="Diminuer le stock"
                          disabled={isUpdating || product.stock <= 0}
                          onClick={() => handleQuickStock(product, -1)}
                          className="h-6 w-6 rounded-full flex items-center justify-center text-slate-500 hover:bg-white hover:text-slate-900 disabled:opacity-40 cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span
                          className={cn(
                            "text-xs font-bold min-w-[24px] text-center",
                            product.stock === 0 ? "text-rose-600" : product.stock < 10 ? "text-amber-600" : "text-emerald-700"
                          )}
                        >
                          {product.stock}
                        </span>
                        <button
                          type="button"
                          aria-label="Augmenter le stock"
                          disabled={isUpdating}
                          onClick={() => handleQuickStock(product, 1)}
                          className="h-6 w-6 rounded-full flex items-center justify-center text-slate-500 hover:bg-white hover:text-slate-900 disabled:opacity-40 cursor-pointer"
                        >
                          <Add className="h-3 w-3" />
                        </button>
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        disabled={isUpdating}
                        onClick={() =>
                          product.status === "ACTIVE"
                            ? setSuspendDialog({ open: true, productId: product.id, reason: "" })
                            : handleUpdateStatus(product.id, "ACTIVE")
                        }
                        title={product.status === "ACTIVE" ? "Cliquer pour suspendre" : "Cliquer pour activer"}
                        className="cursor-pointer"
                      >
                        <Badge
                          className={cn(
                            "uppercase text-[10px] h-6 px-2.5 font-bold tracking-wider border-none",
                            product.status === "ACTIVE"
                              ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              : "bg-rose-50 text-rose-700 hover:bg-rose-100"
                          )}
                        >
                          {product.status === "ACTIVE" ? "Actif" : "Suspendu"}
                        </Badge>
                      </button>
                    </td>

                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          asChild
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                        >
                          <Link href={`/admin/products/${product.id}`} aria-label="Modifier le produit">
                            <Edit2 className="h-4 w-4" />
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Voir en ligne"
                          onClick={() => window.open(`/product/${product.id}`, "_blank")}
                          className="h-8 w-8 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>

                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label="Plus d'options"
                              className="h-8 w-8 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                            >
                              <More className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-52 p-1.5 rounded-xl shadow-xl border border-zinc-100 bg-white">
                            <DropdownMenuItem
                              className="rounded-lg py-2 px-3 text-xs font-medium cursor-pointer gap-2"
                              onClick={() => router.push(`/admin/products/${product.id}`)}
                            >
                              <Edit2 className="h-3.5 w-3.5 text-slate-600" /> Modifier
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="rounded-lg py-2 px-3 text-xs font-medium cursor-pointer gap-2"
                              onClick={() => window.open(`/product/${product.id}`, "_blank")}
                            >
                              <Eye className="h-3.5 w-3.5 text-slate-600" /> Voir en ligne
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="rounded-lg py-2 px-3 text-xs font-medium cursor-pointer gap-2"
                              onClick={() => handleDuplicate(product.id)}
                            >
                              <Copy className="h-3.5 w-3.5 text-slate-600" /> Dupliquer
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="rounded-lg py-2 px-3 text-xs font-medium cursor-pointer gap-2"
                              onClick={() => {
                                navigator.clipboard.writeText(`${window.location.origin}/product/${product.id}`)
                                toast.success("Lien produit copié")
                              }}
                            >
                              <Link2 className="h-3.5 w-3.5 text-slate-600" /> Copier le lien
                            </DropdownMenuItem>

                            <DropdownMenuSeparator className="my-1" />

                            {product.status === "ACTIVE" ? (
                              <DropdownMenuItem
                                className="rounded-lg py-2 px-3 text-xs font-medium text-amber-700 focus:bg-amber-50 cursor-pointer gap-2"
                                onClick={() => setSuspendDialog({ open: true, productId: product.id, reason: "" })}
                              >
                                <Danger className="h-3.5 w-3.5" /> Suspendre
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem
                                className="rounded-lg py-2 px-3 text-xs font-medium text-emerald-700 focus:bg-emerald-50 cursor-pointer gap-2"
                                onClick={() => handleUpdateStatus(product.id, "ACTIVE")}
                              >
                                <TickCircle className="h-3.5 w-3.5" /> Activer
                              </DropdownMenuItem>
                            )}

                            <DropdownMenuItem
                              className="rounded-lg py-2 px-3 text-xs font-medium text-rose-600 focus:bg-rose-50 cursor-pointer gap-2"
                              onClick={() =>
                                setDeleteDialog({ open: true, ids: [product.id], label: product.name })
                              }
                            >
                              <Trash className="h-3.5 w-3.5" /> Supprimer
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </td>
                  </tr>
                )
              })}

              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-14 text-center text-slate-400 text-sm font-medium">
                    Aucun produit ne correspond aux filtres sélectionnés.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Create / Edit Product Dialog */}
      <Dialog open={editorOpen} onOpenChange={setEditorOpen}>
        <DialogContent className="sm:max-w-2xl rounded-3xl bg-white border border-zinc-200/70 shadow-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-slate-900">
              {form.id ? "Modifier le produit" : "Ajouter un nouveau produit"}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Renseignez les informations complètes du soin, la tarification et le stock.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-2">
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Nom du produit *
              </label>
              <Input
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Ex : Huile de Touloucouna Pure"
                className="h-10 rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Boutique / Artisan *
              </label>
              <select
                value={form.shopId}
                onChange={(e) => setForm((f) => ({ ...f, shopId: e.target.value }))}
                className="w-full h-10 rounded-xl border border-input bg-background px-3 text-sm"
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
                value={form.categoryId}
                onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
                className="w-full h-10 rounded-xl border border-input bg-background px-3 text-sm"
              >
                <option value="">Sans catégorie</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Prix (F CFA)
                </label>
                <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isQuoteOnly}
                    onChange={(e) => setForm((f) => ({ ...f, isQuoteOnly: e.target.checked }))}
                    className="rounded border-zinc-300 accent-[#2D241E]"
                  />
                  Sur devis
                </label>
              </div>
              <Input
                type="number"
                min="0"
                disabled={form.isQuoteOnly}
                value={form.isQuoteOnly ? "" : form.price}
                onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                placeholder={form.isQuoteOnly ? "Sur devis" : "Ex : 8500"}
                className="h-10 rounded-xl"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Stock
                </label>
                <Input
                  type="number"
                  min="0"
                  value={form.stock}
                  onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))}
                  className="h-10 rounded-xl"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Statut
                </label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, status: e.target.value as "ACTIVE" | "SUSPENDED" }))
                  }
                  className="w-full h-10 rounded-xl border border-input bg-background px-3 text-sm"
                >
                  <option value="ACTIVE">Actif</option>
                  <option value="SUSPENDED">Suspendu</option>
                </select>
              </div>
            </div>

            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Description
              </label>
              <Textarea
                rows={4}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="Description botanique, bienfaits, actifs et spécifications..."
                className="rounded-xl resize-y"
              />
            </div>

            <div className="sm:col-span-2 space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Images (URL)
              </label>
              <div className="flex gap-2">
                <Input
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  placeholder="https://res.cloudinary.com/... ou /images/..."
                  className="h-10 rounded-xl flex-1"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    const trimmed = newImageUrl.trim()
                    if (!trimmed) return
                    setForm((f) => ({ ...f, images: [...f.images, trimmed] }))
                    setNewImageUrl("")
                  }}
                  className="h-10 rounded-xl px-4 text-xs font-semibold cursor-pointer"
                >
                  Ajouter
                </Button>
              </div>

              {form.images.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {form.images.map((url, idx) => (
                    <div key={idx} className="relative group w-16 h-16 rounded-xl overflow-hidden border border-zinc-200 bg-slate-50">
                      <NextImage src={url} alt={`Aperçu ${idx + 1}`} fill sizes="64px" className="object-cover" />
                      <button
                        type="button"
                        aria-label="Retirer l'image"
                        onClick={() =>
                          setForm((f) => ({ ...f, images: f.images.filter((_, i) => i !== idx) }))
                        }
                        className="absolute top-1 right-1 h-5 w-5 rounded-full bg-black/70 text-white text-[10px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="ghost"
              onClick={() => setEditorOpen(false)}
              className="rounded-xl font-semibold text-slate-500 cursor-pointer"
            >
              Annuler
            </Button>
            <Button
              disabled={isUpdating}
              onClick={handleSaveProduct}
              className="rounded-xl bg-[#2D241E] hover:bg-[#3F3127] text-white font-semibold px-6 cursor-pointer"
            >
              {isUpdating ? "Enregistrement..." : form.id ? "Enregistrer" : "Créer le produit"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog for Suspending */}
      <Dialog open={suspendDialog.open} onOpenChange={(open) => setSuspendDialog((prev) => ({ ...prev, open }))}>
        <DialogContent className="sm:max-w-md rounded-2xl bg-white border-none shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-slate-800">Suspendre le produit</DialogTitle>
            <DialogDescription className="text-slate-500 font-medium">
              Veuillez indiquer la raison de la suspension. Elle sera notifiée à l&apos;artisan.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Textarea
              placeholder="Raison de la suspension (ex: Image non conforme, prix à corriger...)"
              value={suspendDialog.reason}
              onChange={(e) => setSuspendDialog((prev) => ({ ...prev, reason: e.target.value }))}
              className="resize-none h-24 rounded-xl bg-slate-50 border-zinc-200 focus:ring-amber-500/20"
            />
          </div>
          <DialogFooter>
            <Button
              variant="ghost"
              className="rounded-xl font-bold text-slate-500 cursor-pointer"
              onClick={() => setSuspendDialog({ open: false, productId: "", reason: "" })}
            >
              Annuler
            </Button>
            <Button
              className="rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold cursor-pointer"
              onClick={() => handleUpdateStatus(suspendDialog.productId, "SUSPENDED", suspendDialog.reason)}
              disabled={isUpdating || !suspendDialog.reason.trim()}
            >
              {isUpdating ? "Suspension..." : "Confirmer la suspension"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog for Delete Confirmation */}
      <Dialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog((prev) => ({ ...prev, open }))}>
        <DialogContent className="sm:max-w-md rounded-2xl bg-white border-none shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-slate-900">Confirmer la suppression</DialogTitle>
            <DialogDescription className="text-slate-500">
              Voulez-vous vraiment supprimer <strong>{deleteDialog.label}</strong> ? Cette action est irréversible.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="ghost"
              className="rounded-xl font-semibold text-slate-500 cursor-pointer"
              onClick={() => setDeleteDialog({ open: false, ids: [], label: "" })}
            >
              Annuler
            </Button>
            <Button
              disabled={isUpdating}
              onClick={handleConfirmDelete}
              className="rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold cursor-pointer"
            >
              {isUpdating ? "Suppression..." : "Supprimer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
