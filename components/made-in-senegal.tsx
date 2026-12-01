"use client"

import NextImage from "next/image"
import Link from "next/link"
import { motion, useScroll, useTransform, useInView, useReducedMotion } from "framer-motion"
import { useRef } from "react"
import { QuoteDown, Sparkles, ArrowRight } from "reicon-react"
import { Button } from "@/components/ui/button"

export function MadeInSenegal() {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true, amount: 0.2 })
  const prefersReducedMotion = useReducedMotion()
  const containerRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  })

  const imageY = useTransform(scrollYProgress, [0, 1], [40, -40])
  const cardY = useTransform(scrollYProgress, [0, 1], [60, -30])

  return (
    <section ref={ref} className="py-20 md:py-32 bg-white dark:bg-[#151210] overflow-hidden relative">
      {/* Background soft ambient orbs */}
      <div className="absolute -left-40 top-1/3 h-[500px] w-[500px] rounded-full bg-[#8C6542]/5 blur-[120px] pointer-events-none" />
      <div className="absolute -right-40 bottom-10 h-[500px] w-[500px] rounded-full bg-[#8C6542]/5 blur-[120px] pointer-events-none" />

      <div ref={containerRef} className="container mx-auto px-4 sm:px-6 lg:px-8 relative max-w-7xl">
        <div className="grid lg:grid-cols-2 gap-12 md:gap-14 lg:gap-20 items-center">
          {/* Image & Floating Testimonial Side */}
          <motion.div
            initial={{ opacity: 0, x: prefersReducedMotion ? 0 : -40 }}
            animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: prefersReducedMotion ? 0 : -40 }}
            transition={{ duration: prefersReducedMotion ? 0.3 : 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="relative lg:mb-6"
          >
            <motion.div
              style={prefersReducedMotion ? undefined : { y: imageY }}
              className="relative aspect-[4/5] rounded-[2rem] sm:rounded-[2.5rem] overflow-hidden shadow-2xl border border-stone-200/50 dark:border-stone-800/50"
            >
              <NextImage
                src="/images/senegal-story.jpg"
                alt="Flore de Casamance et savoir-faire cosmétique"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
            </motion.div>

            {/* Floating Quote Card */}
            <motion.div
              style={prefersReducedMotion ? undefined : { y: cardY }}
              initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: prefersReducedMotion ? 0 : 30 }}
              transition={{ duration: prefersReducedMotion ? 0.3 : 0.8, delay: prefersReducedMotion ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 -mt-12 mx-3 sm:mx-6 md:mt-0 md:mx-0 md:absolute md:bottom-5 md:right-5 lg:-bottom-6 lg:-right-4 xl:-right-8 md:max-w-sm bg-[#FAF8F5]/95 dark:bg-stone-900/95 backdrop-blur-xl p-5 sm:p-6 md:p-7 rounded-3xl shadow-2xl border border-stone-200/70 dark:border-stone-800/70"
            >
              <div className="flex items-center gap-2 mb-3 text-[#8C6542] dark:text-[#D4A574]">
                <QuoteDown size={28} />
              </div>
              <p className="font-serif italic text-stone-900 dark:text-stone-100 leading-relaxed text-sm sm:text-base md:text-lg">
                &ldquo;Chaque formule réunit la puissance brute des arbres de Casamance et l&apos;exigence de la haute cosmétique contemporaine.&rdquo;
              </p>
              <div className="flex items-center gap-3.5 mt-5 pt-4 border-t border-stone-200/60 dark:border-stone-800/60">
                <div className="h-10 w-10 rounded-full bg-[#8C6542]/10 overflow-hidden ring-2 ring-[#8C6542]/20 shrink-0">
                  <NextImage
                    src="/images/founder-1.jpg"
                    alt="Apothicaire Moomel"
                    width={40}
                    height={40}
                    className="object-cover h-full w-full"
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-sm text-foreground">Aminata Diallo</p>
                  <p className="text-[11px] text-muted-foreground font-light">Responsable des Formulations Botaniques</p>
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* Narrative Story Side */}
          <div className="space-y-7 lg:pl-6">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 15 }}
              transition={{ duration: 0.6 }}
              className="inline-flex max-w-full items-center gap-2 px-3.5 py-1 rounded-full bg-[#8C6542]/10 border border-[#8C6542]/20 text-[#8C6542] dark:text-[#D4A574]"
            >
              <Sparkles size={13} className="shrink-0" />
              <span className="text-[10px] md:text-xs font-semibold uppercase tracking-[0.15em] sm:tracking-[0.2em]">
                Notre Terroir Botanique
              </span>
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="font-serif text-3xl sm:text-4xl md:text-5xl font-light text-foreground tracking-tight leading-[1.15]"
            >
              L&apos;Héritage Botanique <br className="hidden sm:inline" />
              <span className="font-serif italic font-normal text-[#8C6542] dark:text-[#D4A574]">
                au Cœur de la Casamance
              </span>
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="text-base md:text-lg text-muted-foreground/90 font-light leading-relaxed"
            >
              Moomel puise au cœur des massifs forestiers et savanes préservées de Casamance pour élaborer 
              des soins cosmétiques nobles, vivants et hautement concentrés en principes actifs purs.
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="text-base text-muted-foreground/80 font-light leading-relaxed"
            >
              Chaque élixir célèbre le patrimoine végétal sénégalais : huiles rares de touloucouna et de baobab 
              de première pression à froid, beurres purs sauvages et savons artisanaux saponifiés avec patience.
            </motion.p>

            {/* Metrics */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: 0.7, delay: 0.4 }}
              className="grid grid-cols-3 gap-2.5 sm:gap-6 py-6 border-y border-stone-200/70 dark:border-stone-800/70"
            >
              <div className="min-w-0">
                <p className="font-serif text-lg sm:text-2xl md:text-3xl font-normal text-foreground">100%</p>
                <p className="text-[10px] sm:text-[11px] uppercase tracking-wide sm:tracking-wider text-muted-foreground font-medium mt-1 leading-snug">Actifs Botaniques</p>
              </div>
              <div className="min-w-0">
                <p className="font-serif text-lg sm:text-2xl md:text-3xl font-normal text-foreground">0%</p>
                <p className="text-[10px] sm:text-[11px] uppercase tracking-wide sm:tracking-wider text-muted-foreground font-medium mt-1 leading-snug">Parfum Chimique</p>
              </div>
              <div className="min-w-0">
                <p className="font-serif text-lg sm:text-2xl md:text-3xl font-normal text-foreground">Origine</p>
                <p className="text-[10px] sm:text-[11px] uppercase tracking-wide sm:tracking-wider text-muted-foreground font-medium mt-1 leading-snug">Casamance, Sénégal</p>
              </div>
            </motion.div>

            {/* Link to Philosophy */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 15 }}
              transition={{ duration: 0.7, delay: 0.5 }}
            >
              <Button asChild variant="outline" className="w-full sm:w-auto min-h-12 h-auto py-3 px-5 sm:px-7 rounded-full border-stone-300 dark:border-stone-700 text-sm font-medium hover:border-foreground whitespace-normal text-center">
                <Link href="/about" className="flex items-center justify-center gap-2">
                  <span>Découvrir l&apos;Histoire de la Maison</span>
                  <ArrowRight size={16} className="shrink-0" />
                </Link>
              </Button>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
