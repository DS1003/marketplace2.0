"use client"

import { useState, useTransition } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  Store, 
  MapPin, 
  Globe, 
  Instagram, 
  Facebook, 
  Twitter, 
  ShieldCheck, 
  ArrowRight, 
  Sparkles, 
  Send, 
  CheckCircle2, 
  Info,
  ChevronRight,
  ChevronLeft,
  Clock,
  LayoutDashboard,
  MessageCircle,
  Image as ImageIcon
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { registerSeller } from "@/lib/actions/seller"
import { toast } from "sonner"
import { useRouter } from "next/navigation"

export default function BecomeSellerPage() {
    const [step, setStep] = useState(1)
    const [isPending, startTransition] = useTransition()
    const router = useRouter()
    const [formData, setFormData] = useState({
        name: "",
        description: "",
        image: ""
    })

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        
        startTransition(async () => {
            try {
                await registerSeller({
                    name: formData.name,
                    description: formData.description,
                    image: formData.image
                })
                toast.success("Demande reçue ! Votre laboratoire est en cours de révision.")
                setStep(3)
                router.refresh()
            } catch (error: any) {
                toast.error(error.message || "Failed to establish lab.")
            }
        })
    }

    return (
        <div className="min-h-dvh bg-[#FDFCFB] text-[#2D241E]">

            <section className="pt-24 sm:pt-32 lg:pt-36 pb-20 sm:pb-32">
                <div className="max-w-5xl mx-auto px-4 sm:px-6">
                    <div className="text-center space-y-4 mb-12 sm:mb-20">
                        <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 px-4 sm:px-6 py-1.5 rounded-full font-bold uppercase tracking-widest text-[9px]">
                            Rejoignez le Lab des Artisans Moomel
                        </Badge>
                        <h1 className="text-3xl sm:text-5xl md:text-7xl font-bold tracking-tight leading-tight italic">
                            Valorisez Votre <span className="text-primary not-italic">Héritage</span>
                        </h1>
                        <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto font-medium italic underline decoration-primary/10">
                            Traduisez vos rituels artisanaux d&apos;Afrique de l&apos;Ouest en une présence digitale mondiale.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-12 items-start">
                        {/* Status Sidebar */}
                        <div className="lg:col-span-2 space-y-6 lg:sticky lg:top-28">
                             <Card className="border-none shadow-2xl bg-slate-900 text-white rounded-[2rem] sm:rounded-[2.5rem] p-6 sm:p-10 overflow-hidden relative group">
                                <div className="absolute top-0 right-0 p-6 sm:p-8 text-primary/20 transition-transform group-hover:scale-110 duration-700"><Sparkles className="h-16 w-16 sm:h-20 sm:w-20" /></div>
                                <div className="relative z-10 space-y-6 sm:space-y-8">
                                    <div className="space-y-1">
                                        <h3 className="text-xl sm:text-2xl font-bold tracking-tight">Onboarding Institutionnel</h3>
                                        <p className="text-[11px] font-bold text-white/40 uppercase tracking-[0.2em] italic">Étape {step > 2 ? 3 : step} sur 3</p>
                                    </div>
                                    
                                    <div className="flex items-center gap-3">
                                        {[1, 2, 3].map((s) => (
                                            <div key={s} className={`h-1.5 flex-1 rounded-full ${step >= s ? 'bg-primary' : 'bg-white/10'}`} />
                                        ))}
                                    </div>

                                    <div className="pt-4 sm:pt-6 border-t border-white/10">
                                        <p className="text-xs text-white/50 leading-relaxed font-medium italic underline underline-offset-4 decoration-primary/20">
                                            &quot;L&apos;artisanat est la langue de nos ancêtres ; le commerce est la façon dont nous pérennisons leur héritage.&quot;
                                        </p>
                                    </div>
                                </div>
                             </Card>
                             
                             {step < 3 && (
                                 <div className="px-2 sm:px-6 flex flex-col gap-3 sm:gap-4">
                                    <div className="flex items-center gap-3">
                                       <div className="h-8 w-8 shrink-0 rounded-full bg-primary/5 flex items-center justify-center text-primary"><ShieldCheck className="h-4 w-4" /></div>
                                       <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Examen Institutionnel Prêt</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                       <div className="h-8 w-8 shrink-0 rounded-full bg-primary/5 flex items-center justify-center text-primary"><Globe className="h-4 w-4" /></div>
                                       <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Registre Mondial Indexé</span>
                                    </div>
                                 </div>
                             )}
                        </div>

                        {/* Form Container */}
                        <div className="lg:col-span-3 min-w-0">
                            <Card className="border-none shadow-2xl bg-white rounded-[2rem] sm:rounded-[3rem] p-6 sm:p-10 relative overflow-hidden">
                                <form onSubmit={handleSubmit} className="space-y-8 sm:space-y-10">
                                    <AnimatePresence mode="wait">
                                        {step === 1 && (
                                            <motion.div
                                                key="step1"
                                                initial={{ opacity: 0, x: 20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, x: -20 }}
                                                className="space-y-8 sm:space-y-10"
                                            >
                                                <div className="space-y-2">
                                                    <h2 className="text-2xl sm:text-3xl font-bold flex items-center gap-3 tracking-tight">
                                                        <Store className="w-7 h-7 sm:w-8 sm:h-8 text-primary shrink-0" />
                                                        Identité de la Boutique
                                                    </h2>
                                                    <p className="text-slate-400 font-medium italic text-sm sm:text-base">Manifestez le nom et l&apos;âme de votre laboratoire artisanal.</p>
                                                </div>

                                                <div className="space-y-6 sm:space-y-8">
                                                    <div className="space-y-2.5">
                                                        <Label htmlFor="seller-shop-name" className="text-[10px] font-bold uppercase tracking-widest ml-1 text-slate-500">Nom de la Boutique</Label>
                                                        <Input
                                                            id="seller-shop-name"
                                                            name="shopName"
                                                            autoComplete="organization"
                                                            required
                                                            placeholder="ex: Koba Skin Lab"
                                                            className="h-14 rounded-2xl bg-slate-50 border-zinc-100 focus:ring-1 focus:ring-primary/20 text-base sm:text-sm font-bold"
                                                            value={formData.name}
                                                            onChange={(e) => setFormData({...formData, name: e.target.value})}
                                                        />
                                                    </div>
                                                    <div className="space-y-2.5">
                                                        <Label htmlFor="seller-shop-bio" className="text-[10px] font-bold uppercase tracking-widest ml-1 text-slate-500">Vibe de la Marque / Bio</Label>
                                                        <Textarea
                                                            id="seller-shop-bio"
                                                            name="shopDescription"
                                                            required
                                                            placeholder="Traduisez l'alchimie de votre processus en mots..."
                                                            className="min-h-[160px] rounded-3xl bg-slate-50 border-zinc-100 p-5 sm:p-6 text-base sm:text-sm font-semibold leading-relaxed"
                                                            value={formData.description}
                                                            onChange={(e) => setFormData({...formData, description: e.target.value})}
                                                        />
                                                    </div>
                                                </div>

                                                <div className="flex justify-end pt-6 border-t border-zinc-50">
                                                    <Button type="button" onClick={() => setStep(2)} className="w-full sm:w-auto rounded-2xl h-14 px-8 sm:px-10 text-[10px] font-bold uppercase tracking-widest bg-slate-900 group shadow-xl shadow-slate-900/10 text-white">
                                                        Rituel Suivant <ChevronRight className="w-4 h-4 ml-2 shrink-0 group-hover:translate-x-1 transition-transform" />
                                                    </Button>
                                                </div>
                                            </motion.div>
                                        )}

                                        {step === 2 && (
                                            <motion.div
                                                key="step2"
                                                initial={{ opacity: 0, x: 20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, x: -20 }}
                                                className="space-y-8 sm:space-y-10"
                                            >
                                                <div className="space-y-2">
                                                    <h2 className="text-2xl sm:text-3xl font-bold flex items-center gap-3 tracking-tight">
                                                        <ImageIcon className="w-7 h-7 sm:w-8 sm:h-8 text-primary shrink-0" />
                                                        Visuels du Labo
                                                    </h2>
                                                    <p className="text-slate-400 font-medium italic text-sm sm:text-base">Sécurisez l&apos;imagerie haute fidélité de votre vitrine.</p>
                                                </div>

                                                <div className="space-y-6 sm:space-y-8">
                                                    <div className="space-y-2.5">
                                                        <Label htmlFor="seller-shop-image" className="text-[10px] font-bold uppercase tracking-widest ml-1 text-slate-500">Visuel d&apos;Identité (URL)</Label>
                                                        <Input
                                                            id="seller-shop-image"
                                                            name="shopImage"
                                                            type="url"
                                                            inputMode="url"
                                                            placeholder="URL de l'image haute résolution..."
                                                            className="h-14 rounded-2xl bg-slate-50 border-zinc-100 text-base sm:text-sm"
                                                            value={formData.image}
                                                            onChange={(e) => setFormData({...formData, image: e.target.value})}
                                                        />
                                                    </div>

                                                    <div className="p-6 sm:p-8 border-2 border-dashed border-zinc-100 rounded-[2rem] bg-slate-50/50 flex flex-col items-center justify-center text-center space-y-4 sm:space-y-6">
                                                        <div className="h-14 w-14 sm:h-16 sm:w-16 rounded-full bg-white shadow-xl flex items-center justify-center"><Info className="h-6 w-6 text-primary" /></div>
                                                        <div className="space-y-2">
                                                            <p className="text-sm font-bold text-slate-800">Vérification Finale</p>
                                                            <p className="text-[11px] text-slate-400 font-medium italic underline underline-offset-4 decoration-primary/10">
                                                                En établissant votre labo, vous rejoignez le registre institutionnel mondial Moomel pour l&apos;excellence artisanale.
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex flex-col-reverse sm:flex-row justify-between items-stretch sm:items-center gap-3 sm:gap-4 pt-6 border-t border-zinc-50">
                                                    <Button type="button" variant="ghost" onClick={() => setStep(1)} className="min-h-11 h-12 text-slate-500 hover:text-slate-800 font-bold uppercase tracking-widest text-[10px] px-6">
                                                        <ChevronLeft className="mr-2 h-4 w-4 shrink-0" /> Relire l&apos;Essence
                                                    </Button>
                                                    <Button disabled={isPending} type="submit" className="w-full sm:w-auto rounded-2xl h-14 px-8 sm:px-10 text-[10px] font-bold uppercase tracking-widest bg-primary text-white shadow-2xl shadow-primary/20 group">
                                                        {isPending ? "Manifestation en cours..." : "Lancer le Labo Artisanal"} <Send className="ml-2 h-4 w-4 shrink-0 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                                                    </Button>
                                                </div>
                                            </motion.div>
                                        )}

                                        {step === 3 && (
                                            <motion.div
                                                key="step3"
                                                initial={{ opacity: 0, scale: 0.95 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                className="text-center py-6 sm:py-10 space-y-8 sm:space-y-10"
                                            >
                                                <div className="relative mx-auto h-24 w-24 sm:h-32 sm:w-32 bg-primary/10 rounded-[2rem] sm:rounded-[2.5rem] flex items-center justify-center text-primary group">
                                                    <div className="absolute inset-0 bg-primary/20 rounded-[2rem] sm:rounded-[2.5rem] animate-ping opacity-20" />
                                                    <Store className="w-12 h-12 sm:w-16 sm:h-16 transform group-hover:scale-110 transition-transform duration-700" />
                                                </div>
                                                <div className="space-y-4">
                                                    <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight italic uppercase">Labo <span className="text-primary not-italic">Inscrit</span></h2>
                                                    <p className="text-slate-400 font-bold italic max-w-sm mx-auto leading-relaxed uppercase tracking-widest text-[11px]">
                                                        Manifestation réussie. Votre dossier est en cours de curation. <br />
                                                        <span className="text-primary/60">L&apos;accès à la messagerie est maintenant ouvert.</span>
                                                    </p>
                                                </div>
                                                <div className="pt-4 sm:pt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                    <Button 
                                                        type="button"
                                                        onClick={() => router.push("/seller/messages")} 
                                                        variant="outline"
                                                        className="rounded-2xl px-6 h-14 sm:h-16 bg-white border-zinc-200 text-[#2D241E] font-black uppercase tracking-widest text-[10px] shadow-sm hover:bg-slate-50 transition-all flex items-center justify-center gap-3"
                                                    >
                                                        <MessageCircle className="w-5 h-5 text-primary shrink-0" /> Ouvrir Messagerie
                                                    </Button>
                                                    <Button 
                                                        type="button"
                                                        onClick={() => router.push("/seller")} 
                                                        className="rounded-2xl px-6 h-14 sm:h-16 bg-[#2D241E] text-white font-black uppercase tracking-widest text-[10px] shadow-2xl shadow-black/10 transition-all hover:scale-[1.02] flex items-center justify-center gap-3"
                                                    >
                                                        <LayoutDashboard className="w-5 h-5 text-primary shrink-0" /> Dashboard Lab
                                                    </Button>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </form>
                            </Card>
                        </div>
                    </div>
                </div>
            </section>

        </div>
    )
}
