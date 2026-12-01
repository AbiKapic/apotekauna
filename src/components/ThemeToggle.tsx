import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'
export function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark')
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    try { localStorage.setItem('una-theme', dark ? 'dark' : 'light') } catch {}
  }, [dark])
  return <button type="button" aria-label={dark ? 'Uključi svijetlu temu' : 'Uključi tamnu temu'} aria-pressed={dark} onClick={() => setDark(!dark)} className="theme-toggle fixed bottom-5 right-5 z-40 flex min-h-11 items-center gap-2 rounded-full border border-border bg-background bg-panel-gradient px-4 py-3 text-xs shadow-lg">{dark ? <Sun size={17}/> : <Moon size={17}/>}<span>{dark ? 'Svijetla tema' : 'Tamna tema'}</span></button>
}
