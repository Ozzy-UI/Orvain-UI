import { forwardRef, type CSSProperties, type HTMLAttributes, type MouseEventHandler, type ReactNode } from 'react';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import { Avatar, type AvatarVariant, type PersonaId } from '../../../Avatar';
import { FileTypeIcon, type FileTypeIconType } from '../../../FileTypeIcon';
import { IconBase } from '../../../Icon/IconBase';
import { iconTimelineArrowUpRightRound, iconTimelineHome } from '@orvain/icons';
import { FlatButton } from '../../../FlatButton';
import { moduleClass } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/data/TimelineMessageLabel/TimelineMessageLabel.module.css';

/** Figma "Type" axis of Message Label Items. */
export type TimelineMessageLabelType = 'avatar' | 'icon' | 'primary' | 'secondary' | 'tag' | 'action';
/** Figma "Size" axis: `md` = Label/Large (16), `sm` = Label/Medium (14). */
export type TimelineMessageLabelSize = 'md' | 'sm';

export interface TimelineMessageLabelProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children' | 'onClick'> {
  /** Figma "Type". Default `avatar` (the Figma default variant). */
  type?: TimelineMessageLabelType;
  /** Figma "Size". Default `md`. */
  size?: TimelineMessageLabelSize;
  /** The label text (Figma "Label" / "@Label"). */
  label: ReactNode;
  /** `avatar`: built-in persona photo. */
  persona?: PersonaId;
  /** `avatar`: image source (overrides the persona photo). */
  avatarSrc?: string;
  /** `avatar`: show the verified and online badges, as drawn. Default true. */
  avatarBadges?: boolean;
  /** `avatar`: show the verified badge (with `avatarBadges`). Default true;
   *  false keeps only the online dot. */
  avatarVerified?: boolean;
  /** `avatar`: Avatar style. Default `image`; `memoji` is cropped to the face. */
  avatarVariant?: AvatarVariant;
  /** `avatar`: disc colour behind a memoji / cut-out (any CSS colour). */
  avatarBg?: string;
  /** `icon`: glyph before the label. Default the Figma home glyph; `action`: leading glyph (none by default). */
  icon?: IconSource | undefined;
  /** `icon`: show a file type icon instead of a glyph (e.g. the uploaded file). */
  fileType?: FileTypeIconType | undefined;
  /** `action`: renders a link. */
  href?: string;
  /** `action`: click handler (renders a button when there is no `href`). */
  onClick?: MouseEventHandler<HTMLButtonElement | HTMLAnchorElement>;
  /** `action`: trailing ↗ arrow (opens elsewhere). Default true. */
  external?: boolean;
}

/** Figma "Message Label Items {1.0]" (7243:2473). */
export const TimelineMessageLabel = forwardRef<HTMLSpanElement, TimelineMessageLabelProps>(
  (
    {
      type = 'avatar',
      size = 'md',
      label,
      persona,
      avatarSrc,
      avatarBadges = true,
      avatarVerified = true,
      avatarVariant = 'image',
      avatarBg,
      icon,
      fileType,
      href,
      onClick,
      external = true,
      className,
      ...rest
    },
    ref,
  ) => (
    <span
      ref={ref}
      className={clsx(styles.root, styles[size], moduleClass(styles, type), type === 'avatar' && avatarVariant === 'memoji' && styles.memoji, className)}
      {...rest}
    >
      {type === 'avatar' ? (
        <Avatar
          aria-hidden="true"
          size={24}
          variant={avatarVariant}
          {...(persona ? { persona } : {})}
          {...(avatarSrc ? { src: avatarSrc } : {})}
          {...(avatarBg ? { style: { '--avatar-bg': avatarBg } as CSSProperties } : {})}
          alt=""
          showVerifiedBadge={avatarBadges && avatarVerified}
          showOnlineStatus={avatarBadges}
        />
      ) : null}
      {type === 'icon' ? (
        fileType ? (
          <FileTypeIcon type={fileType} size={20} />
        ) : (
          <IconBase icon={icon ?? iconTimelineHome} size={20} aria-hidden="true" />
        )
      ) : null}
      {type === 'action' ? (
        href != null ? (
          <FlatButton
            depth="raised"
            href={href}
            className={styles.actionButton!}
            variant="secondary"
            intent="neutral"
            size="sm"
            leftIcon={false}
            rightIcon={false}
            swapLeftIcon={icon ? <IconBase icon={icon} size={16} /> : null}
            swapRightIcon={external ? <IconBase icon={iconTimelineArrowUpRightRound} size={16} className={styles.arrow} /> : null}
            {...(onClick ? { onClick } : {})}
          >
            {label}
          </FlatButton>
        ) : (
          <FlatButton
            depth="raised"
            className={styles.actionButton!}
            variant="secondary"
            intent="neutral"
            size="sm"
            leftIcon={false}
            rightIcon={false}
            swapLeftIcon={icon ? <IconBase icon={icon} size={16} /> : null}
            swapRightIcon={external ? <IconBase icon={iconTimelineArrowUpRightRound} size={16} className={styles.arrow} /> : null}
            {...(onClick ? { onClick } : {})}
          >
            {label}
          </FlatButton>
        )
      ) : (
        <span>{label}</span>
      )}
    </span>
  ),
);
TimelineMessageLabel.displayName = 'TimelineMessageLabel';
