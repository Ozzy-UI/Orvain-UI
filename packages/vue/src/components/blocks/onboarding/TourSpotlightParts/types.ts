import type { TourSpotlightAlign, TourSpotlightSide } from '@orvain/utils';

/** The picture of a step: the block's own photo, the devices, or a code snippet. */
export type TourHeroKind = 'photo' | 'devices' | 'code';

/** The control of the page a step points at. */
export type TourTargetName = 'whatsNew' | 'device' | 'copy';

/** One step of the tour: what it points at, its picture and its words. */
export interface TourSpotlightStep {
  key: string;
  target: TourTargetName;
  hero: TourHeroKind;
  title: string;
  body: string;
  /** Preferred side of the target; the card flips and shifts to stay inside the stage. Default `bottom`. */
  side?: TourSpotlightSide | undefined;
  align?: TourSpotlightAlign | undefined;
  /** Hands-on: what to do on the page ("Pick Phone"); the step moves on once it is done. */
  act?: string | undefined;
  /** Hands-on: what the try row says once it is done. */
  okText?: string | undefined;
  /** Hands-on: the step's name in the get-started list. */
  short?: string | undefined;
  /** Hands-on: how long the step takes ("5 sec"). */
  time?: string | undefined;
}

export type TourEndReason = 'done' | 'skip' | 'pause';
