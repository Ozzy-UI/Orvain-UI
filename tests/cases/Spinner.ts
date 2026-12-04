/** Shared test-case titles for packages/{react,vue}/src/__tests__/Spinner.test.* (the Spinner shapes, their aliases and the deprecated progress types). */
export const spinner = {
  name: 'Spinner (shapes)',
  sizes: 'line, dots, ring, arc and stopwatch take every size and default to 16',
  line: 'line draws eight spokes, one of them the lit head',
  tone: 'a shape is brand by default and takes the text colour with tone="inherit"',
  aliases: 'the old types render a shape: spinnerV1 line, spinnerV2 dots, spinnerV3 ring with track, animatedIcon and icon stopwatch',
  arc: 'arc draws one round-capped head, and a track under it with `track`',
  ringTrack: 'ring with `track` adds the track class',
  dots: 'dots draws three dots',
  icon: 'stopwatch turns the timer glyph by default, or the swapIcon glyph',
  decorative: 'aria-hidden makes a shape decorative (no status role)',
  progressBar: 'deprecated progressBar renders the library ProgressBar, named by the label',
  progressRing: 'deprecated progressCircle / progressHybridCircle render the library ProgressRing at 48px, the hybrid with showValue',
  countUp: 'percentageIndicator counts up to its value within 700ms',
} as const;
