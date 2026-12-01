"use client"

import { useState, useEffect } from "react"
import { Bell, Check, X, InfoCircle } from "reicon-react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { getNotifications, markAsRead } from "@/lib/actions/notifications"

export function NotificationBell({ transparent = false }: { transparent?: boolean }) {
    const [isOpen, setIsOpen] = useState(false)
    const [notifications, setNotifications] = useState<any[]>([])

    useEffect(() => {
        const fetchNotifications = async () => {
            if (typeof document !== "undefined" && document.visibilityState === "hidden") return
            try {
                const data = await getNotifications()
                if (data && Array.isArray(data)) {
                    setNotifications(data)
                }
            } catch (error) {
                console.error("Failed to fetch notifications:", error)
            }
        }
        fetchNotifications()
        const interval = setInterval(fetchNotifications, 30000)
        return () => clearInterval(interval)
    }, [])

    useEffect(() => {
        if (!isOpen) return
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") setIsOpen(false)
        }
        window.addEventListener("keydown", onKey)
        return () => window.removeEventListener("keydown", onKey)
    }, [isOpen])

    const unreadCount = notifications.filter(n => !n.read).length

    const handleRead = async (id: string) => {
        await markAsRead(id)
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n))
    }

    return (
        <div className="relative">
            <Button 
                variant="ghost" 
                size="icon" 
                aria-label="Notifications"
                aria-expanded={isOpen}
                aria-haspopup="true"
                className={cn(
                    "relative rounded-full h-10 w-10 transition-colors",
                    transparent
                        ? "text-white hover:bg-white/20"
                        : "text-foreground hover:bg-stone-200/50 dark:hover:bg-stone-800/50"
                )}
                onClick={() => setIsOpen(!isOpen)}
            >
                <Bell size={19} className={transparent ? "text-white" : "text-foreground"} />
                {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 h-4 w-4 bg-[#8C6542] text-white text-[9px] font-bold rounded-full flex items-center justify-center animate-pulse border-2 border-white dark:border-stone-900 shadow-sm">
                        {unreadCount}
                    </span>
                )}
            </Button>

            <AnimatePresence>
                {isOpen && (
                    <>
                        <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 10 }}
                            className="absolute right-0 mt-3 w-[min(20rem,calc(100vw-2rem))] z-50 origin-top-right"
                        >
                            <Card className="border border-stone-200/70 dark:border-stone-800/70 shadow-2xl bg-[#FAF8F5]/95 dark:bg-stone-900/95 backdrop-blur-xl rounded-3xl overflow-hidden">
                                <div className="p-4 border-b border-stone-200/50 dark:border-stone-800/50 flex items-center justify-between">
                                    <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">Notifications</h3>
                                    <Badge variant="outline" className="text-[9px] font-semibold tracking-wider bg-white dark:bg-stone-800 border-stone-200 dark:border-stone-700">
                                        {unreadCount} Récentes
                                    </Badge>
                                </div>

                                <div className="max-h-[22rem] overflow-y-auto">
                                    {notifications.length > 0 ? (
                                        notifications.map((n) => (
                                            <button 
                                                key={n.id}
                                                type="button"
                                                className={cn(
                                                    "w-full text-left p-3.5 border-b border-stone-100 dark:border-stone-800/50 flex gap-3 transition-colors cursor-pointer hover:bg-stone-200/30 dark:hover:bg-stone-800/30",
                                                    !n.read && "bg-[#8C6542]/5"
                                                )}
                                                onClick={() => handleRead(n.id)}
                                            >
                                                <div className={cn(
                                                    "h-7 w-7 rounded-full flex items-center justify-center shrink-0 shadow-xs",
                                                    n.type === 'SUCCESS' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' :
                                                    n.type === 'ERROR' ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300' :
                                                    'bg-amber-100 text-[#8C6542] dark:bg-amber-950 dark:text-[#D4A574]'
                                                )}>
                                                    {n.type === 'SUCCESS' ? <Check size={14} /> : 
                                                     n.type === 'ERROR' ? <X size={14} /> : 
                                                     <InfoCircle size={14} />}
                                                </div>
                                                <div className="space-y-0.5 min-w-0 flex-1">
                                                    <p className="text-xs font-semibold text-foreground line-clamp-1">{n.title}</p>
                                                    <p className="text-[11px] text-muted-foreground leading-relaxed line-clamp-2">{n.message}</p>
                                                    <p className="text-[9px] text-muted-foreground/60 font-mono">{new Date(n.createdAt).toLocaleDateString('fr-FR')}</p>
                                                </div>
                                            </button>
                                        ))
                                    ) : (
                                        <div className="py-10 flex flex-col items-center justify-center text-center px-4 space-y-2">
                                            <div className="h-10 w-10 bg-stone-200/50 dark:bg-stone-800/50 rounded-full flex items-center justify-center text-muted-foreground">
                                                <Bell size={18} />
                                            </div>
                                            <p className="text-xs text-muted-foreground font-light">Aucune nouvelle notification pour le moment.</p>
                                        </div>
                                    )}
                                </div>
                            </Card>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    )
}
