import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'
export function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark')
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    try { localStorage.setItem('una-theme', dark ? 'dark' : 'light') } catch {}
  }, [dark])
  const label = dark ? 'Uključi svijetlu temu' : 'Uključi tamnu temu'
  return <button type="button" title={label} aria-label={label} aria-pressed={dark} onClick={() => setDark(!dark)} className="theme-toggle grid size-11 shrink-0 place-items-center rounded-xl border border-border bg-surface text-muted transition-colors hover:bg-brand-soft hover:text-foreground">{dark ? <Sun size={18}/> : <Moon size={18}/>}</button>
}
