import { Arrow, Page } from '../components/Bits'
import { Museum } from '../components/Museum'
import { Go, Out } from '../lib/router'
import { byId, events } from '../data/circles'
import { wa } from '../data/links'

export default function Events() {
  return <Page label="Events">
    <section className="band lemonbg eventshero"><h1 className="h1" data-say data-w="118">Come to one. See how it feels.</h1><p className="lead">You do not need to be a member, or a good speaker. Pick something, ask for the next date and turn up.</p><div className="row"><Go className="btn dark" to="events" at="wall">See past events <Arrow /></Go><Go className="btn lineDark" to="circles" at="match">Find a group to stay in</Go></div></section>
    <section className="band white" id="join"><h2 className="h2" data-say>What you can come to</h2>
      <p className="lead">InteractUp shares dates on WhatsApp, so ask for the next one before you plan around it.</p>
      <ul className="evlist">{events.map(e => { const c = e.run ? byId(e.run) : null; return <li key={e.id} id={`e-${e.id}`}><div><h3>{e.title}</h3><p>{e.text}</p>{c && <p className="run">Run by <Go to="circles" at="ring">{c.name}</Go></p>}</div>
        <dl><div><dt>For</dt><dd>{e.who}</dd></div><div><dt>When</dt><dd>{e.when}</dd></div><div><dt>Cost</dt><dd>Free</dd></div></dl>
        <div className="evgo"><Out className="btn dark" href={wa(`Hi InteractUp! When is the next one: ${e.title}? I would like to come.`)}>Ask for the next date</Out>{e.form && <Out className="link" href={e.form}>Sign up on a Google Form</Out>}</div></li> })}</ul></section>
    <Museum />
  </Page>
}
