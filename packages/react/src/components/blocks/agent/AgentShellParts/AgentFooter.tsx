import type { ReactNode } from 'react';
import { iconPause, iconPlay, iconStop } from '@orvain/icons';
import { enGeneralAgent } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { FlatButton } from '../../../FlatButton';
import { IconButton } from '../../../IconButton';
import { IconBase } from '../../../Icon/IconBase';
import shell from '@orvain/styles/components/blocks/agent/AgentShell.module.css';

export interface AgentFooterProps {
  /** The left side: a line of text, or any nodes (spans, a `<b>`, a Badge). It is a row; a `<span>` child is cut with an ellipsis. */
  children?: ReactNode | undefined;
  /** The right side: your own buttons (New agent, Open, Retry...). Shown always, before the run actions. */
  actions?: ReactNode | undefined;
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

/**
 * The footer under an agent block's card: a left text slot (`children`) and a right
 * actions slot (`actions`, then Pause / Resume and Stop while the run is live, or
 * `endAction` once `ended`). Fits every agent block's footer: pass only what it has.
 * Internal.
 *
 * @example
 * <AgentFooter actions={<FlatButton size="xs" pill>New agent</FlatButton>} onPause={pause} onStop={stop}>
 *   $2.40 of $5.00
 * </AgentFooter>
 */
export function AgentFooter({ children, actions, paused, ended, endAction, onPause, onResume, onStop }: AgentFooterProps) {
  const t = useMessages(enGeneralAgent);
  const run = ended ? endAction : undefined;
  const live = !ended && (onPause || onResume || onStop);
  return (
    <div className={shell.footer}>
      <div className={shell.footerText} data-footer-text="">{children}</div>
      {(actions != null || run != null || live) && (
        <div className={shell.footerActions}>
          {actions}
          {run}
          {live && (
            <>
              {paused
                ? onResume && (
                    <FlatButton
                      rightIcon={false}
                      variant="secondary"
                      intent="neutral"
                      surface="raised"
                      size="xs"
                      pill
                      swapLeftIcon={<IconBase icon={iconPlay} size="sm" aria-hidden="true" />}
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
                      swapLeftIcon={<IconBase icon={iconPause} size="sm" aria-hidden="true" />}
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
                  <IconBase icon={iconStop} size="sm" aria-hidden="true" />
                </IconButton>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
