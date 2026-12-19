import { useState, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { iconArrowRight } from '@orvain/icons';
import { enGeneralAgent } from '@orvain/utils';
import type { LogoName } from '@orvain/assets';
import { useMessages } from '../../../../internal/useMessages';
import { FlatButton } from '../../../FlatButton';
import { IconBase } from '../../../Icon/IconBase';
import { Input } from '../../../Input';
import { Logo } from '../../../Asset';
import { Text } from '../../../Text';
import { isSendKey } from './askKeys';
import shell from '@orvain/styles/components/blocks/agent/AgentShell.module.css';

export interface AgentAskChoice {
  key: string;
  label: string;
}

export interface AgentAskAnswerMeta {
  /** `choice`: a button was pressed (`value` is its key). `text`: the words were sent (`value` is the text). */
  via: 'choice' | 'text';
  /** What was typed in the field when a choice was pressed (empty for `text`). Lets "Allow" carry a note. */
  note: string;
}

export interface AgentAskCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'onSelect'> {
  /** The question. Plain text or nodes (a `<b>` is styled). */
  children: ReactNode;
  /** Who asks: an app tile and a name above the question (Graph's "to Researcher"). */
  app?: LogoName | undefined;
  name?: ReactNode | undefined;
  /** Buttons to pick from. The first is the suggested one (primary). */
  choices?: AgentAskChoice[] | undefined;
  /** Placeholder (and accessible name) of the free answer. Default "Or tell it something else". */
  placeholder?: string | undefined;
  /** Hide the free answer field and its Send button (choices only). Default shown. */
  noField?: boolean | undefined;
  /** An answer was given: a choice's key, or the words typed (Send, or Enter / Ctrl+Enter / Cmd+Enter). */
  onAnswer?: ((value: string, meta: AgentAskAnswerMeta) => void) | undefined;
}

/**
 * A sub-agent's question, answered in place: the question, pill choice buttons, and a
 * "tell it something else" field with a Send button that also answers on Enter or
 * Ctrl/Cmd + Enter. The field clears after an answer. Replaces the question cards of
 * AgentFleet, AgentGraph and AgentMonitor. Internal.
 *
 * @example
 * <AgentAskCard app="notion" name="Writer" choices={[{ key: 'yes', label: 'Use v2' }]} onAnswer={(v) => reply(v)}>
 *   Which pricing page should I use?
 * </AgentAskCard>
 */
export function AgentAskCard({ children, app, name, choices, placeholder, noField, onAnswer, className, ...rest }: AgentAskCardProps) {
  const t = useMessages(enGeneralAgent);
  const [text, setText] = useState('');
  const ask = placeholder ?? t('general.agent.orTell');
  const answer = (value: string, via: AgentAskAnswerMeta['via']) => {
    const v = value.trim();
    if (!v) return;
    onAnswer?.(v, { via, note: via === 'choice' ? text.trim() : '' });
    setText('');
  };
  return (
    <div className={clsx(shell.ask, className)} data-ask="" {...rest}>
      {(app != null || name != null) && (
        <Text as="div" size={12} weight="inherit" tone="inherit" family="inherit" className={shell.askTo}>
          {app != null && <Logo name={app} appearance="tile" tileSize="xs" />}
          {name != null && <span>{name}</span>}
        </Text>
      )}
      <Text as="div" size={14} weight="inherit" leading="normal" tone="inherit" family="inherit" className={shell.askText}>
        {children}
      </Text>
      {choices != null && choices.length > 0 && (
        <div className={shell.askChoices}>
          {choices.map((o, i) => (
            <FlatButton
              key={o.key}
              variant={i === 0 ? 'primary' : 'secondary'}
              intent="neutral"
              surface="raised"
              size="xs"
              pill
              leftIcon={false}
              rightIcon={false}
              onClick={() => {
                onAnswer?.(o.key, { via: 'choice', note: text.trim() });
                setText('');
              }}
            >
              {o.label}
            </FlatButton>
          ))}
        </div>
      )}
      {!noField && (
        <div className={shell.askField}>
          <Input
            size={32}
            pill
            value={text}
            placeholder={ask}
            aria-label={ask}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (isSendKey(e)) {
                e.preventDefault();
                answer(text, 'text');
              }
            }}
          />
          <FlatButton
            variant="primary"
            intent="neutral"
            size="xs"
            pill
            rightIcon={false}
            disabled={!text.trim()}
            swapLeftIcon={<IconBase icon={iconArrowRight} size="sm" aria-hidden="true" />}
            onClick={() => answer(text, 'text')}
          >
            {t('general.agent.send')}
          </FlatButton>
        </div>
      )}
    </div>
  );
}
