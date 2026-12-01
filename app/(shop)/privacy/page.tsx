"use client"

import { motion } from "framer-motion"
import { Shield, Lock, Eye, FileText, Scale } from "lucide-react"

export default function PrivacyPage() {
    return (
        <div className="min-h-dvh bg-[#FDFBF7] text-[#2D241E]">
            <section className="pt-24 sm:pt-32 lg:pt-36 pb-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="space-y-10 sm:space-y-12"
                >
                    <div className="text-center space-y-5 sm:space-y-6">
                        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-3xl bg-primary/5 text-primary flex items-center justify-center mx-auto border border-primary/10">
                            <Shield className="w-7 h-7 sm:w-8 sm:h-8" />
                        </div>
                        <h1 className="text-2xl sm:text-4xl md:text-5xl font-black italic tracking-tight">Politique de <br /><span className="text-primary not-italic">Confidentialité</span></h1>
                        <p className="text-[#2D241E]/50 font-bold uppercase tracking-[0.2em] text-[10px]">Dernière mise à jour : 16 Avril 2026</p>
                    </div>

                    <div className="max-w-none text-[#2D241E]/80 text-sm sm:text-base font-normal leading-relaxed space-y-8 sm:space-y-10 bg-white p-6 sm:p-10 rounded-[2rem] sm:rounded-[2.5rem] border border-stone-100 shadow-sm">
                        <section className="space-y-3">
                            <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-[#2D241E] flex items-center gap-3 tracking-tight">
                                <Eye className="w-5 h-5 text-primary shrink-0" /> 1. Collecte des Données
                            </h2>
                            <p>
                                Chez Moomel, nous respectons l&apos;intégrité de vos rituels digitaux. Nous ne collectons que les informations essentielles pour assurer la livraison de vos produits et l&apos;amélioration de votre expérience artisanale : nom, email, adresse de livraison et préférences de rituels.
                            </p>
                        </section>

                        <section className="space-y-3">
                            <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-[#2D241E] flex items-center gap-3 tracking-tight">
                                <Lock className="w-5 h-5 text-primary shrink-0" /> 2. Protection &amp; Sécurité
                            </h2>
                            <p>
                                Vos données sont cryptées et stockées sur des serveurs sécurisés. Nous ne partageons jamais vos informations personnelles avec des tiers à des fins commerciales. Seuls nos partenaires logistiques ont accès aux informations nécessaires à la livraison de vos colis.
                            </p>
                        </section>

                        <section className="space-y-3">
                            <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-[#2D241E] flex items-center gap-3 tracking-tight">
                                <FileText className="w-5 h-5 text-primary shrink-0" /> 3. Vos Droits
                            </h2>
                            <p>
                                Conformément aux lois sur la protection des données, vous disposez d&apos;un droit d&apos;accès, de rectification et de suppression de vos données personnelles. Vous pouvez exercer ces droits à tout moment depuis votre compte Moomel ou en nous contactant directement.
                            </p>
                        </section>

                        <section className="space-y-3">
                            <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-[#2D241E] flex items-center gap-3 tracking-tight">
                                <Scale className="w-5 h-5 text-primary shrink-0" /> 4. Cookies &amp; Rituels Digitaux
                            </h2>
                            <p>
                                Nous utilisons des cookies pour mémoriser vos préférences et fluidifier votre navigation. Ces petits fichiers nous aident à comprendre quels rituels vous passionnent le plus afin de personnaliser nos collections.
                            </p>
                        </section>
                    </div>
                </motion.div>
            </section>
        </div>
    )
}
