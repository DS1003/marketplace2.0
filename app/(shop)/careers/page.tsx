"use client"

import { motion } from "framer-motion"
import { Briefcase, Sparkles, Heart, Rocket, ArrowRight } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function CareersPage() {
    return (
        <div className="min-h-dvh bg-white text-[#2D241E]">
            <div className="pt-24 sm:pt-32 lg:pt-36 pb-20">
                <section className="max-w-4xl mx-auto px-4 text-center space-y-6 sm:space-y-8 mb-16 sm:mb-24">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.8 }}
                        className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-primary/5 text-primary flex items-center justify-center mx-auto border border-primary/10 mb-6 sm:mb-8"
                    >
                        <Briefcase className="w-7 h-7 sm:w-8 sm:h-8" />
                    </motion.div>
                    
                    <h1 className="text-3xl sm:text-5xl md:text-7xl font-black italic tracking-tighter uppercase leading-tight">Façonnez le <br /><span className="text-primary not-italic">Futur Artisanal.</span></h1>
                    <p className="text-base sm:text-xl text-[#2D241E]/50 font-bold italic max-w-2xl mx-auto underline decoration-primary/10 underline-offset-8">
                        Vous êtes passionné par la beauté, le digital et le patrimoine sénégalais ? Rejoignez notre mission pour porter les artisans plus haut.
                    </p>
                </section>

                <section className="max-w-6xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 mb-20 sm:mb-32">
                    {[
                        { title: "Sénégal / Hybride", type: "Creative Content Strategy", badge: "Avenir" },
                        { title: "Remote / Dakar", type: "Logistics Excellence Head", badge: "Prochainement" },
                    ].map((job, idx) => (
                        <a
                            key={idx}
                            href="mailto:talents@moomel.sn"
                            className="p-6 sm:p-10 rounded-[2rem] sm:rounded-[3rem] border border-stone-100 bg-[#FDFBF7] flex justify-between items-center gap-4 group hover:bg-white hover:shadow-2xl transition-all duration-700"
                        >
                            <div className="space-y-2 min-w-0">
                                <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest border-primary/20 text-primary px-3">{job.badge}</Badge>
                                <h3 className="text-xl sm:text-2xl font-black tracking-tight break-words">{job.type}</h3>
                                <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest italic">{job.title}</p>
                            </div>
                            <div className="w-11 h-11 sm:w-12 sm:h-12 shrink-0 rounded-full border border-stone-200 flex items-center justify-center opacity-40 group-hover:opacity-100 group-hover:bg-primary group-hover:text-white group-hover:border-primary transition-all duration-500">
                                <ArrowRight className="w-5 h-5" />
                            </div>
                        </a>
                    ))}
                </section>

                {/* Spontaneous Application CTA */}
                <div className="max-w-4xl mx-auto px-4">
                    <div className="text-center space-y-6 sm:space-y-8 p-6 sm:p-12 md:p-16 bg-primary/5 rounded-[2rem] sm:rounded-[3.5rem] border border-primary/10">
                        <Sparkles className="w-9 h-9 sm:w-10 sm:h-10 text-primary mx-auto opacity-30" />
                        <h2 className="text-2xl sm:text-3xl font-black italic">Aucune opportunité <span className="text-primary not-italic">en vue ?</span></h2>
                        <p className="text-xs sm:text-sm text-[#2D241E]/60 font-bold uppercase tracking-widest italic leading-relaxed">
                            Envoyez votre candidature spontanée à{" "}
                            <a href="mailto:talents@moomel.sn" className="text-[#2D241E] border-b border-[#2D241E] hover:text-primary hover:border-primary transition-colors break-all">
                                talents@moomel.sn
                            </a>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}
