import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { ArrowLeft, ArrowRight, ArrowUpRight, Leaf, Pause, Play } from 'lucide-react'
import { nextSlide, type HeroSlide } from '../lib/hero-slides'
const INTERVAL = 6500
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
  return <section className="hero-carousel relative isolate h-[360px] overflow-hidden rounded-3xl border border-border bg-brand-wash sm:h-[390px] md:h-[440px]" role="region" aria-roledescription="karusel" aria-label="Izdvojena ponuda" tabIndex={0}
    onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
    onFocusCapture={() => setPaused(true)}
    onKeyDown={event => { if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); select(nextSlide(active, event.key === 'ArrowRight' ? 1 : -1, slides.length)) } }}
    onTouchStart={event => { const point = event.touches[0]; touch.current = { x: point.clientX, y: point.clientY } }}
    onTouchCancel={() => { touch.current = null }}
    onTouchEnd={event => { if (!touch.current) return; const point = event.changedTouches[0]; const dx = point.clientX - touch.current.x; const dy = point.clientY - touch.current.y; touch.current = null; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) select(nextSlide(active, dx < 0 ? 1 : -1, slides.length)) }}>
    {slides.map((slide, number) => <div key={slide.id} className={'hero-carousel-slide absolute inset-0 ' + (active === number ? 'is-active' : '')} role="group" aria-roledescription="slajd" aria-label={(number + 1) + ' od ' + slides.length} aria-hidden={active !== number} inert={active !== number}>
      {failed.includes(slide.id) ? <div className="grid h-full place-items-center text-brand-strong"><Leaf size={68} strokeWidth={1}/></div> : <img src={slide.image} alt={slide.alt} className="h-full w-full object-cover" loading={number === 0 ? 'eager' : 'lazy'} fetchPriority={number === 0 ? 'high' : 'auto'} decoding="async" draggable={false} onError={() => setFailed(previous => previous.includes(slide.id) ? previous : [...previous, slide.id])}/>}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-black/5 to-transparent"/>
      <div className={`absolute inset-x-0 px-6 text-white sm:px-7 ${slides.length > 1 ? "bottom-20" : "bottom-5"}`}><p className="text-[21px] font-semibold leading-tight tracking-[-.02em] sm:text-2xl">{slide.title}</p><p className="mt-2 max-w-sm text-[13px] leading-5 text-white/90">{slide.description}</p><Link to={slide.href} className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline-offset-4 hover:underline">{slide.linkLabel}<ArrowUpRight size={16}/></Link></div>
    </div>)}
    {slides.length > 1 && <div className="absolute right-4 top-4 z-10 flex items-center rounded-full border border-white/20 bg-black/35 px-1 text-white backdrop-blur-md">{slides.map((slide, number) => <button key={slide.id} type="button" className="carousel-control" aria-label={'Prikaži slajd ' + (number + 1) + ': ' + slide.title} aria-current={active === number ? 'true' : undefined} onClick={() => select(number)}><span className={'carousel-dot ' + (active === number ? 'is-active' : '')}/></button>)}</div>}
    {slides.length > 1 && <div className="absolute inset-x-4 bottom-4 z-10 flex items-center justify-between gap-2 rounded-2xl border border-white/20 bg-black/35 px-2 py-1.5 text-white backdrop-blur-md">
      <div className="flex items-center gap-0.5"><button type="button" className="carousel-control" aria-label="Prethodni slajd" onClick={() => select(nextSlide(active, -1, slides.length))}><ArrowLeft size={17}/></button><span aria-hidden="true" className="w-12 text-center text-[11px] font-medium tabular-nums">{String(active + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}</span><button type="button" className="carousel-control" aria-label="Sljedeći slajd" onClick={() => select(nextSlide(active, 1, slides.length))}><ArrowRight size={17}/></button></div>
      
      {!reduced && <button type="button" className="carousel-control" aria-label={paused ? 'Pokreni automatsku izmjenu' : 'Pauziraj automatsku izmjenu'} onPointerDown={() => { rotationIntent.current = !paused }} onPointerCancel={() => { rotationIntent.current = null }} onClick={() => { setPaused(rotationIntent.current ?? !paused); rotationIntent.current = null }}>{paused ? <Play size={16}/> : <Pause size={16}/>}</button>}
    </div>}
    <p className="sr-only" aria-live={paused || reduced ? 'polite' : 'off'} aria-atomic="true">{slides[active].title} · {active + 1} od {slides.length}</p>
  </section>
}
