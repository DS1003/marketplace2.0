import { getWishlist } from "@/lib/actions/wishlist"
import { WishlistClient } from "./wishlist-client"

export default async function WishlistPage() {
  const wishlistRes = await getWishlist()
  const products = wishlistRes.success ? wishlistRes.data : []

  return <WishlistClient initialProducts={products} />
}
