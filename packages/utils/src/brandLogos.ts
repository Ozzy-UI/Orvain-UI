/**
 * Brand logo colours: the one list of the colours the demo data draws third-party brand logos with
 * (the command menu app tiles, the navbar integrations panel). These are the brands' own colours, so
 * they stay literal here and nowhere else: a block takes a brand's colour from this map by name, and the
 * same brand is the same entry wherever it is drawn.
 *
 * - `color`: the brand's solid colour (a tile fill, the end of its gradient, or its glyph on a white tile).
 * - `from`: the light end of the brand's tile gradient, when it has one.
 * - `glyph`: the glyph colour on the tile, when the brand's glyph is not white.
 * - `dark`: the brand is near black, so its tile needs a ring on a dark surface.
 */
export interface BrandLogo {
  color: string;
  from?: string;
  glyph?: string;
  dark?: boolean;
}

export const BRAND_LOGOS = {
  react: { color: '#087ea4' },
  figma: { color: '#e8461d' },
  tailwind: { color: '#0b8fb3' },
  framer: { color: '#0055ff' },
  github: { color: '#181717', dark: true },
  gitlab: { color: '#d1381c' },
  npm: { color: '#cb3837' },
  slack: { color: '#4a154b', dark: true },
  notion: { color: '#191919', dark: true },
  discord: { color: '#5865f2', from: '#7983f5' },
  stripe: { color: '#635bff', from: '#8a84ff' },
  shopify: { color: '#4f7f1d' },
  vscode: { color: '#0065a9' },
  webflow: { color: '#146ef5', from: '#3a86f7' },
  sketch: { color: '#c27400' },
  dropbox: { color: '#0061ff', from: '#3d8bff' },
  linear: { color: '#5e6ad2', from: '#7d87e8' },
  googledrive: { color: '#1a73e8' },
  zoom: { color: '#0b5cff', from: '#4b8bff' },
  gmail: { color: '#ea4335' },
  googlecalendar: { color: '#1a73e8' },
  asana: { color: '#f06a6a' },
  jira: { color: '#0052cc', from: '#2f7bf0' },
  miro: { color: '#ffd02f', from: '#ffe066', glyph: '#050038' },
  loom: { color: '#625df5', from: '#7f7bff' },
  hubspot: { color: '#ff5c35' },
  trello: { color: '#0c66e4', from: '#2b84f0' },
  /* Payment-method card faces (the radio blocks' wallet stack): the card colour, or the ink of a white face. */
  visa: { color: '#1a3bd1' },
  paypal: { color: '#003087' },
  amex: { color: '#1f72cd' },
} as const satisfies Record<string, BrandLogo>;

export type BrandName = keyof typeof BRAND_LOGOS;
