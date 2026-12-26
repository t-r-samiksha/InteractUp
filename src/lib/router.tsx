import { createContext, useContext, type AnchorHTMLAttributes, type MouseEvent } from 'react'

// Paths on the real site, hashes in the single-file build.
const hash = !!import.meta.env.VITE_HASH
export const read = () => { const p = hash ? location.hash.slice(1).split('?')[0] : location.pathname.replace(/^\/|\/$/g, ''); return p || 'home' }
export const href = (page: string) => hash ? `#${page}` : page === 'home' ? '/' : `/${page}`
export const Nav = createContext<(page: string, anchor?: string) => void>(() => {})
export const useGo = () => useContext(Nav)
export function Go({ to, at, children, ...p }: { to: string; at?: string } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const go = useGo()
  const click = (e: MouseEvent) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); go(to, at) }
  return <a {...p} href={href(to)} onClick={click}>{children}</a>
}
export const Out = (p: AnchorHTMLAttributes<HTMLAnchorElement>) => <a target="_blank" rel="noopener noreferrer" {...p} />
