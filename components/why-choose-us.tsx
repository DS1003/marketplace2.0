"use client"

import { motion, useInView } from "framer-motion"
import { useRef } from "react"
import { Leaf, Heart, ShieldCheck, TruckFast, Sparkles } from "reicon-react"

const features = [
  {
    icon: Leaf,
    tag: "Pureté Végétale",
    title: "100% Botanique & Sauvage",
    description:
      "Plantes et graines récoltées à la main en Casamance dans le respect de la biodiversité locale, sans conservateur chimique.",
  },
  {
    icon: Heart,
    tag: "Haute Pression",
    title: "Savoir-Faire d'Apothicaire",
    description:
      "Savons surgras saponifiés à froid et huiles végétales pures préservant l'intégrité de tous les principes actifs vivants.",
  },
  {
    icon: ShieldCheck,
    tag: "Dermo-Tolérance",
    title: "Haute Tolérance Cutanée",
    description:
      "Des formules délicates pensées pour apaiser, nourrir et restaurer le microbiote des peaux les plus sensibles ou réactives.",
  },
  {
    icon: TruckFast,
    tag: "Engagement Vert",
    title: "Expédition Éco-Soignée",
    description:
      "Flacons en verre ambré protecteur, emballages recyclables et logistique soignée jusqu'à votre porte.",
  },
]

export function WhyChooseUs() {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true, amount: 0.2 })

  return (
    <section ref={ref} className="py-20 md:py-32 bg-[#FAF8F5]/60 dark:bg-stone-950/40 overflow-hidden relative border-t border-stone-200/60 dark:border-stone-800/60">
      {/* Background soft ambient orbs */}
      <div className="absolute -right-40 bottom-0 h-[500px] w-[500px] rounded-full bg-[#8C6542]/5 blur-[120px] pointer-events-none" />
      
      <div className="container mx-auto px-4 lg:px-8 relative max-w-7xl">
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
              La Charte Botanique Moomel
            </span>
          </motion.div>
          
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="font-serif text-3xl sm:text-4xl md:text-5xl font-light text-foreground tracking-tight leading-tight"
          >
            Pourquoi Choisir Nos Soins
          </motion.h2>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="text-muted-foreground mt-4 text-sm md:text-base font-light max-w-lg mx-auto"
          >
            L&apos;engagement d&apos;une cosmétique vivante, saine et d&apos;une infinie délicatesse pour votre peau.
          </motion.p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 sm:gap-6 lg:gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
                transition={{
                  duration: 0.6,
                  delay: index * 0.1,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="group flex flex-col justify-between p-6 sm:p-7 rounded-3xl bg-white dark:bg-stone-900/60 border border-stone-200/70 dark:border-stone-800/70 shadow-sm transition-all duration-500 hover:shadow-xl hover:border-stone-400/50 hover:-translate-y-1.5"
              >
                <div>
                  {/* Icon */}
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#8C6542]/10 text-[#8C6542] dark:bg-[#8C6542]/20 dark:text-[#D4A574] mb-6 transition-all duration-300 group-hover:scale-110 group-hover:bg-[#8C6542] group-hover:text-white shadow-sm">
                    <Icon size={24} />
                  </div>

                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8C6542] dark:text-[#D4A574] block mb-2">
                    {feature.tag}
                  </span>

                  <h3 className="font-serif text-xl font-normal text-foreground mb-3 tracking-tight">
                    {feature.title}
                  </h3>

                  <p className="text-sm text-muted-foreground/90 font-light leading-relaxed">
                    {feature.description}
                  </p>
                </div>

                <div className="mt-8 pt-4 border-t border-stone-100 dark:border-stone-800/80 flex items-center justify-between text-xs text-muted-foreground/60 group-hover:text-[#8C6542] transition-colors">
                  <span className="font-mono text-[11px]">0{index + 1}</span>
                  <span className="h-1.5 w-1.5 rounded-full bg-stone-300 dark:bg-stone-700 group-hover:bg-[#8C6542] transition-colors" />
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
