import type { Metadata } from 'next';
import { Icon, Mark } from '../../components/visual';
import { recordingChapters } from '../../lib/finals-recording';

const recording = '/media/aegispay-finals.mp4';

export const metadata: Metadata = {
  title: 'AegisPay — Finals video',
  description: 'Watch Gemini’s verified 0.03 Testnet XLM purchase and the separate merchant payout in the 1:53 AegisPay Finals recording.',
};

export default function WatchPage() {
  return <>
    <a className="skip-link" href="#main">Skip to video</a>
    <header className="site-header wrap">
      <a className="brand" href="/" aria-label="AegisPay home"><Mark />AegisPay<span className="brand-period">.</span></a>
      <nav aria-label="Main navigation"><a className="nav-story" href="/#use-case">Purchase record</a><a className="nav-login" href="https://aegispay-finals-app.onrender.com/login">Operator sign-in<Icon name="external" /></a></nav>
    </header>
    <main className="watch-page wrap" id="main" tabIndex={-1}>
      <p className="purchase-date">Finals video · 1:53 · English captions</p>
      <h1>QuickSignal purchase and payout</h1>
      <p id="video-context">On 14 November, Gemini paid 0.03 Testnet XLM for a fictional report. The merchant signed a separate claim. The earlier 7 November integration shows how Noir and Velo handled the authorization.</p>
      <video controls playsInline preload="metadata" aria-label="AegisPay Finals recording" aria-describedby="video-context" poster="/media/aegispay-finals-poster.jpg" src={recording}>
        <track kind="captions" src="/media/aegispay-finals.en.vtt" srcLang="en" label="English" />
      </video>
      <details className="watch-transcript">
        <summary>Read the transcript</summary>
        {recordingChapters.map(chapter => <section key={chapter.title}>
          <h2><span>{chapter.cues[0].start.slice(3, 8).replace(/^0/, '')}</span> {chapter.title}</h2>
          <p>{chapter.cues.map(cue => cue.text).join(' ')}</p>
        </section>)}
      </details>
      <nav className="watch-links" aria-label="Recording resources">
        <a href={recording} download>Download the MP4<Icon name="arrow" /></a>
        <a href="/#use-case">Read the purchase record<Icon name="arrow" /></a>
        <a href="/#proof">Inspect the 7 November integration<Icon name="arrow" /></a>
      </nav>
    </main>
  </>;
}
