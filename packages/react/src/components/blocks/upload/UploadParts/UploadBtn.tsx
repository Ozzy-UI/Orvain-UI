import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import type { IconDefinition } from '@orvain/icons';
import { FlatButton } from '../../../FlatButton';
import { IconBase } from '../../../Icon/IconBase';

export interface UploadBtnProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  tone?: 'ink' | 'sec' | 'ghost' | 'danger';
  size?: 'md' | 'sm';
  icon?: IconDefinition;
  children?: ReactNode;
}

/** The upload blocks' pill button: ink primary, grey secondary, ghost, danger. Internal. */
export const UploadBtn = forwardRef<HTMLButtonElement, UploadBtnProps>(function UploadBtn({ tone = 'sec', size = 'md', icon, children, ...rest }, ref) {
  return (
    <FlatButton
      ref={ref}
      variant={tone === 'ink' || tone === 'danger' ? 'primary' : tone === 'ghost' ? 'tertiary' : 'soft'}
      intent={tone === 'danger' ? 'error' : 'neutral'}
      size={size === 'sm' ? 'xs' : 'xsm'}
      pill
      leftIcon={false}
      rightIcon={false}
      swapLeftIcon={icon ? <IconBase icon={icon} size={16} /> : null}
      {...rest}
    >
      {children}
    </FlatButton>
  );
});
