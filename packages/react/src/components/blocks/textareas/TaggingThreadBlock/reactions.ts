import { emojiFrowning, emojiGrinningSmilingEyes, emojiRedHeart, emojiSlightlySmiling, type AssetDefinition } from '@orvain/assets';

/** The four reactions, drawn with the design system's emoji. */
export const REACTIONS: { id: string; asset: AssetDefinition; label: 'rxLove' | 'rxHaha' | 'rxNice' | 'rxSad' }[] = [
  { id: 'heart', asset: emojiRedHeart, label: 'rxLove' },
  { id: 'grin', asset: emojiGrinningSmilingEyes, label: 'rxHaha' },
  { id: 'smile', asset: emojiSlightlySmiling, label: 'rxNice' },
  { id: 'sad', asset: emojiFrowning, label: 'rxSad' },
];
