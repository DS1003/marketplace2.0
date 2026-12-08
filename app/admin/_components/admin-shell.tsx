"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  Category,
  Users,
  ShoppingBag,
  Setting2,
  SearchNormal,
  ArrowRight2,
  TrendUp,
  Box,
  Shop,
  Message,
  Menu,
  X,
} from "reicon-react"
import { ExternalLink } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { LogoutButton } from "@/components/auth/logout-button"
import { NotificationBell } from "@/components/notifications/NotificationBell"
import { cn } from "@/lib/utils"

const navItems = [
  { href: "/admin", label: "Vue d'ensemble", icon: Category, exact: true },
  { href: "/admin/sellers", label: "Artisans", icon: Shop },
  { href: "/admin/products", label: "Produits", icon: Box },
  { href: "/admin/orders", label: "Commandes", icon: ShoppingBag },
  { href: "/admin/users", label: "Clients", icon: Users },
  { href: "/admin/messages", label: "Messages", icon: Message },
  { href: "/admin/settings", label: "Paramètres", icon: Setting2 },
]

export default function AdminShell({
  user,
  children,
}: {
  user: { name?: string | null; email?: string | null; image?: string | null }
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [quickQuery, setQuickQuery] = useState("")

  const isActiveRoute = (item: (typeof navItems)[number]) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href)

  const currentSection =
    navItems.find((item) => isActiveRoute(item))?.label || "Administration"

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const q = quickQuery.trim().toLowerCase()
    if (!q) return
    if (q.includes("prod") || q.includes("soin") || q.includes("huile")) {
      router.push("/admin/products")
    } else if (q.includes("comm") || q.includes("order")) {
      router.push("/admin/orders")
    } else if (q.includes("art") || q.includes("bout") || q.includes("shop")) {
      router.push("/admin/sellers")
    } else if (q.includes("cli") || q.includes("user")) {
      router.push("/admin/users")
    } else if (q.includes("mess")) {
      router.push("/admin/messages")
    } else if (q.includes("param") || q.includes("sett") || q.includes("maint")) {
      router.push("/admin/settings")
    } else {
      router.push("/admin/products")
    }
    setQuickQuery("")
  }

  const SidebarContent = ({ onNavigate }: { onNavigate?: () => void }) => (
    <div className="flex flex-col h-full">
      <div className="p-6 flex items-center justify-between gap-3">
        <Link href="/admin" onClick={onNavigate} className="flex items-center gap-3 group">
          <div className="h-9 w-9 rounded-xl bg-[#8C6542] flex items-center justify-center shadow-md shadow-black/20">
            <TrendUp className="h-4 w-4 text-white" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-white font-serif block leading-none">
              Moomel
            </span>
            <span className="text-[9px] text-[#E8DFC9]/60 uppercase tracking-[0.2em] font-semibold mt-1 block">
              Administration
            </span>
          </div>
        </Link>

        {onNavigate && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onNavigate}
            aria-label="Fermer le menu"
            className="lg:hidden h-9 w-9 rounded-xl text-zinc-400 hover:text-white hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      <nav className="flex-1 px-3.5 mt-2 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const active = isActiveRoute(item)
          return (
            <Link key={item.href} href={item.href} onClick={onNavigate} className="block relative">
              <div
                className={cn(
                  "relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-colors group",
                  active ? "text-white font-semibold" : "text-zinc-400 hover:text-white hover:bg-white/5"
                )}
              >
                {active && (
                  <motion.span
                    layoutId={onNavigate ? "admin-mobile-active" : "admin-sidebar-active"}
                    transition={{ type: "spring", stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-xl bg-white/10 border border-white/10"
                  />
                )}
                <div
                  className={cn(
                    "relative z-10 h-8 w-8 rounded-lg flex items-center justify-center transition-colors",
                    active
                      ? "bg-[#8C6542] text-white"
                      : "bg-white/5 text-zinc-400 group-hover:text-white"
                  )}
                >
                  <item.icon className="h-4 w-4" />
                </div>
                <span className="relative z-10 flex-1 tracking-tight">{item.label}</span>
                <ArrowRight2
                  className={cn(
                    "relative z-10 h-3.5 w-3.5 transition-all",
                    active ? "opacity-90 translate-x-0" : "opacity-0 -translate-x-1 group-hover:opacity-70 group-hover:translate-x-0"
                  )}
                />
              </div>
            </Link>
          )
        })}
      </nav>

      <div className="p-4">
        <div className="bg-white/5 rounded-2xl p-3.5 space-y-3 border border-white/8">
          <div className="flex items-center gap-3">
            <Avatar className="h-9 w-9 rounded-xl ring-1 ring-white/15">
              <AvatarImage src={user.image || ""} className="rounded-xl" />
              <AvatarFallback className="bg-[#8C6542]/30 text-[#E8DFC9] text-xs font-bold">
                {user.name?.charAt(0) || "A"}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="text-xs font-bold text-white truncate">{user.name || "Administrateur"}</p>
              <p className="text-[10px] text-zinc-400 truncate">{user.email}</p>
            </div>
          </div>
          <LogoutButton className="w-full justify-start h-9 rounded-xl gap-2 text-zinc-400 hover:text-rose-400 hover:bg-rose-400/10 text-[11px] font-medium px-2" />
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex font-sans antialiased text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 flex-col fixed inset-y-0 bg-[#1E1713] text-zinc-400 overflow-hidden shadow-xl border-r border-white/5 z-40">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 lg:hidden"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", stiffness: 340, damping: 32 }}
              className="fixed inset-y-0 left-0 w-72 bg-[#1E1713] text-zinc-400 z-50 lg:hidden shadow-2xl"
            >
              <SidebarContent onNavigate={() => setMobileOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-16 bg-[#FDFBF7]/90 backdrop-blur-xl border-b border-[#E8DFC9]/70 flex items-center justify-between px-4 sm:px-6 sticky top-0 z-30 gap-3">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Ouvrir le menu d'administration"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden h-10 w-10 rounded-xl text-slate-700 hover:bg-[#F5EFE4] shrink-0"
            >
              <Menu className="h-5 w-5" />
            </Button>

            <span className="text-xs font-bold text-[#8C6542] uppercase tracking-[0.18em] hidden md:block shrink-0">
              {currentSection}
            </span>

            <form onSubmit={handleQuickSearch} className="relative max-w-xs sm:max-w-sm w-full md:ml-3">
              <SearchNormal className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Aller à : produits, commandes, artisans..."
                className="bg-white border border-[#E8DFC9]/80 rounded-xl h-9 pl-9 pr-3 text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#8C6542]/20 transition-all w-full"
              />
            </form>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              asChild
              variant="outline"
              size="sm"
              className="hidden sm:inline-flex h-9 rounded-xl border-[#E8DFC9] bg-white hover:bg-[#F5EFE4] text-xs font-semibold text-[#2D241E] gap-1.5 px-3"
            >
              <Link href="/" target="_blank">
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Voir le site</span>
              </Link>
            </Button>

            <NotificationBell />

            <Link
              href="/admin/messages"
              className="inline-flex items-center gap-2 h-9 px-3 rounded-xl bg-white border border-[#E8DFC9]/80 hover:bg-[#F5EFE4] text-xs font-semibold text-[#2D241E] transition-colors"
            >
              <Message className="h-3.5 w-3.5 text-[#8C6542]" />
              <span className="hidden sm:inline">Messages</span>
            </Link>
          </div>
        </header>

        <section className="p-4 sm:p-6 md:p-8 flex-1">
          <div className="max-w-[1600px] mx-auto">{children}</div>
        </section>
      </main>
    </div>
  )
}
