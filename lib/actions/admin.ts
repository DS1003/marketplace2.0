"use server"

import prisma from "@/lib/prisma"
import { auth } from "@/auth"
import { revalidatePath } from "next/cache"

export async function getPendingShops() {
    const session = await auth()
    if (!session || (session.user.role as string) !== "SUPER_ADMIN") {
        throw new Error("Unauthorized access to administrative rituals.")
    }

    return (prisma as any).shop.findMany({
        where: { status: "PENDING" },
        include: { owner: { select: { name: true, email: true, image: true } } },
        orderBy: { createdAt: 'desc' }
    })
}

export async function approveShop(shopId: string) {
    const session = await auth()
    if (!session || (session.user.role as string) !== "SUPER_ADMIN") {
        throw new Error("Unauthorized")
    }

    const shop = await prisma.shop.findUnique({
        where: { id: shopId }
    })

    if (!shop) throw new Error("Boutique not found")

    // Upgrade shop and owner
    const updatedShop = await (prisma as any).shop.update({
        where: { id: shopId },
        data: { status: "APPROVED" }
    })

    await prisma.user.update({
        where: { id: shop.ownerId },
        data: { role: "SELLER" }
    })

    // Notify user
    await (prisma as any).notification.create({
        data: {
            userId: shop.ownerId,
            title: "Boutique Approuvée !",
            message: `Félicitations, votre demande pour "${shop.name}" a été acceptée. Vous avez maintenant accès au Seller Lab.`,
            type: "SUCCESS"
        }
    })

    // Simulate Email
    console.log(`[EMAIL SIMULATION] Sending Approval Email to ${shop.ownerId}... Subject: Votre boutique Moomel est prête !`)

    revalidatePath("/admin")
    revalidatePath("/seller")
    revalidatePath("/")

    return { success: true }
}

export async function rejectShop(shopId: string, reason: string) {
    const session = await auth()
    if (!session || (session.user.role as string) !== "SUPER_ADMIN") {
        throw new Error("Unauthorized")
    }

    const shop = await prisma.shop.findUnique({
        where: { id: shopId }
    })

    if (!shop) throw new Error("Boutique not found")

    await (prisma as any).shop.update({
        where: { id: shopId },
        data: { status: "REJECTED" }
    })

    // Notify user
    await (prisma as any).notification.create({
        data: {
            userId: shop.ownerId,
            title: "Demande Refusée",
            message: `Votre demande pour "${shop.name}" a été déclinée. Motif : ${reason}`,
            type: "ERROR"
        }
    })

    // Simulate Email
    console.log(`[EMAIL SIMULATION] Sending Rejection Email to ${shop.ownerId}... Reason: ${reason}`)

    revalidatePath("/admin")

    return { success: true }
}

export async function getAllShops() {
    const session = await auth()
    if (!session || (session.user.role as string) !== "SUPER_ADMIN") {
        throw new Error("Unauthorized")
    }

    return prisma.shop.findMany({
        include: {
            owner: { select: { name: true, email: true, image: true } },
            _count: { select: { products: true } }
        },
        orderBy: { createdAt: 'desc' }
    })
}

export async function getDashboardStats() {
    const session = await auth()
    if (!session || (session.user.role as string) !== "SUPER_ADMIN") {
        throw new Error("Unauthorized")
    }

    const [totalShops, totalProducts, totalOrders, totalUsers] = await Promise.all([
        prisma.shop.count(),
        prisma.product.count(),
        prisma.order.count(),
        prisma.user.count()
    ])

    // Revenue overview
    const orders = await prisma.order.findMany({
        select: { id: true, total: true, status: true, createdAt: true },
        orderBy: { createdAt: 'desc' }
    })
    const completedOrders = orders.filter((o: any) => o.status === "DELIVERED")
    const revenue = completedOrders.reduce((acc: number, curr: any) => acc + curr.total, 0)
    const avgTicket = completedOrders.length > 0 ? revenue / completedOrders.length : 0

    const recentOrdersData = await prisma.order.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
            user: { select: { name: true } }
        }
    })

    // Chart data (last 7 days)
    const chartData = []
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    for (let i = 6; i >= 0; i--) {
        const d = new Date()
        d.setDate(d.getDate() - i)
        const dayStart = new Date(d.setHours(0, 0, 0, 0))
        const dayEnd = new Date(d.setHours(23, 59, 59, 999))

        const dayOrders = orders.filter((o: any) => o.createdAt >= dayStart && o.createdAt <= dayEnd)
        const dayRevenue = dayOrders.filter((o: any) => o.status === "DELIVERED").reduce((acc: number, curr: any) => acc + curr.total, 0)

        chartData.push({
            name: days[d.getDay()],
            revenue: dayRevenue,
            orders: dayOrders.length
        })
    }

    // Performance by category (Top 4)
    const categories = await prisma.category.findMany({
        include: {
            products: {
                include: {
                    orderItems: {
                        include: {
                            order: true
                        }
                    }
                }
            }
        }
    })

    const performance = categories.map((cat: any) => {
        let sales = 0
        cat.products.forEach((p: any) => {
            p.orderItems.forEach((oi: any) => {
                if (oi.order?.status === "DELIVERED") {
                    sales += oi.price * oi.quantity
                }
            })
        })
        return { category: cat.name, sales }
    }).sort((a: any, b: any) => b.sales - a.sales).slice(0, 4)

    return {
        totalShops,
        totalProducts,
        totalOrders,
        totalUsers,
        totalRevenue: revenue,
        avgTicket,
        chartData,
        performance,
        recentOrders: recentOrdersData.map((order: any) => ({
            id: order.id,
            user: order.user?.name || 'Unknown',
            createdAt: order.createdAt,
            total: order.total
        }))
    }
}

export async function getAllProducts() {
    const session = await auth()
    if (!session || (session.user.role as string) !== "SUPER_ADMIN") {
        throw new Error("Unauthorized")
    }

    return prisma.product.findMany({
        include: {
            shop: { select: { id: true, name: true } },
            category: true,
            _count: { select: { orderItems: true, reviews: true } }
        },
        orderBy: { createdAt: 'desc' }
    })
}

export async function getAllCategories() {
    const session = await auth()
    if (!session || ((session.user.role as string) !== "SUPER_ADMIN" && (session.user.role as string) !== "ADMIN")) {
        throw new Error("Unauthorized")
    }

    return prisma.category.findMany({
        orderBy: { name: 'asc' }
    })
}

export async function getAdminProductById(productId: string) {
  const session = await auth()
  if (!session || ((session.user.role as string) !== "SUPER_ADMIN" && (session.user.role as string) !== "ADMIN")) {
    throw new Error("Unauthorized")
  }

  return prisma.product.findUnique({
    where: { id: productId },
    include: {
      shop: { select: { id: true, name: true } },
      category: true,
      _count: { select: { orderItems: true, reviews: true, wishlistedBy: true } }
    }
  })
}

export async function getAllOrders() {
    const session = await auth()
    if (!session || (session.user.role as string) !== "SUPER_ADMIN") {
        throw new Error("Unauthorized")
    }

    return prisma.order.findMany({
        include: {
            user: { select: { name: true, email: true } },
            items: {
                include: {
                    product: {
                        include: { shop: { select: { name: true } } }
                    }
                }
            }
        },
        orderBy: { createdAt: 'desc' }
    })
}

export async function getAllUsers() {
    const session = await auth()
    if (!session || (session.user.role as string) !== "SUPER_ADMIN") {
        throw new Error("Unauthorized")
    }

    return prisma.user.findMany({
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            image: true,
            createdAt: true,
            _count: {
                select: { orders: true }
            }
        },
        orderBy: { createdAt: 'desc' }
    })
}

export async function getShopById(id: string) {
    const session = await auth()
    if (!session || (session.user.role as string) !== "SUPER_ADMIN") {
        throw new Error("Unauthorized")
    }

    return prisma.shop.findUnique({
        where: { id },
        include: {
            owner: true,
            products: {
                include: { category: true },
                orderBy: { createdAt: 'desc' }
            }
        }
    })
}

export async function toggleProductStatus(productId: string) {
    const session = await auth()
    if (!session || (session.user.role as string) !== "SUPER_ADMIN") {
        throw new Error("Unauthorized")
    }

    const product = await prisma.product.findUnique({ where: { id: productId } })
    if (!product) throw new Error("Product not found")

    const newStatus = product.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE"
    const updated = await prisma.product.update({
        where: { id: productId },
        data: { status: newStatus }
    })

    revalidatePath(`/admin/sellers/${product.shopId}`)
    return { success: true, status: newStatus }
}

export async function updateOrderStatus(orderId: string, status: string) {
    const session = await auth()
    if (!session || (session.user.role as string) !== "SUPER_ADMIN") {
        throw new Error("Unauthorized")
    }

    const order = await prisma.order.findUnique({ where: { id: orderId } })
    if (!order) throw new Error("Order not found")

    await prisma.order.update({
        where: { id: orderId },
        data: { status }
    })

    revalidatePath("/admin/orders")
    revalidatePath("/admin")
    return { success: true, status }
}

export async function getOrderById(orderId: string) {
    const session = await auth()
    if (!session || (session.user.role as string) !== "SUPER_ADMIN") {
        throw new Error("Unauthorized")
    }

    return prisma.order.findUnique({
        where: { id: orderId },
        include: {
            user: { select: { name: true, email: true, image: true } },
            items: {
                include: {
                    product: {
                        include: {
                            shop: { select: { name: true, id: true } }
                        }
                    }
                }
            }
        }
    })
}

export async function updateProductStatus(productId: string, status: "ACTIVE" | "SUSPENDED", reason?: string) {
    const session = await auth()
    if (!session || (session.user.role as string) !== "SUPER_ADMIN") {
        throw new Error("Unauthorized")
    }

    const product = await prisma.product.findUnique({
        where: { id: productId },
        include: { shop: true }
    })

    if (!product) throw new Error("Product not found")

    await prisma.product.update({
        where: { id: productId },
        data: { status }
    })

    if (status === "SUSPENDED" && reason && product.shop?.ownerId) {
        await prisma.notification.create({
            data: {
                userId: product.shop.ownerId,
                title: "Produit suspendu",
                message: `Votre produit "${product.name}" a été suspendu par l'administrateur. Motif : ${reason}`,
                type: "ERROR"
            }
        })
    }

    if (status === "ACTIVE" && product.shop?.ownerId) {
        await prisma.notification.create({
            data: {
                userId: product.shop.ownerId,
                title: "Produit réactivé",
                message: `Votre produit "${product.name}" a été réactivé et est de nouveau en ligne.`,
                type: "SUCCESS"
            }
        })
    }

    revalidatePath("/admin/products")
    return { success: true }
}

export async function deleteProduct(productId: string) {
    const session = await auth()
    if (!session || ((session.user.role as string) !== "SUPER_ADMIN" && (session.user.role as string) !== "ADMIN")) {
        throw new Error("Unauthorized")
    }

    const orderItemsCount = await prisma.orderItem.count({
        where: { productId }
    })

    if (orderItemsCount > 0) {
        await prisma.product.update({
            where: { id: productId },
            data: { status: "SUSPENDED" }
        })
        revalidatePath("/admin/products")
        revalidatePath("/marketplace")
        return { success: true, archived: true }
    }

    await prisma.product.delete({
        where: { id: productId }
    })

    revalidatePath("/admin/products")
    revalidatePath("/marketplace")
    return { success: true, archived: false }
}

export async function createAdminProduct(data: {
    name: string
    description?: string
    price: number | null
    stock: number
    shopId: string
    categoryId?: string | null
    images: string[]
    status?: "ACTIVE" | "SUSPENDED"
}) {
    const session = await auth()
    if (!session || ((session.user.role as string) !== "SUPER_ADMIN" && (session.user.role as string) !== "ADMIN")) {
        throw new Error("Unauthorized")
    }

    const product = await prisma.product.create({
        data: {
            name: data.name.trim(),
            description: data.description?.trim() || null,
            price: data.price,
            stock: Math.max(0, Math.floor(data.stock || 0)),
            shopId: data.shopId,
            categoryId: data.categoryId || null,
            images: data.images.filter(Boolean),
            status: data.status || "ACTIVE",
        }
    })

    revalidatePath("/admin/products")
    revalidatePath("/marketplace")
    return { success: true, product }
}

export async function updateAdminProduct(
    productId: string,
    data: {
        name?: string
        description?: string | null
        price?: number | null
        stock?: number
        shopId?: string
        categoryId?: string | null
        images?: string[]
        status?: "ACTIVE" | "SUSPENDED"
    }
) {
    const session = await auth()
    if (!session || ((session.user.role as string) !== "SUPER_ADMIN" && (session.user.role as string) !== "ADMIN")) {
        throw new Error("Unauthorized")
    }

    const updateData: any = {}
    if (data.name !== undefined) updateData.name = data.name.trim()
    if (data.description !== undefined) updateData.description = data.description?.trim() || null
    if (data.price !== undefined) updateData.price = data.price
    if (data.stock !== undefined) updateData.stock = Math.max(0, Math.floor(data.stock))
    if (data.shopId !== undefined) updateData.shopId = data.shopId
    if (data.categoryId !== undefined) updateData.categoryId = data.categoryId || null
    if (data.images !== undefined) updateData.images = data.images.filter(Boolean)
    if (data.status !== undefined) updateData.status = data.status

    const product = await prisma.product.update({
        where: { id: productId },
        data: updateData
    })

    revalidatePath("/admin/products")
    revalidatePath(`/product/${productId}`)
    revalidatePath("/marketplace")
    return { success: true, product }
}

export async function duplicateAdminProduct(productId: string) {
    const session = await auth()
    if (!session || ((session.user.role as string) !== "SUPER_ADMIN" && (session.user.role as string) !== "ADMIN")) {
        throw new Error("Unauthorized")
    }

    const original = await prisma.product.findUnique({ where: { id: productId } })
    if (!original) throw new Error("Product not found")

    const copy = await prisma.product.create({
        data: {
            name: `${original.name} (Copie)`,
            description: original.description,
            price: original.price,
            stock: original.stock,
            shopId: original.shopId,
            categoryId: original.categoryId,
            images: original.images,
            status: "SUSPENDED",
        }
    })

    revalidatePath("/admin/products")
    return { success: true, product: copy }
}

export async function bulkUpdateProductStatus(productIds: string[], status: "ACTIVE" | "SUSPENDED") {
    const session = await auth()
    if (!session || ((session.user.role as string) !== "SUPER_ADMIN" && (session.user.role as string) !== "ADMIN")) {
        throw new Error("Unauthorized")
    }

    if (productIds.length === 0) return { success: true }

    await prisma.product.updateMany({
        where: { id: { in: productIds } },
        data: { status }
    })

    revalidatePath("/admin/products")
    revalidatePath("/marketplace")
    return { success: true }
}

export async function bulkDeleteProducts(productIds: string[]) {
    const session = await auth()
    if (!session || ((session.user.role as string) !== "SUPER_ADMIN" && (session.user.role as string) !== "ADMIN")) {
        throw new Error("Unauthorized")
    }

    if (productIds.length === 0) return { success: true, deletedCount: 0, archivedCount: 0 }

    const linkedItems = await prisma.orderItem.findMany({
        where: { productId: { in: productIds } },
        select: { productId: true },
        distinct: ["productId"]
    })
    const linkedIds = new Set(linkedItems.map((i) => i.productId))
    const toArchive = productIds.filter((id) => linkedIds.has(id))
    const toDelete = productIds.filter((id) => !linkedIds.has(id))

    if (toArchive.length > 0) {
        await prisma.product.updateMany({
            where: { id: { in: toArchive } },
            data: { status: "SUSPENDED" }
        })
    }

    if (toDelete.length > 0) {
        await prisma.product.deleteMany({
            where: { id: { in: toDelete } }
        })
    }

    revalidatePath("/admin/products")
    revalidatePath("/marketplace")
    return { success: true, deletedCount: toDelete.length, archivedCount: toArchive.length }
}
