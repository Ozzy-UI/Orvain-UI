export type AvatarVariant =
  | 'image'
  | 'imageWithBg'
  | 'memoji'
  | 'illustration'
  | 'text'
  | 'icon'
  | 'soft';

export type PersonaId =
  | 'khadijaAlaa'
  | 'caraBrook'
  | 'morganPhilips'
  | 'yellenaThorne'
  | 'frierenBloodfallen'
  | 'arouraFlaps'
  | 'noahReed'
  | 'ryanMills'
  | 'theoWright'
  | 'liamHawk'
  | 'shimaHayes'
  | 'ethanCole';

/** Images for one persona. The package ships none (they are sample content, kept
 *  in the Storybook apps); register your own with `registerAvatarPersonaAssets`. */
export interface PersonaAssets {
  photo?: string;
  memoji?: string;
  illustration?: string;
  /** Transparent cut-out of the persona on the avatar's persona colour, used
   *  by `variant="imageWithBg"` (Figma "Image Style + Bg Style = Yes").
   *  Falls back to `photo` (opaque backdrop) if ever unset.
   */
  cutout?: string;
}

export interface Persona {
  id: PersonaId;
  name: string;
  initials: string;
  /** Disc fill behind every non-photo style (Figma persona "Background"). */
  bgColor: string;
  /** Initials colour for . */
  textColor: string;
  /** Silhouette colour for  (Figma: near white, a touch greyer on Ethan's white disc). */
  iconColor: string;
  /** Verified badge fill: always the brand blue token, for every person. */
  verifiedBadgeColor: string;
  /** Verified badge check colour: the brand's on-solid ink (white). */
  verifiedCheckColor: string;
  assets: PersonaAssets;
}

interface PersonaColors {
  bg: string;
  text: string;
  icon?: string;
}

function persona(
  id: PersonaId,
  name: string,
  colors: PersonaColors,
): Persona {
  const parts = name.split(' ');
  const initials = ((parts[0]?.[0] ?? '') + (parts[parts.length - 1]?.[0] ?? '')).toUpperCase();
  return {
    id,
    name,
    initials,
    bgColor: colors.bg,
    textColor: colors.text,
    iconColor: colors.icon ?? 'var(--orvain-color-primitive-zinc-0)',
    verifiedBadgeColor: 'var(--orvain-color-brand-surface-default)',
    verifiedCheckColor: 'var(--orvain-color-brand-content-on-solid)',
    assets: {},
  };
}

// Initials colours are Figma's persona swatches; where the pair was under
// 4.5:1, the fill (white initials) or the text was darkened in OKLCH lightness
// only, keeping the hue: Aroura, Ryan, Theo (fill), Cara, Liam (text); the colours are primitive palette tokens.
export const avatarPersonas: Record<PersonaId, Persona> = {
  khadijaAlaa:        persona('khadijaAlaa',        'Khadija Alaa',        { bg: 'var(--orvain-color-primitive-red-200)', text: 'var(--orvain-color-primitive-red-900)' }),
  caraBrook:          persona('caraBrook',           'Cara Brook',          { bg: 'var(--orvain-color-primitive-blue-100)', text: 'var(--orvain-color-primitive-blue-800)' }),
  morganPhilips:      persona('morganPhilips',       'Morgan Philips',      { bg: 'var(--orvain-color-primitive-orange-200)', text: 'var(--orvain-color-primitive-orange-950)' }),
  yellenaThorne:      persona('yellenaThorne',       'Yellena Thorn',       { bg: 'var(--orvain-color-primitive-yellow-500)', text: 'var(--orvain-color-primitive-yellow-900)' }),
  frierenBloodfallen: persona('frierenBloodfallen',  'Frieren Bloodfallen', { bg: 'var(--orvain-color-primitive-zinc-200)', text: 'var(--orvain-color-primitive-zinc-950)' }),
  arouraFlaps:        persona('arouraFlaps',          'Aroura Flaps',       { bg: 'var(--orvain-color-primitive-red-700)', text: 'var(--orvain-color-primitive-zinc-0)' }),
  noahReed:           persona('noahReed',             'Noah Reed',          { bg: 'var(--orvain-color-primitive-blue-50)', text: 'var(--orvain-color-primitive-blue-950)' }),
  ryanMills:          persona('ryanMills',            'Ryan Mills',         { bg: 'var(--orvain-color-primitive-purple-600)', text: 'var(--orvain-color-primitive-zinc-0)' }),
  theoWright:         persona('theoWright',           'Theo Wright',        { bg: 'var(--orvain-color-primitive-orange-900)', text: 'var(--orvain-color-primitive-zinc-0)' }),
  liamHawk:           persona('liamHawk',             'Liam Hawk',          { bg: 'var(--orvain-color-primitive-green-50)', text: 'var(--orvain-color-primitive-green-900)' }),
  shimaHayes:         persona('shimaHayes',           'Shima Hayes',        { bg: 'var(--orvain-color-primitive-green-300)', text: 'var(--orvain-color-primitive-zinc-950)' }),
  ethanCole:          persona('ethanCole',            'Ethan Cole',         { bg: 'var(--orvain-color-primitive-zinc-0)', text: 'var(--orvain-color-primitive-zinc-800)', icon: 'var(--orvain-color-primitive-zinc-100)' }),
} as const;

export const avatarPersonasList: Persona[] = Object.values(avatarPersonas);

/**
 * Registers images for the built-in personas (photo, memoji, illustration,
 * cut-out). The package itself ships no persona images, so until this is
 * called a `persona` avatar shows its colours, name and initials but no
 * picture (image styles render the empty persona disc). Call once at start-up,
 * before rendering; later calls merge into what is already registered.
 *
 * @example registerAvatarPersonaAssets({ ethanCole: { photo: '/img/ethan.png' } });
 */
export function registerAvatarPersonaAssets(
  assets: Partial<Record<PersonaId, PersonaAssets>>,
): void {
  for (const id of Object.keys(assets) as PersonaId[]) {
    const persona = avatarPersonas[id];
    const next = assets[id];
    if (persona && next) Object.assign(persona.assets, next);
  }
}

export function getPersonaAsset(personaId: PersonaId, variant: AvatarVariant): string | undefined {
  const p = avatarPersonas[personaId];
  if (!p) return undefined;
  switch (variant) {
    case 'image':
    case 'soft':
      return p.assets.photo;
    case 'imageWithBg':
      // Transparent cut-out on the persona colour; falls back to the
      // opaque photo if a persona's cut-out asset is ever unset.
      return p.assets.cutout ?? p.assets.photo;
    case 'memoji':
      return p.assets.memoji;
    case 'illustration':
      return p.assets.illustration;
    default:
      return undefined;
  }
}

