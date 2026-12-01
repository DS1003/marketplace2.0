"use client"

import { motion } from "framer-motion"
import { Cookie, Settings, Eye, Info } from "lucide-react"

export default function CookiesPage() {
    return (
        <div className="min-h-dvh bg-[#FDFCFB] text-[#2D241E]">
            <section className="pt-24 sm:pt-32 lg:pt-36 pb-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="space-y-10 sm:space-y-12"
                >
                    <div className="text-center space-y-5 sm:space-y-6">
                        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-3xl bg-primary/5 text-primary flex items-center justify-center mx-auto border border-primary/10">
                            <Cookie className="w-7 h-7 sm:w-8 sm:h-8" />
                        </div>
                        <h1 className="text-2xl sm:text-4xl md:text-5xl font-black italic tracking-tight">Politique de <br /><span className="text-primary not-italic">Cookies</span></h1>
                        <p className="text-[#2D241E]/50 font-bold uppercase tracking-[0.2em] text-[10px]">Gestion du Flux Digital Moomel</p>
                    </div>

                    <div className="max-w-none text-[#2D241E]/80 text-sm sm:text-base font-normal leading-relaxed space-y-8 sm:space-y-10 bg-white p-6 sm:p-10 rounded-[2rem] sm:rounded-[2.5rem] border border-stone-100 shadow-sm">
                        <section className="space-y-3">
                            <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-[#2D241E] flex items-center gap-3 tracking-tight">
                                <Info className="w-5 h-5 text-primary shrink-0" /> 1. Qu&apos;est-ce qu&apos;un cookie Moomel ?
                            </h2>
                            <p>
                                Un « cookie » est un petit fragment de données qui nous permet de vous reconnaître lors de vos rituels de soin sur notre plateforme. Ils sont stockés sur votre terminal pour fluidifier votre navigation.
                            </p>
                        </section>

                        <section className="space-y-3">
                            <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-[#2D241E] flex items-center gap-3 tracking-tight">
                                <Settings className="w-5 h-5 text-primary shrink-0" /> 2. Usage des Traceurs
                            </h2>
                            <p>
                                Nous utilisons des cookies pour conserver votre panier actif, mémoriser vos préférences de langue et analyser le flux de navigation pour optimiser l&apos;accessibilité de nos artisans.
                            </p>
                        </section>

                        <section className="space-y-3">
                            <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-[#2D241E] flex items-center gap-3 tracking-tight">
                                <Eye className="w-5 h-5 text-primary shrink-0" /> 3. Consentement
                            </h2>
                            <p>
                                En continuant votre navigation, vous acceptez le dépôt de ces traceurs essentiels. Vous pouvez toutefois désactiver les cookies non essentiels depuis les réglages de votre navigateur.
                            </p>
                        </section>
                    </div>
                </motion.div>
            </section>
        </div>
    )
}
