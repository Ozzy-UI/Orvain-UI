import type { IconSource } from '@orvain/icons';
import { IconBase } from '../../../Icon/IconBase';
import { FlatButton } from '../../../FlatButton';

/** A button of the selection bar. Internal to the table blocks. */
export interface TableBarButtonProps {
  icon: IconSource;
  label: string;
  primary?: boolean;
  done?: boolean;
  /** Opens a menu (Move to). */
  menu?: boolean;
  expanded?: boolean;
  onPress: (el: HTMLButtonElement) => void;
}

export function TableBarButton({ icon, label, primary, done, menu, expanded, onPress }: TableBarButtonProps) {
  return (
    <FlatButton
      variant={done || primary ? 'primary' : 'tertiary'}
      intent={done ? 'success' : 'inverseOnDark'}
      size="xs"
      pill
      leftIcon={false}
      rightIcon={false}
      swapLeftIcon={<IconBase icon={icon} size={15} />}
      aria-haspopup={menu ? 'menu' : undefined}
      aria-expanded={menu ? !!expanded : undefined}
      onClick={(e) => onPress(e.currentTarget)}
    >
      {label}
    </FlatButton>
  );
}
