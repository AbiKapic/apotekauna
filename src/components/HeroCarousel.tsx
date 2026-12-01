import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { ArrowLeft, ArrowRight, ArrowUpRight, Leaf } from 'lucide-react'
import { nextSlide, type HeroSlide } from '../lib/hero-slides'
const INTERVAL = 3500
export function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [visible, setVisible] = useState(() => document.visibilityState !== 'hidden')
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [failed, setFailed] = useState<string[]>([])
  const rotationIntent = useRef<boolean | null>(null)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const active = nextSlide(index, 0, slides.length)
  const rotating = slides.length > 1 && !paused && !hovered && visible && !reduced
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const changeMotion = () => setReduced(preference.matches)
    const changeVisibility = () => setVisible(document.visibilityState !== 'hidden')
    preference.addEventListener('change', changeMotion)
    document.addEventListener('visibilitychange', changeVisibility)
    return () => { preference.removeEventListener('change', changeMotion); document.removeEventListener('visibilitychange', changeVisibility) }
  }, [])
  useEffect(() => {
    if (!rotating) return
    const timer = window.setTimeout(() => setIndex(previous => nextSlide(previous, 1, slides.length)), INTERVAL)
    return () => window.clearTimeout(timer)
  }, [rotating, active, slides.length])
  const select = (next: number) => { setIndex(nextSlide(next, 0, slides.length)); setPaused(true) }
  if (!slides.length) return null
  return <section className="hero-carousel relative isolate" role="region" aria-roledescription="karusel" aria-label="Izdvojena ponuda" tabIndex={0}
    onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
    onFocusCapture={() => setPaused(true)}
    onKeyDown={event => { if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); select(nextSlide(active, event.key === 'ArrowRight' ? 1 : -1, slides.length)) } }}
    onTouchStart={event => { const point = event.touches[0]; touch.current = { x: point.clientX, y: point.clientY } }}
    onTouchCancel={() => { touch.current = null }}
    onTouchEnd={event => { if (!touch.current) return; const point = event.changedTouches[0]; const dx = point.clientX - touch.current.x; const dy = point.clientY - touch.current.y; touch.current = null; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) select(nextSlide(active, dx < 0 ? 1 : -1, slides.length)) }}>
    {slides.map((slide, number) => <div key={slide.id} className={'hero-carousel-slide ' + (active === number ? 'is-active' : '')} role="group" aria-roledescription="slajd" aria-label={(number + 1) + ' od ' + slides.length} aria-hidden={active !== number} inert={active !== number}>
      <div className="carousel-media">
        {failed.includes(slide.id) ? <div className="grid h-full place-items-center text-brand-strong"><Leaf size={56} strokeWidth={1}/></div> : <img src={slide.image} alt={slide.alt} className="carousel-image" loading={number === 0 ? 'eager' : 'lazy'} fetchPriority={number === 0 ? 'high' : 'auto'} decoding="async" draggable={false} onError={() => setFailed(previous => previous.includes(slide.id) ? previous : [...previous, slide.id])}/>}
      </div>

      <div className="carousel-caption flex flex-col items-start">
        <p className="text-xl font-semibold leading-tight tracking-[-.02em] text-foreground">{slide.title}</p>
        <p className="mt-1 max-w-sm text-[13px] leading-5 text-muted">{slide.description}</p>
        <Link to={slide.href} className="mt-3 inline-flex min-h-11 items-center justify-center gap-3 self-start rounded-lg bg-brand bg-brand-gradient px-4 py-2 text-[13px] font-semibold text-brand-ink">{slide.linkLabel}<ArrowUpRight size={16}/></Link>
      </div>
    </div>)}
    {slides.length > 1 && <>
      <div className="carousel-pagination flex items-center justify-center gap-0.5" aria-label="Odaberite ponudu">
        {slides.map((slide, number) => <button key={slide.id} type="button" className="carousel-dot-button" aria-label={'Prikaži ponudu ' + (number + 1) + ': ' + slide.title} aria-current={active === number ? 'true' : undefined} onClick={() => select(number)}><span className={'carousel-dot ' + (active === number ? 'is-active' : '')}/></button>)}
      </div>
      <button type="button" className="carousel-arrow carousel-arrow-previous" aria-label="Prethodna ponuda" onClick={() => select(nextSlide(active, -1, slides.length))}><ArrowLeft size={18}/></button>
      <button type="button" className="carousel-arrow carousel-arrow-next" aria-label="Sljedeća ponuda" onClick={() => select(nextSlide(active, 1, slides.length))}><ArrowRight size={18}/></button>
      {!reduced && <button type="button" className="carousel-accessibility-control" onPointerDown={() => { rotationIntent.current = !paused }} onPointerCancel={() => { rotationIntent.current = null }} onClick={() => { setPaused(rotationIntent.current ?? !paused); rotationIntent.current = null }}>{paused ? 'Pokreni automatsku izmjenu ponuda' : 'Zaustavi automatsku izmjenu ponuda'}</button>}
    </>}
    <p className="sr-only" aria-live={paused || reduced ? 'polite' : 'off'} aria-atomic="true">{slides[active].title} · {active + 1} od {slides.length}</p>
  </section>
}
