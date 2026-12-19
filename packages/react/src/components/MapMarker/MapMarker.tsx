import { forwardRef, useEffect, useRef, useState, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { mapKeepInside } from '@orvain/utils';
import { useIsomorphicLayoutEffect } from '../../internal/useIsomorphicLayoutEffect';
import { iconCheck, iconHome, iconStore, type IconDefinition, iconMapBike } from '@orvain/icons';
import { IconBase } from '../Icon/IconBase';
import { useGeoMap } from '../GeoMap/context';
import { Avatar } from '../Avatar';
import styles from '@orvain/styles/components/MapMarker/MapMarker.module.css';

/** `dot` a place sized by value · `puck` a courier · `avatar` the person you follow ·
 *  `place` a tile that takes a check · `pin` the destination · `hub` a warehouse. */
export type MapMarkerAppearance = 'dot' | 'puck' | 'avatar' | 'place' | 'pin' | 'hub';
/** `avatar`: the ring's colour (`wait` running late, `done` arrived). `place`: `ink` for the dark tile. */
export type MapMarkerTone = 'default' | 'wait' | 'done' | 'ink';

export interface MapMarkerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onClick' | 'children'> {
  /** Where it sits: lon/lat on a world map, plan units on an area or plan. */
  at: [number, number];
  /** Default `dot`. */
  appearance?: MapMarkerAppearance | undefined;
  /** Its name: the button's accessible name, and the label it shows. */
  label: string;
  /** `dot`: the figure under the name ("$212k"). */
  value?: ReactNode;
  /** `dot`: the halo's radius in px (size it by value). Default 5. */
  radius?: number | undefined;
  /** `dot`, `hub`, `puck`: shows the label. */
  labelled?: boolean | undefined;
  /** `dot`: labels step back (something else is selected); hover still shows it. */
  quiet?: boolean | undefined;
  selected?: boolean | undefined;
  /** Lit from outside (its row is hovered). */
  hovered?: boolean | undefined;
  /** `dot`: a figure that fades in beside it and out again ("+$84"). A new value shows again. */
  flash?: string | null | undefined;
  /** Changes with every new flash, so the same text shows again. */
  flashKey?: string | number | undefined;
  /** `puck`: on a delivery (ink). */
  busy?: boolean | undefined;
  /** `puck`: the larger ink puck of another tracked order. */
  strong?: boolean | undefined;
  /** `place`, `pin`: reached (the icon turns into a check). */
  reached?: boolean | undefined;
  tone?: MapMarkerTone | undefined;
  /** `avatar`: the trip so far, 0 to 1, as a ring. */
  progress?: number | undefined;
  /** `avatar`: a photo, else `initials`. */
  src?: string | undefined;
  initials?: string | undefined;
  /** `avatar`: the chip above (the minutes, "4 min"). */
  chip?: ReactNode;
  /** `place`: its icon. `puck`: its glyph. Default a store and a bike. */
  icon?: IconDefinition | undefined;
  /** `pin`: the tag's second part (the address). */
  detail?: ReactNode;
  /** `pin`: puts the tag under the pin (near the right edge). */
  flip?: boolean | undefined;
  /** Hidden without leaving its place (it would cover something). */
  hidden?: boolean | undefined;
  /** Makes it a button (select it, open its callout). */
  onClick?: () => void;
  onHoverChange?: (hovered: boolean) => void;
}

const FLASH_MS = 1500;

/**
 * MapMarker — a point on a GeoMap. It sits on its place and keeps its screen
 * size while the map moves; on the far side of the globe it fades out.
 * `dot` is a crisp core in a quiet halo sized by value with a label on a
 * hairline stem; the delivery looks are `puck`, `avatar`, `place` and `pin`.
 */
export const MapMarker = forwardRef<HTMLDivElement, MapMarkerProps>(
  (
    {
      at,
      appearance = 'dot',
      label,
      value,
      radius = 5,
      labelled,
      quiet,
      selected,
      hovered,
      flash,
      flashKey,
      busy,
      strong,
      reached,
      tone = 'default',
      progress,
      src,
      initials,
      chip,
      icon,
      detail,
      flip,
      hidden,
      onClick,
      onHoverChange,
      className,
      style,
      ...rest
    },
    ref,
  ) => {
    const map = useGeoMap();
    const own = useRef<HTMLDivElement | null>(null);
    // a label near the frame's edge slides inward, clear of the controls
    useIsomorphicLayoutEffect(() => {
      if (map?.root && own.current) mapKeepInside(own.current.querySelectorAll<HTMLElement>('[data-map-edge]'), map.root, 8, map.camera.inset);
    });
    const p = map?.camera.project(at) ?? null;
    const off = !p || p[0] < -40 || p[1] < -40 || p[0] > (map?.width ?? 0) + 40 || p[1] > (map?.height ?? 0) + 40;
    const [flashOn, setFlashOn] = useState(false);
    const flashTimer = useRef<ReturnType<typeof setTimeout>>();
    const flashId = flash ? `${flash}\u0000${flashKey ?? ''}` : null;
    const lastFlash = useRef<string | null>(flashId);
    useEffect(() => {
      if (!flashId || flashId === lastFlash.current) {
        lastFlash.current = flashId;
        return;
      }
      lastFlash.current = flashId;
      setFlashOn(true);
      clearTimeout(flashTimer.current);
      flashTimer.current = setTimeout(() => setFlashOn(false), FLASH_MS);
    }, [flashId]);
    useEffect(() => () => clearTimeout(flashTimer.current), []);
    if (!map) return null;
    const hover = onHoverChange
      ? {
          onPointerEnter: () => onHoverChange(true),
          onPointerLeave: () => onHoverChange(false),
          onFocus: () => onHoverChange(true),
          onBlur: () => onHoverChange(false),
        }
      : {};
    const button = (cls: string, children?: ReactNode) =>
      onClick ? (
        <button
          type="button"
          className={cls}
          aria-label={label}
          aria-pressed={selected}
          onClick={(e) => {
            e.stopPropagation();
            onClick();
          }}
          {...hover}
        >
          {children}
        </button>
      ) : null;
    const C = 2 * Math.PI * 18.5;
    return (
      <div
        ref={(n) => {
          own.current = n;
          if (typeof ref === 'function') ref(n);
          else if (ref) ref.current = n;
        }}
        className={clsx(styles.root, className)}
        style={{ ...style, transform: p ? `translate3d(${p[0].toFixed(1)}px, ${p[1].toFixed(1)}px, 0)` : undefined, '--map-r': radius.toFixed(2) } as CSSProperties}
        data-appearance={appearance}
        data-hidden={hidden || off ? '' : undefined}
        data-selected={selected ? '' : undefined}
        data-hovered={hovered ? '' : undefined}
        data-labelled={labelled ? '' : undefined}
        data-quiet={quiet ? '' : undefined}
        data-busy={busy ? '' : undefined}
        data-strong={strong ? '' : undefined}
        data-reached={reached ? '' : undefined}
        data-flip={flip ? '' : undefined}
        data-tone={tone}
        data-raised={selected || hovered ? '' : undefined}
        {...rest}
      >
        {appearance === 'dot' && (
          <>
            <span className={styles.stem} />
            <span className={styles.label} data-map-edge="" aria-hidden="true">
              <span className={styles.name}>{label}</span>
              {value != null && <b className={styles.value}>{value}</b>}
            </span>
            <span className={styles.halo} />
            <span className={styles.core} />
            <span className={styles.flash} data-on={flashOn ? '' : undefined} aria-hidden="true">
              {flash}
            </span>
            {button(styles.hit!)}
          </>
        )}
        {appearance === 'hub' && (
          <>
            <span className={styles.hub} />
            <span className={styles.hubLabel} data-map-edge="" aria-hidden="true">
              {label}
            </span>
          </>
        )}
        {appearance === 'puck' &&
          (button(
            styles.puck!,
            <>
              <IconBase icon={icon ?? iconMapBike} size={12} strokeWidth={1.7} className={styles.glyph} aria-hidden="true" />
              {!busy && !strong && <i className={styles.free} />}
              {labelled && <span className={styles.puckLabel} data-map-edge="">{label}</span>}
            </>,
          ) ?? (
            <span className={styles.puck} role="img" aria-label={label}>
              <IconBase icon={icon ?? iconMapBike} size={12} strokeWidth={1.7} className={styles.glyph} aria-hidden="true" />
              {!busy && !strong && <i className={styles.free} />}
            </span>
          ))}
        {appearance === 'avatar' && (
          <>
            <span className={styles.bezel} />
            <svg className={styles.ring} viewBox="0 0 44 44" aria-hidden="true">
              <circle className={styles.ringTrack} cx="22" cy="22" r="18.5" />
              <circle className={styles.ringFill} cx="22" cy="22" r="18.5" transform="rotate(-90 22 22)" strokeDasharray={`${(C * Math.max(0, Math.min(1, progress ?? 0))).toFixed(2)} ${C.toFixed(2)}`} />
            </svg>
            <Avatar className={styles.face} size={28} aria-label={label} variant={src ? 'image' : 'text'} {...(src ? { src } : { ...(initials ? { initials } : {}), ...(!initials && label ? { name: label } : {}) })} />
            {chip != null && <span className={styles.chip} data-map-edge="">{chip}</span>}
          </>
        )}
        {appearance === 'place' && (
          <>
            <span className={styles.tile} role="img" aria-label={label}>
              <IconBase icon={icon ?? iconStore} size={16} strokeWidth={1.7} className={styles.tileIcon} aria-hidden="true" />
              <IconBase icon={iconCheck} size={16} strokeWidth={2.2} className={styles.tileCheck} aria-hidden="true" />
            </span>
            <span className={styles.placeLabel} data-map-edge="" aria-hidden="true">
              {label}
            </span>
          </>
        )}
        {appearance === 'pin' && (
          <>
            <span className={styles.landing} />
            <span className={styles.pad} />
            <span className={styles.pinCore}>
              <IconBase icon={iconCheck} size={11} strokeWidth={2.6} aria-hidden="true" />
            </span>
            <span className={styles.tag} data-map-edge="">
              <IconBase icon={icon ?? iconHome} size={15} strokeWidth={1.7} aria-hidden="true" />
              <b>{label}</b>
              {detail != null && <em>{detail}</em>}
            </span>
          </>
        )}
      </div>
    );
  },
);
MapMarker.displayName = 'MapMarker';
