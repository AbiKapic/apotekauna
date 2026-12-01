import test from 'node:test'
import assert from 'node:assert/strict'
import { getHeroSlides, nextSlide } from '../src/lib/hero-slides.ts'
const catalog = { hero: 'https://example.com/custom.jpg', categories: [], products: [], advice: [], contact: {} }
test('carousel loops forwards and backwards, including empty and single slides', () => {
 assert.equal(nextSlide(2, 1, 3), 0)
 assert.equal(nextSlide(0, -1, 3), 2)
 assert.equal(nextSlide(0, 1, 1), 0)
 assert.equal(nextSlide(0, 1, 0), 0)
 assert.equal(nextSlide(9, 0, 3), 0)
})
test('campaigns preserve the existing hero and use valid fallbacks for categories', () => {
 const slides = getHeroSlides(catalog)
 assert.equal(slides.length, 3)
 assert.equal(slides[0].image, catalog.hero)
 assert.equal(slides[1].href, '/proizvodi')
 assert.equal(getHeroSlides({...catalog, categories: [{id: 'njega'}]})[1].href, '/kategorije/njega')
 assert.equal(getHeroSlides({...catalog, hero: ''}).length, 2)
 assert.equal(new Set(slides.map(slide => slide.id)).size, slides.length)
 for (const slide of slides) { assert.ok(slide.alt && slide.title && slide.description && slide.linkLabel); assert.ok(slide.image.startsWith('https://') || slide.image.startsWith('/images/hero/')) }
})
