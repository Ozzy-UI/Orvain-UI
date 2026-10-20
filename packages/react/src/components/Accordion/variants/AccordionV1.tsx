import {
  forwardRef,
  useId,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import { useControllableState } from '../../../internal/useControllableState';
import type { IconProps } from '../../Icon';
import styles from '@orvain/styles/components/Accordion/variants/AccordionV1.module.css';

/** Figma "🧩 Type" axis — the five layout templates. */
export type AccordionV1Type = '01' | '02' | '03' | '04' | '05';
/** Figma "❇️ Interaction Icon Style" axis — toggle glyph family. */
export type AccordionV1IconStyle = 'plus' | 'chevron';
/** Level of the heading that wraps the header button. */
export type AccordionV1HeadingLevel = 2 | 3 | 4 | 5 | 6;

export interface AccordionV1Props extends Omit<HTMLAttributes<HTMLDivElement>, 'onToggle'> {
  type?: AccordionV1Type;
  iconStyle?: AccordionV1IconStyle;
  header?: string;
  open?: boolean;
  defaultOpen?: boolean;
  disabled?: boolean;
  count?: string;
  infoIcon?: boolean;
  swapInfoIcon?: ReactNode;
  badge?: ReactNode;
  children?: ReactNode;
  onOpenChange?: (open: boolean) => void;
  /** Level of the heading wrapping the header button (WAI-ARIA APG accordion
   *  pattern). Pick the level that fits the page outline.
   *  @default 3 */
  headingLevel?: AccordionV1HeadingLevel;
  /** Overrides for the info `<Icon>` and the toggle glyph (only `size`,
   *  `strokeWidth` and `color` reach the toggle). Defaults are the Figma
   *  sizes: toggle 20px (types 01/02/05) or 24px (03/04), info 20px.
   *  @example <AccordionV1 iconProps={{ size: 32, strokeWidth: 2 }} /> */
  iconProps?: Partial<IconProps> | undefined;
  /** Name of the open panel's region landmark. Defaults to the header (`aria-labelledby`).
   *  Set it when several accordions with the same header are open on one page, so each
   *  region has a unique name. */
  regionLabel?: string | undefined;
}

const TYPE_CLASS: Record<AccordionV1Type, string> = {
  '01': styles.typeT01!,
  '02': styles.typeT02!,
  '03': styles.typeT03!,
  '04': styles.typeT04!,
  '05': styles.typeT05!,
};

/** Figma toggle frame: 01/02 = 20, 03/04 = 24, 05 pill = 20. */
const TOGGLE_SIZE: Record<AccordionV1Type, 20 | 24> = {
  '01': 20,
  '02': 20,
  '03': 24,
  '04': 24,
  '05': 20,
};

/** Figma's own toggle glyphs (not the generic 24-grid icon set): longer plus
 *  arms, a 10px minus and a flatter chevron. Keyed by the Figma frame size. */
const GLYPH: Record<16 | 20 | 24, { plus: string; minus: string; chevron: string; chevronStroke: number }> = {
  // T05 pill plus / minus (Figma 16px Icons/Plus + Icons/minus). The chevron stays on the 20 grid.
  16: {
    plus: 'M2.67 8H13.33M8 2.67V13.33',
    minus: 'M12 8H4',
    chevron: '',
    chevronStroke: 1.5,
  },
  20: {
    plus: 'M3.33 10H16.67M10 3.33V16.67',
    minus: 'M15 10H5',
    // Website chevron (soft-cornered "flat" chevron), scaled from its 24 grid.
    chevron: 'M15 7.5C15 7.5 11.32 12.5 10 12.5C8.68 12.5 5 7.5 5 7.5',
    chevronStroke: 1.25,
  },
  24: {
    plus: 'M4 12H20M12 4V20',
    minus: 'M18 12H6',
    // Website chevron (soft-cornered "flat" chevron), 1.5 stroke like the plus / minus.
    chevron: 'M18 9C18 9 13.58 15 12 15C10.42 15 6 9 6 9',
    chevronStroke: 1.5,
  },
};

/** Figma `Icons/info-circle`: 20-unit glyph, 1.5 stroke, "i" with small serifs
 *  (the generic 24-grid `info` icon scales to a 1.25px stroke and has no serifs). */
const InfoCircle = ({ size = 20, strokeWidth = 1.5, color }: Partial<IconProps> = {}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 20 20"
    fill="none"
    stroke={color ?? 'currentColor'}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path d="M10 17.5a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15Z" />
    <path d="M10 9.17v4.58M10 9.17h.42M10 9.17h-.42M10 13.75h-.42M10 13.75h.42" />
    <path d="M10.1 6.67H10m.21 0a.21.21 0 1 1-.42 0 .21.21 0 0 1 .42 0Z" />
  </svg>
);

interface ToggleGlyphProps {
  grid: 20 | 24;
  type: AccordionV1Type;
  iconStyle: AccordionV1IconStyle;
  open: boolean;
  iconProps?: Partial<IconProps> | undefined;
}

/** Plus swaps to minus (as in Figma); the single chevron glyph is rotated by
 *  CSS (`data-icon="chevron"`) so the change can animate. */
const ToggleGlyph = ({ grid: frame, type, iconStyle, open, iconProps }: ToggleGlyphProps) => {
  const isChevron = iconStyle === 'chevron';
  // T05 pill: plus / minus use the 16 grid, the chevron stays on the 20 grid.
  const grid: 16 | 20 | 24 = type === '05' && !isChevron ? 16 : frame;
  const g = GLYPH[grid];
  const size = iconProps?.size ?? grid;
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${grid} ${grid}`}
      fill="none"
      stroke={iconProps?.color ?? 'currentColor'}
      // chevron -> chevronStroke; 16-grid minus -> 1; everything else -> 1.5
      strokeWidth={iconProps?.strokeWidth ?? (isChevron ? g.chevronStroke : grid === 16 && open ? 1 : 1.5)}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      data-icon={isChevron ? 'chevron' : open ? 'minus' : 'plus'}
    >
      <path d={isChevron ? g.chevron : open ? g.minus : g.plus} />
    </svg>
  );
};

export const AccordionV1 = forwardRef<HTMLDivElement, AccordionV1Props>(
  (
    {
      type = '01',
      iconStyle = 'plus',
      header,
      open,
      defaultOpen = false,
      disabled = false,
      count,
      infoIcon = true,
      swapInfoIcon,
      badge,
      children,
      onOpenChange,
      headingLevel = 3,
      className,
      iconProps,
      regionLabel,
      ...rest
    },
    ref,
  ) => {
    const reactId = useId();
    const headerId = `${reactId}-header`;
    const panelId = `${reactId}-panel`;

    const [isOpen, setOpenState] = useControllableState({
      value: open,
      defaultValue: defaultOpen,
      onChange: onOpenChange,
      name: 'AccordionV1 open',
    });

    const handleToggle = () => setOpenState(!isOpen);

    const Heading = `h${headingLevel}` as const;

    const glyph = (
      <ToggleGlyph grid={TOGGLE_SIZE[type]} type={type} iconStyle={iconStyle} open={isOpen} iconProps={iconProps} />
    );
    const toggle = <span className={styles.toggle}>{glyph}</span>;
    // Type 02: Plus leads the row; Chevron trails it like the other types.
    const leadingToggle = type === '02' && iconStyle === 'plus';

    const infoNode =
      swapInfoIcon ??
      (infoIcon ? <InfoCircle {...iconProps} /> : null);

    const hasInfo = (type === '01' || type === '05') && (infoIcon || swapInfoIcon != null);
    const hasCount = type === '03' || type === '04';

    return (
      <div
        ref={ref}
        className={clsx(
          styles.root,
          TYPE_CLASS[type],
          isOpen && styles.open,
          disabled && styles.disabled,
          className,
        )}
        data-type={type}
        data-icon-style={iconStyle}
        data-open={isOpen || undefined}
        data-disabled={disabled || undefined}
        aria-disabled={disabled || undefined}
        {...rest}
      >
        <Heading className={styles.heading}>
          <button
            type="button"
            id={headerId}
            className={styles.trigger}
            aria-expanded={isOpen}
            aria-controls={panelId}
            disabled={disabled}
            onClick={handleToggle}
          >
            {leadingToggle && toggle}
            {hasCount && count && <span className={styles.count}>{count}</span>}
            {hasInfo && <span className={styles.leading}>{infoNode}</span>}

            <span className={styles.title}>{header}</span>

            {type === '05' ? (
              <span className={styles.trailing}>
                {badge}
                <span className={styles.togglePill}>{glyph}</span>
              </span>
            ) : (
              !leadingToggle && toggle
            )}
          </button>
        </Heading>

        {/* Always rendered so `aria-controls` resolves; CSS collapses and hides
            it (visibility) when closed and animates the change. */}
        <div
          id={panelId}
          role="region"
          aria-label={regionLabel}
          aria-labelledby={regionLabel ? undefined : headerId}
          className={styles.panel}
        >
          <div className={styles.panelInner}>{children}</div>
        </div>
      </div>
    );
  },
);

AccordionV1.displayName = 'AccordionV1';
