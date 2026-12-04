/* The payment and calendar apps the radio-group blocks show, by key: each one is a logo from the
   logo set (`@orvain/assets`), drawn by `Logo`. Internal to the radio blocks, not exported. */
import type { LogoName } from '@orvain/assets';

export const RADIO_MARKS: Record<string, LogoName> = {
  visa: 'card-visa',
  mastercard: 'mastercard',
  paypal: 'paypal',
  amex: 'card-amex',
  applepay: 'apple-pay',
  googlepay: 'google-pay',
  googlecalendar: 'google-calendar',
  applecalendar: 'apple',
  protoncalendar: 'proton-calendar',
};

/** The wallet's card faces: the network's card logo in the face's corner. */
export const FACE_LOGOS: Record<string, LogoName> = { visa: 'visa-wordmark', mastercard: 'card-mastercard', paypal: 'card-paypal', amex: 'card-amex' };
