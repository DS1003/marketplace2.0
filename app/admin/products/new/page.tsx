import { getAllShops, getAllCategories } from "@/lib/actions/admin"
import AdminProductEditor from "../_components/product-editor"

export const dynamic = "force-dynamic"

export default async function NewAdminProductPage() {
  const [shops, categories] = await Promise.all([
    getAllShops(),
    getAllCategories(),
  ])

  return <AdminProductEditor shops={shops} categories={categories} />
}
