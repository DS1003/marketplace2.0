"use client"

import { motion } from "framer-motion"
import { Truck, MapPin, Globe, Clock, ShieldCheck, Box } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export default function ShippingPage() {
    return (
        <div className="min-h-dvh bg-[#FDFBF7] text-[#2D241E]">
            <section className="pt-24 sm:pt-32 lg:pt-36 pb-20 sm:pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
                <div className="flex flex-col lg:flex-row gap-12 lg:gap-16 xl:gap-20">
                    {/* Left: Content */}
                    <div className="lg:w-1/2 space-y-10 sm:space-y-12">
                        <motion.div
                            initial={{ opacity: 0, x: -30 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.8 }}
                            className="space-y-6"
                        >
                            <Badge variant="outline" className="border-primary/20 bg-primary/5 text-primary uppercase tracking-[0.3em] text-[10px] font-black px-5 sm:px-6 py-2 rounded-full">
                                Logistique Artisanale
                            </Badge>
                            <h1 className="text-3xl sm:text-5xl md:text-7xl font-bold tracking-tight text-[#2D241E] leading-tight italic">
                                Du Labo à <br />
                                <span className="text-primary not-italic">Votre Rituel.</span>
                            </h1>
                            <p className="text-base sm:text-xl text-[#2D241E]/50 leading-relaxed font-bold italic underline decoration-primary/10">
                                Chaque expédition est une promesse d&apos;authenticité. Nous livrons les rituels du Sénégal partout dans le monde avec un soin extrême.
                            </p>
                        </motion.div>

                        <div className="space-y-4">
                            {[
                                { icon: MapPin, title: "Dakar & Sénégal", text: "Livraison le jour même ou sous 24h à Dakar. Partout au Sénégal sous 48h." },
                                { icon: Globe, title: "International Flow", text: "Expéditions mondiales via DHL & FedEx. Délais de 3 à 7 jours ouvrés." },
                                { icon: ShieldCheck, title: "Tracking Protocole", text: "Suivi en temps réel de votre colis dès sa sortie du laboratoire de l'artisan." }
                            ].map((item, idx) => (
                                <motion.div 
                                    key={idx}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: idx * 0.1 }}
                                    className="p-5 sm:p-6 rounded-[2rem] bg-white border border-stone-100 flex items-start gap-4 sm:gap-5 group hover:shadow-xl transition-all"
                                >
                                    <div className="w-12 h-12 rounded-2xl bg-primary/5 text-primary flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:text-white transition-colors">
                                        <item.icon className="w-6 h-6" />
                                    </div>
                                    <div className="space-y-1">
                                        <h4 className="font-black uppercase tracking-widest text-[11px] text-[#2D241E]">{item.title}</h4>
                                        <p className="text-[13px] text-[#2D241E]/60 italic font-medium leading-relaxed">{item.text}</p>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>

                    {/* Right: Zones Pricing Card */}
                    <div className="lg:w-1/2">
                         <Card className="border-none shadow-2xl bg-[#0F172A] text-white rounded-[2.5rem] sm:rounded-[3.5rem] overflow-hidden p-6 sm:p-10 xl:p-14 relative">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 blur-[100px] rounded-full" />
                            <div className="relative z-10 space-y-8 sm:space-y-10">
                                <div className="space-y-2">
                                    <h3 className="text-2xl sm:text-3xl font-bold italic flex flex-wrap items-center gap-3">
                                        Frais de <span className="text-primary not-italic">Vecteur</span>
                                        <Box className="w-6 h-6 opacity-20 shrink-0" />
                                    </h3>
                                    <p className="text-white/40 text-[10px] font-black uppercase tracking-widest leading-loose">Indication des tarifs du protocole de livraison.</p>
                                </div>

                                <div className="space-y-5 sm:space-y-6">
                                    <div className="flex flex-wrap justify-between items-end gap-2 pb-4 border-b border-white/10">
                                        <div>
                                            <p className="font-black text-xs uppercase tracking-tight">Zone Dakar Centre</p>
                                            <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest italic mt-1">Plateau, Point E, Almadies</p>
                                        </div>
                                        <span className="text-lg sm:text-xl font-black text-primary whitespace-nowrap">2 500 FCFA</span>
                                    </div>
                                    <div className="flex flex-wrap justify-between items-end gap-2 pb-4 border-b border-white/10">
                                        <div>
                                            <p className="font-black text-xs uppercase tracking-tight">Zone Banlieue</p>
                                            <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest italic mt-1">Pikine, Guédiawaye, Rufisque</p>
                                        </div>
                                        <span className="text-lg sm:text-xl font-black text-primary whitespace-nowrap">3 500 FCFA</span>
                                    </div>
                                    <div className="flex flex-wrap justify-between items-end gap-2 pb-4 border-b border-white/10">
                                        <div>
                                            <p className="font-black text-xs uppercase tracking-tight">Régions Sénégal</p>
                                            <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest italic mt-1">Thiès, St-Louis, Ziguinchor</p>
                                        </div>
                                        <span className="text-lg sm:text-xl font-black text-primary whitespace-nowrap">5 000 FCFA</span>
                                    </div>
                                    <div className="flex flex-wrap justify-between items-end gap-2 pt-2 sm:pt-4">
                                        <div>
                                            <p className="font-black text-xs uppercase tracking-tight text-white">Livraison Mondiale</p>
                                            <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest italic mt-1">Europe, USA, Asie</p>
                                        </div>
                                        <span className="text-[11px] font-black uppercase tracking-widest text-[#2D241E] bg-primary px-3 py-1 rounded-full whitespace-nowrap">Calculé au Checkout</span>
                                    </div>
                                </div>

                                <div className="p-5 sm:p-6 bg-white/5 rounded-3xl border border-white/5 flex items-center gap-4">
                                     <Clock className="w-5 h-5 text-primary opacity-60 shrink-0" />
                                     <p className="text-[11px] font-bold text-white/60 leading-relaxed italic">
                                         Les commandes passées avant midi sont traitées le jour même par nos artisans partenaires.
                                     </p>
                                </div>
                            </div>
                         </Card>
                    </div>
                </div>
            </section>
        </div>
    )
}
