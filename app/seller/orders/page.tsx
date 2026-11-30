import { getSellerOrders } from "@/lib/actions/seller"
import SellerOrdersClient from "./orders-client"

export const dynamic = "force-dynamic"

export default async function SellerOrdersPage() {
    const orders = await getSellerOrders()
    
    return <SellerOrdersClient initialOrders={orders} />
}
