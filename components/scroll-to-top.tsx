"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ArrowUp } from "lucide-react"
import { Button } from "@/components/ui/button"

export function ScrollToTop() {
    const [isVisible, setIsVisible] = useState(false)

    useEffect(() => {
        const toggleVisibility = () => {
            setIsVisible(window.scrollY > 360)
        }
        toggleVisibility()
        window.addEventListener("scroll", toggleVisibility, { passive: true })
        return () => window.removeEventListener("scroll", toggleVisibility)
    }, [])

    const scrollToTop = () => {
        const prefersReduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
        window.scrollTo({
            top: 0,
            behavior: prefersReduced ? "auto" : "smooth",
        })
    }

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.8, y: 16 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.8, y: 16 }}
                    transition={{ duration: 0.25, ease: "easeOut" }}
                    className="fixed bottom-[max(5.75rem,calc(env(safe-area-inset-bottom)+5rem))] lg:bottom-8 right-3.5 sm:right-6 lg:right-8 z-30"
                >
                    <Button
                        size="icon"
                        onClick={scrollToTop}
                        className="h-9 w-9 sm:h-11 sm:w-11 rounded-full bg-primary text-primary-foreground shadow-xl hover:bg-primary/90 transition-transform active:scale-95 border border-white/20 backdrop-blur-md cursor-pointer"
                        aria-label="Retour en haut de page"
                    >
                        <ArrowUp className="h-4 w-4 sm:h-5 sm:w-5" />
                    </Button>
                </motion.div>
            )}
        </AnimatePresence>
    )
}
