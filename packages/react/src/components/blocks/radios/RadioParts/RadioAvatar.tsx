import { clsx } from 'clsx';
import { Avatar } from '../../../Avatar';
import { rs } from './styles';

/** A round picture, or the person's initials when there is none: an Avatar (40). Decorative. */
export interface RadioAvatarProps {
  src?: string | undefined;
  initials?: string | undefined;
  className?: string | undefined;
  size?: 24 | 40 | undefined;
}

export function RadioAvatar({ src, initials, className, size = 40 }: RadioAvatarProps) {
  return (
    <Avatar
      variant={src ? 'image' : 'text'}
      size={size}
      {...(src ? { src } : {})}
      {...(initials ? { initials } : {})}
      alt=""
      className={clsx(rs.av, className)}
      aria-hidden="true"
    />
  );
}
