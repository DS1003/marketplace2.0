"use client"

import { useState, useEffect } from "react"
import { usePathname, useRouter } from "next/navigation"
import NextImage from "next/image"
import Link from "next/link"
import { Search, ShoppingCart, User, Menu, X, Heart, Settings, Logout, Category } from "reicon-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useSession, signOut } from "next-auth/react"
import { useCart } from "@/providers/cart-provider"
import { motion, AnimatePresence } from "framer-motion"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { NotificationBell } from "./notifications/NotificationBell"
import { SearchCommand } from "./search-command"
import { MobileMenu } from "./mobile-menu"
import { GoogleOneTapPrompt } from "./auth/google-one-tap-prompt"

const navLinks = [
  { href: "/", label: "Accueil" },
  { href: "/marketplace", label: "La Boutique" },
  { href: "/categories", label: "Rituels & Soins" },
  { href: "/about", label: "Notre Maison" },
  { href: "/contact", label: "Contact" },
]

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const isHomePage = pathname === "/"
  const { data: session } = useSession()
  const { totalItems } = useCart()

  const shouldBeTransparent = isHomePage && !isScrolled

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    handleScroll()
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-500 pt-[env(safe-area-inset-top)]",
          !shouldBeTransparent
            ? "bg-[#FDFBF7]/92 dark:bg-[#151210]/92 backdrop-blur-xl border-b border-[#E8DFC9]/75 dark:border-stone-800/60 shadow-[0_1px_12px_rgba(45,36,30,0.04)]"
            : "bg-gradient-to-b from-black/25 to-transparent"
        )}
      >
        <nav aria-label="Navigation principale" className="container mx-auto pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] lg:px-6 xl:px-8 max-w-7xl">
          <div className="flex items-center justify-between gap-3 h-16 lg:h-[68px]">
            {/* Logo */}
            <div className="flex items-center justify-start shrink-0 xl:flex-1">
              <Link href="/" className="flex items-center gap-2 z-10 group py-1 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6542]/40">
                <NextImage
                  src="/images/logo.png"
                  alt="Moomel - Cosmétique Botanique"
                  width={120}
                  height={38}
                  className="h-7 lg:h-8 w-auto transition-transform duration-300 group-hover:scale-[1.02]"
                  priority
                />
              </Link>
            </div>

            {/* Desktop Navigation — Centered Pill Bar */}
            <div
              className={cn(
                "hidden lg:flex items-center gap-0.5 p-1 rounded-full shrink-0 transition-colors duration-300",
                !shouldBeTransparent
                  ? "bg-[#F5EFE4]/80 dark:bg-stone-900/80 border border-[#E8DFC9]/80 dark:border-stone-800"
                  : "bg-white/12 border border-white/20 backdrop-blur-md"
              )}
            >
              {navLinks.map((link) => {
                const isActive = pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href))
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "relative px-3 xl:px-4 py-1.5 rounded-full text-xs xl:text-[13px] font-medium tracking-wide whitespace-nowrap transition-colors duration-200",
                      isActive
                        ? "text-[#2D241E] dark:text-stone-950 font-semibold"
                        : !shouldBeTransparent
                          ? "text-[#5C493C] hover:text-[#2D241E] dark:text-stone-300 dark:hover:text-white"
                          : "text-white/85 hover:text-white"
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="nav-pill"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-white shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{link.label}</span>
                  </Link>
                )
              })}
            </div>

            {/* Right Section: Actions */}
            <div className="flex items-center justify-end gap-1 sm:gap-1.5 shrink-0 xl:flex-1">
              {/* Desktop Search */}
              <div className="hidden lg:flex items-center">
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Rechercher un soin"
                  onClick={() => setIsSearchOpen(true)}
                  className={cn(
                    "rounded-full h-9 w-9 transition-colors cursor-pointer",
                    !shouldBeTransparent
                      ? "text-[#2D241E] hover:bg-[#F5EFE4] dark:text-stone-200 dark:hover:bg-stone-800"
                      : "text-white hover:bg-white/15"
                  )}
                >
                  <Search size={18} />
                </Button>
              </div>

              {/* Notification Bell (only when signed in) */}
              {session?.user && (
                <div className="hidden lg:flex items-center">
                  <NotificationBell transparent={shouldBeTransparent} />
                </div>
              )}

              {/* Wishlist Link */}
              <div className="hidden lg:flex items-center">
                <Button
                  asChild
                  variant="ghost"
                  size="icon"
                  className={cn(
                    "rounded-full h-9 w-9 transition-colors",
                    !shouldBeTransparent
                      ? "text-[#2D241E] hover:bg-[#F5EFE4] dark:text-stone-200 dark:hover:bg-stone-800"
                      : "text-white hover:bg-white/15"
                  )}
                >
                  <Link href="/account/wishlist" aria-label="Soins favoris">
                    <Heart size={18} />
                  </Link>
                </Button>
              </div>

              {/* Cart Link with Badge */}
              <Button
                asChild
                variant="ghost"
                size="icon"
                className={cn(
                  "relative rounded-full h-10 w-10 lg:h-9 lg:w-9 transition-colors",
                  !shouldBeTransparent
                    ? "text-[#2D241E] hover:bg-[#F5EFE4] dark:text-stone-200 dark:hover:bg-stone-800"
                    : "text-white hover:bg-white/15"
                )}
              >
                <Link href="/cart" aria-label="Panier de soins">
                  <ShoppingCart size={18} />
                  {totalItems > 0 && (
                    <motion.span
                      key={totalItems}
                      initial={{ scale: 0.8 }}
                      animate={{ scale: 1 }}
                      className={cn(
                        "absolute -top-0.5 -right-0.5 h-[18px] min-w-[18px] px-1 rounded-full text-[10px] flex items-center justify-center font-bold shadow-xs",
                        !shouldBeTransparent
                          ? "bg-[#2D241E] text-white"
                          : "bg-white text-stone-950"
                      )}
                    >
                      {totalItems}
                    </motion.span>
                  )}
                </Link>
              </Button>

              {/* Hairline Divider */}
              <span
                aria-hidden="true"
                className={cn(
                  "hidden lg:block h-4 w-px mx-1.5",
                  !shouldBeTransparent ? "bg-[#E8DFC9]" : "bg-white/25"
                )}
              />

              {/* User Account / Profile */}
              <div className="hidden lg:flex items-center">
                {session?.user ? (
                  <DropdownMenu modal={false}>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        aria-label="Menu du compte"
                        className={cn(
                          "relative h-9 w-9 rounded-full p-0 overflow-hidden transition-all cursor-pointer",
                          !shouldBeTransparent
                            ? "ring-1 ring-[#E8DFC9] hover:ring-[#8C6542]"
                            : "ring-1 ring-white/40 hover:ring-white"
                        )}
                      >
                        <Avatar className="h-full w-full">
                          <AvatarImage src={session.user.image || ""} alt={session.user.name || "Client"} />
                          <AvatarFallback className="bg-[#F5EFE4] text-[#8C6542] uppercase font-bold text-xs">
                            {session.user.name?.charAt(0) || "M"}
                          </AvatarFallback>
                        </Avatar>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-64 mt-2 rounded-3xl p-3 shadow-2xl border border-stone-200/70 dark:border-stone-800/70 bg-[#FAF8F5]/95 dark:bg-stone-900/95 backdrop-blur-xl" align="end" forceMount>
                      <DropdownMenuLabel className="font-normal px-3 py-2">
                        <div className="flex flex-col space-y-1">
                          <p className="text-sm font-semibold leading-none text-foreground">{session.user.name}</p>
                          <p className="text-xs leading-none text-muted-foreground">{session.user.email}</p>
                          {(session.user.role as string) === "SUPER_ADMIN" && (
                            <span className="mt-2 inline-flex items-center rounded-full bg-[#8C6542]/10 px-2.5 py-0.5 text-[10px] font-bold text-[#8C6542] max-w-fit">
                              ADMINISTRATION
                            </span>
                          )}
                        </div>
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator className="bg-stone-200/50 dark:bg-stone-800/50 my-1.5" />

                      <div className="space-y-1">
                        <DropdownMenuItem asChild className="rounded-xl cursor-pointer py-2.5 px-3 focus:bg-[#8C6542]/10 transition-colors">
                          <Link href="/account" className="flex items-center gap-3 w-full">
                            <div className="h-7 w-7 rounded-lg bg-stone-200/50 dark:bg-stone-800/50 flex items-center justify-center text-[#8C6542] dark:text-[#D4A574]">
                              <User size={15} />
                            </div>
                            <span className="text-xs font-medium">Mon Compte</span>
                          </Link>
                        </DropdownMenuItem>

                        <DropdownMenuItem asChild className="rounded-xl cursor-pointer py-2.5 px-3 focus:bg-[#8C6542]/10 transition-colors">
                          <Link href="/account/wishlist" className="flex items-center gap-3 w-full">
                            <div className="h-7 w-7 rounded-lg bg-stone-200/50 dark:bg-stone-800/50 flex items-center justify-center text-[#8C6542] dark:text-[#D4A574]">
                              <Heart size={15} />
                            </div>
                            <span className="text-xs font-medium">Mes Favoris</span>
                          </Link>
                        </DropdownMenuItem>

                        {((session.user.role as string) === "SUPER_ADMIN" || (session.user.role as string) === "ADMIN") && (
                          <DropdownMenuItem asChild className="rounded-xl cursor-pointer py-2.5 px-3 focus:bg-[#8C6542]/10 transition-colors">
                            <Link href="/admin" className="flex items-center gap-3 w-full">
                              <div className="h-7 w-7 rounded-lg bg-[#8C6542]/15 flex items-center justify-center text-[#8C6542] dark:text-[#D4A574]">
                                <Category size={15} />
                              </div>
                              <span className="text-xs font-semibold">Panel Admin</span>
                            </Link>
                          </DropdownMenuItem>
                        )}

                        {((session.user.role as string) === "SELLER" || (session.user as any).hasShop) && (
                          <DropdownMenuItem asChild className="rounded-xl cursor-pointer py-2.5 px-3 focus:bg-[#8C6542]/10 transition-colors">
                            <Link href="/seller" className="flex items-center gap-3 w-full">
                              <div className="h-7 w-7 rounded-lg bg-stone-200/50 dark:bg-stone-800/50 flex items-center justify-center text-[#8C6542] dark:text-[#D4A574]">
                                <Category size={15} />
                              </div>
                              <span className="text-xs font-medium">Espace Apothicaire</span>
                            </Link>
                          </DropdownMenuItem>
                        )}

                        <DropdownMenuItem asChild className="rounded-xl cursor-pointer py-2.5 px-3 focus:bg-[#8C6542]/10 transition-colors">
                          <Link href="/account?tab=settings" className="flex items-center gap-3 w-full">
                            <div className="h-7 w-7 rounded-lg bg-stone-200/50 dark:bg-stone-800/50 flex items-center justify-center text-[#8C6542] dark:text-[#D4A574]">
                              <Settings size={15} />
                            </div>
                            <span className="text-xs font-medium">Paramètres</span>
                          </Link>
                        </DropdownMenuItem>
                      </div>

                      <DropdownMenuSeparator className="bg-stone-200/50 dark:bg-stone-800/50 my-1.5" />
                      <DropdownMenuItem
                        onClick={() => signOut({ callbackUrl: "/", redirect: true })}
                        className="rounded-xl cursor-pointer py-2.5 px-3 focus:bg-red-500/10 text-red-600 dark:text-red-400 transition-colors"
                      >
                        <div className="flex items-center gap-3 w-full">
                          <div className="h-7 w-7 rounded-lg bg-red-500/10 flex items-center justify-center">
                            <Logout size={15} />
                          </div>
                          <span className="text-xs font-semibold">Déconnexion</span>
                        </div>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <Button
                    asChild
                    className={cn(
                      "rounded-full px-4 xl:px-5 h-9 text-[11px] xl:text-xs font-medium tracking-wider uppercase transition-all shadow-xs whitespace-nowrap",
                      !shouldBeTransparent
                        ? "bg-[#2D241E] text-white hover:bg-[#3F3127] dark:bg-white dark:text-stone-950 dark:hover:bg-stone-100"
                        : "bg-white text-stone-950 hover:bg-white/90"
                    )}
                  >
                    <Link href="/account">Connexion</Link>
                  </Button>
                )}
              </div>

              {/* Mobile Search Toggle */}
              <div className="flex lg:hidden items-center">
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Rechercher un soin"
                  onClick={() => setIsSearchOpen(true)}
                  className={cn(
                    "rounded-full h-11 w-11",
                    !shouldBeTransparent ? "text-foreground" : "text-white"
                  )}
                >
                  <Search size={19} />
                </Button>
              </div>

              {/* Mobile Menu Toggle */}
              <div className="flex lg:hidden items-center">
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={isMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
                  aria-expanded={isMenuOpen}
                  aria-controls="mobile-navigation-drawer"
                  className={cn(
                    "rounded-full h-11 w-11",
                    !shouldBeTransparent || isMenuOpen ? "text-foreground" : "text-white"
                  )}
                  onClick={() => setIsMenuOpen(!isMenuOpen)}
                >
                  <AnimatePresence mode="wait">
                    {isMenuOpen ? (
                      <motion.div
                        key="close"
                        initial={{ rotate: -90, opacity: 0 }}
                        animate={{ rotate: 0, opacity: 1 }}
                        exit={{ rotate: 90, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <X size={20} />
                      </motion.div>
                    ) : (
                      <motion.div
                        key="menu"
                        initial={{ rotate: 90, opacity: 0 }}
                        animate={{ rotate: 0, opacity: 1 }}
                        exit={{ rotate: -90, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <Menu size={20} />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </Button>
              </div>
            </div>
          </div>
        </nav>
      </motion.header>

      <MobileMenu
        isOpen={isMenuOpen}
        setIsOpen={setIsMenuOpen}
        pathname={pathname}
        session={session}
        totalItems={totalItems}
        navLinks={navLinks}
      />

      <SearchCommand isOpen={isSearchOpen} setIsOpen={setIsSearchOpen} />
      <GoogleOneTapPrompt />
    </>
  )
}
