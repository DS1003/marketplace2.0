"use client"

import { motion } from "framer-motion"
import { Mail, Phone, MapPin, Send, Instagram, Facebook, Twitter, ShieldCheck, Globe, Zap } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"

export default function ContactPage() {
    const [isSubmitting, setIsSubmitting] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsSubmitting(true)
        // Simulate sending
        await new Promise(resolve => setTimeout(resolve, 1500))
        toast.success("Votre message a été transmis à nos curateurs. Nous vous répondrons sous peu.")
        setIsSubmitting(false)
        const form = e.target as HTMLFormElement
        form.reset()
    }

    return (
        <div className="min-h-dvh bg-[#FDFBF7] text-[#2D241E]">

            <section className="pt-24 sm:pt-32 lg:pt-36 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
                <div className="flex flex-col lg:flex-row gap-12 lg:gap-16 xl:gap-20">
                    
                    {/* Left: Content and Info */}
                    <div className="lg:w-1/2 space-y-10 sm:space-y-12">
                        <motion.div
                            initial={{ opacity: 0, x: -30 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.8 }}
                            className="space-y-6"
                        >
                            <Badge variant="outline" className="border-primary/20 bg-primary/5 text-primary uppercase tracking-widest text-[10px] font-bold px-4 py-1.5 rounded-full">
                                Contact &amp; Dialogue
                            </Badge>
                            <h1 className="text-3xl sm:text-5xl md:text-7xl font-bold tracking-tight text-[#2D241E] leading-tight italic">
                                Entrons en <br />
                                <span className="text-primary not-italic">Résonance.</span>
                            </h1>
                            <p className="text-base sm:text-lg text-[#2D241E]/60 leading-relaxed max-w-md italic">
                                Que vous soyez un artisan passionné ou un amateur de rituels naturels, notre équipe est à votre écoute pour honorer la beauté du Sénégal.
                            </p>
                        </motion.div>

                        <motion.div 
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 0.2 }}
                            className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8"
                        >
                            <div className="space-y-3 sm:space-y-4">
                                <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center text-primary border border-[#E9E1D6]">
                                    <Mail className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="font-bold uppercase tracking-widest text-[10px] text-[#2D241E]/40 mb-1">Email Ritual</h3>
                                    <a href="mailto:contact@moomel.sn" className="font-bold hover:text-primary transition-colors break-all">contact@moomel.sn</a>
                                </div>
                            </div>
                            <div className="space-y-3 sm:space-y-4">
                                <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center text-primary border border-[#E9E1D6]">
                                    <Phone className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="font-bold uppercase tracking-widest text-[10px] text-[#2D241E]/40 mb-1">Ligne Directe</h3>
                                    <a href="tel:+221338000000" className="font-bold hover:text-primary transition-colors">+221 33 800 00 00</a>
                                </div>
                            </div>
                            <div className="space-y-3 sm:space-y-4">
                                <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center text-primary border border-[#E9E1D6]">
                                    <MapPin className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="font-bold uppercase tracking-widest text-[10px] text-[#2D241E]/40 mb-1">Siège Social</h3>
                                    <p className="font-bold">Point E, Dakar, Sénégal</p>
                                </div>
                            </div>
                            <div className="space-y-3 sm:space-y-4">
                                <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center text-primary border border-[#E9E1D6]">
                                    <Globe className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="font-bold uppercase tracking-widest text-[10px] text-[#2D241E]/40 mb-1">Connectivité</h3>
                                    <div className="flex items-center gap-2 mt-2">
                                        <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Suivre Moomel sur Instagram" className="h-11 w-11 rounded-full bg-white border border-[#E9E1D6] flex items-center justify-center hover:text-primary hover:border-primary/40 transition-colors">
                                            <Instagram className="w-4 h-4" />
                                        </a>
                                        <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Suivre Moomel sur Facebook" className="h-11 w-11 rounded-full bg-white border border-[#E9E1D6] flex items-center justify-center hover:text-primary hover:border-primary/40 transition-colors">
                                            <Facebook className="w-4 h-4" />
                                        </a>
                                        <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" aria-label="Suivre Moomel sur X" className="h-11 w-11 rounded-full bg-white border border-[#E9E1D6] flex items-center justify-center hover:text-primary hover:border-primary/40 transition-colors">
                                            <Twitter className="w-4 h-4" />
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        <div className="p-6 sm:p-8 bg-[#F6EBE1] rounded-[2rem] sm:rounded-[2.5rem] border border-primary/10 relative overflow-hidden group">
                            <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary/5 blur-3xl rounded-full transition-transform group-hover:scale-150 duration-1000" />
                            <div className="flex items-start gap-4 relative z-10">
                                <ShieldCheck className="w-6 h-6 text-primary shrink-0" />
                                <div className="space-y-2">
                                    <h4 className="font-bold uppercase tracking-widest text-[11px]">Conseil &amp; Diagnostic Soin</h4>
                                    <p className="text-[12px] text-[#2D241E]/60 leading-relaxed italic">
                                        Vous souhaitez un conseil personnalisé sur votre type de peau ou une recommandation de rituel ? Précisez &quot;Conseil Beauté&quot; dans l&apos;objet de votre message.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right: Contact Form Card */}
                    <div className="lg:w-1/2">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.8 }}
                        >
                            <Card className="border-none shadow-2xl bg-white rounded-[2rem] sm:rounded-[3rem] overflow-hidden">
                                <CardContent className="p-6 sm:p-10 xl:p-14">
                                    <form onSubmit={handleSubmit} className="space-y-6 sm:space-y-8">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                                            <div className="space-y-2">
                                                <LabelInput label="Votre Nom Complet" placeholder="ex: Anta Diop" name="name" autoComplete="name" required />
                                            </div>
                                            <div className="space-y-2">
                                                <LabelInput label="Vecteur Email" placeholder="votre@email.com" name="email" type="email" autoComplete="email" required />
                                            </div>
                                        </div>
                                        
                                        <div className="space-y-2">
                                            <LabelInput label="Objet du Dialogue" placeholder="Candidature, Partenariat, Question..." name="subject" required />
                                        </div>

                                        <div className="space-y-2">
                                            <label htmlFor="contact-message" className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#2D241E]/50 ml-2 mb-2 block">
                                                Votre Message
                                            </label>
                                            <Textarea 
                                                id="contact-message"
                                                name="message"
                                                required
                                                placeholder="Partagez vos pensées avec nous..." 
                                                className="min-h-[160px] sm:min-h-[180px] rounded-3xl border-stone-100 bg-stone-50/50 focus:ring-primary/20 focus:border-primary px-5 sm:px-6 py-4 sm:py-5 text-base sm:text-sm font-medium placeholder:text-[#2D241E]/25"
                                            />
                                        </div>

                                        <Button 
                                            disabled={isSubmitting}
                                            type="submit" 
                                            className="w-full h-14 sm:h-16 rounded-full bg-[#2D241E] text-white hover:bg-black font-bold uppercase tracking-[0.2em] text-xs shadow-xl shadow-black/10 flex items-center justify-center gap-3 transition-all hover:scale-[1.02] active:scale-[0.98]"
                                        >
                                            {isSubmitting ? (
                                                <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            ) : (
                                                <>
                                                    Transmettre le Message
                                                    <Send className="w-4 h-4 shrink-0" />
                                                </>
                                            )}
                                        </Button>
                                    </form>
                                </CardContent>
                            </Card>
                        </motion.div>
                    </div>
                </div>
            </section>

        </div>
    )
}

function LabelInput({ label, placeholder, name, type = "text", autoComplete, required }: { label: string, placeholder: string, name: string, type?: string, autoComplete?: string, required?: boolean }) {
    const id = `contact-${name}`
    return (
        <div className="space-y-2">
            <label htmlFor={id} className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#2D241E]/50 ml-2 block">
                {label}
            </label>
            <Input 
                id={id}
                name={name}
                type={type}
                inputMode={type === "email" ? "email" : undefined}
                autoComplete={autoComplete}
                required={required}
                placeholder={placeholder}
                className="h-14 rounded-2xl border-stone-100 bg-stone-50/50 focus:ring-primary/20 focus:border-primary px-5 sm:px-6 font-bold text-base sm:text-sm placeholder:text-[#2D241E]/25"
            />
        </div>
    )
}
