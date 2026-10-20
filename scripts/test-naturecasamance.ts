import "dotenv/config"
import prisma from "../lib/prisma"
import { getPublicSellerById } from "../lib/actions/public"
import { createOrder } from "../lib/actions/order"

async function runTests() {
  console.log("=== TESTS DE VALIDATION DE L'INTÉGRATION NATURECASAMANCE ===")

  let passedTests = 0
  let totalTests = 0

  function assert(condition: boolean, message: string) {
    totalTests++
    if (condition) {
      console.log(`  ✔ [PASS] ${message}`)
      passedTests++
    } else {
      console.error(`  ✖ [FAIL] ${message}`)
    }
  }

  // 1. Vérification Boutique & Utilisateur
  console.log("\n1. Vérification Boutique & Vendeur NatureCasamance...")
  const shop = await prisma.shop.findFirst({
    where: { name: "NatureCasamance" },
    include: { owner: true }
  })

  assert(!!shop, "La boutique NatureCasamance existe en base.")
  assert(shop?.status === "APPROVED", "La boutique a le statut APPROVED.")
  assert(shop?.owner?.email === "naturecasamance@gmail.com", "L'utilisateur vendeur a l'email officiel.")
  assert(shop?.owner?.role === "SELLER", "L'utilisateur vendeur a le rôle SELLER.")

  // 2. Résolution par slug / ID
  console.log("\n2. Test de résolution getPublicSellerById...")
  const resBySlug = await getPublicSellerById("naturecasamance")
  assert(resBySlug.success === true && resBySlug.data?.name === "NatureCasamance", "getPublicSellerById('naturecasamance') résout la boutique.")

  if (shop) {
    const resById = await getPublicSellerById(shop.id)
    assert(resById.success === true && resById.data?.id === shop.id, "getPublicSellerById(shop.id) résout la boutique par son CUID.")
  }

  // 3. Vérification des Catégories
  console.log("\n3. Vérification des 8 catégories requises...")
  const expectedCategories = [
    "Visage",
    "Corps",
    "Huiles botaniques & bien-être",
    "Savons botaniques",
    "Cheveux",
    "Homme",
    "Formats miniatures & coffrets",
    "Accessoires"
  ]

  for (const catName of expectedCategories) {
    const foundCat = await prisma.category.findFirst({
      where: { name: catName }
    })
    assert(!!foundCat, `Catégorie "${catName}" trouvée en base.`)
  }

  // 4. Vérification des Produits NatureCasamance
  console.log("\n4. Vérification des produits et de l'intégrité métier...")
  if (shop) {
    const products = await prisma.product.findMany({
      where: { shopId: shop.id },
      include: { category: true }
    })

    assert(products.length === 35, `Le nombre exact de références est 35 (obtenu: ${products.length}).`)

    // Vérifier l'absence de doublons de noms
    const names = products.map(p => p.name)
    const uniqueNames = new Set(names)
    assert(names.length === uniqueNames.size, `Aucun doublon de nom de produit (uniques: ${uniqueNames.size}/${names.length}).`)

    // Vérifier que tous les produits sont ACTIVE (publiés sur la marketplace) et ont un prix null
    const allActive = products.every(p => p.status === "ACTIVE")
    assert(allActive, "Tous les produits NatureCasamance sont au statut ACTIVE (visibles sur la marketplace avec 'Prix sur demande').")

    const allNullPrice = products.every(p => p.price === null)
    assert(allNullPrice, "Tous les produits ont le champ price à null (aucun faux prix 0 inventé).")

    const allZeroStock = products.every(p => p.stock === 0)
    assert(allZeroStock, "Tous les stocks sont à 0 par défaut.")

    const allEmptyImages = products.every(p => Array.isArray(p.images) && p.images.length === 0)
    assert(allEmptyImages, "Aucune fausse image générique n'a été insérée (attente des visuels officiels).")

    // 5. Test de sécurité du Checkout
    console.log("\n5. Test de sécurité Checkout / Commande...")
    const sampleProduct = products[0]
    if (sampleProduct) {
      const orderAttempt = await createOrder({
        items: [{ id: sampleProduct.id, price: 10000, quantity: 1 }],
        paymentMethod: "CASH",
        shippingAddress: "Dakar Plateau",
        city: "Dakar",
        phone: "+221770000000"
      })

      assert(
        orderAttempt.success === false,
        `Tentative de commande rejetée avec succès pour produit non actif/sans prix: "${orderAttempt.error}"`
      )
    }
  }

  console.log(`\n=== RÉSULTATS DES TESTS: ${passedTests}/${totalTests} réussis ===\n`)
  if (passedTests !== totalTests) {
    process.exit(1)
  }
}

runTests()
  .catch(err => {
    console.error("Erreur d'exécution des tests:", err)
    process.exit(1)
  })
  .finally(async () => {
    process.exit(0)
  })
