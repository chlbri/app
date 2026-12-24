/**
 * Track metadata shared by the media player machine and page.
 *
 * `duration` is expressed in seconds. The machine uses it to arm the delayed
 * `TRACK_END` transition, while the page uses it to drive the progress bar and
 * the elapsed / total labels, so both stay in sync.
 *
 * The values are intentionally short so the auto-advance is observable while
 * browsing the machine gallery.
 */
export const TRACKS = [
  {
    title: 'Monokai Dreams',
    artist: 'The Interpreters',
    tone: 'from-[#ae81ff] via-[#fd971f] to-[#e6db74]',
    duration: 12,
  },
  {
    title: 'Guarded Loop',
    artist: 'Context Shift',
    tone: 'from-[#66d9ef] via-[#a6e22e] to-[#e6db74]',
    duration: 9,
  },
  {
    title: 'Delayed Transition',
    artist: 'After Hours',
    tone: 'from-[#ff7b9c] via-[#ae81ff] to-[#66d9ef]',
    duration: 15,
  },
  {
    title: 'Terminal State',
    artist: 'The Final Nodes',
    tone: 'from-[#fd971f] via-[#ff7b9c] to-[#ae81ff]',
    duration: 7,
  },
] as const;

/** Resolves a 1-based track index, falling back to the first track. */
export const trackAt = (index: number) => TRACKS[index - 1] ?? TRACKS[0];
