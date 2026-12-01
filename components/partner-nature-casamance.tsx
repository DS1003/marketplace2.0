"use client"

import NextImage from "next/image"
import Link from "next/link"
import { motion, useInView } from "framer-motion"
import { useRef, useState } from "react"
import { 
  Sparkles, 
  MedalStar, 
  ShieldCheck, 
  ArrowRight, 
  Location, 
  Leaf, 
  Check 
} from "reicon-react"
import { Button } from "@/components/ui/button"

const signatureActives = [
  {
    id: "touloucouna",
    number: "01",
    shortName: "Touloucouna",
    name: "Touloucouna Sauvage",
    botanical: "Carapa procera",
    tag: "Soin SOS Réparateur",
    headline: "L'or médicinal des forêts sacrées de Casamance",
    desc: "Plante maîtresse ancestrale, l'huile de Touloucouna est extraite des graines récoltées dans les forêts sauvages. D'une richesse exceptionnelle en acides gras réparateurs et limonénoïdes, elle apaise immédiatement les tiraillements, purifie les peaux à imperfections et répare la barrière cutanée.",
    benefits: ["Apaisement intense peaux atopiques", "Action purifiante & antibactérienne", "Cicatrisation et régénération cellulaire"],
    terroir: "Forêts de Casamance",
  },
  {
    id: "baobab",
    number: "02",
    shortName: "Baobab",
    name: "Baobab Doré de Bissary",
    botanical: "Adansonia digitata",
    tag: "1ère Pression à Froid",
    headline: "L'élixir anti-âge et élasticité par excellence",
    desc: "Issu des baobabs majestueux de la ferme agro-écologique de Bissary. Obtenue par première pression mécanique à froid au laboratoire de Ziguinchor, cette huile d'or fin regorge d'omégas 6 & 9 et de vitamine E naturelle pour relipider la peau en profondeur sans laisser aucun film gras.",
    benefits: ["Nutrition profonde & souplesse", "Protection antioxydante (Vitamine E)", "Toucher soyeux au fini sec et poudré"],
    terroir: "Ferme Agro-écologique de Bissary",
  },
  {
    id: "hibiscus",
    number: "03",
    shortName: "Hibiscus",
    name: "Fleurs d'Hibiscus Karkadé",
    botanical: "Hibiscus sabdariffa",
    tag: "AHA Végétaux & Éclat",
    headline: "L'infusion vivante révélatrice d'éclat",
    desc: "Cueillis à pleine maturité sous la lumière bienfaisante de Casamance, les calices d'hibiscus rouge sont naturellement concentrés en acides de fruits végétaux (AHA doux) et anthocyanes. Un rituel peeling délicat pour déloger les cellules mortes et raviver la lumière naturelle du teint.",
    benefits: ["Peeling botanique ultra-doux", "Resserre visiblement le grain de peau", "Teint unifié, frais et lumineux"],
    terroir: "Cultures ensoleillées du Sud",
  },
]

const pillars = [
  {
    title: "Laboratoire Casamance",
    badge: "Formulation Botanique",
    desc: "Expertise cosmétique associant les trésors des plantes africaines aux plus hauts standards de pureté.",
  },
  {
    title: "Soins Peau & Cheveux",
    badge: "Rituels Complets",
    desc: "Formulations vivantes et protectrices conçues pour régénérer la peau et fortifier la fibre capillaire.",
  },
  {
    title: "Transformation Locale",
    badge: "Circuit Court",
    desc: "Extraction et fabrication intégrales au Sénégal pour préserver l'intégrité des actifs et valoriser le terroir.",
  },
  {
    title: "Ferme de Bissary",
    badge: "Agro-Écologie",
    desc: "Culture raisonnée et cueillette éthique en harmonie avec la biodiversité des massifs du Sud.",
  },
]

export function PartnerNatureCasamance() {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true, amount: 0.15 })
  const [selectedActive, setSelectedActive] = useState(0)

  const active = signatureActives[selectedActive]

  return (
    <section 
      ref={ref} 
      className="py-20 md:py-28 bg-[#FAF7F2] dark:bg-[#151311] text-stone-900 dark:text-stone-100 relative overflow-hidden border-y border-[#EAE3D6] dark:border-stone-800 transition-colors"
    >
      {/* Subtle organic ambient gradients */}
      <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-[#C47D4C]/6 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-0 left-10 w-[450px] h-[450px] bg-[#1E3A2B]/4 dark:bg-[#1E3A2B]/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 max-w-7xl">
        
        {/* ================= TOP SECTION HEADER ================= */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-14 md:mb-18 gap-6 pb-8 border-b border-[#E5DDD0] dark:border-stone-800">
          <div className="max-w-2xl">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
              transition={{ duration: 0.6 }}
              className="inline-flex max-w-full items-center gap-2 sm:gap-2.5 mb-3.5 px-3 sm:px-3.5 py-1.5 rounded-full bg-white dark:bg-stone-900 border border-[#E0D7C9] dark:border-stone-800 shadow-xs"
            >
              <div className="w-5 h-5 rounded-full bg-[#FAF7F2] dark:bg-stone-800 p-0.5 flex items-center justify-center border border-[#EAE3D6] dark:border-stone-700 shrink-0 shadow-xs">
                <NextImage
                  src="/images/naturecasamance-logo.png"
                  alt="NatureCasamance"
                  width={14}
                  height={14}
                  className="object-contain"
                />
              </div>
              <Sparkles size={13} className="text-[#C47D4C] shrink-0" />
              <span className="text-[10px] md:text-xs font-semibold uppercase tracking-[0.1em] sm:tracking-[0.2em] text-[#8C5D38] dark:text-[#D4A574]">
                Laboratoire Cosmétique Botanique • Casamance, Sénégal
              </span>
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 18 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="font-serif text-3xl sm:text-4xl md:text-5xl font-light text-stone-900 dark:text-stone-100 tracking-tight leading-[1.15]"
            >
              L&apos;Excellence Botanique à la Source <br className="hidden sm:inline" />
              <span className="font-serif italic font-normal text-[#C47D4C] dark:text-[#E09D69]">
                NatureCasamance au Cœur de Moomel
              </span>
            </motion.h2>
          </div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: 20 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="flex items-center gap-3 shrink-0"
          >
            <Button
              asChild
              size="lg"
              className="w-full sm:w-auto min-h-12 h-auto py-3 rounded-full bg-[#231E1B] hover:bg-[#C47D4C] text-white text-[11px] sm:text-xs font-semibold uppercase tracking-wider px-6 sm:px-8 shadow-md transition-all duration-300 hover:scale-[1.02] whitespace-normal text-center"
            >
              <Link href="/marketplace" className="flex items-center justify-center gap-2">
                <span>Découvrir la Gamme</span>
                <ArrowRight size={15} className="shrink-0" />
              </Link>
            </Button>
          </motion.div>
        </div>

        {/* ================= MAIN EDITORIAL GRID ================= */}
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* ============ LEFT: PROMINENT BRAND PEDESTAL & LOGO SHOWCASE (5 cols) ============ */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 min-w-0"
          >
            <div className="rounded-[2rem] border border-[#E5DDD0] dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-xl flex flex-col justify-between">
              
              {/* Grand Brand & Logo Pedestal (THE HERO) */}
              <div className="relative rounded-2xl bg-gradient-to-b from-[#FAF7F2] via-[#F6F0E6] to-[#F1E8DA] dark:from-stone-950/80 dark:via-stone-900/60 dark:to-stone-900/90 border border-[#EAE1D3] dark:border-stone-800 p-5 sm:p-7 xl:p-9 text-center flex flex-col items-center justify-center overflow-hidden shadow-xs">
                
                {/* Subtle decorative concentric watermark rings */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-40">
                  <div className="w-60 h-60 rounded-full border border-[#D8C9B5]/40" />
                  <div className="w-80 h-80 rounded-full border border-[#D8C9B5]/20 absolute" />
                </div>

                {/* Monumental Logo Medallion (Front & Center) */}
                <div className="relative z-10 w-28 h-28 sm:w-36 sm:h-36 rounded-full bg-white dark:bg-stone-800 p-4 sm:p-6 shadow-2xl border-2 border-[#C47D4C]/35 dark:border-stone-700 flex items-center justify-center ring-4 ring-[#C47D4C]/20 ring-offset-4 ring-offset-[#FAF7F2] dark:ring-offset-stone-900 transition-transform duration-500 hover:scale-105">
                  <NextImage
                    src="/images/naturecasamance-logo.png"
                    alt="Logo officiel NatureCasamance"
                    width={96}
                    height={96}
                    className="object-contain"
                    priority
                  />
                </div>

                {/* Prominent Brand Title */}
                <div className="relative z-10 mt-5 max-w-full">
                  <h3 className="font-serif text-base min-[380px]:text-lg sm:text-2xl lg:text-xl xl:text-2xl font-medium tracking-[0.08em] sm:tracking-[0.14em] xl:tracking-[0.18em] uppercase text-stone-900 dark:text-stone-100">
                    NatureCasamance
                  </h3>
                  <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.12em] sm:tracking-[0.2em] text-[#8C5D38] dark:text-[#D4A574] mt-1.5">
                    Laboratoire Cosmétique Botanique • Casamance, Sénégal
                  </p>
                </div>

                {/* Official Certified Seal */}
                <div className="relative z-10 inline-flex max-w-full items-center gap-2 mt-4 px-3.5 sm:px-4 py-1.5 rounded-full bg-[#1E3A2B]/10 dark:bg-emerald-950/40 border border-[#1E3A2B]/20 text-[#1E3A2B] dark:text-emerald-300 shadow-xs">
                  <ShieldCheck size={14} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span className="text-[10px] font-bold uppercase tracking-wider">
                    Formulation & Transformation Locale
                  </span>
                </div>

                {/* Terroir Coordinates */}
                <div className="relative z-10 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 mt-4 text-[11px] text-stone-600 dark:text-stone-400">
                  <span className="flex items-center gap-1 font-medium">
                    <Location size={13} className="text-[#C47D4C] shrink-0" /> 
                    Ziguinchor & Ferme de Bissary
                  </span>
                  <span className="font-mono text-[10px] bg-white/90 dark:bg-stone-800 px-2.5 py-0.5 rounded-full border border-stone-200 dark:border-stone-700 text-stone-500 dark:text-stone-300">
                    12°35&apos;N, 16°16&apos;W
                  </span>
                </div>

              </div>

              {/* Complementary Botanical Image Window (Subordinate to Logo) */}
              <div className="relative flex flex-col justify-end p-2.5 sm:p-3 min-h-[11.5rem] sm:min-h-[12rem] rounded-2xl overflow-hidden border border-[#E5DDD0] dark:border-stone-800 shadow-sm group mt-4">
                <NextImage
                  src="/images/category-oils.jpg"
                  alt="Élixirs botaniques et flacons d'huiles pures NatureCasamance"
                  fill
                  className="object-cover transition-transform duration-700 ease-[0.22,1,0.36,1] group-hover:scale-105"
                  sizes="(max-width: 1024px) 100vw, 42vw"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/85 via-stone-950/20 to-transparent" />

                <div className="relative z-10 mt-16">
                  <p className="text-[11px] text-white/95 font-light italic leading-snug px-3 py-1.5 rounded-xl bg-black/55 backdrop-blur-md border border-white/15">
                    &ldquo;Nous formulons et fabriquons des soins pour la peau et les cheveux, en associant les plantes africaines à notre expertise en formulation cosmétique et en privilégiant la transformation locale.&rdquo;
                  </p>
                </div>
              </div>

              {/* Under-card guarantee bar */}
              <div className="mt-4 pt-3.5 border-t border-[#EDE5D8] dark:border-stone-800 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-stone-600 dark:text-stone-400">
                <span className="flex items-center gap-1.5 font-medium text-[11px]">
                  <MedalStar size={13} className="text-[#C47D4C] shrink-0" />
                  Plantes Africaines & Rituels
                </span>
                <span className="flex items-center gap-1.5 font-medium text-[11px]">
                  <Leaf size={13} className="text-[#1E3A2B] dark:text-emerald-400 shrink-0" />
                  Transformation 100% Locale
                </span>
              </div>

            </div>
          </motion.div>

          {/* ============ RIGHT: STORY & INTERACTIVE ACTIFS (7 cols) ============ */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 22 }}
            transition={{ duration: 0.85, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 space-y-7 min-w-0"
          >
            
            {/* The Alliance Story */}
            <div className="space-y-3">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C47D4C] block">
                L&apos;Identité du Laboratoire
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl font-light text-stone-900 dark:text-stone-100 leading-snug">
                L&apos;Alliance des Plantes Africaines &amp; de la Haute Formulation
              </h3>
              <p className="text-sm sm:text-base text-stone-600 dark:text-stone-300 font-light leading-relaxed">
                Laboratoire cosmétique botanique basé en <strong>Casamance, au Sénégal</strong>, <strong>NatureCasamance</strong> formule et fabrique des soins pour la peau et les cheveux en associant les plantes africaines à une haute expertise en formulation cosmétique.
              </p>
              <p className="text-sm sm:text-base text-stone-600 dark:text-stone-300 font-light leading-relaxed">
                En privilégiant la <strong>transformation locale</strong> à travers sa <strong>ferme agro-écologique de Bissary</strong> et son laboratoire d&apos;extraction de <strong>Ziguinchor</strong>, la maison garantit des rituels purs, vivants et hautement concentrés, centralisés et distribués en exclusivité par Moomel.
              </p>
            </div>

            {/* Actives Showcase Navigator */}
            <div className="space-y-3 pt-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <span className="text-[10px] font-bold uppercase tracking-[0.16em] sm:tracking-[0.2em] text-stone-500 dark:text-stone-400">
                  Actifs Emblématiques de Casamance
                </span>
                <span className="text-[11px] text-[#C47D4C] font-serif italic">
                  Sélectionnez un actif pour en découvrir les bienfaits
                </span>
              </div>

              {/* 3 Active Selector Buttons */}
              <div
                role="tablist"
                aria-label="Actifs emblématiques de Casamance"
                className="grid grid-cols-1 min-[460px]:grid-cols-3 gap-2.5 sm:gap-3"
              >
                {signatureActives.map((item, index) => {
                  const isSelected = selectedActive === index
                  return (
                    <button
                      key={item.id}
                      id={`active-tab-${item.id}`}
                      role="tab"
                      aria-selected={isSelected}
                      aria-controls={`active-panel-${item.id}`}
                      type="button"
                      onClick={() => setSelectedActive(index)}
                      className={`text-left p-3 sm:p-4 rounded-2xl border transition-all duration-300 relative min-w-0 ${
                        isSelected 
                          ? "bg-white dark:bg-stone-900 border-[#C47D4C] shadow-md ring-1 ring-[#C47D4C]/30" 
                          : "bg-white/60 dark:bg-stone-900/40 border-[#E8E2D8] dark:border-stone-800 hover:bg-white dark:hover:bg-stone-900 hover:border-[#D4C6B3]"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className={`text-[10px] font-mono font-bold tracking-wider ${isSelected ? "text-[#C47D4C]" : "text-stone-400"}`}>
                          {item.number}
                        </span>
                        {isSelected && (
                          <span className="w-1.5 h-1.5 rounded-full bg-[#C47D4C]" />
                        )}
                      </div>
                      <p className="font-serif text-sm font-medium text-stone-900 dark:text-stone-100 truncate">
                        {item.shortName}
                      </p>
                      <p className="text-[10px] min-[460px]:text-[9px] sm:text-[10px] uppercase tracking-wider text-stone-500 dark:text-stone-400 font-medium truncate mt-0.5">
                        {item.tag}
                      </p>
                    </button>
                  )
                })}
              </div>

              {/* Detailed Active Card for Selected Item */}
              <div
                id={`active-panel-${active.id}`}
                role="tabpanel"
                aria-labelledby={`active-tab-${active.id}`}
                className="p-4 sm:p-6 rounded-2xl bg-white dark:bg-stone-900 border border-[#E8E2D8] dark:border-stone-800 shadow-sm relative overflow-hidden"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-3.5 border-b border-[#F0EBE1] dark:border-stone-800">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <h4 className="font-serif text-lg sm:text-xl font-normal text-stone-900 dark:text-stone-100">
                        {active.name}
                      </h4>
                      <span className="text-xs italic font-serif text-stone-400">
                        ({active.botanical})
                      </span>
                    </div>
                    <p className="text-xs text-[#C47D4C] font-medium mt-0.5">
                      {active.headline}
                    </p>
                  </div>
                  <span className="self-start sm:self-auto shrink-0 text-[10px] uppercase font-semibold text-[#1E3A2B] dark:text-emerald-400 bg-[#1E3A2B]/10 dark:bg-emerald-950/40 px-3 py-1 rounded-full border border-[#1E3A2B]/15">
                    {active.terroir}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 font-light leading-relaxed mb-4">
                  {active.desc}
                </p>

                <div className="grid sm:grid-cols-3 gap-2 pt-1">
                  {active.benefits.map((benefit) => (
                    <div key={benefit} className="flex items-center gap-2 text-[11px] text-stone-700 dark:text-stone-300">
                      <div className="w-4 h-4 rounded-full bg-[#C47D4C]/15 text-[#C47D4C] flex items-center justify-center shrink-0">
                        <Check size={10} />
                      </div>
                      <span className="leading-tight">{benefit}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 4 Pillars of Confidence Grid */}
            <div className="grid grid-cols-1 min-[360px]:grid-cols-2 xl:grid-cols-4 gap-3 pt-3">
              {pillars.map((pillar) => (
                <div 
                  key={pillar.title} 
                  className="p-3.5 rounded-xl bg-white/70 dark:bg-stone-900/60 border border-[#EAE3D6] dark:border-stone-800 hover:border-[#D4C6B3] transition-colors"
                >
                  <span className="text-[9px] uppercase tracking-wider font-bold text-[#C47D4C] block mb-1">
                    {pillar.badge}
                  </span>
                  <p className="font-serif text-sm font-medium text-stone-900 dark:text-stone-100 mb-1 leading-snug">
                    {pillar.title}
                  </p>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400 font-light leading-snug">
                    {pillar.desc}
                  </p>
                </div>
              ))}
            </div>

            {/* CTA action bar */}
            <div className="pt-2">
              <Button 
                asChild
                size="lg"
                className="w-full sm:w-auto min-h-12 h-auto py-3 px-5 sm:px-9 rounded-full bg-[#231E1B] hover:bg-[#C47D4C] text-white text-[11px] sm:text-xs font-semibold uppercase tracking-wider shadow-md transition-all duration-300 hover:scale-[1.02] whitespace-normal text-center"
              >
                <Link href="/marketplace" className="flex items-center justify-center gap-2">
                  <span>Explorer la Collection NatureCasamance</span>
                  <ArrowRight size={15} className="shrink-0" />
                </Link>
              </Button>
            </div>

          </motion.div>

        </div>

      </div>
    </section>
  )
}
