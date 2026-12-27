import { Arrow, Page } from '../components/Bits'
import { Go } from '../lib/router'
import { media } from '../data/links'
import { Month, ThenNow } from '../components/Progress'
import { Pass } from '../components/Next'

export default function Practice() {
  return <Page label="Practice">
    <section className="band wine practhero"><h1 className="h1" data-say data-w="118">Get it wrong here first.</h1><p className="lead">Two places to practise, any time, with nobody judging. No account needed.</p>
      <div className="two2"><Go to="speak" className="pcard"><img src={media('still/hall-wide.webp')} alt="" width="960" height="540" /><div><h2>Speak alone</h2><p>A surprise topic, 30 seconds and an audience that reacts to your voice. You get a score and tips.</p><em>Take the stage <Arrow /></em></div></Go>
        <Go to="floor" className="pcard"><img src={media('still/floor-wide.webp')} alt="" width="960" height="540" /><div><h2>Speak with others</h2><p>Five AI characters. Have a chat, a debate, a group discussion or a mock interview, or tell a story together.</p><em>Walk into the Open Floor <Arrow /></em></div></Go></div></section>
    <section className="band pink" id="progress"><h2 className="h2" data-say>My progress</h2><p className="lead">Kept on this device only.</p><div className="progrid"><ThenNow /><Month /></div></section>
    <Pass />
  </Page>
}
