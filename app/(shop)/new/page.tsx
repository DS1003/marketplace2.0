export const dynamic = 'force-dynamic';
import { getPublicProducts, getPublicSellers } from "@/lib/actions/public"
import MarketplaceClient from "../marketplace/marketplace-client"

export const metadata = {
  title: "Nouveautés | Moomel",
  description: "Explorez les dernières créations artisanales du Sénégal.",
}

export default async function NewArrivalsPage() {
    const [productsRes, sellersRes] = await Promise.all([
        getPublicProducts(),
        getPublicSellers(),
    ])

    const products = productsRes.success ? (productsRes.data || []) : []
    const sellers = sellersRes.success ? (sellersRes.data || []) : []

    return (
        <MarketplaceClient
            initialProducts={products}
            initialSellers={sellers}
            pageTitle="Nouvelles"
            pageHighlight="Récoltes"
            pageSubtitle="Explorez les dernières créations botaniques et pressions à froid issues de nos ateliers partenaires au Sénégal."
            defaultSort="preserve"
        />
    )
}
