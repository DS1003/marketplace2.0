"use client"

import { motion, useInView } from "framer-motion"
import { useRef } from "react"
import { Leaf, MedalStar, ShieldCheck, TruckFast } from "reicon-react"

const trustItems = [
  {
    icon: Leaf,
    tag: "Casamance",
    title: "100% Botanique & Pur",
    description: "Ingrédients sauvages sans additifs chimiques",
  },
  {
    icon: MedalStar,
    tag: "Héritage",
    title: "Savoir-Faire Artisanal",
    description: "Saponification à froid & huiles de 1ère pression",
  },
  {
    icon: ShieldCheck,
    tag: "Tolérance",
    title: "Formules Testées & Sûres",
    description: "Conçues pour le respect des peaux délicates",
  },
  {
    icon: TruckFast,
    tag: "Sérénité",
    title: "Expédition Soignée",
    description: "Emballages protecteurs & livraison suivie",
  },
]

export function TrustBar() {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true, amount: 0.2 })

  return (
    <section 
      ref={ref} 
      className="relative border-y border-stone-200/70 dark:border-stone-800/70 bg-[#FAF8F5]/95 dark:bg-stone-950/90 backdrop-blur-md py-5 md:py-8 transition-colors"
    >
      <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5 lg:gap-6">
          {trustItems.map((item, index) => {
            const Icon = item.icon
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 16 }}
                animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
                transition={{
                  duration: 0.5,
                  delay: index * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="group relative flex flex-col sm:flex-row items-start sm:items-center gap-2.5 sm:gap-4 p-3 sm:p-2 rounded-2xl bg-white/70 sm:bg-transparent border border-[#E8DFC9]/60 sm:border-none transition-all duration-300 hover:bg-white/80 dark:hover:bg-stone-900/40"
              >
                <div className="relative flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl bg-[#8C6542]/10 dark:bg-[#8C6542]/20 text-[#8C6542] dark:text-[#D4A574] transition-all duration-300 group-hover:scale-105 group-hover:bg-[#8C6542] group-hover:text-white shadow-xs">
                  <Icon size={20} className="transition-transform duration-300 group-hover:scale-110" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-[10px] uppercase font-semibold tracking-widest text-[#8C6542] dark:text-[#D4A574]/80">
                      {item.tag}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-foreground tracking-tight leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs text-muted-foreground/90 font-light line-clamp-2 leading-snug mt-0.5">
                    {item.description}
                  </p>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
