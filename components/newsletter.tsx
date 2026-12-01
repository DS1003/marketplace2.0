"use client"

import { useState } from "react"
import { motion, useInView } from "framer-motion"
import { useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Envelope, ArrowRight, Check, Sparkles } from "reicon-react"

export function Newsletter() {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true, amount: 0.3 })
  const [email, setEmail] = useState("")
  const [isSubscribed, setIsSubscribed] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (email) {
      setIsSubscribed(true)
      setTimeout(() => {
        setIsSubscribed(false)
        setEmail("")
      }, 4000)
    }
  }

  return (
    <section ref={ref} className="relative overflow-hidden bg-[#FAF8F5] dark:bg-stone-950 py-20 md:py-32 border-t border-stone-200/60 dark:border-stone-800/60">
      {/* Background ambient orbs */}
      <div className="absolute -right-32 top-10 h-64 w-64 rounded-full bg-[#8C6542]/5 blur-3xl pointer-events-none" />
      <div className="absolute -left-32 bottom-10 h-64 w-64 rounded-full bg-[#8C6542]/5 blur-3xl pointer-events-none" />

      <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.5 }}
          className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#8C6542]/10 text-[#8C6542] dark:text-[#D4A574]"
        >
          <Envelope size={24} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 15 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 mb-3 px-3.5 py-1 rounded-full bg-[#8C6542]/10 border border-[#8C6542]/20 text-[#8C6542] dark:text-[#D4A574]"
        >
          <Sparkles size={13} />
          <span className="text-[10px] md:text-xs font-semibold uppercase tracking-[0.2em]">
            Le Cercle Moomel
          </span>
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="font-serif text-3xl sm:text-4xl md:text-5xl font-light text-foreground tracking-tight mb-4"
        >
          Rejoignez le Cercle Botanique
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="mx-auto mb-10 max-w-xl text-sm md:text-base text-muted-foreground font-light leading-relaxed"
        >
          Recevez nos carnets d&apos;apothicaire, les lancements en avant-première et des conseils d&apos;experts pour sublimer votre peau naturellement.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="mx-auto max-w-md"
        >
          <form onSubmit={handleSubmit} className="relative">
            <div className="flex flex-col sm:flex-row items-center gap-2.5 p-1.5 rounded-3xl sm:rounded-full bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 shadow-sm focus-within:border-stone-400 dark:focus-within:border-stone-600 transition-colors">
              <div className="relative flex-1 w-full px-4 sm:pl-4 sm:pr-2 flex items-center gap-3">
                <Envelope size={18} className="text-muted-foreground shrink-0" />
                <Input
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="Votre adresse email..."
                  aria-label="Votre adresse email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11 border-none bg-transparent shadow-none focus-visible:ring-0 text-base sm:text-sm placeholder:text-muted-foreground/60 p-0"
                  disabled={isSubscribed}
                />
              </div>

              <Button
                type="submit"
                disabled={isSubscribed}
                className="w-full sm:w-auto h-11 rounded-full px-6 bg-stone-950 text-white hover:bg-stone-800 dark:bg-white dark:text-stone-950 dark:hover:bg-stone-100 font-medium text-xs tracking-wider uppercase transition-all shrink-0"
              >
                {isSubscribed ? (
                  <span className="flex items-center gap-2">
                    <Check size={16} />
                    Inscrit
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    S&apos;inscrire
                    <ArrowRight size={15} />
                  </span>
                )}
              </Button>
            </div>
            <p
              role="status"
              aria-live="polite"
              className="mt-3 min-h-[1.25rem] text-xs font-medium text-[#8C6542] dark:text-[#D4A574]"
            >
              {isSubscribed
                ? "Merci ! Votre inscription au Cercle Moomel est confirmée."
                : ""}
            </p>
          </form>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.7, delay: 0.4 }}
          className="mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground/75"
        >
          <span>Sans spam • Désinscription en un clic à tout moment</span>
        </motion.div>
      </div>
    </section>
  )
}
