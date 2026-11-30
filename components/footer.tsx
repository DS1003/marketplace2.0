"use client"

import NextImage from "next/image"
import Link from "next/link"
import { Envelope, ArrowRight, Instagram, Global, ChevronDown } from "reicon-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { motion } from "framer-motion"
import { useScrollAnimation } from "@/hooks/use-scroll-animation"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

const footerLinks = {
  "la boutique": [
    { label: "Tous nos soins botaniques", href: "/marketplace" },
    { label: "Rituels & Collections", href: "/categories" },
    { label: "Savons saponifiés à froid", href: "/marketplace?category=Savons%20botaniques" },
    { label: "Huiles végétales pures", href: "/marketplace?category=Huiles%20botaniques%20%26%20bien-%C3%AAtre" },
    { label: "Coffrets d'initiation", href: "/marketplace?category=Formats%20miniatures%20%26%20coffrets" },
  ],
  "maison moomel": [
    { label: "Notre Histoire", href: "/about" },
    { label: "Terroir de Casamance", href: "/about#terroir" },
    { label: "Charte de Pureté", href: "/about#charte" },
    { label: "Nous Contacter", href: "/contact" },
  ],
  "service client": [
    { label: "Conseils & Rituels", href: "/help" },
    { label: "Livraison & Expédition", href: "/shipping" },
    { label: "Retours & Engagements", href: "/returns" },
    { label: "Suivi de Colis", href: "/track" },
  ],
}

export function Footer() {
  const { ref, isInView } = useScrollAnimation()

  return (
    <footer ref={ref} className="bg-[#120F0D] text-white relative overflow-hidden border-t border-white/10">
      {/* Background Subtle Gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-[#241C16] via-[#151210] to-[#100D0B] opacity-80 pointer-events-none" />

      {/* Content wrapper */}
      <div className="relative z-10">
        {/* Newsletter Ribbon */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="border-b border-white/10"
        >
          <div className="container mx-auto px-4 lg:px-8 py-14 max-w-7xl">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
              <div className="text-center lg:text-left max-w-lg">
                <h3 className="font-serif text-2xl md:text-3xl font-light text-white tracking-tight">
                  Rejoignez la Correspondance Privée
                </h3>
                <p className="text-white/65 mt-2 text-sm font-light">
                  Secrets de fabrication, nouvelles récoltes et invitations exclusives au Cercle Moomel.
                </p>
              </div>

              <div className="flex w-full lg:w-auto gap-2.5 max-w-md">
                <div className="relative flex-1">
                  <Envelope size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
                  <Input
                    type="email"
                    placeholder="Votre adresse email..."
                    className="pl-11 h-12 bg-white/5 border-white/15 text-white placeholder:text-white/40 focus:border-[#8C6542] rounded-full text-sm"
                  />
                </div>
                <Button className="h-12 rounded-full px-6 bg-white text-stone-950 hover:bg-[#FAF8F5] text-xs font-medium uppercase tracking-wider shrink-0 transition-transform hover:scale-105">
                  <span>S&apos;inscrire</span>
                  <ArrowRight size={15} className="ml-1.5" />
                </Button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Main Footer Links */}
        <div className="container mx-auto px-4 lg:px-8 py-16 lg:py-20 max-w-7xl">
          {/* Desktop Grid */}
          <div className="hidden lg:grid grid-cols-5 gap-12">
            {/* Brand Column */}
            <div className="col-span-2">
              <Link href="/" className="inline-block">
                <NextImage
                  src="/images/logo.png"
                  alt="Moomel - Cosmétique Botanique"
                  width={130}
                  height={42}
                  className="h-9 w-auto brightness-0 invert"
                />
              </Link>
              <p className="text-white/70 mt-6 max-w-sm text-sm font-light leading-relaxed font-sans">
                Maison de haute cosmétique botanique née au Sénégal. Formulations vivantes d&apos;exception élaborées à partir de la riche flore sauvage de Casamance.
              </p>
              <div className="flex items-center gap-3 mt-8">
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-10 w-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/70 hover:text-white hover:bg-white/15 transition-colors"
                  aria-label="Instagram"
                >
                  <Instagram size={18} />
                </a>
                <a
                  href="/"
                  className="h-10 w-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/70 hover:text-white hover:bg-white/15 transition-colors"
                  aria-label="Site officiel"
                >
                  <Global size={18} />
                </a>
              </div>
            </div>

            {/* Links Columns */}
            {Object.entries(footerLinks).map(([key, links]) => (
              <div key={key}>
                <h4 className="font-medium text-white mb-6 text-xs uppercase tracking-[0.2em]">{key}</h4>
                <ul className="space-y-3.5">
                  {links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-white/60 hover:text-white transition-colors text-sm font-light inline-block"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Mobile Layout */}
          <div className="lg:hidden space-y-10">
            <div className="text-center space-y-4">
              <Link href="/" className="inline-block">
                <NextImage
                  src="/images/logo.png"
                  alt="Moomel Logo"
                  width={120}
                  height={38}
                  className="h-8 w-auto brightness-0 invert mx-auto"
                />
              </Link>
              <p className="text-white/65 max-w-sm mx-auto text-xs font-light leading-relaxed">
                Haute cosmétique botanique & soins purs d&apos;exception nés au Sénégal.
              </p>
              <div className="flex items-center justify-center gap-3 pt-2">
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-9 w-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/70"
                  aria-label="Instagram"
                >
                  <Instagram size={17} />
                </a>
                <a
                  href="/"
                  className="h-9 w-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/70"
                  aria-label="Site Web"
                >
                  <Global size={17} />
                </a>
              </div>
            </div>

            <Accordion type="single" collapsible className="w-full border-t border-white/10">
              {Object.entries(footerLinks).map(([key, links]) => (
                <AccordionItem key={key} value={key} className="border-white/10">
                  <AccordionTrigger className="text-white hover:no-underline py-4 uppercase tracking-[0.2em] text-xs font-semibold">
                    {key}
                  </AccordionTrigger>
                  <AccordionContent>
                    <ul className="space-y-3 pb-3">
                      {links.map((link) => (
                        <li key={link.href}>
                          <Link
                            href={link.href}
                            className="text-white/60 hover:text-white text-sm font-light block"
                          >
                            {link.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/10">
          <div className="container mx-auto px-4 lg:px-8 py-7 max-w-7xl">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-white/50 font-light">
              <p>&copy; {new Date().getFullYear()} Moomel. Maison de Cosmétique Botanique. Tous droits réservés.</p>
              <div className="flex items-center gap-6">
                <Link href="/privacy" className="hover:text-white transition-colors">
                  Confidentialité
                </Link>
                <Link href="/terms" className="hover:text-white transition-colors">
                  Conditions
                </Link>
                <Link href="/cookies" className="hover:text-white transition-colors">
                  Cookies
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
