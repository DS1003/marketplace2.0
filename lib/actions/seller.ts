"use server"

import prisma from "@/lib/prisma"
import { auth } from "@/auth"
import { revalidatePath } from "next/cache"
import { v2 as cloudinary } from 'cloudinary'
import { z } from "zod"

const RegisterSellerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  description: z.string().min(10, "Description must be at least 10 characters").max(1000),
  image: z.string().url("Invalid image URL").optional().or(z.literal("")),
})

const CreateProductSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  description: z.string().min(10, "Description must be at least 10 characters").max(2000),
  price: z.number().positive("Price must be greater than 0"),
  stock: z.number().int().nonnegative("Stock cannot be negative"),
  categoryId: z.string().optional(),
  images: z.array(z.string().url("Invalid image URL")).min(1, "At least one image is required"),
})

const UpdateProductSchema = CreateProductSchema.partial()

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});



export async function registerSeller(formData: z.infer<typeof RegisterSellerSchema>) {
  const session = await auth()
  
  if (!session || !session.user?.id) {
    throw new Error("You must be logged in to become an artisan.")
  }

  const validated = RegisterSellerSchema.safeParse(formData)
  if (!validated.success) {
    throw new Error(validated.error.errors[0]?.message || "Invalid input")
  }
  const { name, description, image } = validated.data

  const userId = session.user.id

  // Check if shop already exists
  const existingShop = await prisma.shop.findUnique({
    where: { ownerId: userId }
  })

  if (existingShop) {
    throw new Error("You already have an active artisan boutique.")
  }

  // Create shop in PENDING status and update user role to SELLER
  const [shop] = await prisma.$transaction([
    (prisma as any).shop.create({
      data: {
        name: name,
        description: description,
        image: image,
        ownerId: userId,
        status: "PENDING"
      }
    }),
    prisma.user.update({
      where: { id: userId },
      data: { role: "SELLER" }
    })
  ])

  // Start automatic conversation with admin
  const admin = await prisma.user.findFirst({
    where: {
      OR: [
        { role: "SUPER_ADMIN" },
        { role: "ADMIN" }
      ]
    },
    orderBy: { createdAt: 'asc' }
  })

  if (admin) {
    await (prisma as any).message.create({
      data: {
        senderId: admin.id,
        receiverId: userId,
        content: `Bienvenue sur Moomel ! Nous avons bien reçu votre candidature pour le laboratoire "${name}". Notre équipe de curateurs va examiner votre dossier sous peu. Vous pouvez utiliser cette messagerie pour toute question.`,
      }
    })

    // Notify ADMIN of new application
    await (prisma as any).notification.create({
      data: {
        userId: admin.id,
        title: "Nouvelle Candidature",
        message: `L'artisan "${session.user.name}" a soumis une candidature pour sa boutique "${name}".`,
        type: "INFO"
      }
    })
  }

  // Notify of submission for the seller
  await (prisma as any).notification.create({
    data: {
      userId: userId,
      title: "Candidature Reçue",
      message: `Votre demande pour la boutique "${name}" a été transmise aux administrateurs. Vous pouvez désormais communiquer avec nous via la messagerie.`,
      type: "INFO"
    }
  })

  // Simulate Email submission
  console.log(`[EMAIL SIMULATION] Application Submitted for ${userId}`)

  revalidatePath("/become-seller")
  revalidatePath("/seller/messages")
  
  return shop
}

export async function getSellerDashboardData() {
  const session = await auth()
  if (!session || ((session.user?.role as string) !== "SELLER" && (session.user?.role as string) !== "SUPER_ADMIN")) {
    throw new Error("Unauthorized")
  }

  const shop = await prisma.shop.findUnique({
    where: { ownerId: session.user.id },
    include: {
      owner: { select: { name: true, image: true, email: true } },
      products: {
         include: { category: true }
      },
      _count: {
        select: { products: true }
      }
    }
  })

  if (!shop) throw new Error("Shop not found")
  
  // If pending, return basic data but don't calculate full stats yet
  if ((shop as any).status !== "APPROVED" && (session.user.role as string) !== "SUPER_ADMIN") {
    return {
      shop,
      revenue: 0,
      salesCount: 0,
      productCount: shop._count.products,
      recentOrders: [],
      isPending: true
    }
  }

  // Recalculate stats for the specific shop
  const sales = await prisma.orderItem.aggregate({
    _sum: {
        quantity: true,
        price: true
    },
    where: {
        product: { shopId: shop.id },
        order: { status: "DELIVERED" }
    }
  })

  // Get recent orders
  const recentOrders = await prisma.order.findMany({
    where: {
        items: {
            some: {
                product: { shopId: shop.id }
            }
        }
    },
    take: 5,
    include: {
        user: { select: { name: true, image: true } },
        items: {
          where: { product: { shopId: shop.id } }
        }
    },
    orderBy: { createdAt: 'desc' }
  })

  // Calculate shop-specific total for each order (since an order can have items from multiple shops)
  const processedOrders = recentOrders.map(order => ({
    ...order,
    shopTotal: order.items.reduce((acc, item) => acc + (item.price * item.quantity), 0)
  }))

  // Generate chart data for the last 7 days
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const recentSalesData = await prisma.orderItem.findMany({
    where: {
      product: { shopId: shop.id },
      order: {
        status: { in: ["PAID", "SHIPPED", "DELIVERED"] },
        createdAt: { gte: sevenDaysAgo }
      }
    },
    include: { order: { select: { createdAt: true } } }
  });

  const chartDataMap = new Map();
  const days = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
  
  for(let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayName = days[d.getDay()];
      // Only keep the first entry if there are duplicates (e.g. today and 7 days ago both Tuesday)
      if (!chartDataMap.has(dayName)) {
        chartDataMap.set(dayName, { name: dayName, revenue: 0, orders: 0 });
      }
  }

  recentSalesData.forEach(item => {
      const dayName = days[item.order.createdAt.getDay()];
      if(chartDataMap.has(dayName)) {
          const entry = chartDataMap.get(dayName);
          entry.revenue += item.price * item.quantity;
          entry.orders += item.quantity;
      }
  });

  const chartData = Array.from(chartDataMap.values()).reverse(); // To order chronologically

  return {
    shop,
    revenue: Number(sales._sum.price || 0),
    salesCount: sales._sum.quantity || 0,
    productCount: shop._count.products,
    recentOrders: processedOrders,
    chartData
  }
}

export async function createProduct(data: z.infer<typeof CreateProductSchema>) {
  const session = await auth()
  if (!session || ((session.user.role as string) !== "SELLER" && (session.user.role as string) !== "SUPER_ADMIN")) {
    throw new Error("Unauthorized")
  }

  const validated = CreateProductSchema.safeParse(data)
  if (!validated.success) {
    throw new Error(validated.error.errors[0]?.message || "Invalid input")
  }
  const validData = validated.data

  const shop = await prisma.shop.findUnique({
    where: { ownerId: session.user.id }
  })

  if (!shop) throw new Error("No boutique found. Please establish your lab first.")

  const product = await prisma.product.create({
    data: {
      ...validData,
      shopId: shop.id
    }
  })

  revalidatePath("/seller/products")
  revalidatePath("/marketplace")
  return product
}

export async function updateProduct(id: string, data: z.infer<typeof UpdateProductSchema>) {
    const session = await auth()
    if (!session || ((session.user.role as string) !== "SELLER" && (session.user.role as string) !== "SUPER_ADMIN")) {
      throw new Error("Unauthorized")
    }

    const validated = UpdateProductSchema.safeParse(data)
    if (!validated.success) {
      throw new Error(validated.error.errors[0]?.message || "Invalid input")
    }
    const validData = validated.data

    const shop = await prisma.shop.findUnique({
        where: { ownerId: session.user.id }
    })

    const product = await prisma.product.findUnique({
        where: { id }
    })

    if (!product || (product.shopId !== shop?.id && (session.user.role as string) !== "SUPER_ADMIN")) {
        throw new Error("Unauthorized to edit this ritual")
    }

    const updated = await prisma.product.update({
        where: { id },
        data: validData
    })

    revalidatePath("/seller/products")
    revalidatePath(`/product/${id}`)
    return updated
}

export async function deleteProduct(id: string) {
    const session = await auth()
    if (!session || ((session.user.role as string) !== "SELLER" && (session.user.role as string) !== "SUPER_ADMIN")) {
        throw new Error("Unauthorized")
    }

    const shop = await prisma.shop.findUnique({
        where: { ownerId: session.user.id }
    })

    const product = await prisma.product.findUnique({
        where: { id }
    })

    if (!product || (product.shopId !== shop?.id && (session.user.role as string) !== "SUPER_ADMIN")) {
        throw new Error("Unauthorized")
    }

    await prisma.product.delete({
        where: { id }
    })

    revalidatePath("/seller/products")
    return { success: true }
}

export async function getSellerOrders() {
    const session = await auth()
    if (!session || ((session.user.role as string) !== "SELLER" && (session.user.role as string) !== "SUPER_ADMIN" && (session.user.role as string) !== "ADMIN")) {
        throw new Error("Unauthorized")
    }

    const isMainAdmin = (session.user.role as string) === "SUPER_ADMIN" || (session.user.role as string) === "ADMIN"

    const shop = await prisma.shop.findUnique({
        where: { ownerId: session.user.id }
    })

    if (!shop && !isMainAdmin) throw new Error("Shop not found")

    // Centralisation : L'admin principal Moomel traite l'intégralité des commandes de la plateforme
    const orders = await prisma.order.findMany({
        where: (isMainAdmin || !shop) ? {} : {
            items: {
                some: {
                    product: { shopId: shop.id }
                }
            }
        },
        include: {
            user: { select: { name: true, email: true, image: true } },
            items: {
                where: (isMainAdmin || !shop) ? undefined : { product: { shopId: shop.id } },
                include: { product: true }
            }
        },
        orderBy: { createdAt: 'desc' }
    })

    return orders
}

export async function getAllCategories() {
  return prisma.category.findMany({
    orderBy: { name: "asc" }
  })
}

export async function uploadImage(formData: FormData) {
  const session = await auth()
  if (!session) throw new Error("Unauthorized")

  const file = formData.get("file") as File;
  if (!file) throw new Error("No file provided");

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  const base64String = `data:${file.type};base64,${buffer.toString("base64")}`;

  const result = await cloudinary.uploader.upload(base64String, {
    folder: "moomel_marketplace",
    transformation: [
      { quality: "auto", fetch_format: "auto" }
    ],
  });

  // Ensure optimized delivery url with f_auto,q_auto
  let optimizedUrl = result.secure_url;
  if (optimizedUrl.includes("/upload/") && !optimizedUrl.includes("/f_auto,q_auto/")) {
    optimizedUrl = optimizedUrl.replace("/upload/", "/upload/f_auto,q_auto/");
  }

  return optimizedUrl;
}
export async function updateOrderStatus(orderId: string, status: string) {
    const session = await auth()
    if (!session || ((session.user.role as string) !== "SELLER" && (session.user.role as string) !== "SUPER_ADMIN" && (session.user.role as string) !== "ADMIN")) {
        throw new Error("Unauthorized")
    }

    const isMainAdmin = (session.user.role as string) === "SUPER_ADMIN" || (session.user.role as string) === "ADMIN"

    const shop = await prisma.shop.findUnique({
        where: { ownerId: session.user.id }
    })

    const order = await prisma.order.findUnique({
        where: { id: orderId },
        include: { items: { include: { product: true } } }
    })

    if (!order) throw new Error("Order not found")

    const hasSellerProducts = shop ? order.items.some(item => item.product.shopId === shop.id) : false
    if (!hasSellerProducts && !isMainAdmin) {
        throw new Error("Unauthorized")
    }

    const updated = await prisma.order.update({
        where: { id: orderId },
        data: { status }
    })

    revalidatePath("/seller/orders")
    revalidatePath("/admin/orders")
    return { success: true, order: updated }
}
export async function getSingleSellerProduct(id: string) {
    const session = await auth()
    if (!session) throw new Error("Unauthorized")

    const shop = await prisma.shop.findUnique({
        where: { ownerId: session.user.id }
    })

    const product = await prisma.product.findUnique({
        where: { id },
        include: { category: true }
    })

    if (!product || (product.shopId !== shop?.id && (session.user.role as string) !== "SUPER_ADMIN")) {
        throw new Error("Product not found or unauthorized")
    }

    return product
}
export async function updateShopProfile(data: { name?: string; description?: string; image?: string }) {
    const session = await auth()
    if (!session) throw new Error("Unauthorized")

    const updated = await prisma.shop.update({
        where: { ownerId: session.user.id },
        data: {
            ...data
        }
    })

    revalidatePath("/seller")
    revalidatePath("/seller/settings")
    return updated
}
