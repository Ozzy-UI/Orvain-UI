import { emojiAngry, emojiFrowning, emojiGrinningSmilingEyes, emojiNeutral, emojiSmiling } from '@orvain/assets';

/* Emoji faces by score, angry (1) → grinning (5): the website's rating faces
   (design-approved website-blocks change; Figma repeats the grinning face). */
const FACES = [emojiAngry, emojiFrowning, emojiNeutral, emojiSmiling, emojiGrinningSmilingEyes];

/** The face for a score, 1..5 (RatingBar's tray and its grid cells draw the same faces). */
export const ratingFaceFor = (value: number) => FACES[Math.min(Math.max(Math.round(value), 1), FACES.length) - 1]!;
