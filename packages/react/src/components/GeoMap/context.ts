import { createContext, useContext } from 'react';
import type { GeoMapAppearance, GeoMapCamera } from '@orvain/utils';

export interface GeoMapContextValue {
  camera: GeoMapCamera;
  appearance: GeoMapAppearance;
  /** `ink` on the globe, `light` everywhere else. */
  surface: 'ink' | 'light';
  /** Bumps whenever the view or size changes. */
  version: number;
  width: number;
  height: number;
  /** The map's root element, for parts that measure against it. */
  root: HTMLDivElement | null;
}

export const GeoMapContext = createContext<GeoMapContextValue | null>(null);

/** The GeoMap a part sits on. Map parts render nothing outside one. */
export function useGeoMap(): GeoMapContextValue | null {
  return useContext(GeoMapContext);
}
