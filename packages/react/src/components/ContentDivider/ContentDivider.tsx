import { forwardRef, type HTMLAttributes, type MouseEventHandler, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { FlatButton } from '../FlatButton';
import { IconButton } from '../IconButton';
import styles from '@orvain/styles/components/ContentDivider/ContentDivider.module.css';

/** Figma "Type" axis — one value per Figma variant, camelCased from the Figma name. */
export type ContentDividerType =
  | 'sectionDivider'
  | 'centerLabelDivider'
  | 'orbDivider'
  | 'leftLabelDivider'
  | 'solidTextDivider'
  | 'iconButton'
  | 'textButton'
  | 'groupedIconButtons'
  | 'groupedTextButtons';
/** @deprecated The line is always solid; `dashed` is ignored. */
export type ContentDividerPattern = 'solid' | 'dashed';

/** Label size of `leftLabelDivider`: `md` (default, 14px) or `sm`, the 12px bold overline for a day line in a feed. */
export type ContentDividerLabelSize = 'md' | 'sm';
/** `brand` draws the label and the line in the brand colour (a "New" line in a feed). Default `default`. */
export type ContentDividerTone = 'default' | 'brand';

/** Item descriptor for the `groupedIconButtons` / `groupedTextButtons` types — one per cell. */
export interface ContentDividerGroupItem {
  /** React key — must be unique within the group. */
  key: string;
  /** Icon content for `groupedIconButtons` (an inline SVG). Auto-sized to 18×18 by CSS. */
  icon?: ReactNode;
  /** Text label for `groupedTextButtons`. */
  text?: string;
  /** Accessible name — required for `groupedIconButtons` (icon-only); optional for text where the label suffices. */
  'aria-label'?: string;
  /** Click handler. */
  onClick?: MouseEventHandler<HTMLButtonElement>;
  /** Disable this individual button. */
  disabled?: boolean;
}

export interface ContentDividerProps extends HTMLAttributes<HTMLDivElement> {
  /** Figma "Type" axis — content layout (line only, centred label, orb, buttons, etc). */
  type?: ContentDividerType;
  /** @deprecated The line is always solid; this is ignored. */
  pattern?: ContentDividerPattern;
  /** Figma "Show Dash" — renders the trailing line on `leftLabelDivider` / `solidTextDivider`. */
  showDash?: boolean;
  /** Label size of `leftLabelDivider`. Default `md`; `sm` is the 12px bold overline. */
  labelSize?: ContentDividerLabelSize;
  /** Colour of the label and the line. Default `default`; `brand` for a "New" line. */
  tone?: ContentDividerTone;
  /** Label / icon / button-text content. Used by `centerLabelDivider`, `leftLabelDivider`, `solidTextDivider`, `iconButton`, `textButton`. */
  children?: ReactNode;
  /** Click handler for the centred button — honoured when `type="iconButton"` or `"textButton"`. */
  onButtonClick?: MouseEventHandler<HTMLButtonElement>;
  /** Accessible name for the centred button — required when `type="iconButton"` (icon-only). */
  buttonAriaLabel?: string;
  /** Items for `type="groupedIconButtons"` / `"groupedTextButtons"` — one cell per item. */
  groupItems?: ContentDividerGroupItem[];
  /** Accessible name for the `role="group"` wrapping the grouped buttons (e.g. "Pagination"). */
  groupAriaLabel?: string;
}

/** Types that render interactive controls. ARIA makes a separator's children
 *  presentational, so these drop `role="separator"` and expose the buttons
 *  (or group) directly; the lines stay aria-hidden. */
const CONTROL_TYPES: ReadonlySet<ContentDividerType> = new Set([
  'iconButton',
  'textButton',
  'groupedIconButtons',
  'groupedTextButtons',
]);

const TYPE_CLASS: Record<ContentDividerType, string | undefined> = {
  sectionDivider:     styles['type-sectionDivider'],
  centerLabelDivider: undefined,
  orbDivider:         undefined,
  leftLabelDivider:   styles['type-leftLabelDivider'],
  solidTextDivider:   styles['type-solidTextDivider'],
  iconButton:         undefined,
  textButton:         undefined,
  groupedIconButtons: undefined,
  groupedTextButtons: undefined,
};

export const ContentDivider = forwardRef<HTMLDivElement, ContentDividerProps>(
  (
    {
      type = 'sectionDivider',
      showDash = true,
      labelSize = 'md',
      tone = 'default',
      children,
      className,
      onButtonClick,
      buttonAriaLabel,
      groupItems,
      groupAriaLabel,
      ...rest
    },
    ref,
  ) => {
    const showLeadingLabel = type === 'leftLabelDivider' || type === 'solidTextDivider';
    const hasCenterSlot = type !== 'sectionDivider' && !showLeadingLabel;
    const isGrouped = type === 'groupedIconButtons' || type === 'groupedTextButtons';
    const hasControls = CONTROL_TYPES.has(type);
    // Labelled separators take their label text as the accessible name.
    const isLabelled = showLeadingLabel || type === 'centerLabelDivider';
    const labelText =
      isLabelled && (typeof children === 'string' || typeof children === 'number')
        ? String(children)
        : undefined;

    return (
      <div
        ref={ref}
        role={hasControls ? undefined : 'separator'}
        aria-orientation={hasControls ? undefined : 'horizontal'}
        aria-label={labelText}
        className={clsx(
          styles.root,
          TYPE_CLASS[type],
          labelSize === 'sm' && styles.labelSm,
          tone === 'brand' && styles.toneBrand,
          className,
        )}
        data-type={type}
        data-tone={tone === 'brand' ? tone : undefined}
        {...rest}
      >
        {/* leftLabelDivider / solidTextDivider: label first, then an optional trailing line. */}
        {showLeadingLabel && <span className={styles.leftLabel}>{children}</span>}
        {showLeadingLabel && showDash && <span className={styles.line} aria-hidden="true" />}

        {/* Every other type: line — slot? — line. sectionDivider has gap=0 so the segments fuse. */}
        {!showLeadingLabel && (
          <>
            <span className={styles.line} aria-hidden="true" />
            {type === 'centerLabelDivider' && (
              <span className={styles.centerLabel}>{children}</span>
            )}
            {type === 'orbDivider' && <span className={styles.orb} aria-hidden="true" />}
            {(type === 'iconButton' || type === 'textButton') && (
              type === 'iconButton' ? (
                <IconButton look="secondary" intent="neutral" size="sm" shape="round" onClick={onButtonClick} aria-label={buttonAriaLabel}>
                  {children}
                </IconButton>
              ) : (
                <FlatButton variant="secondary" intent="neutral" size="xs" pill onClick={onButtonClick} aria-label={buttonAriaLabel}>
                  {children}
                </FlatButton>
              )
            )}
            {isGrouped && (
              <div className={styles.groupContainer} role="group" aria-label={groupAriaLabel}>
                {(groupItems ?? []).map((item) => (
                  type === 'groupedIconButtons' ? (
                    <IconButton
                      key={item.key}
                      look="secondary"
                      intent="neutral"
                      size="sm"
                      shape="round"
                      onClick={item.onClick}
                      aria-label={item['aria-label']}
                      disabled={item.disabled}
                    >
                      {item.icon}
                    </IconButton>
                  ) : (
                    <FlatButton
                      key={item.key}
                      variant="secondary"
                      intent="neutral"
                      size="xs"
                      pill
                      onClick={item.onClick}
                      aria-label={item['aria-label']}
                      disabled={item.disabled}
                    >
                      {item.text}
                    </FlatButton>
                  )
                ))}
              </div>
            )}
            {hasCenterSlot && <span className={styles.line} aria-hidden="true" />}
          </>
        )}
      </div>
    );
  },
);

ContentDivider.displayName = 'ContentDivider';
