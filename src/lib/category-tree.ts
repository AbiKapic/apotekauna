import type { Category } from '../admin/catalog'
export function categoryIds(categories: Category[], parentId: string): Set<string> {
  const ids = new Set([parentId])
  let changed = true
  while (changed) { changed = false; for (const category of categories) if (category.parentId && ids.has(category.parentId) && !ids.has(category.id)) { ids.add(category.id); changed = true } }
  return ids
}
export function categoryLabel(categories: Category[], id: string): string {
  const parts: string[] = [], visited = new Set<string>()
  let current = categories.find(c => c.id === id)
  while (current && !visited.has(current.id)) { visited.add(current.id); parts.unshift(current.name); current = categories.find(c => c.id === current!.parentId) }
  return parts.join(' › ')
}
