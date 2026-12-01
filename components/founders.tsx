"use client"

import NextImage from "next/image"
import Link from "next/link"
import { ArrowUpRight, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { motion, useInView, useReducedMotion } from "framer-motion"
import { useRef } from "react"
import { BlurText } from "@/components/ui/blur-text"
import { FadeContent } from "@/components/ui/fade-content"
import { TiltCard } from "@/components/ui/tilt-card"
import { Magnet } from "@/components/ui/magnet"

const founders = [
  {
    name: "Aminata Diallo",
    brand: "Fatou Natural",
    story: "Crée des soins bio à partir de recettes traditionnelles sénégalaises transmises de génération en génération.",
    image: "/images/founder-1.jpg",
    products: 24,
  },
  {
    name: "Mariama Sow",
    brand: "Dakar Organics",
    story: "Fabrique à la main du savon noir africain selon des méthodes ancestrales et des ingrédients locaux purs.",
    image: "/images/founder-2.jpg",
    products: 18,
  },
  {
    name: "Awa Ndiaye",
    brand: "Senegal Oils",
    story: "Extrait des huiles premium de baobab, de moringa et d'autres plantes indigènes.",
    image: "/images/founder-3.jpg",
    products: 15,
  },
]

export function Founders() {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true, amount: 0.15 })
  const prefersReducedMotion = useReducedMotion()

  return (
    <section ref={ref} className="py-20 bg-background overflow-hidden relative border-t border-border/30">
      {/* Background Element */}
      <motion.div
        animate={
          prefersReducedMotion
            ? undefined
            : {
                scale: [1, 1.05, 1],
                opacity: [0.3, 0.6, 0.3],
              }
        }
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        className="absolute right-[-10%] top-1/4 h-[800px] w-[800px] rounded-full bg-primary/10 blur-[100px] pointer-events-none"
      />

      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-14 sm:mb-20 gap-6 sm:gap-8">
          <div className="max-w-2xl">
            <FadeContent direction="up" delay={0}>
              <span className="inline-block text-xs font-semibold text-primary tracking-[0.2em] uppercase mb-4 sm:mb-6">
                Rencontrer les Artisanes
              </span>
            </FadeContent>

            <BlurText
              as="h2"
              text="Les Visionnaires derrière la Beauté"
              className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-light tracking-tight text-foreground"
              animateBy="words"
              delay={0.1}
            />

            <FadeContent direction="up" delay={0.3}>
              <p className="text-muted-foreground mt-4 sm:mt-6 text-base sm:text-lg font-light leading-relaxed">
                Découvrez les entrepreneuses passionnées qui préservent l&apos;héritage sénégalais à travers des créations de beauté durables.
              </p>
            </FadeContent>
          </div>

          <FadeContent direction="left" delay={0.4}>
            <Magnet padding={40} magnetStrength={3} disabled={Boolean(prefersReducedMotion)}>
              <Button
                asChild
                variant="ghost"
                className="group min-h-11 h-auto py-2.5 rounded-full px-5 sm:px-6 hover:bg-primary/5 hover:text-primary transition-colors text-sm sm:text-base font-medium"
              >
                <Link href="/about">
                  <span>Voir toutes les fondatrices</span>
                  <ArrowRight className="ml-2 h-5 w-5 shrink-0 transition-transform duration-500 group-hover:translate-x-2" />
                </Link>
              </Button>
            </Magnet>
          </FadeContent>
        </div>

        {/* Founders Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 lg:gap-10">
          {founders.map((founder, index) => (
            <motion.div
              key={founder.name}
              initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 50 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: prefersReducedMotion ? 0 : 50 }}
              transition={{
                duration: prefersReducedMotion ? 0.3 : 0.9,
                delay: prefersReducedMotion ? 0 : index * 0.2,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="group cursor-pointer flex flex-col items-center text-center sm:items-start sm:text-left"
            >
              {/* Image Portrait */}
              <div className="w-full relative mb-6 sm:mb-8">
                <TiltCard
                  className="relative aspect-[3/4] rounded-t-[100px] rounded-b-[100px] overflow-hidden shadow-sm border border-border/40 w-full max-w-[320px] mx-auto sm:max-w-none"
                  maxTilt={prefersReducedMotion ? 0 : 8}
                  scale={prefersReducedMotion ? 1 : 1.03}
                  glareEnable={!prefersReducedMotion}
                  glareMaxOpacity={0.1}
                >
                  <div className="relative w-full h-full bg-muted/20">
                    <NextImage
                      src={founder.image}
                      alt={founder.name}
                      fill
                      className="object-cover transition-all duration-[1.5s] ease-[0.22,1,0.36,1] group-hover:scale-110 filter group-hover:contrast-[1.05]"
                      sizes="(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 31vw"
                    />
                    {/* Artistic overlay gradient */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/5 to-transparent opacity-40 group-hover:opacity-60 transition-opacity duration-700" />

                    {/* View Profile Button appearing on hover */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none">
                      <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center shadow-2xl transform scale-50 group-hover:scale-100 transition-transform duration-[0.6s] ease-[0.22,1,0.36,1]">
                        <ArrowUpRight className="text-white w-6 h-6" />
                      </div>
                    </div>

                    {/* Brand badge float */}
                    <motion.div
                      initial={{ opacity: 0, scale: prefersReducedMotion ? 1 : 0.9 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: prefersReducedMotion ? 0 : 0.6 + index * 0.1, duration: 0.5 }}
                      className="absolute bottom-6 sm:bottom-8 left-1/2 -translate-x-1/2 sm:left-6 sm:translate-x-0 lg:left-8 max-w-[calc(100%-2rem)] px-4 sm:px-5 py-2 sm:py-2.5 bg-background/90 backdrop-blur-xl rounded-full text-[11px] sm:text-xs font-semibold tracking-widest uppercase text-foreground shadow-xl border border-border/50 truncate"
                    >
                      {founder.brand}
                    </motion.div>
                  </div>
                </TiltCard>
              </div>

              {/* Storytelling Content */}
              <div className="max-w-[320px] sm:max-w-none">
                <h3 className="text-xl sm:text-2xl font-medium text-foreground tracking-tight group-hover:text-primary transition-colors duration-500">
                  {founder.name}
                </h3>
                <p className="text-sm sm:text-base text-muted-foreground mt-3 sm:mt-4 leading-relaxed font-light">
                  {founder.story}
                </p>
                <div className="mt-5 sm:mt-6 inline-flex items-center gap-3 text-xs sm:text-sm font-medium tracking-wide uppercase text-primary">
                  <span className="w-8 h-[1px] bg-primary/60 shrink-0" />
                  {founder.products} produits exclusifs
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
