import AdminProductsClient from "./products-client"
import { getAllProducts, getAllShops, getAllCategories } from "@/lib/actions/admin"

export const dynamic = "force-dynamic"

export default async function AdminProductsPage() {
  const [products, shops, categories] = await Promise.all([
    getAllProducts(),
    getAllShops(),
    getAllCategories(),
  ])

  return (
    <AdminProductsClient
      initialProducts={products}
      shops={shops}
      categories={categories}
    />
  )
}
