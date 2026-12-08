import { auth } from "@/auth"
import { redirect } from "next/navigation"
import AdminShell from "./_components/admin-shell"

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()
  const role = session?.user?.role as string | undefined

  if (!session || (role !== "SUPER_ADMIN" && role !== "ADMIN")) {
    redirect("/account")
  }

  return <AdminShell user={session.user}>{children}</AdminShell>
}
