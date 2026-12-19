import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { Avatar, type PersonaId } from '../../../Avatar';
import { Tag } from '../../../Tag';
import styles from '@orvain/styles/components/blocks/data/TimelineParts/PersonByline.module.css';

export interface PersonBylineProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  name: string;
  /** Role, in a soft Tag after the name ("Owner"). Normal case. */
  role?: string | undefined;
  /** Photo. */
  src?: string | undefined;
  /** A built-in persona photo. */
  persona?: PersonaId | undefined;
  /** Initials when there is no photo. */
  initials?: string | undefined;
  /** Presence dot on the face. */
  online?: boolean;
  /** Muted text after the role: a time, "edited". */
  meta?: ReactNode;
  /** Anything else on the line. */
  children?: ReactNode;
}

/** PersonByline — who wrote it: the DS Avatar (sm), the name, a role Tag (soft, pill, sm) and a muted time or extra. */
export const PersonByline = forwardRef<HTMLDivElement, PersonBylineProps>(
  ({ name, role, src, persona, initials, online = false, meta, children, className, ...rest }, ref) => (
    <div ref={ref} {...rest} className={clsx(styles.root, className)}>
      <Avatar
        size={24}
        variant={persona ? 'memoji' : src ? 'image' : 'text'}
        {...(persona ? { persona } : {})}
        {...(src ? { src } : {})}
        name={name}
        {...(initials ? { initials } : {})}
        {...(online ? { presence: 'online' as const } : {})}
        aria-hidden="true"
        alt=""
      />
      <span className={styles.name}>{name}</span>
      {role ? (
        <Tag size="sm" shape="pill">
          {role}
        </Tag>
      ) : null}
      {meta != null ? <span className={styles.meta}>{meta}</span> : null}
      {children}
    </div>
  ),
);
PersonByline.displayName = 'PersonByline';
