"use client"

import { motion } from "framer-motion"
import { Newspaper, Mail, Download, Star, ExternalLink, Zap } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

export default function PressPage() {
    return (
        <div className="min-h-dvh bg-[#FDFCFB] text-[#2D241E]">
            <div className="pt-24 sm:pt-32 lg:pt-36 pb-20 sm:pb-24">
                <section className="max-w-4xl mx-auto px-4 text-center space-y-8 sm:space-y-12 mb-16 sm:mb-28">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        className="space-y-6"
                    >
                        <Badge variant="outline" className="border-primary/20 bg-primary/5 text-primary uppercase tracking-[0.3em] text-[10px] font-black px-5 sm:px-6 py-2 rounded-full">
                            Espace Presse &amp; Média
                        </Badge>
                        <h1 className="text-3xl sm:text-5xl md:text-7xl font-black italic tracking-tighter uppercase leading-tight">Moomel dans <br /><span className="text-primary not-italic">les Titres.</span></h1>
                        <p className="text-base sm:text-xl text-[#2D241E]/50 font-bold italic max-w-2xl mx-auto underline decoration-primary/10 underline-offset-8">
                            Retrouvez les communiqués, les mentions média et les kits de marque de notre maison de cosmétique botanique.
                        </p>
                    </motion.div>
                </section>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 mb-20 sm:mb-32">
                    {[
                        { outlet: "Vogue Africa", date: "Jan 2026", title: "Moomel : L'alchimie du Karité et des trésors botaniques de Casamance.", link: "#" },
                        { outlet: "Dakar News", date: "Déc 2025", title: "Comment Moomel révèle la haute cosmétique naturelle du Sénégal.", link: "#" },
                        { outlet: "Tech Africa", date: "Nov 2025", title: "La maison de cosmétique qui sublime le patrimoine sahélien.", link: "#" }
                    ].map((press, idx) => (
                        <div key={idx} className="p-6 sm:p-8 rounded-[2rem] sm:rounded-[3rem] bg-white border border-stone-100 shadow-sm hover:shadow-2xl transition-all duration-700 space-y-6 sm:space-y-8 flex flex-col justify-between group">
                            <div className="space-y-4">
                                <div className="flex justify-between items-center gap-2 pb-5 border-b border-stone-100">
                                    <span className="text-[10px] font-black uppercase text-primary tracking-[0.2em]">{press.outlet}</span>
                                    <span className="text-[9px] font-bold uppercase text-stone-400 tracking-widest shrink-0">{press.date}</span>
                                </div>
                                <h3 className="text-xl sm:text-2xl font-black tracking-tight italic opacity-90 group-hover:text-primary transition-colors">{press.title}</h3>
                            </div>
                            <Button variant="ghost" className="w-fit min-h-11 px-0 hover:bg-transparent text-[#2D241E] font-black uppercase tracking-widest text-[10px] gap-2 underline underline-offset-4 decoration-primary/20">
                                Lire l&apos;article <ExternalLink className="w-3.5 h-3.5 text-primary shrink-0" />
                            </Button>
                        </div>
                    ))}
                </div>

                <div className="max-w-5xl mx-auto px-4">
                    <div className="p-6 sm:p-12 md:p-16 lg:p-20 bg-[#0F172A] rounded-[2.5rem] sm:rounded-[4rem] text-white flex flex-col md:flex-row items-center justify-between gap-8 sm:gap-12 relative overflow-hidden group text-center md:text-left">
                        <div className="absolute top-0 right-0 w-80 h-80 bg-primary/10 blur-[120px] rounded-full group-hover:scale-150 transition-transform duration-1000" />
                        <div className="space-y-6 relative z-10 max-w-lg">
                            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black italic tracking-tight uppercase leading-tight">Le Kit <br /><span className="text-primary not-italic">Média 2026.</span></h2>
                            <p className="text-white/50 text-sm font-bold italic max-w-sm mx-auto md:mx-0">Logos, typographies et visuels haute fidélité pour vos publications.</p>
                            <Button className="w-full sm:w-auto h-14 px-8 rounded-full bg-primary text-white hover:bg-primary/90 font-black uppercase tracking-widest text-[10px] border-none shadow-xl shadow-primary/20">
                                Télécharger le Pack <Download className="w-4 h-4 ml-2 shrink-0" />
                            </Button>
                        </div>
                        <div className="w-36 h-36 sm:w-52 sm:h-52 md:w-60 md:h-60 shrink-0 rounded-full bg-white/5 border border-white/5 flex items-center justify-center relative z-10">
                            <Zap className="w-16 h-16 sm:w-24 sm:h-24 text-primary fill-primary opacity-20" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
