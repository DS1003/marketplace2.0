"use client"

import { useState } from "react"
import { usePathname } from "next/navigation"
import NextImage from "next/image"
import Link from "next/link"
import { Envelope, ArrowRight, Instagram, Global } from "reicon-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { motion } from "framer-motion"
import { toast } from "sonner"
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
  const pathname = usePathname()
  const [email, setEmail] = useState("")
  const isHomePage = pathname === "/"

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return
    toast.success("Bienvenue dans la Correspondance Privée Moomel !")
    setEmail("")
  }

  return (
    <footer ref={ref} className="bg-[#120F0D] text-white relative overflow-hidden border-t border-white/10">
      {/* Background Subtle Gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-[#241C16] via-[#151210] to-[#100D0B] opacity-80 pointer-events-none" />

      {/* Content wrapper */}
      <div className="relative z-10">
        {/* Newsletter Ribbon (hidden on homepage where dedicated Newsletter section is rendered) */}
        {!isHomePage && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="border-b border-white/10"
          >
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14 max-w-7xl">
              <div className="flex flex-col lg:flex-row items-center justify-between gap-6 lg:gap-8">
                <div className="text-center lg:text-left max-w-lg">
                  <h3 className="font-serif text-2xl md:text-3xl font-light text-white tracking-tight">
                    Rejoignez la Correspondance Privée
                  </h3>
                  <p className="text-white/70 mt-2 text-sm font-light">
                    Secrets de fabrication, nouvelles récoltes et invitations exclusives au Cercle Moomel.
                  </p>
                </div>

                <form
                  onSubmit={handleNewsletterSubmit}
                  className="flex flex-col sm:flex-row w-full lg:w-auto gap-2.5 max-w-md"
                >
                  <div className="relative flex-1 min-w-0 sm:min-w-[240px]">
                    <Envelope size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/45 pointer-events-none" />
                    <Input
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      required
                      aria-label="Votre adresse email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Votre adresse email..."
                      className="pl-11 h-12 bg-white/5 border-white/15 text-white placeholder:text-white/45 focus:border-[#8C6542] rounded-full text-base sm:text-sm"
                    />
                  </div>
                  <Button
                    type="submit"
                    className="h-12 w-full sm:w-auto rounded-full px-6 bg-white text-stone-950 hover:bg-[#FAF8F5] text-xs font-semibold uppercase tracking-wider shrink-0 transition-transform hover:scale-105 cursor-pointer"
                  >
                    <span>S&apos;inscrire</span>
                    <ArrowRight size={15} className="ml-1.5" />
                  </Button>
                </form>
              </div>
            </div>
          </motion.div>
        )}

        {/* Main Footer Links */}
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 lg:py-20 max-w-7xl">
          {/* Tablet & Desktop Grid (md: 3 cols + brand top, lg: 5 cols) */}
          <div className="hidden md:grid md:grid-cols-3 lg:grid-cols-5 gap-10 lg:gap-12">
            {/* Brand Column */}
            <div className="md:col-span-3 lg:col-span-2">
              <Link href="/" className="inline-block">
                <NextImage
                  src="/images/logo.png"
                  alt="Moomel - Cosmétique Botanique"
                  width={130}
                  height={42}
                  className="h-9 w-auto brightness-0 invert"
                />
              </Link>
              <p className="text-white/70 mt-5 max-w-md lg:max-w-sm text-sm font-light leading-relaxed font-sans">
                Maison de haute cosmétique botanique née au Sénégal. Formulations vivantes d&apos;exception élaborées à partir de la riche flore sauvage de Casamance.
              </p>
              <div className="flex items-center gap-3 mt-6">
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-11 w-11 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/70 hover:text-white hover:bg-white/15 transition-colors"
                  aria-label="Instagram"
                >
                  <Instagram size={18} />
                </a>
                <Link
                  href="/"
                  className="h-11 w-11 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/70 hover:text-white hover:bg-white/15 transition-colors"
                  aria-label="Site officiel"
                >
                  <Global size={18} />
                </Link>
              </div>
            </div>

            {/* Links Columns */}
            {Object.entries(footerLinks).map(([key, links]) => (
              <div key={key}>
                <h4 className="font-medium text-white mb-5 text-xs uppercase tracking-[0.2em]">{key}</h4>
                <ul className="space-y-3">
                  {links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-white/65 hover:text-white transition-colors text-sm font-light inline-block py-0.5"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Mobile Layout (< 768px) */}
          <div className="md:hidden space-y-8">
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
              <p className="text-white/70 max-w-sm mx-auto text-xs font-light leading-relaxed">
                Haute cosmétique botanique & soins purs d&apos;exception nés au Sénégal.
              </p>
              <div className="flex items-center justify-center gap-3 pt-1">
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-11 w-11 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/75"
                  aria-label="Instagram"
                >
                  <Instagram size={18} />
                </a>
                <Link
                  href="/"
                  className="h-11 w-11 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/75"
                  aria-label="Site officiel"
                >
                  <Global size={18} />
                </Link>
              </div>
            </div>

            <Accordion type="single" collapsible className="w-full border-t border-white/10">
              {Object.entries(footerLinks).map(([key, links]) => (
                <AccordionItem key={key} value={key} className="border-white/10">
                  <AccordionTrigger className="text-white hover:no-underline py-4 min-h-12 uppercase tracking-[0.2em] text-xs font-semibold">
                    {key}
                  </AccordionTrigger>
                  <AccordionContent>
                    <ul className="space-y-2.5 pb-3">
                      {links.map((link) => (
                        <li key={link.href}>
                          <Link
                            href={link.href}
                            className="text-white/65 hover:text-white text-sm font-light block py-1"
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
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-[max(1.75rem,env(safe-area-inset-bottom))] max-w-7xl">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-white/65 font-light text-center md:text-left">
              <p>&copy; {new Date().getFullYear()} Moomel. Maison de Cosmétique Botanique. Tous droits réservés.</p>
              <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
                <Link href="/privacy" className="hover:text-white transition-colors py-1">
                  Confidentialité
                </Link>
                <Link href="/terms" className="hover:text-white transition-colors py-1">
                  Conditions
                </Link>
                <Link href="/cookies" className="hover:text-white transition-colors py-1">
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
