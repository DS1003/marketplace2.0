"use client"

import { motion } from "framer-motion"
import { FileText, Gavel, ShieldAlert, CheckSquare, Zap } from "lucide-react"

export default function TermsPage() {
    return (
        <div className="min-h-dvh bg-[#FDFCFB] text-[#2D241E]">
            <section className="pt-24 sm:pt-32 lg:pt-36 pb-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.8 }}
                    className="space-y-10 sm:space-y-12"
                >
                    <div className="text-center space-y-5 sm:space-y-6">
                        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-3xl bg-primary/5 text-primary flex items-center justify-center mx-auto border border-primary/10">
                            <Gavel className="w-7 h-7 sm:w-8 sm:h-8" />
                        </div>
                        <h1 className="text-2xl sm:text-4xl md:text-5xl font-black italic tracking-tight">Conditions <br /><span className="text-primary not-italic inline-flex items-center gap-3">d&apos;Utilisation <Zap className="w-7 h-7 sm:w-10 sm:h-10 text-primary fill-primary opacity-20 shrink-0" /></span></h1>
                        <p className="text-[#2D241E]/50 font-bold uppercase tracking-[0.2em] text-[10px]">Accord de Rituel Moomel</p>
                    </div>

                    <div className="max-w-none text-[#2D241E]/80 text-sm sm:text-base font-normal leading-relaxed space-y-8 sm:space-y-10 bg-white p-6 sm:p-10 rounded-[2rem] sm:rounded-[2.5rem] border border-stone-100 shadow-sm">
                        <section className="space-y-3 pb-8 border-b border-primary/10">
                            <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-[#2D241E] flex items-center gap-3 tracking-tight">
                                <CheckSquare className="w-5 h-5 text-primary shrink-0" /> 1. Acceptation du Protocole
                            </h2>
                            <p>
                                En accédant à la boutique cosmétique Moomel, vous acceptez les conditions régissant nos rituels de commande et nos garanties de qualité botanique.
                            </p>
                        </section>

                        <section className="space-y-3 pb-8 border-b border-primary/10">
                            <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-[#2D241E] flex items-center gap-3 tracking-tight">
                                <FileText className="w-5 h-5 text-primary shrink-0" /> 2. Commandes &amp; Paiements
                            </h2>
                            <p>
                                Chaque commande passée est un engagement ferme. Les paiements transitent par nos vecteurs de confiance sécurisés. Moomel se réserve le droit d&apos;annuler toute transaction suspecte.
                            </p>
                        </section>

                        <section className="space-y-3 pb-8 border-b border-primary/10">
                            <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-[#2D241E] flex items-center gap-3 tracking-tight">
                                <ShieldAlert className="w-5 h-5 text-primary shrink-0" /> 3. Responsabilité Artisanale
                            </h2>
                            <p>
                                Moomel agit comme un curateur. Bien que nous vérifiions l&apos;authenticité de chaque artisan partenaire, la fabrication finale du soin relève de la responsabilité du laboratoire de l&apos;artisan.
                            </p>
                        </section>

                        <div className="p-5 sm:p-6 bg-primary/5 rounded-2xl sm:rounded-3xl border border-primary/10 text-center">
                            <p className="text-xs font-semibold text-[#2D241E]/70">
                                Moomel SN — Bureau du Dialogue — Dakar, Sénégal.
                            </p>
                        </div>
                    </div>
                </motion.div>
            </section>
        </div>
    )
}
