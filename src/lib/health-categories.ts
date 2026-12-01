import type { Catalog, Category } from '../admin/catalog'
export const healthCategorySeeds = [
  {
    "id": "misici-zglobovi-kosti",
    "name": "Mišići / zglobovi / kosti",
    "icon": "bone",
    "description": ""
  },
  {
    "id": "infekcije",
    "name": "Infekcije (bakterijske, gljivične, parazitne)",
    "icon": "shield",
    "description": ""
  },
  {
    "id": "krvni-sudovi-pritisak-cirkulacija",
    "name": "Krvni sudovi / krvni pritisak / cirkulacija",
    "icon": "heart",
    "description": ""
  },
  {
    "id": "hormonalni-sistem",
    "name": "Hormonalni sistem / dijabetes / štitnjača",
    "icon": "pill",
    "description": ""
  },
  {
    "id": "vitalnost",
    "name": "Vitalnost",
    "icon": "energy",
    "description": ""
  },
  {
    "id": "metabolizam-holesterol",
    "name": "Metabolizam / holesterol / masnoće u krvi",
    "icon": "heart",
    "description": ""
  },
  {
    "id": "imunitet",
    "name": "Imunitet / alergije / intolerancije",
    "icon": "shield",
    "description": ""
  },
  {
    "id": "vitamini",
    "name": "Vitamini i minerali",
    "icon": "pill",
    "description": ""
  },
  {
    "id": "koza-kosa-nokti",
    "name": "Koža / kosa / nokti",
    "icon": "beauty",
    "description": ""
  },
  {
    "id": "spolnost",
    "name": "Spolnost / afrodizijaci / potencija",
    "icon": "heart",
    "description": ""
  },
  {
    "id": "urogenitalni-sistem",
    "name": "Urogenitalni sistem",
    "icon": "droplet",
    "description": ""
  },
  {
    "id": "oci-usi-usta",
    "name": "Oči / Uši / Usta",
    "icon": "eye",
    "description": ""
  },
  {
    "id": "nervni-sistem",
    "name": "Nervni sistem / pamćenje / psiha",
    "icon": "brain",
    "description": ""
  },
  {
    "id": "probavni-disajni-sistem",
    "name": "Probavni i disajni sistem",
    "icon": "leaf",
    "description": ""
  },
  {
    "id": "zdravlje-ostalo",
    "name": "Ostalo",
    "icon": "plus",
    "description": ""
  }
] satisfies Category[]
export function withHealthCategories(data: Catalog): Catalog {
  if ((data.categorySeedVersion || 0) >= 1) return data
  const categories = data.categories.map(c => ({...c}))
  let root = categories.find(c => c.name.toLocaleLowerCase('bs') === 'zdravlje' && !c.parentId)
  const uniqueId = (base: string) => { let id = base, n = 2; while (categories.some(c => c.id === id)) id = base + '-' + n++; return id }
  if (!root) { root = {id: uniqueId('zdravlje'), name: 'Zdravlje', description: 'Pregled proizvoda prema vašim potrebama.', icon: 'heart'}; categories.unshift(root) }
  for (const seed of healthCategorySeeds) {
    const existing = categories.find(c => (!c.parentId || c.parentId === root!.id) && (c.name.toLocaleLowerCase('bs') === seed.name.toLocaleLowerCase('bs') || (seed.id === 'imunitet' && c.id === 'imunitet' && c.name === 'Imunitet')))
    if (existing) { existing.parentId = root.id; existing.name = seed.name; continue }
    categories.push({...seed, id: uniqueId(seed.id), parentId: root.id})
  }
  return {...data, categories, categorySeedVersion: 1}
}
