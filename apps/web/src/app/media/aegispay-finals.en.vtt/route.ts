import { recordingChapters } from '../../../lib/finals-recording';

export const dynamic = 'force-static';

export function GET() {
  // Leave the film's open captions visible at the bottom when this track is on.
  const cues = recordingChapters.flatMap(chapter => chapter.cues.map(cue =>
    `${cue.start} --> ${cue.end} line:5%\n${cue.text}`,
  ));
  return new Response(`WEBVTT\n\n${cues.join('\n\n')}\n`, {
    headers: { 'Content-Type': 'text/vtt; charset=utf-8' },
  });
}
