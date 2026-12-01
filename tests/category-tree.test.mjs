import test from 'node:test'
import assert from 'node:assert/strict'
import { categoryIds, categoryLabel } from '../src/lib/category-tree.ts'
import { withHealthCategories, healthCategorySeeds } from '../src/lib/health-categories.ts'
const base = { products: [{id: 'p', category: 'imunitet'}], categories: [{id: 'imunitet', name: 'Imunitet', icon: 'heart', description: 'Existing'}, {id: 'vitamini', name: 'Vitamini i minerali', icon: 'pill', description: ''}, {id: 'njega', name: 'Njega', icon: 'beauty', description: ''}], advice: [], hero: '', contact: {} }
test('15 supplied health categories preserve existing IDs and product assignments', () => {
 const result = withHealthCategories(base)
 assert.equal(healthCategorySeeds.length, 15)
 assert.equal(result.categories.filter(c => c.parentId === 'zdravlje').length, 15)
 assert.equal(result.categories.find(c => c.id === 'imunitet').parentId, 'zdravlje')
 assert.equal(result.categories.find(c => c.id === 'vitamini').parentId, 'zdravlje')
 assert.equal(result.categories.find(c => c.id === 'njega').parentId, undefined)
 assert.equal(result.products, base.products)
 assert.equal(base.categories[0].parentId, undefined)
 assert.equal(new Set(result.categories.map(c => c.id)).size, result.categories.length)
})
test('initialized categories can be edited or removed without being recreated', () => {
 const seeded = withHealthCategories(base)
 const edited = {...seeded, categories: seeded.categories.filter(c => c.id !== 'vitalnost')}
 assert.equal(withHealthCategories(edited), edited)
})
test('existing root names are reused and unrelated ID collisions are preserved', () => {
 const categories = [...base.categories, {id:'custom-root', name:'Zdravlje', icon:'heart'}, {id:'vitalnost', name:'Another category', icon:'leaf'}]
 const result = withHealthCategories({...base, categories})
 assert.equal(result.categories.filter(c => c.parentId === 'custom-root').length, 15)
 assert.equal(result.categories.find(c => c.name === 'Vitalnost').id, 'vitalnost-2')
 assert.equal(result.categories.find(c => c.id === 'vitalnost').name, 'Another category')
})
test('parent product filtering covers all descendants without sibling leakage', () => {
 const categories = [{id:'root',name:'Root'}, {id:'child',parentId:'root',name:'Child'}, {id:'leaf',parentId:'child',name:'Leaf'}, {id:'other',name:'Other'}]
 assert.deepEqual([...categoryIds(categories,'root')], ['root','child','leaf'])
 assert.deepEqual([...categoryIds(categories,'child')], ['child','leaf'])
 assert.equal(categoryLabel(categories,'leaf'), 'Root › Child › Leaf')
})
test('malformed cycles terminate safely', () => {
 const categories = [{id:'a',name:'A',parentId:'b'}, {id:'b',name:'B',parentId:'a'}]
 assert.equal(categoryIds(categories,'a').size, 2)
 assert.equal(categoryLabel(categories,'a'), 'B › A')
})
