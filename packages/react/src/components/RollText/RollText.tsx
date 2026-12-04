import type { CSSProperties } from 'react';
import { ROLL_TEXT_MARK } from '@orvain/utils';
import { RollTextFigure } from './RollTextFigure';

/** `roll` (default): the whole value rolls up when it changes, never on mount.
 *  `settle`: the words settle in from 6px below and fade in, on mount and on
 *  every change (prices, labels and lines that swap in place).
 *  `digits`: an odometer, each digit a 0 to 9 strip that slides to its value.
 *  `chars`: only the characters that changed roll in. */
export type RollTextLook = 'roll' | 'settle' | 'digits' | 'chars';

/** Which way a change travels. `auto` (default): down when the number got smaller, else up. */
export type RollTextDirection = 'auto' | 'up' | 'down';

export interface RollTextProps {
  /** The figure or label to show. A change replays the roll. */
  value: number | string;
  /** Default `roll`. */
  look?: RollTextLook | undefined;
  /** `roll` and `chars`: which way a change travels. Default `auto`. */
  direction?: RollTextDirection | undefined;
  /** A translated sentence with `ROLL_TEXT_MARK` where the figure goes ("Showing \u0001 results"). */
  sentence?: string | undefined;
  /** With `sentence`: the figure is bold. */
  strong?: boolean | undefined;
  /** `digits` and `chars`: what screen readers read instead of the figure. */
  label?: string | undefined;
  /** `digits` and `chars`: no copy for screen readers (the owner announces it another way). */
  decorative?: boolean | undefined;
  /** `digits`: a quicker roll for small figures. */
  quick?: boolean | undefined;
  /** `digits`: jump to the value without sliding. */
  instant?: boolean | undefined;
  /** `digits`: roll up from zero when it first shows too. */
  rollOnMount?: boolean | undefined;
  className?: string | undefined;
  style?: CSSProperties | undefined;
}

/**
 * RollText — a short figure or label that rolls into place when its value
 * changes. It is inline text: the colour, size and weight come from where it
 * sits. Looks: `roll` (the whole value, never on mount), `settle` (settles in
 * from 6px below, also on mount), `digits` (an odometer) and `chars` (only the
 * changed characters). Give it a `sentence` to roll a number inside a line.
 * Blocks tune the feel with the --orvain-roll-text-* variables on className.
 */
export function RollText({
  value,
  look = 'roll',
  direction = 'auto',
  sentence,
  strong,
  label,
  decorative,
  quick,
  instant,
  rollOnMount,
  className,
  style,
}: RollTextProps) {
  const figure = (
    <RollTextFigure value={value} look={look} direction={direction} label={label} decorative={decorative} quick={quick} instant={instant} rollOnMount={rollOnMount} className={className} style={style} />
  );
  if (sentence === undefined) return figure;
  const [before, after = ''] = sentence.split(ROLL_TEXT_MARK);
  return (
    <>
      {before}
      {strong ? <b>{figure}</b> : figure}
      {after}
    </>
  );
}
