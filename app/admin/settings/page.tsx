import { getMaintenanceSettings } from "@/lib/maintenance"
import AdminSettingsClient from "./settings-client"

export const dynamic = "force-dynamic"

export default async function AdminSettingsPage() {
  const maintenanceConfig = await getMaintenanceSettings()
  return <AdminSettingsClient initialMaintenance={maintenanceConfig} />
}
