import { useEffect, useRef, useState } from "react"
import { supabase } from "../lib/supabase"
import { readCatalog } from "../lib/catalog"
import { productChanges } from "./product-tools"
export type Product = {
  id: string
  name: string
  brand: string
  category: string
  price: number
  oldPrice?: number
  image: string
  badge?: string
  description: string
  status?: "draft" | "published"
  sourceId?: string
  sku?: string
  barcode?: string
  unit?: string
  sourceType?: string
  reviewFlags?: string[]
}
export type Category = {
  parentId?: string
  id: string
  name: string
  description: string
  icon: string
  image?: string
}

export type Advice = {
  id: string
  title: string
  summary: string
  image: string
  content: string
  tag: string
}

export type Collection = {
  title: string
  enabled: boolean
  items: { productId: string; discount: number }[]
}
export type Catalog = {
  categorySeedVersion?: number
  articleSeedVersion?: number
  collections?: { sale: Collection; popular: Collection }
  products: Product[]
  categories: Category[]
  advice: Advice[]
  hero: string
  contact: { email: string; phone: string; hours: string }
}

export const remoteCatalog = true
export function useCatalog() {
  const [data, setData] = useState<Catalog | null>(null)
  const persistedProducts = useRef<Product[]>([])
  const [version, setVersion] = useState(0)
  const [error, setError] = useState("")
  useEffect(() => {
    const controller = new AbortController()
    readCatalog(controller.signal, true)
      .then((result) => {
        if (controller.signal.aborted) return
        persistedProducts.current = result.persistedProducts
        setData(result.content)
        setVersion(result.version)
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setError("Katalog nije dostupan. Pokrenite products.sql u Supabaseu.")
      })
    return () => controller.abort()
  }, [])
  const save = async (next: Catalog) => {
    if (!data) throw new Error("Katalog nije učitan.")
    const delta = productChanges(persistedProducts.current, next.products)
    const { data: updated, error: failure } = await supabase.rpc(
      "save_admin_content",
      {
        changes: delta.changes,
        deleted_ids: delta.deleted,
        next_metadata: {
          categories: next.categories,
          categorySeedVersion: next.categorySeedVersion,
          advice: next.advice,
          articleSeedVersion: next.articleSeedVersion,
          hero: next.hero,
          contact: next.contact,
          collections: next.collections,
        },
        expected_version: version,
      },
    )
    if (failure)
      throw new Error(
        failure.message.includes("catalog_conflict")
          ? "Katalog je promijenjen u drugom prozoru. Osvježite stranicu prije ponovnog uređivanja."
          : "Spremanje nije uspjelo. Provjerite pristup i podatke.",
      )
    persistedProducts.current = next.products
    setData(next)
    setVersion(Number(updated))
  }
  return { data, error, save }
}
