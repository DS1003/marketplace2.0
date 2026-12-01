export const dynamic = 'force-dynamic';
import { getPublicProducts, getPublicSellers } from "@/lib/actions/public"
import MarketplaceClient from "./marketplace-client"

export default async function MarketplacePage({
    searchParams,
}: {
    searchParams: Promise<{ category?: string; tag?: string; q?: string }> | { category?: string; tag?: string; q?: string }
}) {
    const resolvedParams = await searchParams;
    const initialCategory = resolvedParams.category || "Tous les soins"
    const initialTag = resolvedParams.tag || ""
    const initialQuery = resolvedParams.q || ""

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
            initialCategory={initialCategory}
            initialTag={initialTag}
            initialQuery={initialQuery}
        />
    )
}
