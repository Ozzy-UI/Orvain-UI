import { forwardRef, Fragment, useId, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { enCommon } from '@orvain/utils';
import { IconBase } from '../Icon/IconBase';
import { SpinnerInline } from '../Spinner/SpinnerInline';
import { Fold } from '../Fold';
import { useMessages } from '../../internal/useMessages';
import { ALERT_CARD_GLYPHS, type AlertCardGlyphName } from './glyphs';
import { IconButton } from '../IconButton';
import { DisclosureRow } from '../DisclosureRow';
import styles from '@orvain/styles/components/Alert/AlertCard.module.css';
import { IconTile } from '../IconTile';

export type AlertCardStatus = 'success' | 'info' | 'warning' | 'error';
export type AlertActionsPlacement = 'below' | 'footer' | 'inline';
export type AlertExpandable = 'toggle' | 'header';

/** Internal: the `card` and `wash` looks of Alert. Alert maps its public props onto these. */
export interface AlertCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  look: 'card' | 'wash';
  status: AlertCardStatus;
  title?: ReactNode;
  children?: ReactNode;
  clampBody?: boolean;
  meta?: ReactNode;
  extra?: ReactNode;
  actions?: ReactNode;
  actionsPlacement?: AlertActionsPlacement;
  icon?: ReactNode;
  busy?: boolean;
  showDismiss?: boolean;
  onDismiss?: () => void;
  dismissAriaLabel?: string;
  dismissAdornment?: ReactNode;
  dismissClassName?: string;
  expandable?: AlertExpandable;
  open?: boolean;
  onToggle?: () => void;
  details?: ReactNode;
  titleAddon?: ReactNode;
  showDetailsLabel?: string;
  hideDetailsLabel?: string;
  before?: ReactNode;
  after?: ReactNode;
  contentKey?: string | number;
}

const GLYPH: Record<AlertCardStatus, AlertCardGlyphName> = {
  success: 'check-circle-01',
  info: 'info-circle',
  warning: 'warning',
  error: 'warning-octagon',
};

function Gl({ n, className }: { n: AlertCardGlyphName; className?: string }) {
  return <IconBase icon={ALERT_CARD_GLYPHS[n]} size={n === 'cancel-01' || n === 'arrow-down' ? 16 : 18} strokeWidth={1.6} className={className} />;
}

export const AlertCard = forwardRef<HTMLDivElement, AlertCardProps>(
  (
    {
      look,
      status,
      title,
      children: body,
      clampBody = false,
      meta,
      extra,
      actions,
      actionsPlacement = 'below',
      icon,
      busy = false,
      showDismiss = true,
      onDismiss,
      dismissAriaLabel,
      dismissAdornment,
      dismissClassName,
      expandable,
      open = false,
      onToggle,
      details,
      titleAddon,
      showDetailsLabel,
      hideDetailsLabel,
      before,
      after,
      contentKey,
      className,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enCommon);
    const id = useId();
    const rid = `${id}-r`;
    const wash = look === 'wash';
    const hasBody = body != null && body !== false;
    const acts = actions != null && actions !== false ? <div className={styles.acts}>{actions}</div> : null;
    const square = (
      <IconTile appearance="tone" size={32} className={wash ? styles.sq : styles.tile}>
        {icon ??
          (busy && wash ? (
            <SpinnerInline type="icon" size={18} swapIcon={<Gl n="refresh" />} aria-hidden="true" />
          ) : (
            <Gl n={busy ? 'refresh' : GLYPH[status]} />
          ))}
      </IconTile>
    );
    const x = showDismiss ? (
      <IconButton unstyled
        className={clsx(styles.x, dismissClassName)}
        type="button"
        aria-label={dismissAriaLabel ?? t('common.dismiss')}
        data-alert-dismiss=""
        onClick={() => onDismiss?.()}
      >
        {dismissAdornment}
        <Gl n="cancel-01" className={styles.gx} />
      </IconButton>
    ) : null;

    let inner: ReactNode;
    if (expandable === 'header') {
      inner = (
        <>
          {square}
          <DisclosureRow
            className={styles.hd}
            size="md"
            align="start"
            look="plain"
            open={open}
            onOpenChange={() => onToggle?.()}
            controls={rid}
            title={
              <>
                <span className={styles.ttl} id={id}>
                  {title}
                  {titleAddon}
                </span>
                {hasBody ? <span className={clsx(styles.bd, clampBody && !open && styles.clamp)}>{body}</span> : null}
              </>
            }
          />
          {x}
          <Fold open={open} className={styles.more} id={rid} role="region" aria-labelledby={id}>
            <div className={styles.in}>
              {details}
              {acts}
            </div>
          </Fold>
          {extra}
        </>
      );
    } else {
      const txt = (
        <div className={styles.txt}>
          <p className={styles.ttl} id={id}>
            {title}
            {titleAddon}
          </p>
          {hasBody ? <p className={clsx(styles.bd, clampBody && !open && styles.clamp)}>{body}</p> : null}
          {actionsPlacement === 'footer' ? null : meta}
          {extra}
          {expandable ? null : actionsPlacement === 'below' ? acts : null}
          {!expandable && actionsPlacement === 'footer' && (acts || meta) ? (
            <div className={styles.foot}>
              {acts}
              {meta}
            </div>
          ) : null}
        </div>
      );
      inner =
        expandable === 'toggle' ? (
          <>
            {square}
            {txt}
            <div>
              <IconButton unstyled
                className={clsx(styles.x, styles.chev)}
                type="button"
                aria-expanded={open}
                aria-controls={rid}
                aria-label={open ? hideDetailsLabel : showDetailsLabel}
                onClick={() => onToggle?.()}
              >
                <Gl n="arrow-down" className={styles.gx} />
              </IconButton>
              {x}
            </div>
            <Fold open={open} className={styles.more} id={rid}>
              <div className={styles.in}>
                {details}
                {acts}
              </div>
            </Fold>
          </>
        ) : (
          <>
            {square}
            {txt}
            {actionsPlacement === 'inline' ? acts : null}
            {x}
          </>
        );
    }

    return (
      <div
        ref={ref}
        className={clsx(
          styles.root,
          wash && styles.wash,
          styles[`st-${status}`],
          actionsPlacement === 'inline' && !expandable && styles.inline,
          open && styles.open,
          className,
        )}
        aria-labelledby={id}
        tabIndex={-1}
        {...rest}
      >
        {before}
        <Fragment key={contentKey}>
          {inner}
          {after}
        </Fragment>
      </div>
    );
  },
);
AlertCard.displayName = 'AlertCard';
