import { useEffect, useRef } from 'react'
import { calm, gsap } from '../lib/motion'
import { Go, Out } from '../lib/router'
import { community } from '../data/links'
import { drawPass, stamps, usePass } from '../lib/pass'
import { Arrow } from './Bits'

const story: Record<string, { to: string; line: string; cta: string }> = {
  home: { to: 'about', line: 'Now meet the people behind the curtain.', cta: 'About InteractUp' },
  about: { to: 'events', line: 'The best way to know us is to turn up.', cta: 'See the events' },
  events: { to: 'practice', line: 'Nervous? Warm up first.', cta: 'Practise now' },
  practice: { to: 'speak', line: 'The room is full. They are waiting for you.', cta: 'Walk on stage' },
  speak: { to: 'floor', line: 'You have a voice. Now try it on somebody.', cta: 'Walk into the hall' },
  floor: { to: 'circles', line: 'They listened. Now find your people.', cta: 'Meet the circles' },
  circles: { to: 'colleges', line: 'One circle can wake up a whole campus.', cta: 'Go to campus' },
  colleges: { to: 'companies', line: 'Then the real world needs a hand.', cta: 'See the real work' },
  companies: { to: 'home', line: 'Somewhere, somebody nervous is walking in.', cta: 'Back to the start' },
}
/** The velvet curtain between chapters. It opens as you scroll. */
export function Next({ page }: { page: string }) {
  const ref = useRef<HTMLElement>(null), n = story[page]
  useEffect(() => {
    if (calm) return
    const el = ref.current!, q = gsap.utils.selector(el), tl = gsap.timeline({ paused: true })
        .fromTo(q('.half'), { scaleX: 1 }, { scaleX: 0.09, duration: 1, ease: 'power2.inOut' }, 0)
        .fromTo(q('.nextin'), { scale: 0.72, y: 40 }, { scale: 1, y: 0, duration: 1, ease: 'power2.out' }, 0)
        .fromTo(q('.nextbeam'), { scaleX: 0.25, opacity: 0 }, { scaleX: 1, opacity: 1, duration: 0.7 }, 0.3)
    // read the position every frame, so late images above can never put it out of step
    let p = 0, seen = false; tl.progress(0.0001); const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting }); io.observe(el)
    const tick = (_: number, d: number) => { if (!seen) return; const b = el.getBoundingClientRect(), H = innerHeight; if (b.top > H || b.bottom < 0) return; const want = Math.min(1, Math.max(0, (H * 0.45 - b.top) / (b.height - H * 0.62))); if (Math.abs(want - p) < 0.0005) return; p += (want - p) * (1 - Math.exp(-d / 110)); tl.progress(p) }
    gsap.ticker.add(tick); return () => { gsap.ticker.remove(tick); io.disconnect(); tl.kill() }
  }, [])
  return <section ref={ref} className={`next ${calm ? 'still' : ''}`} aria-label="Next chapter"><div className="nextpin"><div className="nextbeam" aria-hidden="true" /><div className="nextin"><h2>{n.line}</h2><Go className="btn lemon" to={n.to}>{n.cta} <Arrow /></Go></div><div className="half l" aria-hidden="true" /><div className="half r" aria-hidden="true" /></div></section>
}
export function Pass() {
  const got = usePass(), all = got.length === stamps.length
  return <div className="pass" id="pass"><div><h2 data-say data-w="118">{all ? 'You found your voice.' : got.length ? 'Your stamps so far' : 'Collect five stamps'}</h2><p className="lead">{all ? 'Five stamps. Now come and do it with real people.' : 'Five small things to do around the site. Finish them all and you get a poster.'}</p>
    <div className="row"><Out className="btn dark" href={community}>Join on WhatsApp <Arrow /></Out>{all && <button className="btn lineDark" onClick={drawPass}>Save my poster</button>}</div></div>
    <ul>{stamps.map(s => { const y = got.includes(s.id); return <li key={s.id}><Go to={s.page} at={s.at} className={y ? 'y' : ''}><b>{y ? s.t : s.todo}</b></Go></li> })}</ul></div>
}
