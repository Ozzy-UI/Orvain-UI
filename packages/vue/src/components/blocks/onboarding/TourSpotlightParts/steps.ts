import type { OrvainTranslate } from '@orvain/utils';
import type { TourSpotlightStep } from './types';

/** The three steps of the "What's new" tour, in the words of the active language. */
export function defaultSteps(t: OrvainTranslate): TourSpotlightStep[] {
  return [
    { key: 'intro', target: 'whatsNew', hero: 'photo', side: 'bottom', align: 'end', title: t('data.tourSpotlight.introTitle'), body: t('data.tourSpotlight.introBody'), short: t('data.tourSpotlight.introShort'), time: t('data.tourSpotlight.introTime') },
    { key: 'device', target: 'device', hero: 'devices', side: 'bottom', align: 'start', title: t('data.tourSpotlight.deviceTitle'), body: t('data.tourSpotlight.deviceBody'), act: t('data.tourSpotlight.deviceAct'), okText: t('data.tourSpotlight.deviceOk'), short: t('data.tourSpotlight.deviceShort'), time: t('data.tourSpotlight.deviceTime') },
    { key: 'copy', target: 'copy', hero: 'code', side: 'bottom', align: 'end', title: t('data.tourSpotlight.copyTitle'), body: t('data.tourSpotlight.copyBody'), act: t('data.tourSpotlight.copyAct'), okText: t('data.tourSpotlight.copyOk'), short: t('data.tourSpotlight.copyShort'), time: t('data.tourSpotlight.copyTime') },
  ];
}

/** The tint a step's picture sits on, so the card's tail reads as one shape with it. */
export const TONE: Record<string, string> = { photo: 'photo', devices: 'blue', code: 'green' };
