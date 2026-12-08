"use client"

import { useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import Link from "next/link"
import NextImage from "next/image"
import { X, ChevronRight, User, ShoppingCart, Category, Heart, Instagram, Global } from "reicon-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useRouter } from "next/navigation"
import { signOut } from "next-auth/react"

interface MobileMenuProps {
  isOpen: boolean
  setIsOpen: (isOpen: boolean) => void
  pathname: string
  session: any
  totalItems: number
  navLinks: { href: string; label: string }[]
}

export function MobileMenu({ isOpen, setIsOpen, pathname, session, totalItems, navLinks }: MobileMenuProps) {
  const router = useRouter()

  useEffect(() => {
    if (!isOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false)
    }
    window.addEventListener("keydown", handleKeyDown)

    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [isOpen, setIsOpen])

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="lg:hidden fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        >
          <motion.div
            id="mobile-navigation-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Menu de navigation"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 26, stiffness: 220 }}
            className="absolute right-0 top-0 h-dvh w-[min(88vw,22rem)] bg-[#FAF8F5] dark:bg-stone-950 shadow-2xl flex flex-col border-l border-stone-200/60 dark:border-stone-800/60"
            onClick={(e: React.MouseEvent) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 pb-4 pt-[max(1rem,env(safe-area-inset-top))] border-b border-stone-200/60 dark:border-stone-800/60 shrink-0">
              <NextImage
                src="/images/logo.png"
                alt="Moomel"
                width={100}
                height={32}
                className="h-7 w-auto"
              />
              <Button
                variant="ghost"
                size="icon"
                aria-label="Fermer le menu"
                onClick={() => setIsOpen(false)}
                className="rounded-full h-11 w-11 text-foreground"
              >
                <X size={20} />
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain flex flex-col justify-between py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
              <div>
                <div className="px-5 space-y-1">
                  {navLinks.map((link, index) => {
                    const isActive = pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href))
                    return (
                      <motion.div
                        key={link.href}
                        initial={{ opacity: 0, x: 16 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.03 }}
                      >
                        <Link
                          href={link.href}
                          className={cn(
                            "flex items-center justify-between py-3.5 min-h-12 text-lg font-medium border-b border-stone-200/40 dark:border-stone-800/40 transition-all font-serif",
                            isActive 
                              ? "text-[#8C6542] dark:text-[#D4A574] translate-x-1" 
                              : "text-foreground hover:translate-x-1"
                          )}
                          onClick={() => setIsOpen(false)}
                        >
                          <span className="flex items-center gap-2.5">
                            {isActive && <span className="h-1.5 w-1.5 rounded-full bg-[#8C6542] dark:bg-[#D4A574]" />}
                            {link.label}
                          </span>
                          <ChevronRight size={18} className={cn("transition-transform opacity-40 shrink-0", isActive && "text-[#8C6542] dark:text-[#D4A574] opacity-100")} />
                        </Link>
                      </motion.div>
                    )
                  })}
                </div>

                <div className="mt-6 px-5">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-3">Accès Rapide</p>
                  <div className="grid grid-cols-3 gap-2.5">
                    <Link 
                      href="/account" 
                      className="flex flex-col items-center justify-center p-3 min-h-[4.5rem] bg-white dark:bg-stone-900 rounded-2xl border border-stone-200/60 dark:border-stone-800/60 gap-1.5 shadow-xs text-center"
                      onClick={() => setIsOpen(false)}
                    >
                      <User size={19} className="text-[#8C6542] dark:text-[#D4A574]" />
                      <span className="text-[11px] font-medium tracking-tight leading-tight">Compte</span>
                    </Link>

                    <Link 
                      href="/account/wishlist" 
                      className="flex flex-col items-center justify-center p-3 min-h-[4.5rem] bg-white dark:bg-stone-900 rounded-2xl border border-stone-200/60 dark:border-stone-800/60 gap-1.5 shadow-xs text-center"
                      onClick={() => setIsOpen(false)}
                    >
                      <Heart size={19} className="text-[#8C6542] dark:text-[#D4A574]" />
                      <span className="text-[11px] font-medium tracking-tight leading-tight">Favoris</span>
                    </Link>

                    <Link 
                      href="/cart" 
                      className="flex flex-col items-center justify-center p-3 min-h-[4.5rem] bg-white dark:bg-stone-900 rounded-2xl border border-stone-200/60 dark:border-stone-800/60 gap-1.5 shadow-xs text-center"
                      onClick={() => setIsOpen(false)}
                    >
                      <div className="relative">
                        <ShoppingCart size={19} className="text-[#8C6542] dark:text-[#D4A574]" />
                        {totalItems > 0 && (
                          <span className="absolute -top-1.5 -right-2.5 h-4 min-w-4 px-1 rounded-full bg-[#8C6542] text-white text-[9px] flex items-center justify-center font-bold">
                            {totalItems}
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] font-medium tracking-tight leading-tight">Panier</span>
                    </Link>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-5 px-5 border-t border-stone-200/60 dark:border-stone-800/60 space-y-3">
                {((session?.user?.role as string) === "SUPER_ADMIN" || (session?.user?.role as string) === "ADMIN") && (
                  <Button
                    asChild
                    className="w-full h-12 rounded-xl bg-[#2D241E] text-white hover:bg-[#3F3127] font-medium tracking-wider uppercase text-[11px] flex items-center justify-center gap-2 shadow-md"
                  >
                    <Link href="/admin" onClick={() => setIsOpen(false)}>
                      <Category size={16} />
                      Panel Admin
                    </Link>
                  </Button>
                )}

                {((session?.user?.role as string) === "SELLER" || session?.user?.hasShop) && (
                  <Button
                    asChild
                    className="w-full h-12 rounded-xl bg-[#8C6542] text-white hover:bg-[#8C6542]/90 font-medium tracking-wider uppercase text-[11px] flex items-center justify-center gap-2 shadow-md"
                  >
                    <Link href="/seller" onClick={() => setIsOpen(false)}>
                      <Category size={16} />
                      Espace Apothicaire
                    </Link>
                  </Button>
                )}

                <Button 
                  onClick={async () => {
                    setIsOpen(false)
                    if (!session?.user) {
                      router.push("/account")
                    } else {
                      await signOut({ callbackUrl: "/", redirect: true })
                    }
                  }}
                  className="w-full h-12 rounded-xl bg-stone-950 text-white hover:bg-stone-800 font-medium tracking-wider uppercase text-[11px]"
                >
                  {!session?.user ? "Connexion / Inscription" : "Déconnexion"}
                </Button>

                <div className="flex justify-center gap-3 pt-1">
                  <a 
                    href="https://instagram.com" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    aria-label="Instagram"
                    className="h-11 w-11 rounded-full bg-white dark:bg-stone-900 border border-stone-200/60 dark:border-stone-800/60 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <Instagram size={18} />
                  </a>
                  <Link 
                    href="/" 
                    aria-label="Site officiel"
                    onClick={() => setIsOpen(false)}
                    className="h-11 w-11 rounded-full bg-white dark:bg-stone-900 border border-stone-200/60 dark:border-stone-800/60 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <Global size={18} />
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
