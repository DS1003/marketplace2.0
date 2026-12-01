import { Header } from "@/components/header"
import { Footer } from "@/components/footer"

export default function ShopLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col min-h-dvh bg-background overflow-x-clip">
      <Header />
      <main id="main-content" className="flex-1 w-full flex flex-col min-w-0">
        {children}
      </main>
      <Footer />
    </div>
  )
}
