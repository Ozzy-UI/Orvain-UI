import { emojiFrowning, emojiGrinningSmilingEyes, emojiRedHeart, emojiSlightlySmiling } from '@orvain/assets';

/** The four reactions, drawn with the design system's emoji. */
export const REACTIONS = [
  { id: 'heart', asset: emojiRedHeart, label: 'rxLove' },
  { id: 'grin', asset: emojiGrinningSmilingEyes, label: 'rxHaha' },
  { id: 'smile', asset: emojiSlightlySmiling, label: 'rxNice' },
  { id: 'sad', asset: emojiFrowning, label: 'rxSad' },
] as const;

