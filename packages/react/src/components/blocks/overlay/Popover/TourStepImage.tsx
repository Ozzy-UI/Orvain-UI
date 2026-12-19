import { forwardRef, useId, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { Image } from '../../../Image';
import { Text } from '../../../Text';
import { enCommon } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { Popover, type PopoverProps } from './Popover';
import { PopoverFooterButton } from './popoverParts';
import cp from '@orvain/styles/components/blocks/overlay/Popover/ContextPopover.module.css';
import styles from '@orvain/styles/components/blocks/overlay/Popover/PopoverContent.module.css';

export interface TourStepImageProps extends Omit<PopoverProps, 'children' | 'title' | 'appearance' | 'look' | 'tailOffset' | 'width' | 'glide' | 'inline'> {
  /** Image URL for the header, above the same card as Tour Step. */
  imageSrc?: string;
  /** Alt text of the image. Defaults to "" (decorative). */
  imageAlt?: string;
  /** Any header art in place of the image (an illustration, a small animated scene). Wins over `imageSrc`. */
  media?: ReactNode;
  /** Title, left-aligned like Tour Step. Names the dialog. */
  title: ReactNode;
  /** Description, left-aligned. Describes the dialog. */
  description?: ReactNode;
  /** Show the footer (the step count, Back and Next). Defaults to true. */
  buttons?: boolean;
  /** Step text at the start of the footer, e.g. "1 of 4". Rendered as authored. */
  step?: ReactNode;
  onBack?: () => void;
  onNext?: () => void;
  /** Default `common.back` ("Back"). */
  backLabel?: ReactNode;
  /** Default `common.next` ("Next"). */
  nextLabel?: ReactNode;
  /** Disable Back (e.g. on the first step). */
  backDisabled?: boolean;
  /** Disable Next (e.g. on the last step). */
  nextDisabled?: boolean;
}

/**
 * TourStepImage: the Tour Step card (left-aligned title and description, the
 * "1 of 4" count with pill Back and Next, the same tail) under an image header.
 * Built on {@link Popover} and ContextPopover's own card parts: 12 tail
 * positions via `placement` x `align`, non-modal dialog, Escape / click
 * outside close it.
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
      step,
      onBack,
      onNext,
      backLabel: backLabelProp,
      nextLabel: nextLabelProp,
      backDisabled,
      nextDisabled,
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
    const t = useMessages(enCommon);
    const backLabel = backLabelProp === undefined ? t('common.back') : backLabelProp;
    const nextLabel = nextLabelProp === undefined ? t('common.next') : nextLabelProp;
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
        className={clsx(cp.panel, buttons && cp.withFooter, cp.rich, className)}
      >
        <div className={styles.imageSection}>
          {media ?? (imageSrc ? <Image src={imageSrc} alt={imageAlt} loading="eager" /> : null)}
        </div>
        <div className={cp.content}>
          <div className={cp.textBlock}>
            <Text size={16} weight="medium" tone="primary" leading={1.3} tracking="inherit" ligatures={false} id={titleId} className={cp.title}>{title}</Text>
            {hasText ? <p id={textId} className={clsx(cp.text, cp.textBody)}>{description}</p> : null}
          </div>
        </div>
        {buttons ? (
          <div className={clsx(cp.footer, cp.footerInformation)} data-footer="information">
            <span className={cp.count}>{step}</span>
            <div className={cp.actions}>
              <PopoverFooterButton variant="secondary" data-action="back" onClick={onBack} disabled={backDisabled}>{backLabel}</PopoverFooterButton>
              <PopoverFooterButton variant="primary" intent="neutral" data-action="next" onClick={onNext} disabled={nextDisabled}>{nextLabel}</PopoverFooterButton>
            </div>
          </div>
        ) : null}
      </Popover>
    );
  },
);
TourStepImage.displayName = 'TourStepImage';
