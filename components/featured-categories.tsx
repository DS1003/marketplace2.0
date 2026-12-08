"use client"

import NextImage from "next/image"
import Link from "next/link"
import { motion, useInView } from "framer-motion"
import { useRef } from "react"
import { ArrowRight, Sparkles, ChevronLeft, ChevronRight } from "reicon-react"

const collections = [
  {
    name: "Soins Visage",
    description: "Crèmes néctar, sérums botaniques purs et mousses purifiantes",
    image: "/images/category-skincare.jpg",
    href: "/marketplace?category=Visage",
    tag: "Rituels Purs",
  },
  {
    name: "Huiles Botaniques",
    description: "Touloucouna sauvage, baobab doré et complexes précieux de Casamance",
    image: "/images/category-oils.jpg",
    href: "/marketplace?category=Huiles%20botaniques%20%26%20bien-%C3%AAtre",
    tag: "Pression à Froid",
  },
  {
    name: "Savons Apothicaires",
    description: "Saponifiés à froid avec surgras nourrissant et argiles locales",
    image: "/images/category-soaps.jpg",
    href: "/marketplace?category=Savons%20botaniques",
    tag: "Artisanal & Pur",
  },
  {
    name: "Soins Capillaires",
    description: "Bains d'huile fortifiants, shampoings solides et élixirs sublimateurs",
    image: "/images/category-haircare.jpg",
    href: "/marketplace?category=Cheveux",
    tag: "Flore Sauvage",
  },
  {
    name: "Baumes & Beurres",
    description: "Beurres de karité bruts non raffinés et laits fondants corporels",
    image: "/images/category-accessories.jpg",
    href: "/marketplace?category=Corps",
    tag: "Nutrition Profonde",
  },
  {
    name: "Coffrets d'Initiation",
    description: "Formats découverte et compositions d'apothicaire prêtes à offrir",
    image: "/images/product-1.jpg",
    href: "/marketplace?category=Formats%20miniatures%20%26%20coffrets",
    tag: "Édition Soignée",
  },
]

export function FeaturedCategories() {
  const ref = useRef<HTMLDivElement>(null)
  const carouselRef = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true, amount: 0.15 })

  const scrollCarousel = (dir: -1 | 1) => {
    carouselRef.current?.scrollBy({ left: dir * 290, behavior: "smooth" })
  }

  return (
    <section ref={ref} className="py-12 md:py-24 bg-[#FAF8F5]/50 dark:bg-stone-950/40 relative overflow-hidden">
      {/* Delicate background ambient lights */}
      <div className="absolute -right-40 top-1/4 h-[500px] w-[500px] rounded-full bg-[#8C6542]/5 blur-[120px] pointer-events-none" />
      <div className="absolute -left-40 bottom-10 h-[500px] w-[500px] rounded-full bg-[#8C6542]/5 blur-[120px] pointer-events-none" />

      <div className="container mx-auto px-4 lg:px-8 relative z-10 max-w-7xl">
        {/* Section Header */}
        <div className="text-center mb-9 md:mb-16 max-w-2xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 15 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 mb-3 px-3.5 py-1 rounded-full bg-[#8C6542]/10 border border-[#8C6542]/20 text-[#8C6542] dark:text-[#D4A574]"
          >
            <Sparkles size={13} />
            <span className="text-[10px] md:text-xs font-semibold uppercase tracking-[0.2em]">
              Collections Sélectionnées
            </span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="font-serif text-3xl sm:text-4xl md:text-5xl font-light text-foreground tracking-tight leading-tight"
          >
            Les Rituels de Beauté Botanique
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="text-muted-foreground mt-4 text-sm md:text-base font-light max-w-lg mx-auto"
          >
            Explorez nos soins élaborés au cœur du Sénégal avec des actifs vivants, bruts et authentiques.
          </motion.p>
        </div>

        {/* Mobile Carousel Controls */}
        <div className="flex md:hidden items-center justify-between mb-3 px-0.5">
          <span className="text-[11px] font-medium uppercase tracking-widest text-[#8C6542]">
            Glisser pour explorer
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollCarousel(-1)}
              aria-label="Collection précédente"
              className="h-9 w-9 rounded-full bg-white border border-[#E8DFC9] flex items-center justify-center text-[#2D241E] shadow-2xs active:scale-95 cursor-pointer"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={() => scrollCarousel(1)}
              aria-label="Collection suivante"
              className="h-9 w-9 rounded-full bg-white border border-[#E8DFC9] flex items-center justify-center text-[#2D241E] shadow-2xs active:scale-95 cursor-pointer"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* Mobile Carousel (< md) + Balanced Bento Grid (md+) */}
        <div
          ref={carouselRef}
          className="flex md:grid md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8 overflow-x-auto md:overflow-visible snap-x snap-mandatory -mx-4 px-4 md:mx-0 md:px-0 pb-2 md:pb-0 hide-scrollbar"
        >
          {collections.map((item, index) => {
            const spanClass =
              index === 0
                ? "md:col-span-2 lg:col-span-2"
                : index === 3
                ? "lg:col-span-2"
                : index === 5
                ? "md:col-span-2 lg:col-span-2"
                : ""
            const isWide = index === 0 || index === 3 || index === 5
            return (
              <motion.div
                key={item.name}
                initial={{ opacity: 0, y: 30 }}
                animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
                transition={{
                  duration: 0.7,
                  delay: index * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={`w-[78vw] max-w-[310px] shrink-0 snap-start md:w-auto md:max-w-none ${spanClass}`}
              >
                <Link href={item.href} className="group block relative w-full h-full">
                  <div className="relative overflow-hidden rounded-3xl border border-stone-200/70 dark:border-stone-800/70 shadow-sm transition-all duration-500 hover:shadow-xl hover:border-stone-400/50 bg-stone-900 min-h-[280px] sm:min-h-[320px] md:min-h-[360px] flex flex-col justify-end">
                    {/* Image */}
                    <NextImage
                      src={item.image}
                      alt={item.name}
                      fill
                      className="object-cover object-center transition-transform duration-1000 ease-[0.22,1,0.36,1] group-hover:scale-105 opacity-85 group-hover:opacity-95"
                      sizes={
                        isWide
                          ? "(max-width: 1023px) 95vw, 66vw"
                          : "(max-width: 767px) 95vw, (max-width: 1023px) 48vw, 33vw"
                      }
                    />

                  {/* Gradient masks */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                  <div className="absolute inset-0 bg-black/15 group-hover:bg-transparent transition-colors duration-500" />

                  {/* Top Tag */}
                  <div className="absolute top-5 left-5 z-20">
                    <span className="inline-block px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-[10px] md:text-xs font-medium uppercase tracking-widest text-white shadow-sm">
                      {item.tag}
                    </span>
                  </div>

                  {/* Content */}
                  <div className="relative z-20 p-6 md:p-8 flex items-end justify-between gap-4">
                    <div className="max-w-[85%]">
                      <h3 className="font-serif text-2xl md:text-3xl font-normal text-white tracking-tight mb-2 group-hover:text-[#FAF8F5] transition-colors">
                        {item.name}
                      </h3>
                      <p className="text-white/80 text-xs md:text-sm font-light leading-relaxed line-clamp-2">
                        {item.description}
                      </p>
                    </div>

                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/15 border border-white/20 text-white backdrop-blur-md shadow-lg transition-all duration-300 group-hover:bg-white group-hover:text-stone-950 group-hover:scale-110">
                      <ArrowRight size={18} className="transition-transform duration-300 group-hover:-rotate-45" />
                    </div>
                  </div>
                </div>
              </Link>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
