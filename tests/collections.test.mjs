import test from "node:test"
import assert from "node:assert/strict"
import {
  applyPromotions,
  collectionsFor,
  collectionProducts,
} from "../src/lib/collections.ts"
const product = {
  id: "a",
  name: "A",
  price: 20,
  image: "",
  brand: "",
  description: "",
  category: "health",
}
const catalog = {
  products: [product],
  categories: [],
  advice: [],
  hero: "",
  contact: {},
}
test("sale price applies once, keeps regular price, and rounds currency", () => {
  const data = {
    ...catalog,
    collections: {
      sale: {
        title: "Sale",
        enabled: true,
        items: [{ productId: "a", discount: 17 }],
      },
      popular: { title: "Popular", enabled: true, items: [] },
    },
  }
  const result = applyPromotions(data)
  assert.equal(result.products[0].price, 16.6)
  assert.equal(result.products[0].oldPrice, 20)
  assert.equal(applyPromotions(result).products[0].price, 16.6)
  assert.equal(product.price, 20)
  data.collections.sale.enabled = false
  assert.equal(applyPromotions(data).products[0].price, 20)
})
test("curated ordering excludes deleted products and respects an empty selection", () => {
  const list = {
    title: "Popular",
    enabled: true,
    items: [
      { productId: "missing", discount: 0 },
      { productId: "a", discount: 0 },
    ],
  }
  assert.deepEqual(collectionProducts(catalog, list), [product])
  assert.deepEqual(collectionProducts(catalog, { ...list, items: [] }), [])
})
test("unconfigured sale starts with six products, skipping drafts and zero prices", () => {
 const products = Array.from({ length: 8 }, (_, i) => ({ ...product, id: String(i), status: 'published' }))
 const data = { ...catalog, products: [{ ...product, id: 'draft', status: 'draft' }, { ...product, id: 'free', price: 0 }, ...products] }
 const result = applyPromotions(data)
 assert.equal(result.collections.sale.items.length, 6)
 assert.deepEqual(result.collections.sale.items.map(i => i.productId), ['0', '1', '2', '3', '4', '5'])
 assert.equal(result.products.find(p => p.id === '0').price, 18)
 assert.equal(result.products.find(p => p.id === '6').price, 20)
 assert.deepEqual(applyPromotions(result), result)
})
test("saved empty sale stays empty", () => {
 const data = { ...catalog, collections: { sale: { title: 'Sale', enabled: true, items: [] }, popular: { title: 'Popular', enabled: true, items: [] } } }
 assert.equal(applyPromotions(data).products[0].price, 20)
 assert.deepEqual(collectionsFor(data).sale.items, [])
})
