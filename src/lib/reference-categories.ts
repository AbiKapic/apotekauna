import type { Catalog } from '../admin/catalog'
import { withHealthCategories } from './health-categories.ts'
export const referenceCategoryGroups = [
  {
    "id": "aparati-i-pomagala",
    "name": "Aparati i pomagala",
    "icon": "gauge",
    "description": "Aparati, oprema i pomagala za svakodnevnu upotrebu.",
    "children": [
      [
        "njega-zuba",
        "Njega zuba",
        "plus"
      ],
      [
        "djeciji-program",
        "Dječiji program",
        "baby"
      ],
      [
        "naocale",
        "Naočale",
        "eye"
      ],
      [
        "inhalacija",
        "Inhalacija",
        "leaf"
      ],
      [
        "dijabetes",
        "Dijabetes",
        "droplet"
      ],
      [
        "termometri",
        "Termometri",
        "gauge"
      ],
      [
        "tlakomjeri",
        "Tlakomjeri",
        "heart"
      ],
      [
        "toplomjeri",
        "Toplomjeri",
        "gauge"
      ],
      [
        "ostali-aparati-i-pomagala",
        "Ostali aparati i pomagala",
        "plus"
      ]
    ]
  },
  {
    "id": "sport-i-rekreacija",
    "name": "Sport i rekreacija",
    "icon": "sport",
    "description": "Proizvodi i oprema za aktivan život.",
    "children": [
      [
        "energy-booster",
        "Energy booster",
        "energy"
      ],
      [
        "proteini",
        "Aminokiseline i Proteini",
        "sport"
      ],
      [
        "slim-fit",
        "Slim / Fit",
        "sport"
      ],
      [
        "preparati-za-lokalnu-upotrebu",
        "Preparati za lokalnu upotrebu",
        "beauty"
      ],
      [
        "dodatna-oprema",
        "Dodatna oprema",
        "plus"
      ],
      [
        "vitamini-i-minerali-s",
        "Vitamini i minerali",
        "pill"
      ],
      [
        "pica",
        "Pića",
        "droplet"
      ],
      [
        "ostalo-sport-i-spa",
        "Ostalo",
        "plus"
      ]
    ]
  },
  {
    "id": "ljepota-i-njega",
    "name": "Ljepota i njega",
    "aliases": [
      "Njega i ljepota",
      "Njega"
    ],
    "icon": "beauty",
    "description": "Svakodnevna njega lica, tijela i kose.",
    "children": [
      [
        "parfemi",
        "Parfemi",
        "beauty"
      ],
      [
        "sunce-i-more",
        "Sunce i more",
        "sun"
      ],
      [
        "kupke",
        "Kupke",
        "droplet"
      ],
      [
        "njega-tijela",
        "Njega tijela",
        "beauty"
      ],
      [
        "njega-kose-i-noktiju",
        "Njega kose i noktiju",
        "beauty"
      ],
      [
        "njega-lica",
        "Njega lica",
        "beauty"
      ],
      [
        "sminka",
        "Šminka",
        "beauty"
      ]
    ]
  }
]
const normalized = (name: string) => name.trim().toLocaleLowerCase('bs')
export function withReferenceCategories(input: Catalog): Catalog {
  if ((input.categorySeedVersion || 0) >= 3) return input
  if (input.categorySeedVersion === 2) return removeLegacyStandaloneCategories(input)
  const data = withHealthCategories(input)
  const categories = data.categories.map(category => ({...category}))
  const uniqueId = (base: string) => { let id = base, n = 2; while (categories.some(c => c.id === id)) id = base + '-' + n++; return id }
  for (const group of referenceCategoryGroups) {
    const names = [group.name, ...('aliases' in group ? group.aliases || [] : [])].map(normalized)
    let root = categories.find(c => !c.parentId && names.includes(normalized(c.name)))
    if (!root) { root = { id: uniqueId(group.id), name: group.name, icon: group.icon, description: group.description }; categories.push(root) }
    else { root.name = group.name }
    for (const [id, name, icon] of group.children) {
      // Only reuse siblings or unambiguous legacy categories. Same names in other branches remain separate.
      const existing = categories.find(c => (c.parentId === root!.id || (!c.parentId && name !== 'Ostalo')) && (normalized(c.name) === normalized(name) || (group.id === 'ljepota-i-njega' && id === 'sunce-i-more' && c.id === 'sunce' && normalized(c.name) === 'zaštita od sunca')))
      if (existing) { existing.name = name; existing.parentId = root.id }
      else categories.push({id: uniqueId(id), name, icon, description: '', parentId: root.id})
    }
  }
  return removeLegacyStandaloneCategories({...data, categories, categorySeedVersion: 2})
}

function removeLegacyStandaloneCategories(data: Catalog): Catalog {
  const protectedNames = new Set(['zdravlje', ...referenceCategoryGroups.map(group => normalized(group.name))])
  const parents = new Set(data.categories.map(category => category.parentId).filter(Boolean))
  const removed = new Set(data.categories.filter(category => !category.parentId && !parents.has(category.id) && !protectedNames.has(normalized(category.name))).map(category => category.id))
  const fallback = data.categories.find(category => !category.parentId && normalized(category.name) === 'zdravlje')
  if (!fallback || !removed.size) return {...data, categorySeedVersion: 3}
  return {
    ...data,
    categorySeedVersion: 3,
    categories: data.categories.filter(category => !removed.has(category.id)),
    products: data.products.map(product => removed.has(product.category) ? {...product, category: fallback.id} : product),
  }
}
