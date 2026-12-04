import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { enCommon } from '@orvain/utils';
import { IconBase } from '../Icon/IconBase';
import { useMessages } from '../../internal/useMessages';
import { ALERT_CARD_GLYPHS } from './glyphs';
import type { AlertCardStatus } from './AlertCard';
import { IconButton } from '../IconButton';
import styles from '@orvain/styles/components/Alert/AlertInsight.module.css';
import { IconTile } from '../IconTile';

/** Internal: the `insight` look of Alert. Alert maps its public props onto these. */
export interface AlertInsightProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  status: AlertCardStatus;
  title?: ReactNode;
  children?: ReactNode;
  icon?: ReactNode;
  actions?: ReactNode;
  showDismiss?: boolean;
  onDismiss?: () => void;
  dismissAriaLabel?: string;
}

export const AlertInsight = forwardRef<HTMLDivElement, AlertInsightProps>(
  ({ status, title, children: body, icon, actions, showDismiss = true, onDismiss, dismissAriaLabel, className, ...rest }, ref) => {
    const t = useMessages(enCommon);
    return (
      <div ref={ref} className={clsx(styles.root, styles[`st-${status}`], className)} {...rest}>
        <IconTile appearance="tone" size={40} className={styles.sq!}>
          {icon ?? <IconBase icon={ALERT_CARD_GLYPHS.sparkles} size={20} strokeWidth={1.6} />}
        </IconTile>
        <div className={styles.txt}>
          {title != null ? <b className={styles.ttl}>{title}</b> : null}
          {body != null ? <span className={styles.bd}>{body}</span> : null}
        </div>
        {actions != null || showDismiss ? (
          <div className={styles.acts}>
            {actions}
            {showDismiss ? (
              <IconButton unstyled
                type="button"
                className={styles.x}
                data-alert-dismiss=""
                aria-label={dismissAriaLabel ?? t('common.dismiss')}
                onClick={() => onDismiss?.()}
              >
                <IconBase icon={ALERT_CARD_GLYPHS['cancel-01']} size={24} strokeWidth={1.6} />
              </IconButton>
            ) : null}
          </div>
        ) : null}
      </div>
    );
  },
);
AlertInsight.displayName = 'AlertInsight';
