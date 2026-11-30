"use client"

import { useCallback, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Search, Bag2, Menu, User } from "reicon-react"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"

interface SearchCommandProps {
  isOpen: boolean
  setIsOpen: (isOpen: boolean) => void
}

export function SearchCommand({ isOpen, setIsOpen }: SearchCommandProps) {
  const router = useRouter()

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

  const runCommand = useCallback((command: () => void) => {
    setIsOpen(false)
    command()
  }, [setIsOpen])

  return (
    <CommandDialog open={isOpen} onOpenChange={setIsOpen}>
      <CommandInput placeholder="Rechercher un soin, un rituel, un actif (baobab, touloucouna, hibiscus...)" />
      <CommandList className="max-h-[70vh]">
        <CommandEmpty>Aucun soin botanique trouvé.</CommandEmpty>
        <CommandGroup heading="Suggestions">
          <CommandItem onSelect={() => runCommand(() => router.push("/marketplace"))} className="cursor-pointer">
            <Bag2 size={16} className="mr-2 text-[#8C6542] dark:text-[#D4A574]" />
            <span>Parcourir toute la boutique</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => router.push("/categories"))} className="cursor-pointer">
            <Menu size={16} className="mr-2 text-[#8C6542] dark:text-[#D4A574]" />
            <span>Explorer les rituels & collections</span>
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Collections Botaniques">
          <CommandItem onSelect={() => runCommand(() => router.push("/marketplace?category=Visage"))} className="cursor-pointer">
            Soins du Visage
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => router.push("/marketplace?category=Huiles%20botaniques%20%26%20bien-%C3%AAtre"))} className="cursor-pointer">
            Huiles Botaniques & Bien-être
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => router.push("/marketplace?category=Savons%20botaniques"))} className="cursor-pointer">
            Savons Saponifiés à Froid
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => router.push("/marketplace?category=Cheveux"))} className="cursor-pointer">
            Rituels Capillaires
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => router.push("/marketplace?category=Corps"))} className="cursor-pointer">
            Soins & Beurres pour le Corps
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Compte">
          <CommandItem onSelect={() => runCommand(() => router.push("/account"))} className="cursor-pointer">
            <User size={16} className="mr-2 text-[#8C6542] dark:text-[#D4A574]" />
            <span>Mon Compte</span>
            <kbd className="ml-auto pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100">
              <span className="text-xs">⌘</span>K
            </kbd>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  )
}
