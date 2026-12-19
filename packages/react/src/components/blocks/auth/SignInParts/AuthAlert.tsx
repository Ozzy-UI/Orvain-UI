import { type ReactNode } from 'react';
import { Alert } from '../../../Alert';
import { FlatButton } from '../../../FlatButton';
import type { AuthTone } from './glyphs';

export interface AuthAlertProps {
  tone: AuthTone;
  title: string;
  /** The line under the title. */
  children?: ReactNode;
  /** One link action under the text. */
  action?: { label: string; onClick: () => void };
}

/** The sign-in status message: the DS Alert (soft look, status intent) with its status icon. Errors are announced; the rest are polite. */
export function AuthAlert({ tone, title, children, action }: AuthAlertProps) {
  return (
    <Alert
      look="wash"
      intent={tone}
      role={tone === 'error' ? 'alert' : 'status'}
      tabIndex={-1}
      dismissIcon={false}
      title={title}
      {...(action
        ? { actions: <FlatButton variant="soft" intent="neutral" size="xs" pill leftIcon={false} rightIcon={false} onClick={action.onClick}>{action.label}</FlatButton> }
        : {})}
    >
      {children}
    </Alert>
  );
}
