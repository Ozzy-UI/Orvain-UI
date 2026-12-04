import {
  forwardRef,
  useContext,
  useId,
  useState,
  type HTMLAttributes,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { clsx } from 'clsx';
import { iconChevronDown, iconPlusMinus, type IconSource } from '@orvain/icons';
import { Fold } from '../Fold';
import { IconBase } from '../Icon/IconBase';
import { AccordionContext, type AccordionHeaderProps, type AccordionMark, type AccordionMarkFace, type AccordionPanelProps } from './context';
import styles from '@orvain/styles/components/Accordion/Accordion.module.css';

export interface AccordionSectionProps extends Omit<HTMLAttributes<HTMLElement>, 'title' | 'onToggle'> {
  /** Inside an Accordion: identifies the section in `open` / `defaultOpen` / `onChange`. */
  value?: string | undefined;
  /** The header text. */
  title?: ReactNode;
  /** A second line under the title. */
  subtitle?: ReactNode;
  /** A quiet line under the title that holds its own parts: a topic Badge, a reading time. */
  meta?: ReactNode;
  /** Shown under the title of a disabled section ("Available on Business"). */
  note?: ReactNode;
  /** In front of the title: a row number (IndexNumber), an icon, a read tick. Keep it non-interactive. */
  lead?: ReactNode;
  /** After the text, before the mark: a Badge, a price, a time. Keep it non-interactive. */
  trailing?: ReactNode;
  /** Replaces the whole header button with your own (a DisclosureRow): give it `headerId` and point its `aria-controls` at `panelId`. */
  header?: ReactNode;
  /** The disclosure mark. Default `chevron` (or the Accordion's). */
  mark?: AccordionMark | undefined;
  /** Default `plain` (or the Accordion's). */
  markFace?: AccordionMarkFace | undefined;
  /** Where the mark sits. At the `start` it takes the lead's place. Default `end` (or the Accordion's). */
  markPosition?: 'start' | 'end' | undefined;
  /** A still icon in place of the mark (a lock on a disabled section). */
  markIcon?: IconSource | undefined;
  /** The size of the mark's glyph in px. Default 20 (16 inside the round `plus`). */
  markSize?: number | undefined;
  /** The stroke of the mark's glyph, on the icon's 24 grid. Default 1.6. */
  markStroke?: number | undefined;
  /** The rail look: the lead sits in a round bullet, and opening fills it and draws a line down beside the answer. */
  rail?: boolean | undefined;
  /** `start` top-aligns lead, trailing and mark with the first line of a title that may wrap. Default `center` (or the Accordion's); `start` on the rail. */
  align?: 'center' | 'start' | undefined;
  /** The hairline under the section. Default true (or the Accordion's). */
  divider?: boolean | undefined;
  /** The answer also fades as it opens and shuts. */
  fade?: boolean | undefined;
  /** On its own (no Accordion around it): open or shut. Pair it with `onToggle`. */
  open?: boolean | undefined;
  /** On its own: open at the start. Default false. */
  defaultOpen?: boolean | undefined;
  /** Fires with the next state when the header is pressed. */
  onToggle?: ((open: boolean) => void) | undefined;
  /** Stays shut, says why in `note` and keeps its tab stop. */
  disabled?: boolean | undefined;
  /** The element of the section. Default `div`. */
  as?: 'div' | 'section' | 'article' | 'li' | undefined;
  /** The heading that holds the header button. Default 3 (or the Accordion's). */
  headingLevel?: 2 | 3 | 4 | 5 | 6 | undefined;
  /** Id of the header button. Made up when left out. */
  headerId?: string | undefined;
  /** Id of the answer region. Made up when left out. */
  panelId?: string | undefined;
  /** More attributes for the header button (`data-*`, `aria-description`, a key handler, a `ref`). */
  headerProps?: AccordionHeaderProps | undefined;
  /** More attributes for the folding region (a class, `onTransitionEnd`). */
  panelProps?: AccordionPanelProps | undefined;
  /** A class for the heading around the header button. */
  headingClassName?: string | undefined;
  /** A class for the header button. */
  headerClassName?: string | undefined;
  /** Wraps the folding region in a box with this class (a recessed tray under the header). */
  panelWrapperClassName?: string | undefined;
  /** A class for the box around the answer. */
  contentClassName?: string | undefined;
  /** The answer: any content. */
  children?: ReactNode;
}

/**
 * AccordionSection: one section of an Accordion. A heading that holds the only button (with
 * `aria-expanded`), and under it a region that folds open. The header has a lead slot, a title
 * with a subtitle, a meta line and a note, a trailing slot and the mark; the answer takes any
 * content. Inside an Accordion it follows the Accordion's open state through `value`; on its
 * own it is driven with `open` / `onToggle`.
 */
export const AccordionSection = forwardRef<HTMLElement, AccordionSectionProps>(function AccordionSection(
  {
    value,
    title,
    subtitle,
    meta,
    note,
    lead,
    trailing,
    header,
    mark: markProp,
    markFace: markFaceProp,
    markPosition: markPositionProp,
    markIcon,
    markSize,
    markStroke = 1.6,
    rail: railProp,
    align: alignProp,
    divider: dividerProp,
    fade = false,
    open: openProp,
    defaultOpen = false,
    onToggle,
    disabled = false,
    as = 'div',
    headingLevel: headingLevelProp,
    headerId,
    panelId,
    headerProps,
    panelProps,
    headingClassName,
    headerClassName,
    panelWrapperClassName,
    contentClassName,
    className,
    children,
    ...rest
  },
  ref,
) {
  const group = useContext(AccordionContext);
  const uid = useId();
  const [openState, setOpenState] = useState(defaultOpen);
  const inGroup = group !== null && value !== undefined;
  const open = openProp ?? (inGroup ? group.isOpen(value) : openState);
  const mark = markProp ?? group?.mark ?? 'chevron';
  const markFace = markFaceProp ?? group?.markFace ?? 'plain';
  const markPosition = markPositionProp ?? group?.markPosition ?? 'end';
  const rail = railProp ?? group?.rail ?? false;
  const align = alignProp ?? (rail ? 'start' : (group?.align ?? 'center'));
  const divider = dividerProp ?? group?.divider ?? true;
  const level = headingLevelProp ?? group?.headingLevel ?? 3;
  const hid = headerId ?? `${uid}-h`;
  const pid = panelId ?? `${uid}-p`;

  const press = (event: MouseEvent<HTMLButtonElement>) => {
    headerProps?.onClick?.(event);
    if (event.defaultPrevented || disabled) return;
    if (inGroup) group.toggle(value);
    else if (openProp === undefined) setOpenState(!open);
    onToggle?.(!open);
  };

  const glyph = markSize ?? (mark === 'plus' ? 16 : 20);
  const markNode =
    mark === 'none' && markIcon === undefined ? null : (
      <span className={clsx(styles.mark, markFace === 'soft' && styles.soft)} aria-hidden="true">
        {markIcon !== undefined ? (
          <IconBase icon={markIcon} size={glyph} strokeWidth={markStroke} />
        ) : mark === 'chevron' ? (
          <IconBase icon={iconChevronDown} size={glyph} strokeWidth={markStroke} className={styles.chevron} />
        ) : (
          <IconBase color={null} icon={iconPlusMinus} size={glyph} strokeWidth={markStroke} className={clsx(styles.plusMinus, mark === 'plusMinus' && styles.turn)} />
        )}
      </span>
    );
  const atStart = markPosition === 'start';
  const leadInner = atStart ? (lead ?? markNode) : lead;
  const leadNode =
    leadInner == null ? null : (
      <span className={styles.lead}>
        {rail ? <span className={styles.node}>{leadInner}</span> : leadInner}
      </span>
    );

  const panel = (
    <Fold {...panelProps} id={pid} open={open} fade={fade || panelProps?.fade} role="region" aria-labelledby={hid}>
      <div className={clsx(styles.content, contentClassName)}>{children}</div>
    </Fold>
  );

  const Root = as as 'div';
  const Heading = `h${level}` as 'h3';
  return (
    <Root
      {...rest}
      ref={ref as Ref<HTMLDivElement>}
      className={clsx(
        styles.item,
        open && styles.open,
        disabled && styles.off,
        !divider && styles.flat,
        align === 'start' && styles.alignStart,
        rail && styles.rail,
        mark === 'plus' && styles.round,
        className,
      )}
      data-open={open ? '' : undefined}
    >
      <Heading className={clsx(styles.heading, headingClassName)}>
        {header ?? (
          <button
            {...headerProps}
            type="button"
            id={hid}
            className={clsx(styles.header, headerClassName)}
            data-accordion-header=""
            aria-expanded={open}
            aria-controls={pid}
            aria-disabled={disabled ? true : undefined}
            onClick={press}
          >
            {leadNode}
            <span className={styles.text}>
              <span className={styles.title}>{title}</span>
              {subtitle != null && <span className={styles.subtitle}>{subtitle}</span>}
              {meta != null && <span className={styles.meta}>{meta}</span>}
              {disabled && note != null && <span className={styles.note}>{note}</span>}
            </span>
            {trailing != null && <span className={styles.trailing}>{trailing}</span>}
            {!atStart && markNode}
          </button>
        )}
      </Heading>
      {panelWrapperClassName != null ? <div className={panelWrapperClassName}>{panel}</div> : panel}
      {rail && <span className={styles.thread} aria-hidden="true" />}
    </Root>
  );
});
