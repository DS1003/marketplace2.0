export const dynamic = 'force-dynamic';
import { getPublicProducts, getPublicSellers } from "@/lib/actions/public"
import MarketplaceClient from "../marketplace/marketplace-client"

export const metadata = {
  title: "Sélection Privilège | Moomel",
  description: "Nos rituels d'exception à tarif direct.",
}

export default async function DealsPage() {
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
            pageTitle="Sélection"
            pageHighlight="Privilège"
            pageSubtitle="Nos rituels d'exception et coffrets découverte disponibles en commande directe."
            defaultSort="price-asc"
        />
    )
}
