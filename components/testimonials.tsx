"use client"

import NextImage from "next/image"
import { motion, useInView } from "framer-motion"
import { useRef } from "react"
import { Star, QuoteDown, Sparkles } from "reicon-react"

const testimonials = [
  {
    name: "Sophie Laurent",
    location: "Paris, France",
    avatar: "/images/founder-1.jpg",
    rating: 5,
    text: "L'huile de touloucouna et le beurre de karité brut de Moomel ont complètement restauré la barrière de ma peau. C'est rare de trouver des soins aussi purs et vivants.",
    product: "Huile Botanique & Beurre Sauvage",
  },
  {
    name: "Aïcha Mbaye",
    location: "Dakar, Sénégal",
    avatar: "/images/founder-2.jpg",
    rating: 5,
    text: "Une immense fierté de voir la richesse de notre Casamance sublimée dans des écrins aussi raffinés. Le savon surgras à l'argile laisse un fini soyeux incomparable.",
    product: "Savon Apothicaire Saponifié à Froid",
  },
  {
    name: "Emma Wilson",
    location: "Londres, UK",
    avatar: "/images/founder-3.jpg",
    rating: 5,
    text: "Le rituel capillaire au baobab est devenu indispensable à ma routine. Les formulations sont d'une douceur remarquable, sans aucun compromis sur l'efficacité.",
    product: "Élixir Capillaire au Baobab",
  },
]

export function Testimonials() {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true, amount: 0.15 })

  return (
    <section ref={ref} className="py-20 md:py-32 bg-white dark:bg-[#151210] overflow-hidden relative border-t border-stone-200/60 dark:border-stone-800/60">
      {/* Background soft ambient orbs */}
      <div className="absolute -left-40 top-1/2 h-[500px] w-[500px] rounded-full bg-[#8C6542]/5 blur-[120px] pointer-events-none" />

      <div className="container mx-auto px-4 lg:px-8 relative z-10 max-w-7xl">
        {/* Section Header */}
        <div className="text-center mb-16 md:mb-24 max-w-2xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 15 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 mb-3 px-3.5 py-1 rounded-full bg-[#8C6542]/10 border border-[#8C6542]/20 text-[#8C6542] dark:text-[#D4A574]"
          >
            <Sparkles size={13} />
            <span className="text-[10px] md:text-xs font-semibold uppercase tracking-[0.2em]">
              Témoignages & Rituels
            </span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="font-serif text-3xl sm:text-4xl md:text-5xl font-light text-foreground tracking-tight leading-tight"
          >
            L&apos;Expérience de Nos Clients
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="text-muted-foreground mt-4 text-sm md:text-base font-light max-w-lg mx-auto"
          >
            Découvrez comment nos formulations botaniques enrichissent les rituels de beauté à travers le monde.
          </motion.p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-8">
          {testimonials.map((item, index) => (
            <motion.div
              key={item.name}
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
              transition={{
                duration: 0.7,
                delay: index * 0.12,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="flex flex-col justify-between p-6 sm:p-7 lg:p-8 rounded-3xl bg-[#FAF8F5]/80 dark:bg-stone-900/50 border border-stone-200/70 dark:border-stone-800/70 shadow-sm transition-all duration-500 hover:shadow-xl hover:border-stone-400/50 hover:-translate-y-1.5"
            >
              <div>
                {/* Header: Quote Icon & Rating */}
                <div className="flex items-center justify-between mb-6">
                  <div className="text-[#8C6542] dark:text-[#D4A574]">
                    <QuoteDown size={28} />
                  </div>
                  <div
                    className="flex items-center gap-1"
                    role="img"
                    aria-label={`Note : ${item.rating} sur 5 étoiles`}
                  >
                    {Array.from({ length: item.rating }).map((_, i) => (
                      <Star key={i} size={14} weight="Filled" aria-hidden="true" className="text-amber-500 fill-amber-500" />
                    ))}
                  </div>
                </div>

                {/* Quote Text */}
                <blockquote className="font-serif italic text-foreground/90 text-sm sm:text-base lg:text-lg leading-relaxed mb-6 font-normal">
                  &ldquo;{item.text}&rdquo;
                </blockquote>
              </div>

              <div>
                {/* Product Tag */}
                <p className="text-[10px] uppercase font-semibold tracking-wider text-[#8C6542] dark:text-[#D4A574] mb-4">
                  {item.product}
                </p>

                {/* Author */}
                <div className="flex items-center gap-3.5 pt-4 border-t border-stone-200/60 dark:border-stone-800/60">
                  <div className="relative h-11 w-11 rounded-full overflow-hidden ring-2 ring-[#8C6542]/20 shrink-0">
                    <NextImage
                      src={item.avatar}
                      alt={item.name}
                      fill
                      className="object-cover"
                      sizes="44px"
                    />
                  </div>
                  <div>
                    <p className="font-medium text-sm text-foreground">{item.name}</p>
                    <p className="text-[11px] text-muted-foreground font-light">{item.location}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
