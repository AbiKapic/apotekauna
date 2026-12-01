import test from 'node:test'
import assert from 'node:assert/strict'
import { withReferenceCategories, referenceCategoryGroups } from '../src/lib/reference-categories.ts'
const base = { categories: [{id:'njega',name:'Njega i ljepota',icon:'beauty',description:'Keep description'}, {id:'sunce',name:'Zaštita od sunca',icon:'sun',description:''}], products: [{id:'p',category:'sunce'}], advice: [], hero:'', contact:{} }
test('all supplied branches have exactly 9, 8 and 7 children', () => {
 const result=withReferenceCategories(base)
 assert.equal(result.categorySeedVersion,3)
 for(const group of referenceCategoryGroups){const root=result.categories.find(c=>c.name===group.name&&!c.parentId);assert.ok(root);assert.equal(result.categories.filter(c=>c.parentId===root.id).length,group.children.length)}
 assert.equal(result.categories.filter(c=>c.parentId==='zdravlje').length,15)
 assert.equal(new Set(result.categories.map(c=>c.id)).size,result.categories.length)
})
test('legacy care and sun IDs retain their products, descriptions and new parent', () => {
 const result=withReferenceCategories(base)
 assert.equal(result.categories.find(c=>c.id==='njega').name,'Ljepota i njega')
 assert.equal(result.categories.find(c=>c.id==='njega').description,'Keep description')
 assert.equal(result.categories.find(c=>c.id==='sunce').parentId,'njega')
 assert.equal(result.categories.find(c=>c.id==='sunce').name,'Sunce i more')
 assert.equal(result.products,base.products)
 assert.equal(base.categories[0].name,'Njega i ljepota')
})
test('repeated labels belong to distinct branches', () => {
 const result=withReferenceCategories(base)
 const vitamins=result.categories.filter(c=>c.name==='Vitamini i minerali')
 assert.equal(vitamins.length,2)
 assert.equal(new Set(vitamins.map(c=>c.parentId)).size,2)
 const other=result.categories.filter(c=>c.name==='Ostalo')
 assert.equal(new Set(other.map(c=>c.parentId)).size,2)
})
test('upgrading preserves previously removed health entries and initialized admin edits', () => {
 const result=withReferenceCategories({...base, categorySeedVersion:1, categories:[...base.categories,{id:'zdravlje',name:'Zdravlje',icon:'heart'}]})
 assert.equal(result.categories.some(c=>c.id==='infekcije'),false)
 const edited={...result,categories:result.categories.filter(c=>c.id!=='parfemi')}
 assert.equal(withReferenceCategories(edited),edited)
})

test('old standalone categories are removed without deleting products or leaving broken references', () => {
 const data=withReferenceCategories({...base, categories:[...base.categories,{id:'beba',name:'Mama i beba',icon:'baby'},{id:'prirodno',name:'Prirodno zdravlje',icon:'leaf'}],products:[{id:'p',category:'prirodno',status:'published',price:12},{id:'baby',category:'beba',status:'draft',price:5}]})
 assert.equal(data.categories.filter(c=>!c.parentId).length,4)
 assert.equal(data.categories.some(c=>['beba','prirodno'].includes(c.id)),false)
 assert.deepEqual(data.products,[{id:'p',category:'zdravlje',status:'published',price:12},{id:'baby',category:'zdravlje',status:'draft',price:5}])
 assert.ok(data.products.every(p=>data.categories.some(c=>c.id===p.category)))
 assert.equal(data.categories.filter(c=>c.parentId).length,39)
})
test('version-two catalogs are cleaned once; later new standalone categories are respected', () => {
 const initial=withReferenceCategories(base)
 const upgrade={...initial,categorySeedVersion:2,categories:[...initial.categories,{id:'old',name:'Legacy',icon:'leaf'}],products:[{id:'p',category:'old'}]}
 const cleaned=withReferenceCategories(upgrade)
 assert.equal(cleaned.products[0].category,'zdravlje')
 assert.equal(upgrade.products[0].category,'old')
 const edited={...cleaned,categories:[...cleaned.categories,{id:'new',name:'New custom category',icon:'leaf'}]}
 assert.equal(withReferenceCategories(edited),edited)
})
