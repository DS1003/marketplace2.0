"use client"

import Link from "next/link"
import NextImage from "next/image"
import { motion, useReducedMotion } from "framer-motion"
import {
  ShieldCheck,
  Sparkles,
  Heart,
  Leaf,
  Award,
  Globe,
  ArrowRight,
  CheckCircle2,
  MapPin,
  Droplets,
  Sun,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { FadeContent } from "@/components/ui/fade-content"

const values = [
  {
    icon: Leaf,
    tag: "Pureté Absolue",
    title: "100% Botanique",
    description:
      "Chaque actif est issu de la flore sénégalaise sans pesticides, sans parabènes ni dérivés pétrochimiques, préservant la vitalité de la plante et de votre peau.",
  },
  {
    icon: ShieldCheck,
    tag: "Circuit Court",
    title: "Sourcing Éthique",
    description:
      "Nous collaborons en direct avec des coopératives féminines et la ferme agro-écologique de Bissary pour garantir une rémunération juste et des récoltes durables.",
  },
  {
    icon: Heart,
    tag: "Engagement Local",
    title: "Impact Communautaire",
    description:
      "La transformation est réalisée intégralement au Sénégal, soutenant l'artisanat apothicaire local, la transmission des savoir-faire et la régénération végétale.",
  },
  {
    icon: Award,
    tag: "Haute Formulation",
    title: "Exigence Apothicaire",
    description:
      "Première pression mécanique à froid et saponification à froid : nos standards unissent pharmacopée ancestrale africaine et rigueur cosmétique contemporaine.",
  },
]

const craftSteps = [
  {
    number: "01",
    tag: "Ferme de Bissary",
    title: "Cueillette Raisonnée",
    description:
      "Baobab doré, touloucouna sauvage, fleurs d'hibiscus et feuilles de sidr sont récoltés à pleine maturité, dans le respect des cycles saisonniers de Casamance.",
    image: "/images/category-oils.jpg",
  },
  {
    number: "02",
    tag: "Laboratoire Ziguinchor",
    title: "Extraction & Saponification à Froid",
    description:
      "En alliance officielle avec le laboratoire NatureCasamance, nos huiles sont pressées à froid et nos savons surgras maturés lentement pour préserver chaque nutriment.",
    image: "/images/category-soaps.jpg",
  },
  {
    number: "03",
    tag: "Maison Moomel • Dakar",
    title: "Rituels Certifiés & Expédition",
    description:
      "Chaque flacon est contrôlé, conditionné dans le respect de son intégrité botanique et livré avec soin à Dakar en 24h ainsi que partout au Sénégal.",
    image: "/images/category-skincare.jpg",
  },
]

const purityCommitments = [
  { value: "100%", label: "Origine Végétale", detail: "Actifs bruts & non raffinés" },
  { value: "0%", label: "Synthèse Nocive", detail: "Sans parabènes, silicones ni sulfates" },
  { value: "100%", label: "Made in Sénégal", detail: "De la récolte au flacon" },
  { value: "24h", label: "Service Dakar", detail: "Expédition soignée & suivie" },
]

export default function AboutPage() {
  const shouldReduceMotion = useReducedMotion()

  return (
    <div className="min-h-dvh bg-[#FAF8F5] text-[#2D241E] selection:bg-amber-100 selection:text-amber-900">
      {/* 1️⃣ Editorial Hero — Notre Maison */}
      <section className="relative pt-24 pb-16 sm:pt-28 md:pt-32 lg:pt-36 lg:pb-24 px-4 sm:px-6 lg:px-8 overflow-x-clip">
        <div className="absolute top-0 right-0 w-[340px] sm:w-[520px] h-[340px] sm:h-[520px] bg-[#C47D4C]/8 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[300px] sm:w-[460px] h-[300px] sm:h-[460px] bg-[#1E3A2B]/6 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-7xl mx-auto relative z-10">
          <FadeContent blur={true} duration={0.7}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 xl:gap-16 items-center">
              {/* Text Column (First on Mobile for Mobile-First storytelling) */}
              <div className="lg:col-span-6 xl:col-span-7 space-y-6 order-1">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#8C6542]/10 border border-[#8C6542]/20 text-[#8C6542] max-w-full">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.16em] sm:tracking-[0.22em] truncate">
                    Maison de Cosmétique Botanique • Sénégal
                  </span>
                </div>

                <h1 className="font-serif text-[clamp(2.25rem,5vw+0.75rem,4.5rem)] font-light tracking-tight text-[#2D241E] leading-[1.08] text-balance">
                  La Beauté Botanique{" "}
                  <span className="italic font-normal text-[#8C6542]">
                    à la Source.
                  </span>
                </h1>

                <p className="text-sm sm:text-base md:text-lg text-[#6B5B4E] font-light leading-relaxed max-w-2xl">
                  Moomel est née d&apos;une conviction profonde : les plus précieux trésors de soin se trouvent déjà dans la terre fertile du Sénégal. Nous révélons la puissance des plantes africaines à travers des rituels apothicaires purs, vivants et formulés localement.
                </p>

                <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-3 pt-1 max-w-xl">
                  <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-[#E8DFC9]/80 shadow-2xs">
                    <div className="w-10 h-10 rounded-xl bg-[#8C6542]/10 flex items-center justify-center text-[#8C6542] shrink-0">
                      <Globe className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#2D241E]">Ancrage Local</p>
                      <p className="text-[11px] text-muted-foreground">Dakar &amp; Casamance</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-[#E8DFC9]/80 shadow-2xs">
                    <div className="w-10 h-10 rounded-xl bg-emerald-600/10 flex items-center justify-center text-emerald-800 shrink-0">
                      <Leaf className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#2D241E]">100% Botanique</p>
                      <p className="text-[11px] text-muted-foreground">Pression &amp; saponification à froid</p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <Button
                    asChild
                    size="lg"
                    className="w-full sm:w-auto h-12 rounded-full bg-[#231E1B] hover:bg-[#8C6542] text-white px-7 text-xs font-semibold uppercase tracking-wider shadow-md transition-all"
                  >
                    <Link href="/marketplace" className="inline-flex items-center justify-center gap-2">
                      <span>Découvrir la Boutique</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </Button>

                  <Button
                    asChild
                    variant="outline"
                    size="lg"
                    className="w-full sm:w-auto h-12 rounded-full border-[#D8CBB8] bg-white/80 hover:bg-white text-[#2D241E] px-7 text-xs font-semibold uppercase tracking-wider transition-all"
                  >
                    <a href="#charte" className="inline-flex items-center justify-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-[#8C6542]" />
                      <span>Notre Charte de Pureté</span>
                    </a>
                  </Button>
                </div>
              </div>

              {/* Editorial Visual Column */}
              <div className="lg:col-span-6 xl:col-span-5 order-2">
                <div className="relative w-full max-w-[460px] mx-auto">
                  <div className="relative aspect-[4/5] w-full rounded-[2rem] sm:rounded-[2.5rem] overflow-hidden border border-[#E8DFC9] shadow-xl bg-stone-200">
                    <NextImage
                      src="/images/senegal-story.jpg"
                      alt="Terroir botanique et savoir-faire cosmétique au Sénégal"
                      fill
                      priority
                      className="object-cover object-center"
                      sizes="(max-width: 640px) 92vw, (max-width: 1024px) 460px, 40vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />

                    {/* Top Seal */}
                    <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/92 backdrop-blur-md text-[10px] font-bold uppercase tracking-wider text-[#2D241E] shadow-xs">
                        <MapPin className="w-3 h-3 text-[#8C6542]" />
                        Casamance, Sénégal
                      </span>
                      <span className="font-mono text-[10px] px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-md text-white/90 border border-white/15">
                        12°35&apos;N, 16°16&apos;W
                      </span>
                    </div>

                    {/* Bottom Overlay Caption */}
                    <div className="absolute bottom-4 left-4 right-4 p-4 rounded-2xl bg-black/55 backdrop-blur-md border border-white/15 text-white">
                      <p className="font-serif italic text-sm sm:text-base leading-snug">
                        &laquo; Honorer la générosité du vivant par une cosmétique sincère, pure et enracinée. &raquo;
                      </p>
                    </div>
                  </div>

                  {/* Subtle Floating Medallion on Desktop */}
                  <motion.div
                    animate={shouldReduceMotion ? undefined : { y: [0, -10, 0] }}
                    transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                    className="hidden xl:flex absolute -top-6 -right-6 w-28 h-28 rounded-full bg-[#FAF8F5] border-2 border-[#C47D4C]/30 shadow-xl flex-col items-center justify-center text-center p-3"
                  >
                    <span className="font-serif text-2xl font-bold text-[#8C6542] leading-none">100%</span>
                    <span className="text-[9px] font-bold uppercase tracking-wider text-[#5C4533] mt-1 leading-tight">
                      Actifs Naturels
                    </span>
                  </motion.div>
                </div>
              </div>
            </div>
          </FadeContent>
        </div>
      </section>

      {/* 2️⃣ Terroir & Alliance NatureCasamance (#terroir) */}
      <section
        id="terroir"
        className="scroll-mt-24 py-16 sm:py-20 lg:py-28 px-4 sm:px-6 lg:px-8 bg-white border-y border-[#E8DFC9]/70"
      >
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 xl:gap-16 items-center">
            {/* Image + Partner Medallion */}
            <div className="lg:col-span-6 space-y-4">
              <div className="relative aspect-[16/11] w-full rounded-[1.75rem] sm:rounded-[2.25rem] overflow-hidden border border-[#E8DFC9] shadow-lg bg-stone-100">
                <NextImage
                  src="/images/hero-products.jpg"
                  alt="Collection de soins botaniques Moomel et NatureCasamance"
                  fill
                  className="object-cover object-center"
                  sizes="(max-width: 1023px) 94vw, 48vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 backdrop-blur-md text-[#2D241E] text-xs font-semibold shadow-sm">
                    <NextImage
                      src="/images/naturecasamance-logo.png"
                      alt="NatureCasamance"
                      width={18}
                      height={18}
                      className="object-contain"
                    />
                    Alliance Officielle NatureCasamance
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="p-3.5 sm:p-4 rounded-2xl bg-[#FAF8F5] border border-[#E8DFC9]/80 text-center">
                  <p className="font-serif text-xl sm:text-2xl font-semibold text-[#8C6542]">Bissary</p>
                  <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5">Ferme agro-écologique</p>
                </div>
                <div className="p-3.5 sm:p-4 rounded-2xl bg-[#FAF8F5] border border-[#E8DFC9]/80 text-center">
                  <p className="font-serif text-xl sm:text-2xl font-semibold text-[#8C6542]">Ziguinchor</p>
                  <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5">Laboratoire botanique</p>
                </div>
                <div className="p-3.5 sm:p-4 rounded-2xl bg-[#FAF8F5] border border-[#E8DFC9]/80 text-center">
                  <p className="font-serif text-xl sm:text-2xl font-semibold text-[#8C6542]">Dakar</p>
                  <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5">Maison &amp; distribution</p>
                </div>
              </div>
            </div>

            {/* Narrative */}
            <div className="lg:col-span-6 space-y-6">
              <div>
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.22em] text-[#8C6542] block mb-2">
                  Notre Terroir &amp; Mission
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.6rem] font-light text-[#2D241E] leading-[1.15]">
                  De la Flore de Casamance à Votre{" "}
                  <span className="italic font-normal text-[#8C6542]">Rituel Quotidien</span>
                </h2>
              </div>

              <p className="text-sm sm:text-base text-[#6B5B4E] font-light leading-relaxed">
                En s&apos;associant étroitement avec le laboratoire botanique <strong>NatureCasamance</strong>, Moomel réunit la richesse d&apos;une biodiversité préservée et une expertise cosmétique de pointe. Chaque récolte privilégie la transformation sur place afin de conserver intacte la fraîcheur des acides gras, antioxydants et vitamines.
              </p>

              <div className="space-y-3 pt-1">
                {[
                  "Partenariat direct avec la ferme agro-écologique de Bissary et les cueilleuses de Casamance",
                  "Traçabilité intégrale de la plante sauvage jusqu'au flacon fini",
                  "Emballages responsables et flacons rechargeables privilégiés",
                  "Formulations adaptées aux peaux sensibles, sèches, mixtes et cheveux texturés",
                ].map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                    <span className="text-xs sm:text-sm text-[#2D241E] font-medium leading-relaxed">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3️⃣ Nos 4 Piliers d'Exigence */}
      <section className="py-16 sm:py-20 lg:py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16 space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#8C6542]/10 border border-[#8C6542]/20 text-[#8C6542] text-[10px] sm:text-xs font-semibold uppercase tracking-[0.2em]">
            <Sun className="w-3.5 h-3.5" /> Nos Principes
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-light text-[#2D241E] tracking-tight">
            Ce que nous défendons
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground font-light">
            Quatre engagements non négociables qui guident chaque formule distribuée par la Maison Moomel.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 lg:gap-6">
          {values.map((value, idx) => (
            <motion.div
              key={value.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              className="group p-6 sm:p-7 bg-white border border-[#E8DFC9] rounded-3xl hover:shadow-xl hover:border-[#C47D4C]/40 transition-all duration-500 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-[#8C6542]/10 flex items-center justify-center text-[#8C6542] group-hover:bg-[#8C6542] group-hover:text-white transition-colors duration-300">
                    <value.icon className="w-6 h-6" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#8C6542]/80">
                    {value.tag}
                  </span>
                </div>
                <h3 className="font-serif text-xl sm:text-2xl font-medium text-[#2D241E] mb-2.5">
                  {value.title}
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground font-light leading-relaxed">
                  {value.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 4️⃣ Savoir-Faire Apothicaire — De la Plante au Flacon */}
      <section className="py-16 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-8 bg-[#F4EFE6]/70 border-y border-[#E8DFC9]/80">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl space-y-2.5">
              <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-bold uppercase tracking-[0.22em] text-[#8C6542]">
                <Droplets className="w-3.5 h-3.5" /> Savoir-Faire Apothicaire
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-light text-[#2D241E] leading-tight">
                De la Plante au <span className="italic font-normal text-[#8C6542]">Flacon</span>
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-md font-light leading-relaxed">
              Une chaîne de valeur courte, maîtrisée au Sénégal, pour offrir des soins vivants sans intermédiaires superflus.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {craftSteps.map((step) => (
              <div
                key={step.number}
                className="group rounded-3xl overflow-hidden bg-white border border-[#E8DFC9] shadow-xs hover:shadow-xl transition-all duration-500 flex flex-col"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-stone-100">
                  <NextImage
                    src={step.image}
                    alt={step.title}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    sizes="(max-width: 767px) 92vw, 31vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
                  <div className="absolute top-4 left-4 flex items-center gap-2">
                    <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-white/95 text-[#2D241E]">
                      {step.number}
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-black/50 backdrop-blur-md text-white border border-white/15">
                      {step.tag}
                    </span>
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-2.5">
                  <h3 className="font-serif text-xl sm:text-2xl font-normal text-[#2D241E]">
                    {step.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-muted-foreground font-light leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5️⃣ La Charte de Pureté (#charte) */}
      <section
        id="charte"
        className="scroll-mt-24 py-16 sm:py-20 lg:py-28 px-4 sm:px-6 lg:px-8 bg-[#1B1512] text-white relative overflow-hidden"
      >
        <div className="absolute top-0 right-1/4 w-[420px] h-[420px] bg-[#C47D4C]/12 rounded-full blur-[130px] pointer-events-none" />

        <div className="max-w-7xl mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/15 text-[#E8DFC9] text-[10px] sm:text-xs font-semibold uppercase tracking-[0.2em]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#D4A574]" /> Charte de Pureté Moomel
            </span>

            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-light italic text-white leading-tight">
              La Garantie d&apos;une Cosmétique Sincère.
            </h2>

            <p className="text-white/75 text-sm sm:text-base font-light leading-relaxed max-w-xl">
              Chaque soin proposé sur Moomel répond à un cahier des charges strict : listes INCI lisibles, huiles vierges pressées à froid, absence totale de conservateurs agressifs et respect absolu des peaux les plus délicates.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Button
                asChild
                size="lg"
                className="w-full sm:w-auto h-12 rounded-full bg-white text-stone-950 hover:bg-[#FAF8F5] px-7 text-xs font-semibold uppercase tracking-wider shadow-lg"
              >
                <Link href="/marketplace" className="inline-flex items-center justify-center gap-2">
                  <span>Explorer nos Rituels</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>

              <Button
                asChild
                variant="outline"
                size="lg"
                className="w-full sm:w-auto h-12 rounded-full border-white/25 bg-white/5 text-white hover:bg-white hover:text-stone-950 px-7 text-xs font-semibold uppercase tracking-wider"
              >
                <Link href="/contact" className="inline-flex items-center justify-center gap-2">
                  <span>Contacter l&apos;Apothicaire</span>
                </Link>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 min-[380px]:grid-cols-2 gap-4 sm:gap-5">
            {purityCommitments.map((item) => (
              <div
                key={item.label}
                className="p-5 sm:p-7 rounded-3xl bg-white/[0.04] border border-white/10 hover:border-[#D4A574]/50 transition-colors space-y-2"
              >
                <div className="font-serif text-3xl sm:text-4xl font-semibold text-[#D4A574]">
                  {item.value}
                </div>
                <div className="text-xs font-bold uppercase tracking-wider text-white">
                  {item.label}
                </div>
                <p className="text-xs text-white/65 font-light leading-relaxed">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
