import { forwardRef, type HTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/AvatarStatusBadge/AvatarStatusBadge.module.css';

export type AvatarStatusBadgeType =
  | 'online'
  | 'offline'
  | 'busy'
  | 'away'
  | 'notifications'
  | 'badge'
  | 'info'
  | 'rating'
  | 'add'
  | 'buttonFunction'
  | 'remove';

export interface AvatarStatusBadgeProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, 'children' | 'onClick'> {
  type?: AvatarStatusBadgeType;
  className?: string;
  /** Override the inner icon for badge/info/rating/add/buttonFunction/remove. */
  swapIcon?: ReactNode;
  /** Override the `type="badge"` disc fill (Figma "Brand/Surface/Default", normally
   *  #3582ff) — e.g. to match a verified badge to the avatar's own background color. */
  accentColor?: string;
  /** When set, the badge renders as a focusable, clickable `<button>` instead of a
   *  static `<span>` — use for Add / Remove / Button Function so the action can
   *  actually be triggered by mouse and keyboard. Replace `aria-label` with the real
   *  action (e.g. "Add member") when this is set. */
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
}

const DOT_FILL: Record<'online' | 'offline' | 'busy' | 'away' | 'notifications', string> = {
  online:        '#2ed714',
  offline:       '#cbcbcb',
  busy:          '#ec0d33',
  away:          '#ff9000',
  notifications: '#ec0d33',
};

const DISC_FILL: Record<'badge' | 'info' | 'rating' | 'add' | 'buttonFunction' | 'remove', string> = {
  badge:          '#3582ff',
  info:           '#005cf8',
  rating:         '#2ed714',
  add:            '#4c4c4c',
  buttonFunction: '#f2f2f2',
  remove:         '#ec0d33',
};

const DISC_INK: Record<'badge' | 'info' | 'rating' | 'add' | 'buttonFunction' | 'remove', string> = {
  badge:          '#ffffff',
  info:           '#ffffff',
  rating:         '#ffffff',
  add:            '#ffffff',
  buttonFunction: '#6d6d6d',
  remove:         '#ffffff',
};

// Verified rosette — exact Figma export (file blWtGvjhWTPe85F0nU14TE, node 4900:13602,
// "Badge" status type). ROSETTE_RIM is the white evenodd rim (outer rosette outline
// with the inner cutout as its second subpath); ROSETTE_BODY is the coloured disc
// beneath it, inset to match the rim's inner cutout.
const ROSETTE_RIM =
  'M20.3431 5.51457L18.1213 3.29274C16.9497 2.12117 15.0502 2.12117 13.8787 3.29274L11.6568 5.51457H8.51469C6.85784 5.51457 5.51469 6.85771 5.51469 8.51457V11.6567L3.29286 13.8785C2.12129 15.0501 2.12129 16.9496 3.29286 18.1212L5.51469 20.343V23.4851C5.51469 25.142 6.85783 26.4851 8.51469 26.4851H11.6568L13.8787 28.707C15.0502 29.8785 16.9497 29.8785 18.1213 28.707L20.3431 26.4851H23.4853C25.1421 26.4851 26.4853 25.142 26.4853 23.4851V20.343L28.7071 18.1212C29.8787 16.9496 29.8787 15.0501 28.7071 13.8785L26.4853 11.6567V8.51457C26.4853 6.85772 25.1421 5.51457 23.4853 5.51457H20.3431ZM19.2218 7.22167C19.4093 7.40921 19.6637 7.51457 19.9289 7.51457H23.4853C24.0375 7.51457 24.4853 7.96228 24.4853 8.51457V12.0709C24.4853 12.3361 24.5906 12.5905 24.7781 12.778L27.2929 15.2927C27.6834 15.6833 27.6834 16.3164 27.2929 16.707L24.7781 19.2217C24.5906 19.4092 24.4853 19.6636 24.4853 19.9288V23.4851C24.4853 24.0374 24.0375 24.4851 23.4853 24.4851H19.9289C19.6637 24.4851 19.4093 24.5905 19.2218 24.778L16.7071 27.2927C16.3166 27.6833 15.6834 27.6833 15.2929 27.2927L12.7781 24.778C12.5906 24.5905 12.3363 24.4851 12.071 24.4851H8.51469C7.9624 24.4851 7.51469 24.0374 7.51469 23.4851V19.9288C7.51469 19.6636 7.40933 19.4092 7.2218 19.2217L4.70708 16.707C4.31655 16.3164 4.31655 15.6833 4.70708 15.2927L7.2218 12.778C7.40933 12.5905 7.51469 12.3361 7.51469 12.0709V8.51457C7.51469 7.96228 7.96241 7.51457 8.51469 7.51457H12.071C12.3363 7.51457 12.5906 7.40921 12.7781 7.22167L15.2929 4.70696C15.6834 4.31643 16.3166 4.31643 16.7071 4.70696L19.2218 7.22167Z';

const ROSETTE_BODY =
  'M19.9288 7.51457C19.6636 7.51457 19.4092 7.40921 19.2217 7.22167L16.707 4.70696C16.3164 4.31643 15.6833 4.31643 15.2927 4.70696L12.778 7.22167C12.5905 7.40921 12.3361 7.51457 12.0709 7.51457H8.51457C7.96228 7.51457 7.51457 7.96228 7.51457 8.51457V12.0709C7.51457 12.3361 7.40921 12.5905 7.22167 12.778L4.70696 15.2927C4.31643 15.6833 4.31643 16.3164 4.70696 16.707L7.22167 19.2217C7.40921 19.4092 7.51457 19.6636 7.51457 19.9288V23.4851C7.51457 24.0374 7.96228 24.4851 8.51457 24.4851H12.0709C12.3361 24.4851 12.5905 24.5905 12.778 24.778L15.2927 27.2927C15.6833 27.6833 16.3164 27.6833 16.707 27.2927L19.2217 24.778C19.4092 24.5905 19.6636 24.4851 19.9288 24.4851H23.4851C24.0374 24.4851 24.4851 24.0374 24.4851 23.4851V19.9288C24.4851 19.6636 24.5905 19.4092 24.778 19.2217L27.2927 16.707C27.6833 16.3164 27.6833 15.6833 27.2927 15.2927L24.778 12.778C24.5905 12.5905 24.4851 12.3361 24.4851 12.0709V8.51457C24.4851 7.96228 24.0374 7.51457 23.4851 7.51457H19.9288Z';

export const STATUS_LABEL: Record<AvatarStatusBadgeType, string> = {
  online:         'Online',
  offline:        'Offline',
  busy:           'Busy',
  away:           'Away',
  notifications:  'New notifications',
  badge:          'Verified',
  info:           'Information',
  rating:         'Rating',
  add:            'Add',
  buttonFunction: 'Action',
  remove:         'Remove',
};

function CheckGlyph({ stroke }: { stroke: string }) {
  // Figma "Icons/check" in the 32px badge frame, 0.8 stroke. `vectorEffect`
  // keeps the stroke at 0.8 CSS px even when this SVG is scaled down in an
  // avatar's badge frame (see Avatar).
  return (
    <path
      d="M12.5 16.6 L15.125 19 L19.5 13"
      stroke={stroke}
      strokeWidth={0.8}
      vectorEffect="non-scaling-stroke"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  );
}

function InfoGlyph({ stroke }: { stroke: string }) {
  // Outlined info-circle: Ø9 ring (0.8 stroke) with a dotted "i" inside.
  return (
    <g stroke={stroke} strokeWidth={0.8} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d="M16 15.5V18.25M16 15.5H16.25M16 15.5H15.75M16 18.25H15.75M16 18.25H16.25" />
      <circle cx={16} cy={16} r={4.5} />
      <path d="M16.0625 14H16M16.125 14C16.125 14.069 16.069 14.125 16 14.125C15.931 14.125 15.875 14.069 15.875 14C15.875 13.931 15.931 13.875 16 13.875C16.069 13.875 16.125 13.931 16.125 14Z" />
    </g>
  );
}

function StarGlyph({ stroke }: { stroke: string }) {
  // Outlined, rounded 5-point star (~9.6×9.1px).
  return (
    <path
      fill="none"
      stroke={stroke}
      strokeWidth={0.8}
      strokeLinejoin="round"
      d="M15.4908 11.8799C15.6376 11.3734 16.3624 11.3734 16.5092 11.8799L17.1936 14.2418C17.2607 14.4732 17.4781 14.6297 17.7211 14.6214L20.2008 14.5362C20.7326 14.5179 20.9565 15.2005 20.5154 15.4953L18.4588 16.8698C18.2573 17.0045 18.1742 17.2578 18.2573 17.484L19.1054 19.7933C19.2873 20.2885 18.7009 20.7104 18.2816 20.3861L16.326 18.8737C16.1344 18.7255 15.8656 18.7255 15.674 18.8737L13.7185 20.3861C13.2991 20.7104 12.7127 20.2885 12.8946 19.7933L13.7427 17.484C13.8258 17.2578 13.7427 17.0045 13.5412 16.8698L11.4846 15.4953C11.0435 15.2005 11.2675 14.5179 11.7992 14.5362L14.2789 14.6214C14.5218 14.6297 14.7394 14.4732 14.8064 14.2418L15.4908 11.8799Z"
    />
  );
}

function PlusGlyph({ stroke }: { stroke: string }) {
  // 6px arms centred on (16,16) — used by add + buttonFunction.
  return (
    <path
      d="M16 13V19M19 16H13"
      stroke={stroke}
      strokeWidth={0.8}
      strokeLinecap="round"
      fill="none"
    />
  );
}

function CrossGlyph({ stroke }: { stroke: string }) {
  // 4.5px arms — used by remove.
  return (
    <path
      d="M18.25 13.75L13.75 18.25M18.25 18.25L13.75 13.75"
      stroke={stroke}
      strokeWidth={0.8}
      strokeLinecap="round"
      fill="none"
    />
  );
}

function renderInnerIcon(type: AvatarStatusBadgeType): ReactNode {
  switch (type) {
    case 'badge':
      return <CheckGlyph stroke={DISC_INK.badge} />;
    case 'info':
      return <InfoGlyph stroke={DISC_INK.info} />;
    case 'rating':
      return <StarGlyph stroke={DISC_INK.rating} />;
    case 'add':
      return <PlusGlyph stroke={DISC_INK.add} />;
    case 'buttonFunction':
      return <PlusGlyph stroke={DISC_INK.buttonFunction} />;
    case 'remove':
      return <CrossGlyph stroke={DISC_INK.remove} />;
    default:
      return null;
  }
}

function renderArt(
  type: AvatarStatusBadgeType,
  swapIcon: ReactNode,
  accentColor: string | undefined,
): ReactNode {
  // Status dots (Online/Offline/Busy/Away) — #FCFCFC ring Ø21 + coloured dot Ø11.
  if (type === 'online' || type === 'offline' || type === 'busy' || type === 'away') {
    return (
      <>
        <circle cx={16} cy={16} r={10.5} fill="var(--orvain-color-surface-default)" />
        <circle cx={16} cy={16} r={5.5} fill={DOT_FILL[type]} />
      </>
    );
  }

  // Notifications — #FCFCFC ring Ø14 + red dot Ø10.
  if (type === 'notifications') {
    return (
      <>
        <circle cx={16} cy={16} r={7} fill="var(--orvain-color-surface-default)" />
        <circle cx={16} cy={16} r={5} fill={DOT_FILL.notifications} />
      </>
    );
  }

  // Verified Badge — rounded 8-point rosette, 2px white rim (evenodd) + coloured body + check.
  if (type === 'badge') {
    return (
      <>
        <path d={ROSETTE_RIM} fillRule="evenodd" fill="var(--orvain-color-surface-light)" />
        <path d={ROSETTE_BODY} fill={accentColor ?? DISC_FILL.badge} />
        {swapIcon ?? renderInnerIcon('badge')}
      </>
    );
  }

  // Disc-style (Info/Rating/Add/ButtonFunction/Remove) — 28px halo + 24px disc + glyph.
  return (
    <>
      <circle cx={16} cy={16} r={14} fill="var(--orvain-color-surface-light)" />
      <circle cx={16} cy={16} r={12} fill={DISC_FILL[type]} />
      {swapIcon ?? renderInnerIcon(type)}
    </>
  );
}

export const AvatarStatusBadge = forwardRef<HTMLSpanElement | HTMLButtonElement, AvatarStatusBadgeProps>(
  ({ type = 'online', 'aria-label': ariaLabel, className, swapIcon, accentColor, onClick, ...rest }, ref) => {
    const labelled = ariaLabel ?? STATUS_LABEL[type];
    const Tag = onClick ? 'button' : 'span';

    return (
      <Tag
        ref={ref as never}
        className={clsx(styles.root, onClick && styles.button, className)}
        data-type={type}
        {...(onClick
          ? { type: 'button' as const, onClick, 'aria-label': labelled }
          : { role: 'img' as const, 'aria-label': labelled })}
        {...rest}
      >
        <svg
          className={styles.svg}
          width={32}
          height={32}
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          focusable="false"
        >
          {renderArt(type, swapIcon, accentColor)}
        </svg>
      </Tag>
    );
  },
);

AvatarStatusBadge.displayName = 'AvatarStatusBadge';
