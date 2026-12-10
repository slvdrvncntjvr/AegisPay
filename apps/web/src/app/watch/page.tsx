import type { Metadata } from 'next';
import { SiteFooter, SiteHeader } from '../../components/site-chrome';
import { Icon } from '../../components/visual';
import { recordingChapters } from '../../lib/finals-recording';

const recording = '/media/aegispay-finals.mp4';

export const metadata: Metadata = {
  title: 'QuickSignal purchase walkthrough · AegisPay',
  description: 'Follow a recorded Testnet API purchase, from the spending limit to a separately signed merchant payout. Includes English captions and a transcript.',
};

export default function WatchPage() {
  return <>
    <SiteHeader page="watch" />
    <main className="watch-page wrap" id="main" tabIndex={-1}>
      <header className="watch-heading">
        <div><p className="eyebrow">Purchase walkthrough</p><h1>QuickSignal purchase and payout</h1></div>
        <p className="watch-duration">1 min 53 sec <span>·</span> English captions</p>
      </header>
      <p id="video-context">On 14 November, Gemini paid 0.03 Testnet XLM for a fictional dependency report. The merchant signed a separate claim. The earlier 7 November integration shows how Noir and Velo handled an authorization.</p>
      <video controls playsInline preload="metadata" aria-label="QuickSignal purchase walkthrough" aria-describedby="video-context" poster="/media/aegispay-finals-poster.jpg" src={recording}>
        <track kind="captions" src="/media/aegispay-finals.en.vtt" srcLang="en" label="English" />
      </video>
      <nav className="watch-links" aria-label="Recording resources">
        <a href="/#use-case">Read the purchase record<Icon name="arrow" /></a>
        <a href="#transcript-00-31">Purchase transcript (0:31)<Icon name="arrow" /></a>
        <a href={recording} download>Download the MP4<Icon name="arrow" /></a>
      </nav>
      <details className="watch-transcript">
        <summary>Read the transcript</summary>
        {recordingChapters.map(chapter => <section key={chapter.title} id={'transcript-' + chapter.cues[0].start.slice(3, 8).replace(':', '-')} tabIndex={-1}>
          <h2><span>{chapter.cues[0].start.slice(3, 8).replace(/^0/, '')}</span> {chapter.title}</h2>
          <p>{chapter.cues.map(cue => cue.text).join(' ')}</p>
        </section>)}
      </details>
    </main>
    <SiteFooter />
  </>;
}
