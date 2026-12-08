"use client"

import { Button } from "@/components/ui/button"
import { ArrowRight, ShoppingCart, Sparkles } from "reicon-react"
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion"
import { useScrollAnimation } from "@/hooks/use-scroll-animation"
import { useRef } from "react"
import Link from "next/link"

export function CTASection() {
  const { ref, isInView } = useScrollAnimation()
  const prefersReducedMotion = useReducedMotion()
  const containerRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  })

  const backgroundY = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"])

  return (
    <section ref={ref} className="py-24 md:py-32 relative overflow-hidden bg-[#181412] text-white">
      {/* Background with delicate parallax and deep ambient glow */}
      <motion.div
        style={prefersReducedMotion ? undefined : { y: backgroundY }}
        className="absolute -inset-y-[10%] inset-x-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#2E241D] via-[#1A1513] to-[#120F0D] opacity-90"
      />
      
      {/* Decorative ambient orbs */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-[#8C6542]/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-[#8C6542]/10 rounded-full blur-[140px] pointer-events-none" />

      <div ref={containerRef} className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 max-w-5xl">
        <div className="text-center">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 15 }}
            transition={{ duration: 0.6 }}
            className="inline-flex max-w-full items-center gap-2 mb-6 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-[#FAF8F5] backdrop-blur-md"
          >
            <Sparkles size={14} className="text-[#E8DFC9] shrink-0" />
            <span className="text-[10px] md:text-xs font-semibold uppercase tracking-[0.15em] sm:tracking-[0.2em]">
              L&apos;Excellence Botanique
            </span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 24 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-light text-white leading-[1.12] tracking-tight max-w-3xl mx-auto"
          >
            Prêt à Révéler l&apos;Éclat Originel de Votre Peau ?
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-white/80 mt-6 text-base md:text-lg max-w-xl mx-auto font-light leading-relaxed font-sans"
          >
            Offrez à votre corps la quintessence de la flore de Casamance : des formulations pures, saines et profondément nourrissantes.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center mt-10"
          >
            <Button 
              asChild
              size="lg" 
              className="min-h-13 md:min-h-14 h-auto py-3 w-full sm:w-auto rounded-full bg-white px-6 sm:px-8 md:px-10 text-sm md:text-base font-medium text-stone-950 shadow-2xl transition-all duration-300 hover:scale-105 hover:bg-[#FAF8F5] whitespace-normal text-center"
            >
              <Link href="/marketplace" className="flex items-center justify-center gap-2">
                <ShoppingCart size={18} className="shrink-0" />
                <span>Commander nos Soins</span>
                <ArrowRight size={16} className="shrink-0" />
              </Link>
            </Button>

            <Button 
              asChild
              size="lg" 
              variant="outline"
              className="min-h-13 md:min-h-14 h-auto py-3 w-full sm:w-auto rounded-full border border-white/30 bg-white/5 text-white px-6 sm:px-8 md:px-10 text-sm md:text-base font-medium backdrop-blur-md transition-all duration-300 hover:bg-white hover:text-stone-950 whitespace-normal text-center"
            >
              <Link href="/categories" className="flex items-center justify-center">
                <span>Explorer les Collections</span>
              </Link>
            </Button>
          </motion.div>

          {/* Botanical Trust Indicators */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16 pt-12 border-t border-white/10"
          >
            {[
              { value: "100%", label: "Actifs Botaniques Purs" },
              { value: "0%", label: "Conservateur Chimique" },
              { value: "Casamance", label: "Terroir & Origine" },
              { value: "4.9/5", label: "Satisfaction Clients" },
            ].map((stat, index) => (
              <div key={stat.label} className="text-center">
                <p className="font-serif text-2xl md:text-3xl font-light text-white">{stat.value}</p>
                <p className="text-[11px] uppercase tracking-wider text-white/60 mt-1 font-medium">{stat.label}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  )
}
