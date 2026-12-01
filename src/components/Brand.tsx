import { Link } from 'react-router'
import { Plus } from 'lucide-react'
export function Brand() {
  return <Link to="/" aria-label="Apoteka Una — početna" className="brand-lockup flex shrink-0 items-center gap-2.5"><span className="grid size-9 place-items-center rounded-xl bg-brand bg-brand-gradient text-brand-ink"><Plus size={23} strokeWidth={2}/></span><span className="flex flex-col"><span className="text-[19px] font-bold leading-none tracking-[.08em]">UNA<span className="font-medium tracking-normal text-brand-strong">pharm</span></span><span className="mt-1 text-[9px] font-semibold uppercase tracking-[.18em] text-muted">Online apoteka</span></span></Link>
}
