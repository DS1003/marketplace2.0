import "dotenv/config"
import fs from "fs"
import path from "path"
import { z } from "zod"
import prisma from "../lib/prisma"

const ProductItemSchema = z.object({
  sku: z.string().nullable().optional(),
  name: z.string().min(1, "Name required"),
  slug: z.string().min(1, "Slug required"),
  brand: z.string().default("NatureCasamance"),
  category: z.string().min(1, "Category required"),
  subcategory: z.string().nullable().optional(),
  description: z.string().default(""),
  size_value: z.number().nullable().optional(),
  size_unit: z.string().nullable().optional(),
  ingredients_or_actives: z.array(z.string()).default([]),
  claimed_benefits: z.array(z.string()).default([]),
  scent: z.string().nullable().optional(),
  price: z.number().nullable().optional(),
  currency: z.string().nullable().optional(),
  stock: z.number().nullable().optional(),
  images: z.array(z.string()).default([]),
  source_pdf_page: z.number().nullable().optional(),
  source_notes: z.string().nullable().optional(),
})

const CatalogueSchema = z.object({
  brand: z.object({
    name: z.string(),
    collection: z.string(),
    origin: z.string(),
    laboratory: z.string().optional(),
    website: z.string(),
    email: z.string().optional(),
    whatsapp: z.string().optional(),
    source_pdf: z.string(),
  }),
  import_notes: z.array(z.string()).default([]),
  products: z.array(ProductItemSchema),
})

// Categories to ensure in the marketplace
const CATEGORY_DEFINITIONS: Record<string, { name: string; slug: string }> = {
  "Visage": { name: "Visage", slug: "visage-botanique" },
  "Corps": { name: "Corps", slug: "corps-botanique" },
  "Huiles botaniques & bien-être": { name: "Huiles botaniques & bien-être", slug: "huiles-botaniques-bien-etre" },
  "Savons botaniques": { name: "Savons botaniques", slug: "savons-botaniques" },
  "Cheveux": { name: "Cheveux", slug: "cheveux" },
  "Homme": { name: "Homme", slug: "homme" },
  "Formats miniatures & coffrets": { name: "Formats miniatures & coffrets", slug: "formats-miniatures-coffrets" },
  "Accessoires": { name: "Accessoires", slug: "accessoires" },
}

function formatProductDescription(item: z.infer<typeof ProductItemSchema>): string {
  const parts: string[] = []

  if (item.description) {
    parts.push(item.description)
  }

  const specs: string[] = []
  if (item.size_value && item.size_unit) {
    specs.push(`Format: ${item.size_value} ${item.size_unit}`)
  }
  if (item.subcategory) {
    specs.push(`Usage / Rituel: ${item.subcategory}`)
  }
  if (item.scent) {
    specs.push(`Senteur: ${item.scent}`)
  }
  if (specs.length > 0) {
    parts.push(`\n[Spécifications]\n${specs.join(" • ")}`)
  }

  if (item.ingredients_or_actives && item.ingredients_or_actives.length > 0) {
    parts.push(`\n[Actifs botaniques]\n${item.ingredients_or_actives.join(", ")}`)
  }

  if (item.claimed_benefits && item.claimed_benefits.length > 0) {
    parts.push(`\n[Bienfaits]\n${item.claimed_benefits.join(", ")}`)
  }

  const provenance: string[] = []
  provenance.push("Collection 2026-2027 • Laboratoire cosmétique botanique Made in Casamance (Sénégal)")
  if (item.source_pdf_page) {
    provenance.push(`Référence catalogue: Page ${item.source_pdf_page}`)
  }
  if (item.source_notes && item.source_notes.trim()) {
    provenance.push(`Note de source: ${item.source_notes.trim()}`)
  }
  parts.push(`\n[Provenance]\n${provenance.join(" • ")}`)

  return parts.join("\n")
}

export async function importCatalogue() {
  console.log("=== Début de l'import du catalogue NatureCasamance 2026-2027 ===")

  // 1. Lire et valider le fichier JSON
  const jsonPath = path.resolve(__dirname, "../data/naturecasamance_catalogue_2026_2027.json")
  if (!fs.existsSync(jsonPath)) {
    throw new Error(`Fichier introuvable: ${jsonPath}`)
  }

  const rawData = JSON.parse(fs.readFileSync(jsonPath, "utf-8"))
  const validation = CatalogueSchema.safeParse(rawData)
  if (!validation.success) {
    console.error("Erreur de validation du catalogue JSON:", validation.error.format())
    throw new Error("Validation du catalogue échouée.")
  }

  const catalogue = validation.data
  console.log(`Catalogue validé avec succès: ${catalogue.products.length} références à traiter.`)

  // 2. Créer ou trouver l'utilisateur Vendeur pour NatureCasamance
  const sellerEmail = catalogue.brand.email || "naturecasamance@gmail.com"
  let sellerUser = await prisma.user.findUnique({
    where: { email: sellerEmail }
  })

  const officialLogo = "/images/naturecasamance-logo.png"

  if (!sellerUser) {
    sellerUser = await prisma.user.create({
      data: {
        email: sellerEmail,
        name: catalogue.brand.name,
        role: "SELLER",
        image: officialLogo,
      }
    })
    console.log(`[User] Utilisateur vendeur créé: ${sellerUser.name} (${sellerUser.id})`)
  } else {
    await prisma.user.update({
      where: { id: sellerUser.id },
      data: {
        role: "SELLER",
        image: officialLogo,
      }
    })
    console.log(`[User] Utilisateur vendeur existant: ${sellerUser.name} (${sellerUser.id})`)
  }

  // 3. Créer ou trouver la Boutique Shop
  let shop = await prisma.shop.findFirst({
    where: {
      OR: [
        { ownerId: sellerUser.id },
        { name: "NatureCasamance" }
      ]
    }
  })

  const shopDescription = "Laboratoire cosmétique botanique Made in Casamance, Sénégal. Soins inspirés des ressources botaniques africaines, formulés à partir des plantes issues de notre ferme à Bissary et de notre laboratoire à Ziguinchor. Collection 2026-2027."

  if (!shop) {
    shop = await prisma.shop.create({
      data: {
        name: "NatureCasamance",
        description: shopDescription,
        status: "APPROVED",
        ownerId: sellerUser.id,
        image: officialLogo
      }
    })
    console.log(`[Shop] Boutique NatureCasamance créée: ${shop.id}`)
  } else {
    // S'assurer qu'elle est approuvée et liée
    shop = await prisma.shop.update({
      where: { id: shop.id },
      data: {
        description: shopDescription,
        status: "APPROVED",
        image: officialLogo
      }
    })
    console.log(`[Shop] Boutique NatureCasamance existante: ${shop.id}`)
  }

  // 4. Assurer l'existence des catégories
  const categoryMap = new Map<string, string>() // Category Name -> Category ID

  for (const [key, def] of Object.entries(CATEGORY_DEFINITIONS)) {
    let cat = await prisma.category.findFirst({
      where: {
        OR: [
          { name: def.name },
          { slug: def.slug }
        ]
      }
    })

    if (!cat) {
      cat = await prisma.category.create({
        data: {
          name: def.name,
          slug: def.slug
        }
      })
      console.log(`[Category] Catégorie créée: "${cat.name}" (${cat.slug})`)
    } else {
      console.log(`[Category] Catégorie trouvée: "${cat.name}" (${cat.id})`)
    }
    categoryMap.set(key, cat.id)
  }

  // 5. Importer les produits de façon idempotente
  let createdCount = 0
  let updatedCount = 0
  let skippedCount = 0

  for (const item of catalogue.products) {
    const categoryId = categoryMap.get(item.category)
    if (!categoryId) {
      console.warn(`[Warning] Catégorie non trouvée pour "${item.name}": ${item.category}`)
      skippedCount++
      continue
    }

    const richDescription = formatProductDescription(item)

    // Détection d'un produit existant dans cette boutique par son nom exact
    const existingProduct = await prisma.product.findFirst({
      where: {
        shopId: shop.id,
        name: item.name
      }
    })

    if (existingProduct) {
      // Mise à jour idempotente sans écraser d'éventuels prix ou images confirmés manuellement
      await prisma.product.update({
        where: { id: existingProduct.id },
        data: {
          description: richDescription,
          categoryId: categoryId,
          status: "ACTIVE",
          ...(existingProduct.price === null && item.price != null ? { price: item.price } : {}),
          ...(existingProduct.images.length === 0 && item.images.length > 0 ? { images: item.images } : {})
        }
      })
      updatedCount++
      console.log(`[Product Update] "${item.name}" mis à jour (${existingProduct.id})`)
    } else {
      // Création du produit avec statut ACTIVE (visible sur la marketplace avec Prix sur demande si null)
      const newProd = await prisma.product.create({
        data: {
          name: item.name,
          description: richDescription,
          price: item.price ?? null,
          stock: 0,
          images: item.images ?? [],
          status: "ACTIVE",
          shopId: shop.id,
          categoryId: categoryId
        }
      })
      createdCount++
      console.log(`[Product Create] "${item.name}" créé (${newProd.id})`)
    }
  }

  console.log("\n=== Rapport d'exécution de l'import ===")
  console.log(`Total références JSON: ${catalogue.products.length}`)
  console.log(`Créations: ${createdCount}`)
  console.log(`Mises à jour: ${updatedCount}`)
  console.log(`Ignorés / Erreurs: ${skippedCount}`)
  console.log(`Shop ID: ${shop.id}`)
  console.log("=========================================\n")

  return {
    total: catalogue.products.length,
    created: createdCount,
    updated: updatedCount,
    skipped: skippedCount,
    shopId: shop.id
  }
}

if (require.main === module) {
  importCatalogue()
    .catch((err) => {
      console.error("Erreur fatale pendant l'import:", err)
      process.exit(1)
    })
    .finally(async () => {
      process.exit(0)
    })
}
