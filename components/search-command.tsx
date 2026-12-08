"use client"

import { useCallback, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import NextImage from "next/image"
import { ShoppingCart, Menu, User, Sparkles, Leaf } from "reicon-react"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"
import { getPublicProducts } from "@/lib/actions/public"
import { formatPrice } from "@/lib/utils"

interface SearchCommandProps {
  isOpen: boolean
  setIsOpen: (isOpen: boolean) => void
}

const ACTIVE_INGREDIENTS = [
  { id: "baobab", label: "Baobab Doré", emoji: "🌿" },
  { id: "touloucouna", label: "Touloucouna Sauvage", emoji: "🪵" },
  { id: "hibiscus", label: "Fleurs d'Hibiscus", emoji: "🌺" },
  { id: "karite", label: "Beurre de Karité", emoji: "🧈" },
  { id: "miel", label: "Miel de Casamance", emoji: "🍯" },
  { id: "sidr", label: "Feuilles de Sidr", emoji: "🍃" },
]

export function SearchCommand({ isOpen, setIsOpen }: SearchCommandProps) {
  const router = useRouter()
  const [products, setProducts] = useState<any[]>([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setIsOpen(!isOpen)
      }
    }
    document.addEventListener("keydown", down)
    return () => document.removeEventListener("keydown", down)
  }, [isOpen, setIsOpen])

  useEffect(() => {
    if (!isOpen || loaded) return
    let active = true
    getPublicProducts().then((res) => {
      if (active && res?.success && Array.isArray(res.data)) {
        setProducts(res.data)
        setLoaded(true)
      }
    }).catch(() => {})
    return () => { active = false }
  }, [isOpen, loaded])

  const runCommand = useCallback((command: () => void) => {
    setIsOpen(false)
    command()
  }, [setIsOpen])

  return (
    <CommandDialog
      open={isOpen}
      onOpenChange={setIsOpen}
      title="Recherche Moomel"
      description="Rechercher un soin botanique, une collection ou un actif de Casamance"
    >
      <CommandInput placeholder="Rechercher un soin, un actif (baobab, hibiscus...)" />
      <CommandList className="max-h-[58dvh] sm:max-h-[65dvh]">
        <CommandEmpty>Aucun soin botanique trouvé.</CommandEmpty>

        {products.length > 0 && (
          <>
            <CommandGroup heading="Soins Botaniques">
              {products.map((p) => {
                const hasImg = Array.isArray(p.images) && p.images.length > 0 && Boolean(p.images[0])
                return (
                  <CommandItem
                    key={p.id}
                    value={`${p.name} ${p.category?.name || ""} ${p.shop?.name || ""}`}
                    onSelect={() => runCommand(() => router.push(`/product/${p.id}`))}
                    className="cursor-pointer flex items-center gap-3 py-2.5"
                  >
                    <div className="relative w-9 aspect-[4/5] rounded-lg overflow-hidden bg-stone-100 shrink-0 border border-stone-200/70 flex items-center justify-center">
                      {hasImg ? (
                        <NextImage src={p.images[0]} alt={p.name} fill className="object-cover" sizes="36px" />
                      ) : (
                        <Leaf size={14} className="text-[#8C6542]" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs sm:text-sm font-medium text-foreground truncate">{p.name}</p>
                      <p className="text-[11px] text-muted-foreground truncate">
                        {p.category?.name || "Soin Botanique"} • {p.price ? formatPrice(p.price) : "Sur devis"}
                      </p>
                    </div>
                  </CommandItem>
                )
              })}
            </CommandGroup>
            <CommandSeparator />
          </>
        )}

        <CommandGroup heading="Actifs de Casamance">
          {ACTIVE_INGREDIENTS.map((act) => (
            <CommandItem
              key={act.id}
              value={`actif ${act.label} ${act.id}`}
              onSelect={() => runCommand(() => router.push(`/marketplace?tag=${encodeURIComponent(act.id)}`))}
              className="cursor-pointer"
            >
              <span className="mr-2 text-sm">{act.emoji}</span>
              <span>{act.label}</span>
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandSeparator />
        <CommandGroup heading="Collections Botaniques">
          <CommandItem onSelect={() => runCommand(() => router.push("/marketplace?category=Visage"))} className="cursor-pointer">
            <Sparkles size={15} className="mr-2 text-[#8C6542]" />
            <span>Soins du Visage</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => router.push("/marketplace?category=Huiles%20botaniques%20%26%20bien-%C3%AAtre"))} className="cursor-pointer">
            <Sparkles size={15} className="mr-2 text-[#8C6542]" />
            <span>Huiles Botaniques & Bien-être</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => router.push("/marketplace?category=Savons%20botaniques"))} className="cursor-pointer">
            <Sparkles size={15} className="mr-2 text-[#8C6542]" />
            <span>Savons Saponifiés à Froid</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => router.push("/marketplace?category=Cheveux"))} className="cursor-pointer">
            <Sparkles size={15} className="mr-2 text-[#8C6542]" />
            <span>Rituels Capillaires</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => router.push("/marketplace?category=Corps"))} className="cursor-pointer">
            <Sparkles size={15} className="mr-2 text-[#8C6542]" />
            <span>Soins & Baumes pour le Corps</span>
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />
        <CommandGroup heading="Navigation">
          <CommandItem onSelect={() => runCommand(() => router.push("/marketplace"))} className="cursor-pointer">
            <ShoppingCart size={16} className="mr-2 text-[#8C6542] dark:text-[#D4A574]" />
            <span>Parcourir toute la boutique</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => router.push("/categories"))} className="cursor-pointer">
            <Menu size={16} className="mr-2 text-[#8C6542] dark:text-[#D4A574]" />
            <span>Explorer les rituels & collections</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => router.push("/account"))} className="cursor-pointer">
            <User size={16} className="mr-2 text-[#8C6542] dark:text-[#D4A574]" />
            <span>Mon Compte</span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  )
}
