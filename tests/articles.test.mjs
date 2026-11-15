import test from 'node:test'
import assert from 'node:assert/strict'
import { withStarterArticles, starterArticles } from '../src/lib/starter-articles.ts'
const base = { products: [], categories: [], advice: [{id: 'existing', title: 'Original'}], hero: '', contact: {} }
test('five articles appear alongside existing live content and initialize once', () => {
 const seeded = withStarterArticles(base)
 assert.equal(starterArticles.length, 5)
 assert.equal(seeded.advice.length, 6)
 assert.equal(seeded.advice[0].title, 'Original')
 assert.equal(withStarterArticles(seeded), seeded)
})
test('edited articles are preserved and initialized deletions are respected', () => {
 const edited = {...starterArticles[0], title: 'Edited'}
 const seeded = withStarterArticles({...base, advice: [edited]})
 assert.equal(seeded.advice.length, 5)
 assert.equal(seeded.advice[0].title, 'Edited')
 const removed = {...seeded, advice: []}
 assert.deepEqual(withStarterArticles(removed).advice, [])
})
