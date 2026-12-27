import { Component, useEffect, useState, type ReactNode } from 'react'

/** If a page file cannot be fetched, say so and offer another go instead of showing nothing. */
export class Safe extends Component<{ children: ReactNode }, { bad: boolean }> {
  state = { bad: false }
  static getDerivedStateFromError() { return { bad: true } }
  render() {
    if (!this.state.bad) return this.props.children
    return <main id="main" className="broken" tabIndex={-1}><h1 className="h2">This page did not load.</h1><p className="lead">The connection may have dropped. Check it and try again.</p><button className="btn coral" onClick={() => location.reload()}>Try again</button></main>
  }
}
export function Offline() {
  const [off, setOff] = useState(() => !navigator.onLine)
  useEffect(() => { const f = () => setOff(!navigator.onLine); addEventListener('online', f); addEventListener('offline', f); return () => { removeEventListener('online', f); removeEventListener('offline', f) } }, [])
  return <p className={`offnote ${off ? 'in' : ''}`} role="status">{off && 'You are offline. The pages still work. Photos, clips and the AI need a connection.'}</p>
}
