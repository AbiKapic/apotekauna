import type { Catalog } from '../admin/catalog'
export type HeroSlide = { id: string; image: string; alt: string; title: string; description: string; href: string; linkLabel: string }
// Campaign content lives here so images and destinations can be changed together.
export function getHeroSlides(catalog: Catalog): HeroSlide[] {
  return [
    { id: 'welcome', image: catalog.hero, alt: 'Prirodna njega i pažljivo odabrani preparati', title: 'Priroda i nauka. U ravnoteži.', description: 'Pažljivo odabrano za vaše svakodnevne potrebe.', href: '/proizvodi', linkLabel: 'Istražite ponudu' },
    { id: 'care', image: 'https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?auto=format&fit=crop&w=1100&q=80', alt: 'Proizvodi za svakodnevnu njegu', title: 'Vrijeme za vašu rutinu.', description: 'Pronađite njegu koja se uklapa u vaš dan.', href: catalog.categories.some(c => c.id === 'njega') ? '/kategorije/njega' : '/proizvodi', linkLabel: 'Pogledajte njegu' },
    { id: 'offers', image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=1100&q=80', alt: 'Odabrani proizvodi za njegu kože', title: 'Vaši favoriti, posebne cijene.', description: 'Otkrijte proizvode u našoj aktuelnoj ponudi.', href: '/akcija', linkLabel: 'Pogledajte akcije' },
  ].filter(slide => slide.image.trim())
}
export function nextSlide(index: number, direction: number, total: number) {
  return total > 0 ? ((index + direction) % total + total) % total : 0
}
