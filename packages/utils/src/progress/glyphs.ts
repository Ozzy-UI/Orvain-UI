/**
 * The gauges' vehicle (an illustration, not an icon: 64 by 44, drawn at a 2 stroke), as path
 * data. Internal to the progress blocks; the views draw it with their own <svg>. The progress
 * blocks' icons come from the icon set.
 */
export type ProgressGlyphElement = readonly [tag: 'path' | 'circle' | 'rect', attrs: Readonly<Record<string, string>>];
export interface ProgressGlyph {
  readonly viewBox: string;
  readonly elements: readonly ProgressGlyphElement[];
}

export const progressCar: ProgressGlyph = {
  viewBox: '0 0 64 44',
  elements: [['path',{d:'M17 15 L21.2 6.6 A3 3 0 0 1 23.9 5 H40.1 A3 3 0 0 1 42.8 6.6 L47 15'}],['path',{d:'M23 14 L25.6 9 H38.4 L41 14 Z'}],['rect',{x:'8',y:'15',width:'48',height:'18',rx:'6'}],['path',{d:'M14 22 H19 M45 22 H50'}],['rect',{x:'27',y:'23',width:'10',height:'5',rx:'1.5'}],['path',{d:'M13 33 V37 A2 2 0 0 0 15 39 H18 A2 2 0 0 0 20 37 V33 M44 33 V37 A2 2 0 0 0 46 39 H49 A2 2 0 0 0 51 37 V33'}]],
};
