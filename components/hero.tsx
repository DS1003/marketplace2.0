"use client"

import { useState, useEffect } from "react"
import NextImage from "next/image"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { ArrowRight, Sparkles, ChevronLeft, ChevronRight } from "reicon-react"

const slides = [
  {
    id: 1,
    image: "/images/hero-products.jpg",
    badge: "Haute Cosmétique Botanique",
    title1: "Pureté Végétale &",
    title2: "Rituels Visage",
    description: "Soins apothicaires d'exception nés de la flore de Casamance. Des formulations botaniques vivantes pour magnifier l'éclat originel de votre peau.",
    primaryCTA: "Découvrir la Boutique",
    primaryHref: "/marketplace",
    secondaryCTA: "Notre Maison",
    secondaryHref: "/about",
  },
  {
    id: 2,
    image: "/images/senegal-story.jpg",
    badge: "Terroir de Casamance",
    title1: "Savoir-Faire",
    title2: "Apothicaire",
    description: "Savons surgras saponifiés à froid, huiles rares de baobab et touloucouna, élaborés avec patience dans le respect absolu des cycles vivants.",
    primaryCTA: "Explorer les Rituels",
    primaryHref: "/categories",
    secondaryCTA: "Notre Philosophie",
    secondaryHref: "/about",
  },
  {
    id: 3,
    image: "/images/category-skincare.jpg",
    badge: "Cosmétique Vivante & Pure",
    title1: "Élixirs Précieux &",
    title2: "Soins Sublimes",
    description: "Des actifs sauvages récoltés éthiquement au Sénégal. Une cosmétique saine, authentique et délicate pour l'équilibre de toute la famille.",
    primaryCTA: "Visiter la Boutique",
    primaryHref: "/marketplace",
    secondaryCTA: "Nos Collections",
    secondaryHref: "/categories",
  },
]

export function Hero() {
  const [current, setCurrent] = useState(0)

  // Auto slide with smooth pause
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length)
    }, 7500)
    return () => clearInterval(timer)
  }, [])

  const nextSlide = () => setCurrent((prev) => (prev + 1) % slides.length)
  const prevSlide = () => setCurrent((prev) => (prev === 0 ? slides.length - 1 : prev - 1))
  const jumpToSlide = (index: number) => setCurrent(index)

  const currentSlide = slides[current]

  return (
    <section className="relative h-[100dvh] min-h-[640px] w-full overflow-hidden bg-[#151210]">
      {/* Cinematic Background Slides with Ken Burns Effect */}
      <AnimatePresence initial={false}>
        <motion.div
          key={current}
          initial={{ opacity: 0, scale: 1.08 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          <NextImage
            src={currentSlide.image}
            alt={currentSlide.title1}
            fill
            priority
            className="object-cover"
            sizes="100vw"
          />
          {/* Subtle multi-layer cinematic vignette for editorial elegance */}
          <div className="absolute inset-0 bg-black/35" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/20" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_30%,rgba(0,0,0,0.5)_100%)]" />
        </motion.div>
      </AnimatePresence>

      {/* Main Content Container */}
      <div className="relative z-10 mx-auto w-full h-full max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col justify-center items-center text-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide.id}
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
            className="max-w-4xl pt-14 md:pt-20"
          >
            {/* Pill Badge */}
            <div className="mb-5 md:mb-8 flex justify-center">
              <motion.div
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 md:px-5 py-1.5 md:py-2 text-[11px] md:text-xs font-medium tracking-[0.15em] uppercase text-white backdrop-blur-xl shadow-2xl"
              >
                <Sparkles size={14} className="text-[#E8DFC9]" />
                {currentSlide.badge}
              </motion.div>
            </div>

            {/* Editorial Title */}
            <div className="flex flex-col mb-5 md:mb-8">
              <motion.h1
                className="font-serif text-[clamp(2.2rem,8vw,5.5rem)] font-light tracking-tight text-white leading-[1.08]"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
              >
                {currentSlide.title1} <br className="hidden sm:inline" />
                <span className="font-serif italic font-normal text-[#FAF8F5]">
                  {currentSlide.title2}
                </span>
              </motion.h1>
            </div>

            {/* Description */}
            <motion.p
              className="mx-auto mb-8 md:mb-12 max-w-xl md:max-w-2xl text-sm md:text-lg font-light leading-relaxed text-white/85 px-4 font-sans"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.6 }}
            >
              {currentSlide.description}
            </motion.p>

            {/* Call To Actions */}
            <motion.div
              className="flex flex-col sm:flex-row gap-3 md:gap-5 justify-center items-center px-4"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.75 }}
            >
              <div className="w-full sm:w-auto">
                <Button
                  asChild
                  size="lg"
                  className="group relative h-13 md:h-14 w-full sm:w-auto overflow-hidden rounded-full bg-white px-8 md:px-10 text-sm md:text-base font-medium text-stone-950 shadow-2xl transition-all duration-300 hover:scale-105 hover:bg-[#FAF8F5]"
                >
                  <Link href={currentSlide.primaryHref} className="relative z-10 flex items-center justify-center gap-2">
                    <span>{currentSlide.primaryCTA}</span>
                    <ArrowRight size={18} className="transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                </Button>
              </div>

              <div className="w-full sm:w-auto">
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="group h-13 md:h-14 w-full sm:w-auto rounded-full border border-white/25 bg-white/5 text-white px-8 md:px-10 text-sm md:text-base font-medium backdrop-blur-md transition-all duration-300 hover:bg-white hover:text-stone-950"
                >
                  <Link href={currentSlide.secondaryHref} className="flex items-center justify-center gap-2">
                    <Sparkles size={16} className="text-[#E8DFC9] group-hover:text-stone-950 transition-colors" />
                    <span>{currentSlide.secondaryCTA}</span>
                  </Link>
                </Button>
              </div>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* 2026 Ergonomic Navigation Controls */}
      <div className="absolute bottom-8 lg:bottom-12 inset-x-0 z-30 mx-auto w-full max-w-7xl px-6 lg:px-8 flex items-center justify-between">
        {/* Minimalist Slide Progress Indicator */}
        <div className="flex items-center gap-3">
          {slides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => jumpToSlide(idx)}
              className="py-3 flex items-center cursor-pointer group"
              aria-label={`Aller au rituel ${idx + 1}`}
            >
              <motion.div
                animate={{
                  width: current === idx ? 48 : 14,
                  backgroundColor: current === idx ? "rgba(255,255,255,1)" : "rgba(255,255,255,0.3)"
                }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="h-[2px] rounded-full group-hover:bg-white/80 transition-colors"
                layout
              />
            </button>
          ))}
        </div>

        {/* Counter & Arrows */}
        <div className="flex items-center gap-5">
          <div className="hidden sm:flex items-center text-white/60 font-mono text-xs tracking-widest">
            <span className="text-white font-semibold">0{current + 1}</span>
            <span className="mx-2 text-white/30">/</span>
            <span>0{slides.length}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={prevSlide}
              className="group flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/25 backdrop-blur-xl text-white transition-all duration-300 hover:bg-white hover:text-stone-950 hover:scale-105 active:scale-95"
              aria-label="Rituel précédent"
            >
              <ChevronLeft size={20} className="transition-transform duration-300 group-hover:-translate-x-0.5" />
            </button>
            <button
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
