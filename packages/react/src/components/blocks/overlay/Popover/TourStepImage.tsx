import { forwardRef, useId, type MouseEvent, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { FlatButton } from '../../../FlatButton';
import { Image } from '../../../Image';
import { Popover, usePopover, type PopoverProps } from './Popover';
import { PopoverFooterLink } from './popoverParts';
import { enNavigationTourStepImage } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import cp from '@orvain/styles/components/blocks/overlay/Popover/ContextPopover.module.css';
import styles from '@orvain/styles/components/blocks/overlay/Popover/PopoverContent.module.css';

export interface TourStepImageProps extends Omit<PopoverProps, 'children' | 'title' | 'appearance' | 'look' | 'tailOffset' | 'width' | 'glide' | 'inline'> {
  /** Image URL for the 250px header — Figma "Image Section". */
  imageSrc?: string;
  /** Alt text of the image. Defaults to "" (decorative). */
  imageAlt?: string;
  /** Any header art in place of the image (an illustration, a small animated scene). Wins over `imageSrc`. */
  media?: ReactNode;
  /** Title — Figma `editText` (H4). Names the dialog. */
  title: ReactNode;
  /** Description — Figma `editDescription`. Describes the dialog. */
  description?: ReactNode;
  /** Show the footer — Figma `buttons`. Defaults to true. */
  buttons?: boolean;
  /** Footer link text. Defaults to "Learn more". */
  linkLabel?: ReactNode;
  /** Renders the footer link as an `<a href>`; otherwise it is a button. */
  linkHref?: string;
  onLinkClick?: (event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => void;
  /** Footer action text. Defaults to "Got it". */
  actionLabel?: ReactNode;
  /** Footer action. Without it the action closes the popover. */
  onAction?: () => void;
}

const Action = ({ label, onAction }: { label: ReactNode; onAction?: (() => void) | undefined }) => {
  const popover = usePopover();
  return (
    <FlatButton
      className={clsx(cp.btn, cp.tertiaryLink)}
      variant="tertiary"
      intent="neutral"
      size="sm"
      leftIcon={false}
      rightIcon={false}
      data-action="action"
      onClick={() => (onAction ? onAction() : popover?.close(true))}
    >
      {label}
    </FlatButton>
  );
};

/**
 * TourStepImage — Figma "Image Popover [1.0]" (8249:33580): a 400px popover
 * with a full-width image, a centred H4 title and description, and a
 * "Learn more" / "Got it" footer (Popover Footer [1.0] Link Only). Built on
 * {@link Popover}: 12 tail positions via `placement` × `align`, non-modal
 * dialog, Escape / click outside close it.
 */
export const TourStepImage = forwardRef<HTMLDivElement, TourStepImageProps>(
  (
    {
      imageSrc,
      imageAlt = '',
      media,
      title,
      description,
      buttons = true,
      linkLabel: linkLabelProp,
      linkHref,
      onLinkClick,
      actionLabel: actionLabelProp,
      onAction,
      // Popover's defaults, spelled out so the wrapper documents them.
      placement = 'bottom',
      align = 'start',
      offset = 8,
      arrow = true,
      collision = true,
      focusOnOpen = true,
      className,
      ...popoverProps
    },
    ref,
  ) => {
    const t = useMessages(enNavigationTourStepImage);
    const linkLabel = linkLabelProp === undefined ? t('navigation.tourStepImage.learnMore') : linkLabelProp;
    const actionLabel = actionLabelProp === undefined ? t('navigation.tourStepImage.gotIt') : actionLabelProp;
    const uid = useId().replace(/:/g, '');
    const titleId = `ods-ip-title-${uid}`;
    const textId = `ods-ip-text-${uid}`;
    const hasText = description != null && description !== '';
    const labelled = popoverProps['aria-label'] || popoverProps['aria-labelledby'];
    return (
      <Popover
        ref={ref}
        placement={placement}
        align={align}
        offset={offset}
        arrow={arrow}
        collision={collision}
        focusOnOpen={focusOnOpen}
        aria-labelledby={labelled ? undefined : titleId}
        aria-describedby={hasText ? textId : undefined}
        {...popoverProps}
        className={clsx(cp.panel, styles.wide, className)}
      >
        <div className={styles.imageSection}>
          {media ?? (imageSrc ? <Image src={imageSrc} alt={imageAlt} loading="eager" /> : null)}
        </div>
        <div className={clsx(styles.imageBody, buttons && styles.divided)}>
          <p id={titleId} className={styles.titleH4}>{title}</p>
          {hasText ? <p id={textId} className={styles.description}>{description}</p> : null}
        </div>
        {buttons ? (
          <div className={clsx(cp.footer, cp.footerLinkOnly, styles.imageFooter)} data-footer="linkOnly">
            <PopoverFooterLink href={linkHref} onClick={onLinkClick}>{linkLabel}</PopoverFooterLink>
            <div className={cp.actions}>
              <Action label={actionLabel} onAction={onAction} />
            </div>
          </div>
        ) : null}
      </Popover>
    );
  },
);
TourStepImage.displayName = 'TourStepImage';
