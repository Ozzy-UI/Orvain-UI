import { inject, shallowRef, type ComputedRef, type InjectionKey, type ShallowRef } from 'vue';
import type { GeoMapAppearance, GeoMapCamera, GeoMapFitOptions, GeoMapView } from '@orvain/utils';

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

export interface GeoMapHandle {
  camera: GeoMapCamera | null;
  /** Frames these points (lon/lat, or plan units). */
  fit(points: [number, number][], options?: GeoMapFitOptions & { ms?: number }): void;
  flyTo(view: Partial<GeoMapView>, ms?: number): void;
  zoomIn(): void;
  zoomOut(): void;
  /** Back to the starting view. */
  home(ms?: number): void;
}

export const geoMapKey: InjectionKey<ComputedRef<GeoMapContextValue | null>> = Symbol('orvain-geomap');

/** The GeoMap a part sits on (a computed that is null outside one). Map parts render nothing outside one. */
export function useGeoMap(): ComputedRef<GeoMapContextValue | null> | null {
  return inject(geoMapKey, null);
}

/** For blocks: the GeoMap handle as a ref, and a template-ref setter for it. */
export function useGeoMapHandle(): readonly [ShallowRef<GeoMapHandle | null>, (h: unknown) => void] {
  const handle = shallowRef<GeoMapHandle | null>(null);
  const set = (h: unknown) => {
    handle.value = (h as GeoMapHandle | null) ?? null;
  };
  return [handle, set] as const;
}
