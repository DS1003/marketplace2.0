"use client"

import { useState, useEffect } from "react"
import NextImage from "next/image"
import Link from "next/link"
import { motion, AnimatePresence, useReducedMotion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { ArrowRight, Sparkles, ChevronLeft, ChevronRight } from "reicon-react"

const slides = [
  {
    id: 1,
    image: "/images/hero-beaute-naturelle.jpg",
    imageClass: "object-cover object-[84%_18%] md:object-center",
    badge: "Beauté Naturelle",
    title1: "Beauté Naturelle &",
    title2: "Savoir-Faire Local",
    description: "Valoriser les ingrédients bruts, les rituels botaniques et les savoir-faire locaux du Sénégal pour révéler l'éclat authentique de votre peau.",
    primaryCTA: "Découvrir la Boutique",
    primaryHref: "/marketplace",
    secondaryCTA: "Notre Maison",
    secondaryHref: "/about",
  },
  {
    id: 2,
    image: "/images/hero-identite-femme.jpg",
    secondaryImage: "/images/hero-identite-homme.jpg",
    imageClass: "object-cover object-[50%_20%]",
    badge: "Identité Authentique",
    title1: "Identité",
    title2: "Authentique",
    description: "Aider les femmes et les hommes à prendre soin de leur peau avec des soins botaniques purs, formulés et adaptés à chacun de leurs besoins.",
    primaryCTA: "Explorer les Rituels",
    primaryHref: "/categories",
    secondaryCTA: "Notre Philosophie",
    secondaryHref: "/about",
  },
  {
    id: 3,
    image: "/images/hero-engagement-local-v3.jpg",
    imageClass: "object-cover object-[50%_15%] md:object-top",
    badge: "Engagement Local",
    title1: "Engagement Local &",
    title2: "Terroir Vivant",
    description: "Raconter l'histoire de nos ingrédients précieux et des femmes et artisans qui contribuent chaque jour à leur valorisation en Casamance.",
    primaryCTA: "Visiter la Boutique",
    primaryHref: "/marketplace",
    secondaryCTA: "Notre Terroir",
    secondaryHref: "/about#terroir",
  },
]

export function Hero() {
  const [current, setCurrent] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const prefersReducedMotion = useReducedMotion()

  // Auto slide with smooth pause on hover/focus or reduced motion
  useEffect(() => {
    if (isPaused || prefersReducedMotion) return
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length)
    }, 7500)
    return () => clearInterval(timer)
  }, [isPaused, prefersReducedMotion])

  const nextSlide = () => setCurrent((prev) => (prev + 1) % slides.length)
  const prevSlide = () => setCurrent((prev) => (prev === 0 ? slides.length - 1 : prev - 1))
  const jumpToSlide = (index: number) => setCurrent(index)

  const currentSlide = slides[current]

  return (
    <section
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsPaused(false)
        }
      }}
      className="relative min-h-[100svh] w-full overflow-hidden bg-[#151210] flex flex-col justify-between pt-18 pb-[max(1.25rem,env(safe-area-inset-bottom))] lg:pt-20 lg:pb-5 xl:pt-24 xl:pb-10"
    >
      {/* Cinematic Background Slides with Ken Burns Effect */}
      <AnimatePresence initial={false}>
        <motion.div
          key={current}
          initial={{ opacity: 0, scale: prefersReducedMotion ? 1 : 1.08 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.35 : 1.6, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          {"secondaryImage" in currentSlide && currentSlide.secondaryImage ? (
            <div className="grid grid-cols-2 md:grid-cols-3 h-full w-full">
              {/* Left: Femme */}
              <div className="relative h-full w-full overflow-hidden">
                <NextImage
                  src={currentSlide.image}
                  alt={`${currentSlide.title1} ${currentSlide.title2} - Femme`}
                  fill
                  priority
                  unoptimized
                  className="object-cover object-[50%_20%]"
                  sizes="33vw"
                />
                <div className="hidden md:block absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[#96582D] to-transparent" />
              </div>

              {/* Center: Warm Terracotta Backdrop for Typography */}
              <div className="hidden md:block relative h-full w-full bg-gradient-to-br from-[#A66536] via-[#8E5229] to-[#743F1C]">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,220,170,0.16),transparent_70%)]" />
              </div>

              {/* Right: Homme */}
              <div className="relative h-full w-full overflow-hidden">
                <NextImage
                  src={currentSlide.secondaryImage}
                  alt={`${currentSlide.title1} ${currentSlide.title2} - Homme`}
                  fill
                  priority
                  unoptimized
                  className="object-cover object-[50%_20%]"
                  sizes="33vw"
                />
                <div className="hidden md:block absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#804822] to-transparent" />
              </div>
            </div>
          ) : (
            <NextImage
              src={currentSlide.image}
              alt={`${currentSlide.title1} ${currentSlide.title2}`}
              fill
              priority
              unoptimized
              className={currentSlide.imageClass}
              sizes="100vw"
            />
          )}
          {/* Mobile bottom-weighted scrim for clean portrait headroom + readable text */}
          <div className="absolute inset-0 bg-black/5 md:bg-black/10" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent md:from-black/45 md:via-black/15" />
        </motion.div>
      </AnimatePresence>

      {/* Main Content Container (Bottom-anchored on mobile so portraits shine above, centered on md+) */}
      <div className="relative z-10 mt-auto mb-3 md:my-auto mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col justify-center items-center text-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide.id}
            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 28 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: prefersReducedMotion ? 0 : -20 }}
            transition={{ duration: prefersReducedMotion ? 0.25 : 0.85, ease: [0.22, 1, 0.36, 1], delay: prefersReducedMotion ? 0 : 0.15 }}
            className="w-full max-w-4xl"
          >
            {/* Pill Badge */}
              <div className="mb-3 lg:mb-4 xl:mb-7 flex justify-center">
                <motion.div
                  initial={{ opacity: 0, scale: prefersReducedMotion ? 1 : 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: prefersReducedMotion ? 0.2 : 0.6, delay: prefersReducedMotion ? 0 : 0.3 }}
                  className="inline-flex max-w-full items-center gap-2 rounded-full border border-white/30 bg-white/15 px-3.5 sm:px-5 py-1 sm:py-1.5 md:py-2 text-[10px] sm:text-[11px] md:text-xs font-semibold tracking-[0.14em] sm:tracking-[0.16em] uppercase text-[#FAF8F5] backdrop-blur-xl shadow-lg"
                >
                  <Sparkles size={13} className="text-[#F5E6CC] shrink-0" />
                  <span className="truncate sm:whitespace-normal">{currentSlide.badge}</span>
                </motion.div>
              </div>

              {/* Editorial Title */}
                <div className="flex flex-col mb-2.5 sm:mb-3 lg:mb-4 xl:mb-7">
                  <motion.h1
                    className="font-serif text-[clamp(2.15rem,8.5vw,4.75rem)] md:text-[clamp(1.85rem,4.4vw+0.4rem,4.75rem)] font-normal md:font-light tracking-tight text-white leading-[1.06] drop-shadow-[0_2px_18px_rgba(0,0,0,0.45)]"
                    initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: prefersReducedMotion ? 0.25 : 0.8, delay: prefersReducedMotion ? 0 : 0.4, ease: "easeOut" }}
                  >
                    {currentSlide.title1} <br />
                    <span className="font-serif italic font-medium text-[#F5E6CC]">
                      {currentSlide.title2}
                    </span>
                  </motion.h1>
                </div>

                {/* Description */}
                <motion.p
                  className="mx-auto mb-5 sm:mb-6 lg:mb-6 xl:mb-10 max-w-[330px] sm:max-w-xl md:max-w-2xl text-[13.5px] sm:text-[15px] xl:text-lg font-normal md:font-light leading-relaxed text-white/95 md:text-white/85 font-sans drop-shadow-[0_1px_8px_rgba(0,0,0,0.45)]"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: prefersReducedMotion ? 0.25 : 0.8, delay: prefersReducedMotion ? 0 : 0.6 }}
                >
                  {currentSlide.description}
                </motion.p>

                {/* Call To Actions */}
                <motion.div
                  className="flex flex-row flex-wrap gap-2.5 sm:gap-3 md:gap-5 justify-center items-center"
                  initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: prefersReducedMotion ? 0.25 : 0.8, delay: prefersReducedMotion ? 0 : 0.75 }}
                >
                  <div>
                    <Button
                      asChild
                      size="lg"
                      className="group relative min-h-10 sm:min-h-12 xl:min-h-14 h-auto py-2.5 xl:py-3 overflow-hidden rounded-full bg-white px-5 sm:px-7 xl:px-10 text-xs sm:text-sm xl:text-base font-semibold text-stone-950 shadow-xl transition-all duration-300 hover:scale-105 hover:bg-[#FAF8F5] whitespace-nowrap"
                    >
                      <Link href={currentSlide.primaryHref} className="relative z-10 flex items-center justify-center gap-1.5 sm:gap-2">
                        <span>{currentSlide.primaryCTA}</span>
                        <ArrowRight size={15} className="shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
                      </Link>
                    </Button>
                  </div>

                  <div>
                    <Button
                      asChild
                      size="lg"
                      variant="outline"
                      className="group min-h-10 sm:min-h-12 xl:min-h-14 h-auto py-2.5 xl:py-3 rounded-full border border-white/35 bg-black/25 md:bg-white/5 text-white px-4 sm:px-7 xl:px-10 text-xs sm:text-sm xl:text-base font-medium backdrop-blur-md transition-all duration-300 hover:bg-white hover:text-stone-950 whitespace-nowrap"
                    >
                      <Link href={currentSlide.secondaryHref} className="flex items-center justify-center gap-2">
                        <Sparkles size={16} className="shrink-0 text-[#E8DFC9] group-hover:text-stone-950 transition-colors" />
                        <span>{currentSlide.secondaryCTA}</span>
                      </Link>
                    </Button>
                  </div>
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Ergonomic Navigation Controls in Normal Flow */}
            <div className="relative z-30 mt-3 lg:mt-4 xl:mt-8 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 flex items-center justify-between">
              {/* Minimalist Slide Progress Indicator */}
              <div className="flex items-center gap-1.5 sm:gap-2.5">
                {slides.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => jumpToSlide(idx)}
                    className="min-h-11 px-1 flex items-center cursor-pointer group"
                    aria-label={`Aller au rituel ${idx + 1}`}
                    aria-current={current === idx ? "true" : undefined}
                  >
                    <motion.div
                      animate={{
                        width: current === idx ? 48 : 14,
                        backgroundColor: current === idx ? "rgba(255,255,255,1)" : "rgba(255,255,255,0.3)"
                      }}
                      transition={{ duration: prefersReducedMotion ? 0.15 : 0.5, ease: [0.22, 1, 0.36, 1] }}
                      className="h-[2px] rounded-full group-hover:bg-white/80 transition-colors"
                      layout={!prefersReducedMotion}
                    />
                  </button>
                ))}
              </div>

              {/* Counter & Arrows */}
              <div className="flex items-center gap-4 sm:gap-5">
                <div className="hidden sm:flex items-center text-white/60 font-mono text-xs tracking-widest">
                  <span className="text-white font-semibold">0{current + 1}</span>
                  <span className="mx-2 text-white/30">/</span>
                  <span>0{slides.length}</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={prevSlide}
                    className="group flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/25 backdrop-blur-xl text-white transition-all duration-300 hover:bg-white hover:text-stone-950 hover:scale-105 active:scale-95"
                    aria-label="Rituel précédent"
                  >
                    <ChevronLeft size={20} className="transition-transform duration-300 group-hover:-translate-x-0.5" />
                  </button>
                  <button
                    type="button"
                    onClick={nextSlide}
                    className="group flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/25 backdrop-blur-xl text-white transition-all duration-300 hover:bg-white hover:text-stone-950 hover:scale-105 active:scale-95"
                    aria-label="Rituel suivant"
                  >
                    <ChevronRight size={20} className="transition-transform duration-300 group-hover:translate-x-0.5" />
                  </button>
                </div>
              </div>
            </div>
          </section>
          )
}
