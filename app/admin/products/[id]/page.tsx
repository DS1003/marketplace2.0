import { notFound } from "next/navigation"
import { getAdminProductById, getAllShops, getAllCategories } from "@/lib/actions/admin"
import AdminProductEditor from "../_components/product-editor"

export const dynamic = "force-dynamic"

export default async function EditAdminProductPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const [product, shops, categories] = await Promise.all([
    getAdminProductById(id),
    getAllShops(),
    getAllCategories(),
  ])

  if (!product) {
    notFound()
  }

  return (
    <AdminProductEditor
      product={product}
      shops={shops}
      categories={categories}
    />
  )
}
