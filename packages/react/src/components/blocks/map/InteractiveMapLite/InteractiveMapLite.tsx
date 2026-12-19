import {
  forwardRef,
  useEffect,
  useMemo,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import type { LogoName } from '@orvain/assets';
import { enGeneralMap, type MapHeatPoint } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { prefersReducedMotion } from '../../../../internal/exitAnimation';
import { Logo } from '../../../Asset';
import { GeoMap } from '../../../GeoMap';
import { ChartState } from '../../../Chart/ChartState';
import { MapCallout } from '../../../MapCallout';
import { MapMarker } from '../../../MapMarker';
import { Tag } from '../../../Tag';
import { Text } from '../../../Text';
import shell from '@orvain/styles/components/blocks/map/MapShell.module.css';
import styles from '@orvain/styles/components/blocks/map/InteractiveMapLite/InteractiveMapLite.module.css';

export interface InteractiveMapLitePlace {
  key: string;
  /** The place's name ("New York"). */
  name: string;
  /** [longitude, latitude]. */
  at: [number, number];
  /** Its number: drives the heat and the marker's size. */
  value: number;
  /** How the value reads in the callout ("$212k"). Default the number. */
  display?: ReactNode;
}

/**
 * InteractiveMapLite — the free version of InteractiveMap: a header and the
 * dotted world map, warm where the values are, with a marker per place and
 * one callout that moves from place to place on its own (every few seconds)
 * and to whichever marker is hovered or focused. Under reduced motion it
 * stays on the first place until one is hovered.
 */
export interface InteractiveMapLiteProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** "Sales by city". */
  title: string;
  /** "Stripe · November so far". */
  subtitle?: string;
  /** The app the numbers come from (its tile). */
  app?: LogoName;
  places: InteractiveMapLitePlace[];
  /** Shows the Live pill. Default true. */
  live?: boolean;
  /** Milliseconds the callout stays on a place. Default 3200; 0 keeps it still. */
  interval?: number;
  /** The map's name for assistive tech. Default the title. */
  mapLabel?: string;
  /** `ready` (default), or `loading`, `empty` (also shown when `places` is empty) and `error`: the shared in-block state in the map's place, same height. */
  state?: 'ready' | 'loading' | 'empty' | 'error';
  /** The Retry pill of the `error` and `empty` states shows when this is set. */
  onRetry?: () => void;
}

export const InteractiveMapLite = forwardRef<HTMLDivElement, InteractiveMapLiteProps>(
  (
    { title, subtitle, app, places, live = true, interval = 3200, mapLabel, state = 'ready', onRetry, className, ...rest },
    ref,
  ) => {
    const t = useMessages(enGeneralMap);
    const [active, setActive] = useState(0);
    const [hovered, setHovered] = useState<string | null>(null);
    const max = Math.max(1, ...places.map((p) => p.value));
    const heat = useMemo<MapHeatPoint[]>(
      () => places.map((p) => ({ at: p.at, value: p.value })),
      [places],
    );

    useEffect(() => {
      if (!interval || hovered || places.length < 2 || prefersReducedMotion()) return;
      const id = setInterval(() => setActive((i) => (i + 1) % places.length), interval);
      return () => clearInterval(id);
    }, [interval, hovered, places.length]);

    const shown = places[Math.min(active, places.length - 1)];
    const view = state !== 'ready' ? state : places.length === 0 ? 'empty' : 'ready';

    return (
      <div ref={ref} className={clsx(shell.tray, styles.root, className)} {...rest}>
        <div className={clsx(shell.card, styles.card)}>
          <header className={clsx(shell.header, styles.header)}>
            <div className={clsx(shell.top, styles.top)}>
              {app && <Logo name={app} appearance="tile" tileSize="md" />}
              <div className={shell.titles}>
                <span className={shell.title}>{title}</span>
                {subtitle != null && <span className={clsx(shell.sub, styles.sub)}>{subtitle}</span>}
              </div>
              {live && (
                <Tag raised size="sm" className={styles.live} role="status">
                  {t('general.map.live')}
                </Tag>
              )}
            </div>
          </header>
          {view !== 'ready' ? (
            <ChartState illustration="location-filled-floor" className={styles.state} state={view} family="media" name={title} retry={!!onRetry} onRetry={onRetry} />
          ) : (
          <GeoMap appearance="dots" label={mapLabel ?? title} heat={heat} className={styles.map}>
            {places.map((p, i) => (
              <MapMarker
                key={p.key}
                at={p.at}
                label={p.name}
                radius={4 + Math.sqrt(Math.max(0, p.value) / max) * 5}
                selected={shown?.key === p.key}
                hovered={hovered === p.key}
                onHoverChange={(on) => {
                  setHovered(on ? p.key : null);
                  if (on) setActive(i);
                }}
                onClick={() => setActive(i)}
              />
            ))}
            {shown && (
              <MapCallout
                key={shown.key}
                at={shown.at}
                label={shown.name}
                placement="above"
                width="var(--orvain-map-layout-lite-callout-width)"
                className={styles.callout}
              >
                <Text as="span" size={12} weight="inherit" leading="inherit" tone="inherit" family="inherit" truncate fullTextOnHover className={styles.place}>{shown.name}</Text>
                <b className={styles.value}>{shown.display ?? shown.value.toLocaleString()}</b>
              </MapCallout>
            )}
          </GeoMap>
          )}
        </div>
      </div>
    );
  },
);
InteractiveMapLite.displayName = 'InteractiveMapLite';
