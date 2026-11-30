import type { Metadata, Viewport } from 'next'
import { Plus_Jakarta_Sans } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { ScrollToTop } from '@/components/scroll-to-top'
import { Toaster } from '@/components/ui/sonner'
import { SessionProvider } from '@/components/providers/session-provider'
import { CartProvider } from '@/providers/cart-provider'
import './globals.css'

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Moomel | Cosmétique Botanique & Soins Naturels du Sénégal',
  description: 'Maison de cosmétique botanique & soins naturels d\'exception formulés au Sénégal. Soins du visage, rituels capillaires, huiles pures et savons saponifiés à froid issus de la flore de Casamance.',
  generator: 'v0.app',
  keywords: ['cosmétique', 'cosmétique naturelle', 'cosmétique botanique', 'soins visage', 'soins cheveux', 'huiles végétales', 'baobab', 'touloucouna', 'Casamance', 'Sénégal', 'beauté bio', 'Moomel'],
  metadataBase: new URL('https://moomel.sn'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'Moomel | Cosmétique Botanique & Soins Naturels du Sénégal',
    description: 'Maison de cosmétique botanique & soins naturels d\'exception formulés au Sénégal à partir d\'actifs purs de Casamance.',
    url: 'https://moomel.sn',
    siteName: 'Moomel',
    images: [
      {
        url: '/mise-en-avant.png',
        width: 1080,
        height: 1080,
        alt: 'Moomel - Cosmétique Botanique du Sénégal',
      },
    ],
    locale: 'fr_FR',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Moomel | Cosmétique Botanique & Soins Naturels du Sénégal',
    description: 'Soins cosmétiques botaniques d\'exception formulés au Sénégal.',
    images: ['/mise-en-avant.png'],
  },
}

export const viewport: Viewport = {
  themeColor: '#d4a574',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fr" className={plusJakartaSans.variable} suppressHydrationWarning>
      <body className="font-sans antialiased bg-background text-foreground" suppressHydrationWarning>
        <SessionProvider>
          <CartProvider>
            {children}
          </CartProvider>
        </SessionProvider>
        <Toaster position="top-right" />
        <ScrollToTop />
        <Analytics />
      </body>
    </html>
  )
}
