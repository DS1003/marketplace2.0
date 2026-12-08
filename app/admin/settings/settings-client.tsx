"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import {
  Setting2,
  ShieldSearch,
  SliderHorizontal,
  Save,
  Lock,
  Mobile,
  Global,
  Danger,
  TickCircle,
  Eye,
  Copy,
  Card as CreditCardIcon,
} from "reicon-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import type { MaintenanceConfig } from "@/lib/maintenance"
import {
  toggleMaintenanceModeAction,
  updateMaintenanceConfigAction,
} from "@/lib/maintenance"

const tabs = [
  { id: "maintenance", label: "Maintenance du site", icon: Danger },
  { id: "general", label: "Général & Identité", icon: SliderHorizontal },
  { id: "security", label: "Sécurité", icon: ShieldSearch },
]

function toDatetimeLocalValue(iso: string | null) {
  if (!iso) return ""
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ""
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export default function AdminSettingsClient({
  initialMaintenance,
}: {
  initialMaintenance: MaintenanceConfig
}) {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState("maintenance")

  const [maintenanceMode, setMaintenanceMode] = useState(initialMaintenance.maintenanceMode)
  const [maintenanceTitle, setMaintenanceTitle] = useState(initialMaintenance.maintenanceTitle)
  const [maintenanceMessage, setMaintenanceMessage] = useState(initialMaintenance.maintenanceMessage)
  const [maintenanceEndTime, setMaintenanceEndTime] = useState(
    toDatetimeLocalValue(initialMaintenance.maintenanceEndTime)
  )
  const [maintenanceBypassKey, setMaintenanceBypassKey] = useState(
    initialMaintenance.maintenanceBypassKey
  )
  const [updatedBy, setUpdatedBy] = useState(initialMaintenance.updatedBy || "Système")
  const [isSaving, setIsSaving] = useState(false)
  const [isToggling, setIsToggling] = useState(false)

  const handleToggleMaintenance = async (nextState: boolean) => {
    setIsToggling(true)
    try {
      const res = await toggleMaintenanceModeAction(nextState)
      if (res.success) {
        setMaintenanceMode(res.maintenanceMode)
        toast.success(res.message)
        router.refresh()
      } else {
        toast.error(res.message)
      }
    } catch (err: any) {
      toast.error(err?.message || "Impossible de modifier le mode maintenance.")
    } finally {
      setIsToggling(false)
    }
  }

  const handleSaveConfig = async () => {
    setIsSaving(true)
    try {
      const res = await updateMaintenanceConfigAction({
        maintenanceMode,
        maintenanceTitle,
        maintenanceMessage,
        maintenanceEndTime: maintenanceEndTime ? new Date(maintenanceEndTime).toISOString() : null,
        maintenanceBypassKey,
      })

      if (res.success) {
        if (res.config?.updatedBy) setUpdatedBy(res.config.updatedBy)
        toast.success(res.message)
        router.refresh()
      } else {
        toast.error(res.message)
      }
    } catch (err: any) {
      toast.error(err?.message || "Erreur lors de l'enregistrement.")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Paramètres &amp; Maintenance</h1>
          <p className="text-xs sm:text-[13px] text-slate-500 mt-0.5">
            Contrôlez la mise en maintenance du site, la clé d&apos;accès VIP et la configuration Moomel.
          </p>
        </div>

        <Button
          onClick={handleSaveConfig}
          disabled={isSaving}
          className="h-10 rounded-xl bg-[#2D241E] hover:bg-[#3F3127] text-white font-semibold text-xs px-5 shadow-xs gap-2 cursor-pointer"
        >
          <Save className="h-3.5 w-3.5" />
          {isSaving ? "Enregistrement..." : "Enregistrer la configuration"}
        </Button>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar Nav */}
        <aside className="w-full lg:w-64 shrink-0">
          <div className="bg-white p-2.5 rounded-2xl border border-zinc-200/70 shadow-2xs lg:sticky lg:top-24 space-y-1">
            {tabs.map((tab) => {
              const active = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all cursor-pointer",
                    active
                      ? "bg-[#2D241E] text-white shadow-xs"
                      : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                  )}
                >
                  <div
                    className={cn(
                      "h-8 w-8 rounded-lg flex items-center justify-center transition-colors shrink-0",
                      active ? "bg-white/15 text-white" : "bg-slate-100 text-slate-500"
                    )}
                  >
                    <tab.icon className="h-4 w-4" />
                  </div>
                  <span className="text-xs font-bold tracking-tight text-left flex-1">
                    {tab.label}
                  </span>
                  {tab.id === "maintenance" && maintenanceMode && (
                    <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse shrink-0" />
                  )}
                </button>
              )
            })}
          </div>
        </aside>

        {/* Content Area */}
        <div className="flex-1 min-w-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              {/* Maintenance Tab */}
              {activeTab === "maintenance" && (
                <>
                  {/* Status Banner & Instant Switch */}
                  <Card
                    className={cn(
                      "rounded-2xl border p-6 shadow-2xs transition-colors",
                      maintenanceMode
                        ? "bg-amber-50/70 border-amber-300"
                        : "bg-white border-zinc-200/70"
                    )}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-start gap-3.5">
                        <div
                          className={cn(
                            "h-11 w-11 rounded-2xl flex items-center justify-center shrink-0",
                            maintenanceMode
                              ? "bg-amber-500 text-white"
                              : "bg-emerald-50 text-emerald-700"
                          )}
                        >
                          {maintenanceMode ? (
                            <Danger className="h-5 w-5" />
                          ) : (
                            <TickCircle className="h-5 w-5" />
                          )}
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-base font-bold text-slate-900">
                              État public de la boutique
                            </h2>
                            <Badge
                              className={cn(
                                "uppercase text-[10px] font-bold border-none",
                                maintenanceMode
                                  ? "bg-amber-200/80 text-amber-950"
                                  : "bg-emerald-100 text-emerald-800"
                              )}
                            >
                              {maintenanceMode ? "Mode Maintenance Actif" : "Site En Ligne"}
                            </Badge>
                          </div>
                          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                            {maintenanceMode
                              ? "Les visiteurs sont redirigés vers la page de maintenance. Les administrateurs conservent un accès complet."
                              : "Tous les visiteurs peuvent parcourir le catalogue et passer commande normalement."}
                          </p>
                          <p className="text-[11px] text-slate-400 mt-1">
                            Dernière mise à jour par : <strong>{updatedBy}</strong>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0 bg-white/80 px-4 py-2.5 rounded-2xl border border-zinc-200/70">
                        <span className="text-xs font-bold text-slate-700">
                          {maintenanceMode ? "Désactiver" : "Activer"}
                        </span>
                        <Switch
                          checked={maintenanceMode}
                          disabled={isToggling}
                          onCheckedChange={handleToggleMaintenance}
                          className="data-[state=checked]:bg-amber-500 cursor-pointer"
                        />
                      </div>
                    </div>
                  </Card>

                  {/* Maintenance Details Form */}
                  <Card className="rounded-2xl border border-zinc-200/70 bg-white p-6 space-y-5 shadow-2xs">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-100 pb-4">
                      <div>
                        <h3 className="text-base font-bold text-slate-900">
                          Contenu de la page de maintenance
                        </h3>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Personnalisez le message affiché aux visiteurs pendant l&apos;intervention.
                        </p>
                      </div>

                      <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="h-9 rounded-xl border-zinc-200 text-xs font-semibold gap-2 w-fit"
                      >
                        <Link href="/maintenance" target="_blank">
                          <Eye className="h-3.5 w-3.5" /> Prévisualiser /maintenance
                        </Link>
                      </Button>
                    </div>

                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <Label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                          Titre principal
                        </Label>
                        <Input
                          value={maintenanceTitle}
                          onChange={(e) => setMaintenanceTitle(e.target.value)}
                          placeholder="Atelier en cours de perfectionnement"
                          className="h-10 rounded-xl"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                          Message aux visiteurs
                        </Label>
                        <Textarea
                          rows={4}
                          value={maintenanceMessage}
                          onChange={(e) => setMaintenanceMessage(e.target.value)}
                          placeholder="Nous effectuons actuellement des améliorations techniques..."
                          className="rounded-xl resize-y"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <Label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                            Réouverture estimée (optionnel)
                          </Label>
                          <Input
                            type="datetime-local"
                            value={maintenanceEndTime}
                            onChange={(e) => setMaintenanceEndTime(e.target.value)}
                            className="h-10 rounded-xl"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <Label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                            Clé d&apos;accès VIP (Bypass, min. 6 car.)
                          </Label>
                          <div className="flex gap-2">
                            <Input
                              value={maintenanceBypassKey}
                              onChange={(e) => setMaintenanceBypassKey(e.target.value)}
                              className="h-10 rounded-xl font-mono text-xs flex-1"
                            />
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              aria-label="Copier la clé d'accès VIP"
                              onClick={() => {
                                navigator.clipboard.writeText(maintenanceBypassKey)
                                toast.success("Clé d'accès VIP copiée")
                              }}
                              className="h-10 w-10 rounded-xl shrink-0 cursor-pointer"
                            >
                              <Copy className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                </>
              )}

              {/* General Tab */}
              {activeTab === "general" && (
                <>
                  <Card className="border-zinc-200/70 shadow-2xs rounded-2xl bg-white p-6 space-y-6">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">Identité de la plateforme</h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Informations générales affichées sur Moomel Marketplace.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div className="space-y-1.5">
                        <Label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                          Nom de la plateforme
                        </Label>
                        <Input defaultValue="Moomel Marketplace" className="h-10 rounded-xl bg-slate-50/70" />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                          Email support
                        </Label>
                        <Input defaultValue="concierge@moomel.sn" className="h-10 rounded-xl bg-slate-50/70" />
                      </div>
                      <div className="space-y-1.5 md:col-span-2">
                        <Label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                          Slogan éditorial
                        </Label>
                        <Input
                          defaultValue="Cosmétique botanique du Sénégal & savoir-faire de Casamance."
                          className="h-10 rounded-xl bg-slate-50/70"
                        />
                      </div>
                    </div>
                  </Card>

                  <Card className="border-zinc-200/70 shadow-2xs rounded-2xl bg-white p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-base font-bold text-slate-900">Paramètres régionaux</h3>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Devise, commission et fuseau horaire par défaut.
                        </p>
                      </div>
                      <CreditCardIcon className="h-5 w-5 text-[#8C6542]" />
                    </div>
                    <Separator />
                    <div className="divide-y divide-zinc-100">
                      {[
                        { label: "Commission plateforme", value: "12%", desc: "Prélevée sur les ventes partenaires." },
                        { label: "Devise principale", value: "F CFA (XOF)", desc: "Devise d'affichage et d'encaissement." },
                        { label: "Fuseau horaire", value: "GMT (Dakar)", desc: "Horodatage des commandes et journaux." },
                      ].map((item) => (
                        <div key={item.label} className="flex items-center justify-between py-3">
                          <div>
                            <p className="text-xs font-bold text-slate-800">{item.label}</p>
                            <p className="text-[11px] text-slate-400">{item.desc}</p>
                          </div>
                          <span className="text-xs font-bold text-slate-900">{item.value}</span>
                        </div>
                      ))}
                    </div>
                  </Card>
                </>
              )}

              {/* Security Tab */}
              {activeTab === "security" && (
                <Card className="border-zinc-200/70 shadow-2xs rounded-2xl bg-white p-6 space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">Sécurité &amp; Contrôle d&apos;accès</h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Protection des accès administrateurs et partenaires.
                      </p>
                    </div>
                    <Setting2 className="h-5 w-5 text-[#8C6542]" />
                  </div>

                  <div className="space-y-3">
                    {[
                      { title: "Accès Administrateur Protégé", desc: "Seuls les comptes SUPER_ADMIN et ADMIN accèdent à /admin.", icon: Lock, enabled: true },
                      { title: "Accès Bypass Maintenance", desc: "Autorise l'accès anticipé via clé VIP pendant la maintenance.", icon: Mobile, enabled: true },
                      { title: "Protection Historique Commandes", desc: "Archive automatiquement les produits liés à des commandes.", icon: Global, enabled: true },
                    ].map((item) => (
                      <div
                        key={item.title}
                        className="flex items-center justify-between p-4 rounded-xl border border-zinc-100 bg-slate-50/50"
                      >
                        <div className="flex items-center gap-3.5">
                          <div className="h-9 w-9 rounded-lg bg-white border border-zinc-200/70 flex items-center justify-center text-[#8C6542]">
                            <item.icon className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-800">{item.title}</p>
                            <p className="text-[11px] text-slate-400">{item.desc}</p>
                          </div>
                        </div>
                        <Switch checked={item.enabled} disabled className="data-[state=checked]:bg-[#8C6542]" />
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
