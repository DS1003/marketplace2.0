"use client"

import { motion, AnimatePresence } from "framer-motion"
import Link from "next/link"
import NextImage from "next/image"
import { X, ChevronRight, User, Bag2, Category, Heart, Instagram, Global } from "reicon-react"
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
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="absolute right-0 top-0 h-full w-[85%] max-w-sm bg-[#FAF8F5] dark:bg-stone-950 shadow-2xl flex flex-col border-l border-stone-200/60 dark:border-stone-800/60"
            onClick={(e: React.MouseEvent) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-6 border-b border-stone-200/60 dark:border-stone-800/60">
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
                onClick={() => setIsOpen(false)}
                className="rounded-full h-9 w-9 text-foreground"
              >
                <X size={20} />
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto py-6">
              <div className="px-6 space-y-1">
                {navLinks.map((link, index) => {
                  const isActive = pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href))
                  return (
                    <motion.div
                      key={link.href}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.04 }}
                    >
                      <Link
                        href={link.href}
                        className={cn(
                          "flex items-center justify-between py-3.5 text-lg font-medium border-b border-stone-200/40 dark:border-stone-800/40 transition-all font-serif",
                          isActive 
                            ? "text-[#8C6542] dark:text-[#D4A574] translate-x-1" 
                            : "text-foreground hover:translate-x-1"
                        )}
                        onClick={() => setIsOpen(false)}
                      >
                        <span className="flex items-center gap-2.5">
                          {isActive && <div className="h-1.5 w-1.5 rounded-full bg-[#8C6542] dark:bg-[#D4A574]" />}
                          {link.label}
                        </span>
                        <ChevronRight size={18} className={cn("transition-transform opacity-40", isActive && "text-[#8C6542] dark:text-[#D4A574] opacity-100")} />
                      </Link>
                    </motion.div>
                  )
                })}
              </div>

              <div className="mt-8 px-6">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-4">Accès Rapide</p>
                <div className="grid grid-cols-2 gap-3">
                  <Link 
                    href="/account" 
                    className="flex flex-col items-center justify-center p-4 bg-white dark:bg-stone-900 rounded-2xl border border-stone-200/60 dark:border-stone-800/60 gap-2 shadow-sm"
                    onClick={() => setIsOpen(false)}
                  >
                    <User size={20} className="text-[#8C6542] dark:text-[#D4A574]" />
                    <span className="text-xs font-medium tracking-tight">Mon Compte</span>
                  </Link>

                  <Link 
                    href="/cart" 
                    className="flex flex-col items-center justify-center p-4 bg-white dark:bg-stone-900 rounded-2xl border border-stone-200/60 dark:border-stone-800/60 gap-2 shadow-sm relative"
                    onClick={() => setIsOpen(false)}
                  >
                    <Bag2 size={20} className="text-[#8C6542] dark:text-[#D4A574]" />
                    {totalItems > 0 && (
                      <span className="absolute top-3 right-5 h-4 w-4 rounded-full bg-[#8C6542] text-white text-[9px] flex items-center justify-center font-bold">
                        {totalItems}
                      </span>
                    )}
                    <span className="text-xs font-medium tracking-tight">Panier</span>
                  </Link>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-stone-200/60 dark:border-stone-800/60 bg-white/50 dark:bg-stone-900/40">
              {((session?.user?.role as string) === "SUPER_ADMIN" || (session?.user?.role as string) === "SELLER" || session?.user?.hasShop) && (
                <Link 
                  href={(session?.user?.role as string) === "SUPER_ADMIN" ? "/admin" : "/seller"} 
                  onClick={() => setIsOpen(false)}
                >
                  <Button className="w-full h-12 rounded-xl bg-[#8C6542] text-white hover:bg-[#8C6542]/90 font-medium tracking-wider uppercase text-[10px] mb-3 flex items-center justify-center gap-2 shadow-md">
                    <Category size={16} /> 
                    {(session?.user?.role as string) === "SUPER_ADMIN" ? "Panel Admin" : "Espace Apothicaire"}
                  </Button>
                </Link>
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
                className="w-full h-12 rounded-xl bg-stone-950 text-white hover:bg-stone-800 font-medium tracking-wider uppercase text-[10px] mb-4"
              >
                {!session?.user ? "Connexion" : "Déconnexion"}
              </Button>

              <div className="flex justify-center gap-4">
                <a 
                  href="https://instagram.com" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  aria-label="Instagram"
                  className="h-9 w-9 rounded-full bg-white dark:bg-stone-900 border border-stone-200/60 dark:border-stone-800/60 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Instagram size={17} />
                </a>
                <a 
                  href="/" 
                  aria-label="Site officiel"
                  className="h-9 w-9 rounded-full bg-white dark:bg-stone-900 border border-stone-200/60 dark:border-stone-800/60 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Global size={17} />
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
