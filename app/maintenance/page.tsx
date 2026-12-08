import { getMaintenanceSettings } from "@/lib/maintenance"
import MaintenanceClient from "./maintenance-client"

export const dynamic = "force-dynamic"

export default async function MaintenancePage() {
  const config = await getMaintenanceSettings()
  return <MaintenanceClient config={config} />
}
