export type AvatarVariant =
  | 'image'
  | 'imageWithBg'
  | 'memoji'
  | 'illustration'
  | 'text'
  | 'icon';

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
  /** Silhouette colour for  (Figma: #fcfcfc, #f2f2f2 on Ethan's #fcfcfc disc). */
  iconColor: string;
  /** Verified badge fill — brand blue (#3582ff) except where Figma tints it to the persona. */
  verifiedBadgeColor: string;
  /** Verified badge check colour — white except on a light badge fill. */
  verifiedCheckColor: string;
  assets: PersonaAssets;
}

interface PersonaColors {
  bg: string;
  text: string;
  icon?: string;
  badge?: string;
  check?: string;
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
    iconColor: colors.icon ?? '#fcfcfc',
    verifiedBadgeColor: colors.badge ?? '#3582ff',
    verifiedCheckColor: colors.check ?? '#ffffff',
    assets: {},
  };
}

// Initials colours are Figma's persona swatches; where the pair was under
// 4.5:1, the fill (white initials) or the text was darkened in OKLCH lightness
// only, keeping the hue: Aroura, Ryan, Theo (fill), Cara, Liam (text).
export const avatarPersonas: Record<PersonaId, Persona> = {
  khadijaAlaa:        persona('khadijaAlaa',        'Khadija Alaa',        { bg: '#fcdfe5', text: '#760619' }),
  caraBrook:          persona('caraBrook',           'Cara Brook',          { bg: '#c9dcff', text: '#0053e3' }),
  morganPhilips:      persona('morganPhilips',       'Morgan Philips',      { bg: '#ffefdf', text: '#351d00' }),
  yellenaThorne:      persona('yellenaThorne',       'Yellena Thorn',       { bg: '#fce262', text: '#685000', badge: '#fce262', check: '#070707' }),
  frierenBloodfallen: persona('frierenBloodfallen',  'Frieren Bloodfallen', { bg: '#e1e1e1', text: '#070707' }),
  arouraFlaps:        persona('arouraFlaps',          'Aroura Flaps',       { bg: '#c64d66', text: '#ffffff' }),
  noahReed:           persona('noahReed',             'Noah Reed',          { bg: '#cedfff', text: '#000f2d' }),
  ryanMills:          persona('ryanMills',            'Ryan Mills',         { bg: '#9262b7', text: '#ffffff', badge: '#9262b7' }),
  theoWright:         persona('theoWright',           'Theo Wright',        { bg: '#a5690e', text: '#ffffff' }),
  liamHawk:           persona('liamHawk',             'Liam Hawk',          { bg: '#f4fef2', text: '#118700' }),
  shimaHayes:         persona('shimaHayes',           'Shima Hayes',        { bg: '#cbfac2', text: '#070707' }),
  ethanCole:          persona('ethanCole',            'Ethan Cole',         { bg: '#fcfcfc', text: '#2a2a2a', icon: '#f2f2f2' }),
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

