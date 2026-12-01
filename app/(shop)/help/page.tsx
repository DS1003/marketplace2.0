"use client"

import { useState, useMemo } from "react"
import { motion } from "framer-motion"
import { HelpCircle, Search, MessageCircle, Truck, ShieldCheck, CreditCard, User, ArrowRight, Zap, X } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import Link from "next/link"

const faqs = [
    {
        category: "Livraison",
        question: "Comment suivre ma commande ?",
        answer: "Une fois votre commande expédiée par l'artisan, vous recevrez un email avec un lien de suivi DHL ou FedEx. Vous pouvez aussi consulter l'état dans votre espace 'Mon Compte'."
    },
    {
        category: "Sécurité",
        question: "Les produits sont-ils vraiment 100% naturels ?",
        answer: "Absolument. Chaque produit sur Moomel passe par une curation rigoureuse. Nous vérifions la provenance des ingrédients et l'absence de composants synthétiques nocifs."
    },
    {
        category: "Livraison",
        question: "Quels sont les délais de livraison ?",
        answer: "Pour le Sénégal, comptez 24h à 48h. Pour l'international, les délais varient entre 3 et 7 jours ouvrés selon votre zone géographique."
    },
    {
        category: "Compte",
        question: "Comment devenir vendeur sur Moomel ?",
        answer: "Si vous êtes un artisan produisant des soins naturels de haute qualité au Sénégal, vous pouvez postuler via notre page 'Devenir Vendeur'. Notre équipe étudiera votre laboratoire sous 72h."
    },
    {
        category: "Paiements",
        question: "Quels moyens de paiement acceptez-vous ?",
        answer: "Nous acceptons les paiements Mobile Money sécurisés via PayDunya (Wave, Orange Money, Free Money) ainsi que le règlement en espèces à la livraison au Sénégal."
    }
]

export default function HelpPage() {
    const [searchQuery, setSearchQuery] = useState("")

    const filteredFaqs = useMemo(() => {
        const q = searchQuery.trim().toLowerCase()
        if (!q) return faqs
        return faqs.filter(
            (faq) =>
                faq.question.toLowerCase().includes(q) ||
                faq.answer.toLowerCase().includes(q) ||
                faq.category.toLowerCase().includes(q)
        )
    }, [searchQuery])

    return (
        <div className="min-h-dvh bg-[#FDFBF7] text-[#2D241E]">
            <section className="pt-24 sm:pt-32 lg:pt-36 pb-20 sm:pb-24">
                {/* Hero Search */}
                <div className="max-w-4xl mx-auto px-4 text-center space-y-6 sm:space-y-8 mb-14 sm:mb-20">
                    <h1 className="text-3xl sm:text-5xl md:text-7xl font-bold tracking-tight italic leading-tight">
                        Comment pouvons-nous <br />
                        <span className="text-primary not-italic inline-flex items-center gap-2 sm:gap-4">vous accompagner ? <Zap className="w-7 h-7 sm:w-10 sm:h-10 text-primary opacity-20 shrink-0" /></span>
                    </h1>
                    <div className="relative max-w-2xl mx-auto">
                        <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-[#2D241E]/30 pointer-events-none" />
                        <Input 
                            type="search"
                            aria-label="Rechercher une question fréquente"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Rechercher une réponse, un protocole..." 
                            className="h-14 sm:h-16 pl-13 pr-14 rounded-full border-stone-200 bg-white shadow-xl shadow-black/5 text-base sm:text-sm font-medium focus:ring-primary/20"
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                aria-label="Effacer la recherche"
                                onClick={() => setSearchQuery("")}
                                className="absolute right-2 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full flex items-center justify-center text-[#2D241E]/40 hover:text-primary transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        )}
                    </div>
                </div>

                {/* Categories */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 mb-16 sm:mb-28">
                    {[
                        { icon: Truck, title: "Livraison", text: "Suivi, délais et zones de vecteur." },
                        { icon: ShieldCheck, title: "Sécurité", text: "Protection des données et authenticité." },
                        { icon: CreditCard, title: "Paiements", text: "Moyens de paiement et facturation." },
                        { icon: User, title: "Compte", text: "Gérer vos rituels et préférences." }
                    ].map((cat, idx) => (
                        <Card
                            key={idx}
                            onClick={() => setSearchQuery(searchQuery === cat.title ? "" : cat.title)}
                            className={`border shadow-sm bg-white rounded-[2rem] p-6 sm:p-8 hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer group ${
                                searchQuery.toLowerCase() === cat.title.toLowerCase() ? "border-primary/40 ring-2 ring-primary/15" : "border-transparent"
                            }`}
                        >
                            <div className="w-12 h-12 rounded-2xl bg-primary/5 text-primary flex items-center justify-center mb-5 sm:mb-6 group-hover:bg-primary group-hover:text-white transition-colors">
                                <cat.icon className="w-6 h-6" />
                            </div>
                            <h3 className="text-lg font-black uppercase tracking-tight mb-2">{cat.title}</h3>
                            <p className="text-[11px] text-[#2D241E]/50 font-bold uppercase tracking-widest italic">{cat.text}</p>
                        </Card>
                    ))}
                </div>

                {/* FAQ Accordion */}
                <div className="max-w-3xl mx-auto px-4 space-y-8 sm:space-y-12">
                    <h2 className="text-2xl sm:text-3xl font-bold italic text-center">Questions <span className="text-primary not-italic">Fréquentes</span></h2>
                    {filteredFaqs.length > 0 ? (
                        <Accordion type="single" collapsible className="w-full space-y-4">
                            {filteredFaqs.map((faq, idx) => (
                                <AccordionItem key={idx} value={`item-${idx}`} className="border-none bg-white rounded-3xl px-5 sm:px-8 py-2 shadow-sm">
                                    <AccordionTrigger className="hover:no-underline text-left font-bold text-base md:text-lg min-h-12">
                                        {faq.question}
                                    </AccordionTrigger>
                                    <AccordionContent className="text-[#2D241E]/60 text-sm sm:text-base leading-relaxed italic pb-6">
                                        {faq.answer}
                                    </AccordionContent>
                                </AccordionItem>
                            ))}
                        </Accordion>
                    ) : (
                        <div className="bg-white rounded-3xl p-8 sm:p-12 text-center space-y-4 shadow-sm">
                            <p className="text-base font-bold text-[#2D241E]">Aucune réponse trouvée pour « {searchQuery} »</p>
                            <Button variant="outline" onClick={() => setSearchQuery("")} className="rounded-full min-h-11 px-6 text-xs font-bold uppercase tracking-widest">
                                Réinitialiser la recherche
                            </Button>
                        </div>
                    )}
                </div>

                {/* Contact CTA */}
                <div className="max-w-5xl mx-auto px-4 mt-20 sm:mt-32">
                    <div className="p-6 sm:p-12 md:p-16 bg-[#2D241E] rounded-[2.5rem] sm:rounded-[3.5rem] text-white text-center space-y-6 sm:space-y-8 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 blur-[100px] rounded-full" />
                        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold italic">Toujours en <span className="text-primary not-italic">Transition ?</span></h2>
                        <p className="text-white/60 text-base sm:text-xl italic max-w-xl mx-auto">Nos curateurs sont disponibles pour une assistance personnalisée en temps réel.</p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4 sm:pt-6">
                            <Button asChild size="lg" className="h-14 sm:h-16 px-8 sm:px-10 rounded-full bg-primary text-white hover:bg-primary/90 font-bold uppercase tracking-widest text-[10px] border-none">
                                <Link href="/contact" className="flex items-center gap-3">Parler à un humain <MessageCircle className="w-4 h-4 shrink-0" /></Link>
                            </Button>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    )
}
