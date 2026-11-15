import type { Catalog, Collection, Product } from "../admin/catalog"
export function collectionsFor(
  data: Catalog,
): { sale: Collection; popular: Collection } {
  return (
    data.collections || {
      sale: {
        title: "U Akciji",
        enabled: true,
        items: data.products
          .filter((p) => p.status !== "draft" && p.price > 0)
          .slice(0, 6)
          .map((p, index) => ({
            productId: p.id,
            discount: p.oldPrice && p.oldPrice > p.price
              ? Math.max(1, Math.round((1 - p.price / p.oldPrice) * 100))
              : [10, 15, 20, 12, 25, 10][index],
          })),
      },
      popular: {
        title: "Popularno",
        enabled: true,
        items: data.products
          .slice(0, 5)
          .map((p) => ({ productId: p.id, discount: 0 })),
      },
    }
  )
}
export function applyPromotions(data: Catalog): Catalog {
  const collections = collectionsFor(data)
  const sale = collections.sale
  if (!sale.enabled) return data
  return {
    ...data,
    collections,
    products: data.products.map((product) => {
      const item = sale.items.find((item) => item.productId === product.id)
      if (
        !item ||
        !Number.isFinite(item.discount) ||
        item.discount <= 0 ||
        item.discount >= 100
      )
        return product
      const original =
        product.oldPrice && product.oldPrice > product.price
          ? product.oldPrice
          : product.price
      return {
        ...product,
        oldPrice: original,
        price: Math.round(original * (1 - item.discount / 100) * 100) / 100,
      }
    }),
  }
}
export function collectionProducts(
  data: Catalog,
  collection: Collection,
): Product[] {
  return collection.items.flatMap((item) => {
    const product = data.products.find((p) => p.id === item.productId)
    return product ? [product] : []
  })
}
