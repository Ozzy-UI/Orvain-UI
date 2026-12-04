import type { ReactNode } from 'react';
import { iconPause, iconPlay, iconStop } from '@orvain/icons';
import { enGeneralAgent } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { FlatButton } from '../../../FlatButton';
import { IconButton } from '../../../IconButton';
import { IconBase } from '../../../Icon/IconBase';
import shell from '@orvain/styles/components/blocks/agent/AgentShell.module.css';

export interface AgentFooterProps {
  /** What the footer says on the left. */
  children?: ReactNode | undefined;
  /** Paused: Resume takes Pause's place. */
  paused?: boolean | undefined;
  /** The run is over: the run actions give way to `endAction`. */
  ended?: boolean | undefined;
  /** On the right once ended. */
  endAction?: ReactNode | undefined;
  /** Shows Pause (Resume while paused). */
  onPause?: (() => void) | undefined;
  onResume?: (() => void) | undefined;
  /** Shows the stop button. */
  onStop?: (() => void) | undefined;
}

/** The footer under an agent block's card: its line, then Pause / Resume and Stop. Internal. */
export function AgentFooter({ children, paused, ended, endAction, onPause, onResume, onStop }: AgentFooterProps) {
  const t = useMessages(enGeneralAgent);
  return (
    <div className={shell.footer}>
      <div className={shell.footerText} data-footer-text="">{children}</div>
      {ended
        ? endAction != null && <div className={shell.footerActions}>{endAction}</div>
        : (onPause || onResume || onStop) && (
            <div className={shell.footerActions}>
              {paused
                ? onResume && (
                    <FlatButton
                      rightIcon={false}
                      variant="secondary"
                      intent="neutral"
                      surface="raised"
                      size="xs"
                      pill
                      swapLeftIcon={<IconBase icon={iconPlay} size={14} aria-hidden="true" />}
                      onClick={onResume}
                    >
                      {t('general.agent.resume')}
                    </FlatButton>
                  )
                : onPause && (
                    <FlatButton
                      rightIcon={false}
                      variant="secondary"
                      intent="neutral"
                      surface="raised"
                      size="xs"
                      pill
                      swapLeftIcon={<IconBase icon={iconPause} size={14} aria-hidden="true" />}
                      onClick={onPause}
                    >
                      {t('general.agent.pause')}
                    </FlatButton>
                  )}
              {onStop && (
                <IconButton
                  look="secondary"
                  intent="neutral"
                  surface="raised"
                  size="xs"
                  shape="round"
                  aria-label={t('general.agent.stop')}
                  onClick={onStop}
                >
                  <IconBase icon={iconStop} size={13} aria-hidden="true" />
                </IconButton>
              )}
            </div>
          )}
    </div>
  );
}
