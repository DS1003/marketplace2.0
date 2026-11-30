"use server"

import prisma from "@/lib/prisma"
import { auth } from "@/auth"
import { revalidatePath, revalidateTag, unstable_cache } from "next/cache"
import { cookies } from "next/headers"

export interface MaintenanceConfig {
  id: string
  maintenanceMode: boolean
  maintenanceTitle: string
  maintenanceMessage: string
  maintenanceEndTime: string | null
  maintenanceBypassKey: string
  allowedIps: string[]
  notifyEmails: string[]
  updatedAt: string
  updatedBy: string | null
}

const DEFAULT_MAINTENANCE_CONFIG: MaintenanceConfig = {
  id: "default",
  maintenanceMode: false,
  maintenanceTitle: "Atelier en cours de perfectionnement",
  maintenanceMessage: "Nous effectuons actuellement des améliorations techniques et préparons les nouveaux rituels botaniques de Casamance. La boutique réouvrira très prochainement.",
  maintenanceEndTime: null,
  maintenanceBypassKey: "moomel-casamance-2026-vip",
  allowedIps: [],
  notifyEmails: [],
  updatedAt: new Date().toISOString(),
  updatedBy: "Système",
}

export const BYPASS_COOKIE_NAME = "moomel_maintenance_bypass"

/**
 * Récupère la configuration de maintenance depuis la base de données
 * avec mise en cache Next.js ultra-rapide (<1ms) invalidable instantanément
 */
export async function getMaintenanceSettings(): Promise<MaintenanceConfig> {
  const getCachedSettings = unstable_cache(
    async (): Promise<MaintenanceConfig> => {
      try {
        let record = await prisma.systemSettings.findUnique({
          where: { id: "default" },
        })

        if (!record) {
          record = await prisma.systemSettings.create({
            data: {
              id: "default",
              maintenanceMode: DEFAULT_MAINTENANCE_CONFIG.maintenanceMode,
              maintenanceTitle: DEFAULT_MAINTENANCE_CONFIG.maintenanceTitle,
              maintenanceMessage: DEFAULT_MAINTENANCE_CONFIG.maintenanceMessage,
              maintenanceEndTime: null,
              maintenanceBypassKey: DEFAULT_MAINTENANCE_CONFIG.maintenanceBypassKey,
              allowedIps: [],
              notifyEmails: [],
              updatedBy: "Initialisation",
            },
          })
        }

        return {
          id: record.id,
          maintenanceMode: record.maintenanceMode,
          maintenanceTitle: record.maintenanceTitle || DEFAULT_MAINTENANCE_CONFIG.maintenanceTitle,
          maintenanceMessage: record.maintenanceMessage || DEFAULT_MAINTENANCE_CONFIG.maintenanceMessage,
          maintenanceEndTime: record.maintenanceEndTime ? record.maintenanceEndTime.toISOString() : null,
          maintenanceBypassKey: record.maintenanceBypassKey || DEFAULT_MAINTENANCE_CONFIG.maintenanceBypassKey,
          allowedIps: record.allowedIps || [],
          notifyEmails: record.notifyEmails || [],
          updatedAt: record.updatedAt.toISOString(),
          updatedBy: record.updatedBy,
        }
      } catch (error) {
        console.error("[MAINTENANCE] Erreur lors de la récupération des paramètres:", error)
        return DEFAULT_MAINTENANCE_CONFIG
      }
    },
    ["system_settings_cache"],
    {
      tags: ["system_settings"],
      revalidate: 10, // revalidation périodique toutes les 10s en fallback
    }
  )

  return getCachedSettings()
}

/**
 * Vérifie si le visiteur actuel dispose d'un accès dérogatoire ou d'un rôle administrateur
 */
export async function checkUserMaintenanceAccess(): Promise<{
  isAuthorized: boolean
  isAdmin: boolean
  isBypassed: boolean
}> {
  try {
    const session = await auth()
    const role = session?.user?.role as string | undefined
    const isAdmin = role === "SUPER_ADMIN" || role === "ADMIN"

    if (isAdmin) {
      return { isAuthorized: true, isAdmin: true, isBypassed: false }
    }

    // Vérification du cookie de dérogation
    const cookieStore = await cookies()
    const bypassCookie = cookieStore.get(BYPASS_COOKIE_NAME)?.value

    if (bypassCookie) {
      const config = await getMaintenanceSettings()
      if (bypassCookie === config.maintenanceBypassKey) {
        return { isAuthorized: true, isAdmin: false, isBypassed: true }
      }
    }

    return { isAuthorized: false, isAdmin: false, isBypassed: false }
  } catch (error) {
    console.error("[MAINTENANCE] Erreur lors du contrôle d'accès:", error)
    return { isAuthorized: false, isAdmin: false, isBypassed: false }
  }
}

/**
 * Action Serveur Sécurisée : Basculer le mode En Ligne / Maintenance
 */
export async function toggleMaintenanceModeAction(enabled: boolean): Promise<{
  success: boolean
  maintenanceMode: boolean
  message: string
}> {
  const session = await auth()
  const role = session?.user?.role as string | undefined

  if (!session || (role !== "SUPER_ADMIN" && role !== "ADMIN")) {
    throw new Error("Accès refusé : Privilèges d'administrateur requis pour modifier le statut du site.")
  }

  try {
    const updated = await prisma.systemSettings.upsert({
      where: { id: "default" },
      update: {
        maintenanceMode: enabled,
        updatedBy: session.user.name || session.user.email || "Administrateur",
      },
      create: {
        id: "default",
        maintenanceMode: enabled,
        maintenanceTitle: DEFAULT_MAINTENANCE_CONFIG.maintenanceTitle,
        maintenanceMessage: DEFAULT_MAINTENANCE_CONFIG.maintenanceMessage,
        maintenanceBypassKey: DEFAULT_MAINTENANCE_CONFIG.maintenanceBypassKey,
        updatedBy: session.user.name || session.user.email || "Administrateur",
      },
    })

    // Invalidation instantanée du cache Next.js
    revalidateTag("system_settings", "max")
    revalidatePath("/", "layout")
    revalidatePath("/maintenance")
    revalidatePath("/admin/settings")

    return {
      success: true,
      maintenanceMode: updated.maintenanceMode,
      message: updated.maintenanceMode
        ? "Le site est maintenant en MODE MAINTENANCE. L'accès public est suspendu."
        : "Le site est maintenant EN LIGNE. Les visiteurs peuvent naviguer et commander.",
    }
  } catch (error: any) {
    console.error("[MAINTENANCE] Erreur lors du basculement:", error)
    return {
      success: false,
      maintenanceMode: !enabled,
      message: error?.message || "Une erreur est survenue lors de la mise à jour.",
    }
  }
}

/**
 * Action Serveur Sécurisée : Mettre à jour la configuration complète de la maintenance
 */
export async function updateMaintenanceConfigAction(data: {
  maintenanceMode?: boolean
  maintenanceTitle?: string
  maintenanceMessage?: string
  maintenanceEndTime?: string | null
  maintenanceBypassKey?: string
}): Promise<{
  success: boolean
  message: string
  config?: MaintenanceConfig
}> {
  const session = await auth()
  const role = session?.user?.role as string | undefined

  if (!session || (role !== "SUPER_ADMIN" && role !== "ADMIN")) {
    throw new Error("Accès refusé : Privilèges d'administrateur requis.")
  }

  try {
    const updatePayload: any = {
      updatedBy: session.user.name || session.user.email || "Administrateur",
    }

    if (typeof data.maintenanceMode === "boolean") {
      updatePayload.maintenanceMode = data.maintenanceMode
    }
    if (data.maintenanceTitle !== undefined) {
      updatePayload.maintenanceTitle = data.maintenanceTitle.trim()
    }
    if (data.maintenanceMessage !== undefined) {
      updatePayload.maintenanceMessage = data.maintenanceMessage.trim()
    }
    if (data.maintenanceEndTime !== undefined) {
      updatePayload.maintenanceEndTime = data.maintenanceEndTime ? new Date(data.maintenanceEndTime) : null
    }
    if (data.maintenanceBypassKey !== undefined && data.maintenanceBypassKey.trim().length >= 6) {
      updatePayload.maintenanceBypassKey = data.maintenanceBypassKey.trim()
    }

    const updated = await prisma.systemSettings.upsert({
      where: { id: "default" },
      update: updatePayload,
      create: {
        id: "default",
        maintenanceMode: DEFAULT_MAINTENANCE_CONFIG.maintenanceMode,
        maintenanceTitle: DEFAULT_MAINTENANCE_CONFIG.maintenanceTitle,
        maintenanceMessage: DEFAULT_MAINTENANCE_CONFIG.maintenanceMessage,
        maintenanceEndTime: null,
        maintenanceBypassKey: DEFAULT_MAINTENANCE_CONFIG.maintenanceBypassKey,
        allowedIps: DEFAULT_MAINTENANCE_CONFIG.allowedIps,
        notifyEmails: DEFAULT_MAINTENANCE_CONFIG.notifyEmails,
        ...updatePayload,
      },
    })

    revalidateTag("system_settings", "max")
    revalidatePath("/", "layout")
    revalidatePath("/maintenance")
    revalidatePath("/admin/settings")

    return {
      success: true,
      message: "Paramètres de maintenance enregistrés avec succès.",
      config: {
        id: updated.id,
        maintenanceMode: updated.maintenanceMode,
        maintenanceTitle: updated.maintenanceTitle || DEFAULT_MAINTENANCE_CONFIG.maintenanceTitle,
        maintenanceMessage: updated.maintenanceMessage || DEFAULT_MAINTENANCE_CONFIG.maintenanceMessage,
        maintenanceEndTime: updated.maintenanceEndTime ? updated.maintenanceEndTime.toISOString() : null,
        maintenanceBypassKey: updated.maintenanceBypassKey || DEFAULT_MAINTENANCE_CONFIG.maintenanceBypassKey,
        allowedIps: updated.allowedIps || [],
        notifyEmails: updated.notifyEmails || [],
        updatedAt: updated.updatedAt.toISOString(),
        updatedBy: updated.updatedBy,
      },
    }
  } catch (error: any) {
    console.error("[MAINTENANCE] Erreur lors de la mise à jour des paramètres:", error)
    return {
      success: false,
      message: error?.message || "Impossible d'enregistrer les paramètres.",
    }
  }
}

/**
 * Valide une clé secrète de dérogation et enregistre le cookie d'autorisation
 */
export async function validateAndSetBypassAction(candidateKey: string): Promise<{
  success: boolean
  message: string
}> {
  try {
    const config = await getMaintenanceSettings()

    if (!candidateKey || candidateKey.trim() !== config.maintenanceBypassKey) {
      return {
        success: false,
        message: "Clé secrète de dérogation invalide. Veuillez vérifier votre saisie.",
      }
    }

    const cookieStore = await cookies()
    cookieStore.set(BYPASS_COOKIE_NAME, config.maintenanceBypassKey, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7, // Valide pendant 7 jours
      path: "/",
      sameSite: "lax",
    })

    return {
      success: true,
      message: "Accès dérogatoire autorisé. Redirection en cours...",
    }
  } catch (error: any) {
    return {
      success: false,
      message: error?.message || "Erreur de validation de la clé.",
    }
  }
}

/**
 * Révoque le cookie de dérogation
 */
export async function clearBypassAction(): Promise<{ success: boolean }> {
  try {
    const cookieStore = await cookies()
    cookieStore.delete(BYPASS_COOKIE_NAME)
    return { success: true }
  } catch (error) {
    return { success: false }
  }
}

/**
 * Inscription des visiteurs pour être alertés par email lors de la réouverture
 */
export async function subscribeToMaintenanceAction(email: string): Promise<{
  success: boolean
  message: string
}> {
  try {
    const cleanEmail = email.trim().toLowerCase()
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!cleanEmail || !emailRegex.test(cleanEmail)) {
      return {
        success: false,
        message: "Veuillez renseigner une adresse email valide.",
      }
    }

    const config = await getMaintenanceSettings()
    const existingEmails = config.notifyEmails || []

    if (existingEmails.includes(cleanEmail)) {
      return {
        success: true,
        message: "Votre adresse est déjà enregistrée. Vous serez averti en priorité !",
      }
    }

    await prisma.systemSettings.update({
      where: { id: "default" },
      data: {
        notifyEmails: {
          push: cleanEmail,
        },
      },
    })

    revalidateTag("system_settings", "max")

    return {
      success: true,
      message: "Merci ! Votre invitation privée vous parviendra dès la réouverture.",
    }
  } catch (error: any) {
    console.error("[MAINTENANCE] Erreur inscription email:", error)
    return {
      success: false,
      message: "Impossible d'enregistrer votre email pour le moment.",
    }
  }
}
