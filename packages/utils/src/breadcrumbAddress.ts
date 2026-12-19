/**
 * What a folder of the address demo holds, for the second line of its row. The folders it
 * holds come from the demo tree (`BcAddressRow.folders`); the files of a folder with no
 * folders in it are listed here. A name that is in neither is a page.
 */
const BC_ADDRESS_FILES: Readonly<Record<string, number>> = {
  lib: 3,
  styles: 5,
  navbars: 4,
  pagination: 2,
  tabs: 3,
  breadcrumbs: 6,
  inputs: 7,
  selects: 4,
  switches: 1,
  ui: 12,
  layout: 3,
  'getting-started': 2,
  images: 18,
  fonts: 4,
  overlays: 5,
  feedback: 3,
};

export type BcAddressInside =
  | { kind: 'folders'; n: number }
  | { kind: 'files'; n: number }
  | { kind: 'page' };

/** The line under a folder row: how many folders it holds, else how many files, else "page". */
export function bcAddressInside(row: { name: string; folders: number | null }): BcAddressInside {
  if (row.folders !== null) return { kind: 'folders', n: row.folders };
  const files = BC_ADDRESS_FILES[row.name];
  return files === undefined ? { kind: 'page' } : { kind: 'files', n: files };
}
