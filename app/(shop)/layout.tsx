import { headers } from "next/headers"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { getMaintenanceSettings, checkUserMaintenanceAccess } from "@/lib/maintenance"

export default async function ShopLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const reqHeaders = await headers()
  const pathname = reqHeaders.get("x-pathname") || ""

  const maintenance = await getMaintenanceSettings()
  let showAdminMaintenanceNotice = false

  if (maintenance.maintenanceMode) {
    // Allow /account so administrators can always sign in
    if (!pathname.startsWith("/account")) {
      const access = await checkUserMaintenanceAccess()
      if (!access.isAuthorized) {
        redirect("/maintenance")
      }
      showAdminMaintenanceNotice = true
    }
  }

  return (
    <div className="flex flex-col min-h-dvh bg-background overflow-x-clip">
      {showAdminMaintenanceNotice && (
        <div className="relative z-[60] bg-amber-950 text-amber-100 text-[11px] font-medium px-4 py-1.5 text-center flex flex-wrap items-center justify-center gap-2">
          <span>Mode maintenance actif : vous naviguez avec un accès autorisé.</span>
          <Link href="/admin/settings" className="underline underline-offset-2 font-bold text-white hover:text-amber-200">
            Gérer dans Paramètres
          </Link>
        </div>
      )}
      <Header />
      <main id="main-content" className="flex-1 w-full flex flex-col min-w-0">
        {children}
      </main>
      <Footer />
    </div>
  )
}
