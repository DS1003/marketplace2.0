"use client"

import { useState, useEffect } from "react"
import NextImage from "next/image"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { Sparkles, Lock, Mail, Clock, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { toast } from "sonner"
import type { MaintenanceConfig } from "@/lib/maintenance"
import {
  subscribeToMaintenanceAction,
  validateAndSetBypassAction,
} from "@/lib/maintenance"

export default function MaintenanceClient({ config }: { config: MaintenanceConfig }) {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [submittingEmail, setSubmittingEmail] = useState(false)
  const [showBypass, setShowBypass] = useState(false)
  const [bypassKey, setBypassKey] = useState("")
  const [submittingBypass, setSubmittingBypass] = useState(false)
  const [countdown, setCountdown] = useState<string | null>(null)

  useEffect(() => {
    if (!config.maintenanceEndTime) {
      setCountdown(null)
      return
    }

    const updateTimer = () => {
      const diff = new Date(config.maintenanceEndTime!).getTime() - Date.now()
      if (diff <= 0) {
        setCountdown("Réouverture imminente")
        return
      }
      const hours = Math.floor(diff / (1000 * 60 * 60))
      const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
      const secs = Math.floor((diff % (1000 * 60)) / 1000)
      setCountdown(
        `${String(hours).padStart(2, "0")}h ${String(mins).padStart(2, "0")}m ${String(secs).padStart(2, "0")}s`
      )
    }

    updateTimer()
    const timer = setInterval(updateTimer, 1000)
    return () => clearInterval(timer)
  }, [config.maintenanceEndTime])

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return
    setSubmittingEmail(true)
    try {
      const res = await subscribeToMaintenanceAction(email)
      if (res.success) {
        toast.success(res.message)
        setEmail("")
      } else {
        toast.error(res.message)
      }
    } catch {
      toast.error("Une erreur est survenue.")
    } finally {
      setSubmittingEmail(false)
    }
  }

  const handleBypass = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!bypassKey.trim()) return
    setSubmittingBypass(true)
    try {
      const res = await validateAndSetBypassAction(bypassKey)
      if (res.success) {
        toast.success(res.message)
        router.push("/")
        router.refresh()
      } else {
        toast.error(res.message)
      }
    } catch {
      toast.error("Impossible de vérifier la clé.")
    } finally {
      setSubmittingBypass(false)
    }
  }

  return (
    <div className="min-h-dvh bg-[#FDFBF7] text-[#2D241E] flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden">
      {/* Subtle Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/4 left-1/2 -translate-x-1/2 w-[520px] h-[520px] rounded-full bg-[#D4A574]/15 blur-3xl"
      />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-xl bg-white/85 backdrop-blur-xl rounded-[2rem] border border-[#E8DFC9] p-7 sm:p-10 shadow-xl shadow-[#2D241E]/5 text-center space-y-6"
      >
        {/* Logo */}
        <div className="flex justify-center">
          <NextImage
            src="/images/logo.png"
            alt="Moomel"
            width={130}
            height={42}
            className="h-9 w-auto"
            priority
          />
        </div>

        {/* Badge */}
        <div className="flex justify-center">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-[11px] font-bold uppercase tracking-[0.18em] text-amber-900">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            Maintenance en cours
          </span>
        </div>

        {/* Title & Message */}
        <div className="space-y-3">
          <h1 className="text-2xl sm:text-4xl font-bold font-serif text-[#2D241E] leading-tight">
            {config.maintenanceTitle}
          </h1>
          <p className="text-sm sm:text-base text-[#5C493C] leading-relaxed">
            {config.maintenanceMessage}
          </p>
        </div>

        {/* Optional Countdown */}
        {countdown && (
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-[#FAF8F5] border border-[#E8DFC9] text-xs font-bold text-[#2D241E]">
            <Clock className="w-4 h-4 text-[#8C6542]" />
            <span>Réouverture estimée : {countdown}</span>
          </div>
        )}

        {/* Email Notification Form */}
        <form onSubmit={handleSubscribe} className="pt-2 space-y-2.5 text-left">
          <label className="text-[11px] font-bold uppercase tracking-wider text-[#8C6542] flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5" /> Être averti dès la réouverture
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <Input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="votre@email.com"
              className="h-11 rounded-full bg-[#FAF8F5] border-[#E8DFC9] px-5 flex-1"
            />
            <Button
              type="submit"
              disabled={submittingEmail}
              className="h-11 rounded-full bg-[#2D241E] hover:bg-[#3F3127] text-white font-semibold text-xs px-6 gap-2 cursor-pointer"
            >
              {submittingEmail ? "Envoi..." : "Me prévenir"}
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        </form>

        {/* VIP / Admin Bypass */}
        <div className="pt-4 border-t border-[#E8DFC9]/70">
          {!showBypass ? (
            <button
              type="button"
              onClick={() => setShowBypass(true)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8C6542] hover:text-[#2D241E] transition-colors cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" /> Accès privé / Équipe Moomel
            </button>
          ) : (
            <form onSubmit={handleBypass} className="flex flex-col sm:flex-row gap-2">
              <Input
                type="password"
                value={bypassKey}
                onChange={(e) => setBypassKey(e.target.value)}
                placeholder="Clé d'accès VIP"
                className="h-10 rounded-full bg-[#FAF8F5] border-[#E8DFC9] px-4 text-xs flex-1"
              />
              <Button
                type="submit"
                variant="outline"
                disabled={submittingBypass}
                className="h-10 rounded-full border-[#E8DFC9] text-xs font-semibold px-5 cursor-pointer"
              >
                {submittingBypass ? "Vérification..." : "Accéder au site"}
              </Button>
            </form>
          )}
        </div>
      </motion.div>
    </div>
  )
}
