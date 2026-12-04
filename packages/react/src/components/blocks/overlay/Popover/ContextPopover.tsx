import { forwardRef, useId, type MouseEvent, type ReactNode } from 'react';
import { isIconDefinition } from '@orvain/icons';
import { clsx } from 'clsx';
import { FlatButton } from '../../../FlatButton';
import type { IconSource } from '@orvain/icons';
import { IconTile } from '../../../IconTile';
import { DotPicker } from '../../../DotPicker';
import { Image } from '../../../Image';
import { CheckboxWithLabel } from '../../../CheckboxWithLabel';
import { enCommon, enNavigationContextPopover } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { Popover, type PopoverProps } from './Popover';
import { PopoverCloseButton, PopoverFooterButton, PopoverFooterLink } from './popoverParts';
import { Text } from '../../../Text';
import styles from '@orvain/styles/components/blocks/overlay/Popover/ContextPopover.module.css';

/** Figma "Popover Footer [1.0]" (5275:7328) 🧩 Type axis.
 *  `information` (step text + stretched Back / Next) is the footer Context
 *  Popover [1.0] ships with, and stays the default. */
export type ContextPopoverFooter =
  | 'information'
  | 'stepper'
  | 'basicStretch'
  | 'checkbox'
  | 'linkButton'
  | 'linkOnly';

export interface ContextPopoverProps extends Omit<PopoverProps, 'children' | 'title' | 'appearance' | 'look' | 'tailOffset' | 'width' | 'glide' | 'inline'> {
  /** Popover text — Figma `editDescription`. Names the dialog when there is no `title`. */
  description: ReactNode;
  /** Title above the description — Onboarding "Popover [1.0]" `editText`
   *  (H6, 16px Medium). Names the dialog; the description then describes it. */
  title?: ReactNode;
  /** 48px key-icon tile above the text — Onboarding "Popover [1.0]" `icon`.
   *  A registry icon name (Figma default: `profile`) or a custom node. */
  icon?: IconSource | ReactNode;
  /** Website look: a 48px round picture (e.g. the user's avatar) in
   *  place of the key-icon tile. Wins over `icon`. */
  image?: string;
  /** Alt text for `image`. Defaults to "" (decorative). */
  imageAlt?: string;
  /** Show the 28 × 28 close button — Figma `dismissIcon`. Defaults to true. */
  dismissible?: boolean;
  /** Accessible name of the close button. Default `common.close` ("Close"). */
  closeLabel?: string;
  /** Show the footer — Figma `buttons`.
   *  Defaults to true when `onBack` or `onNext` is set. */
  buttons?: boolean;
  /** Footer layout — Popover Footer [1.0] 🧩 Type. Defaults to `information`. */
  footer?: ContextPopoverFooter;
  /** Popover Footer [1.0] ✨ Fancy: skeuomorphic Back / Next (raised, with a
   *  ring and drop shadows). Defaults to false. */
  fancy?: boolean;
  /** Show Back — Popover Footer [1.0] `secondaryButton`. Defaults to true.
   *  (The `linkOnly` footer has no Back.) */
  showBack?: boolean;
  /** Step text shown by the `information` footer, e.g. "1 of 4". Rendered as authored.
   *  On the `stepper` footer it sits after the dots (website look; hidden
   *  below 480px, where the site shows the dots only). */
  step?: ReactNode;
  /** Number of dots in the `stepper` footer. Defaults to 4 (Figma). */
  stepCount?: number;
  /** Current dot in the `stepper` footer, 1-based. Defaults to 1. */
  currentStep?: number;
  /** `checkbox` footer label. Default `navigation.contextPopover.dontShowAgain` ("Don't show it again"). */
  checkboxLabel?: ReactNode;
  /** `checkbox` footer: controlled checked state. */
  checked?: boolean;
  /** `checkbox` footer: uncontrolled initial state. */
  defaultChecked?: boolean;
  /** `checkbox` footer: fires with the next checked value. */
  onCheckedChange?: (checked: boolean) => void;
  /** `linkButton` / `linkOnly` footer link text. */
  linkLabel?: ReactNode;
  /** Renders the footer link as an `<a href>`; otherwise it is a button. */
  linkHref?: string;
  onLinkClick?: (event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => void;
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

const FOOTER_CLASS: Record<ContextPopoverFooter, string | undefined> = {
  information: styles.footerInformation,
  stepper: undefined,
  basicStretch: styles.footerBasicStretch,
  checkbox: undefined,
  linkButton: undefined,
  linkOnly: styles.footerLinkOnly,
};

const isPresent = (node: unknown) => node != null && node !== false && node !== '';

/**
 * ContextPopover — Figma "Context Popover [1.0]": a 320px card with text,
 * a close button and an optional footer (Popover Footer [1.0] types), opened
 * from a trigger. With `title` / `icon` it is the Onboarding Tour page's
 * "Popover [1.0]" (key-icon tile, title, description). Built on
 * {@link Popover} (non-modal dialog: focus moves in on open, Escape / Close
 * return it to the trigger, click outside and Tab-ing away close it, flips
 * and shifts at the viewport edges). Use the plain Popover for custom content.
 */
export const ContextPopover = forwardRef<HTMLDivElement, ContextPopoverProps>(
  (
    {
      description,
      title,
      icon,
      image,
      imageAlt = '',
      dismissible = true,
      closeLabel,
      buttons,
      footer = 'information',
      fancy = false,
      showBack = true,
      step,
      stepCount = 4,
      currentStep = 1,
      checkboxLabel: checkboxLabelProp,
      checked,
      defaultChecked,
      onCheckedChange,
      linkLabel,
      linkHref,
      onLinkClick,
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
    const t = useMessages(enCommon, enNavigationContextPopover);
    const checkboxLabel = checkboxLabelProp === undefined ? t('navigation.contextPopover.dontShowAgain') : checkboxLabelProp;
    const backLabel = backLabelProp === undefined ? t('common.back') : backLabelProp;
    const nextLabel = nextLabelProp === undefined ? t('common.next') : nextLabelProp;
    const uid = useId().replace(/:/g, '');
    const textId = `ods-cp-text-${uid}`;
    const titleId = `ods-cp-title-${uid}`;
    const showFooter = buttons ?? Boolean(onBack || onNext);
    const labelled = popoverProps['aria-label'] || popoverProps['aria-labelledby'];
    const hasTitle = isPresent(title);
    const hasIcon = isPresent(icon) || isPresent(image);
    const rich = hasTitle || hasIcon;

    const back = showBack && footer !== 'linkOnly' ? (
      <PopoverFooterButton fancy={fancy} variant="secondary" data-action="back" onClick={onBack} disabled={backDisabled}>
        {backLabel}
      </PopoverFooterButton>
    ) : null;
    const next = footer === 'linkOnly' ? (
      <FlatButton
        className={clsx(styles.btn, styles.tertiaryLink)}
        variant="tertiary"
        intent="neutral"
        size="sm"
        leftIcon={false}
        rightIcon={false}
        data-action="next"
        onClick={onNext}
        disabled={nextDisabled ?? false}
      >
        {nextLabel}
      </FlatButton>
    ) : (
      <PopoverFooterButton fancy={fancy} variant="primary" intent="neutral" data-action="next" onClick={onNext} disabled={nextDisabled}>
        {nextLabel}
      </PopoverFooterButton>
    );

    let lead: ReactNode = null;
    if (footer === 'information') {
      lead = <span className={styles.count}>{step}</span>;
    } else if (footer === 'stepper') {
      // Website look: 6px dots, the current one a 20px brand pill,
      // optional "2 of 4" text after them; one name for AT ("Step 2 of 4").
      const total = Math.max(1, Math.floor(stepCount));
      const cur = Math.min(Math.max(currentStep, 1), total);
      lead = (
        <span className={styles.stepper} role="group" aria-label={t('common.stepOf', { current: cur, total })}>
          <DotPicker readOnly shape="pill" labels={Array.from({ length: total }, () => '')} value={cur - 1} aria-hidden="true" />
          {isPresent(step) ? <span className={styles.stepText} aria-hidden="true">{step}</span> : null}
        </span>
      );
    } else if (footer === 'checkbox') {
      lead = (
        <CheckboxWithLabel
          className={styles.checkbox}
          label={checkboxLabel}
          {...(checked !== undefined ? { checked } : { defaultChecked })}
          onChange={(e) => onCheckedChange?.(e.currentTarget.checked)}
        />
      );
    } else if (footer === 'linkButton' || footer === 'linkOnly') {
      lead = (
        <PopoverFooterLink href={linkHref} underline={footer === 'linkButton'} onClick={onLinkClick}>
          {linkLabel}
        </PopoverFooterLink>
      );
    }

    // Figma Key Icons [1.0] Stroke × Large (48px circle, 24px glyph at 1.5px), via IconTile.
    const iconNode = isPresent(image)
      ? <span className={styles.keyImage}><Image src={image} alt={imageAlt} loading="eager" /></span>
      : (typeof icon === 'string' || isIconDefinition(icon))
      ? <IconTile icon={icon as IconSource} appearance="outline" size="lg" className={styles.keyIcon} />
      : <IconTile appearance="outline" size="lg" className={styles.keyIcon}>{icon}</IconTile>;

    return (
      <Popover
        ref={ref}
        placement={placement}
        align={align}
        offset={offset}
        arrow={arrow}
        collision={collision}
        focusOnOpen={focusOnOpen}
        aria-labelledby={labelled ? undefined : hasTitle ? titleId : textId}
        aria-describedby={hasTitle ? textId : undefined}
        {...popoverProps}
        className={clsx(styles.panel, showFooter && styles.withFooter, rich && styles.rich, className)}
      >
        <div className={styles.content}>
          {rich ? (
            <>
              {hasIcon ? iconNode : null}
              <div className={clsx(styles.textBlock, !hasIcon && dismissible && styles.besideClose)}>
                {hasTitle ? <Text size={16} weight="medium" tone="primary" leading={1.3} tracking="inherit" ligatures={false} id={titleId} className={styles.title}>{title}</Text> : null}
                <p id={textId} className={clsx(styles.text, hasTitle && styles.textBody)}>{description}</p>
              </div>
            </>
          ) : (
            <p id={textId} className={styles.text}>{description}</p>
          )}
          {dismissible ? <PopoverCloseButton label={closeLabel} /> : null}
        </div>
        {showFooter ? (
          <div className={clsx(styles.footer, FOOTER_CLASS[footer])} data-footer={footer}>
            {lead}
            <div className={styles.actions}>
              {back}
              {next}
            </div>
          </div>
        ) : null}
      </Popover>
    );
  },
);
ContextPopover.displayName = 'ContextPopover';
