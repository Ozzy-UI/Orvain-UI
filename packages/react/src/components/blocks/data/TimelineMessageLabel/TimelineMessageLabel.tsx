import { forwardRef, type HTMLAttributes, type MouseEventHandler, type ReactNode } from 'react';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import { Avatar, type PersonaId } from '../../../Avatar';
import { FileTypeIcon, type FileTypeIconType } from '../../../FileTypeIcon';
import { IconBase } from '../../../Icon/IconBase';
import { iconTimelineArrowUpRightRound, iconTimelineHome } from '@orvain/icons';
import { FlatButton } from '../../../FlatButton';
import { moduleClass } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/data/TimelineMessageLabel/TimelineMessageLabel.module.css';

/** `avatar`: a face + name. `icon`: a glyph or file icon + label. `primary` / `secondary`: plain text. `tag`: an @mention. `action`: a button or link pill. */
export type TimelineMessageLabelType = 'avatar' | 'icon' | 'primary' | 'secondary' | 'tag' | 'action';

export interface TimelineMessageLabelProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children' | 'onClick'> {
  /** Default `avatar`. */
  type?: TimelineMessageLabelType;
  /** The label text. */
  label: ReactNode;
  /** `avatar`: built-in persona photo. */
  persona?: PersonaId;
  /** `icon`: glyph before the label. Default the home glyph; `action`: leading glyph (none by default). */
  icon?: IconSource | undefined;
  /** `icon`: show a file type icon instead of a glyph (e.g. the uploaded file). */
  fileType?: FileTypeIconType | undefined;
  /** `action`: renders a link. */
  href?: string;
  /** `action`: click handler (renders a button when there is no `href`). */
  onClick?: MouseEventHandler<HTMLButtonElement | HTMLAnchorElement>;
  /** `action`: trailing arrow (opens elsewhere). Default true. */
  external?: boolean;
}

/** One piece of a timeline sentence: a person, an icon, text, an @mention or an action pill. */
export const TimelineMessageLabel = forwardRef<HTMLSpanElement, TimelineMessageLabelProps>(
  ({ type = 'avatar', label, persona, icon, fileType, href, onClick, external = true, className, ...rest }, ref) => (
    <span ref={ref} className={clsx(styles.root, moduleClass(styles, type), className)} {...rest}>
      {type === 'avatar' ? <Avatar aria-hidden="true" size={24} variant="image" {...(persona ? { persona } : {})} alt="" /> : null}
      {type === 'icon' ? (
        fileType ? (
          <FileTypeIcon type={fileType} size={20} />
        ) : (
          <IconBase icon={icon ?? iconTimelineHome} size={20} aria-hidden="true" />
        )
      ) : null}
      {type === 'action' ? (
        <FlatButton
          {...(href != null ? { href } : {})}
          className={styles.actionButton!}
          variant="secondary"
          intent="neutral"
          size="sm"
          pill
          leftIcon={false}
          rightIcon={false}
          swapLeftIcon={icon ? <IconBase icon={icon} size={16} /> : null}
          swapRightIcon={external ? <IconBase icon={iconTimelineArrowUpRightRound} size={16} /> : null}
          {...(onClick ? { onClick } : {})}
        >
          {label}
        </FlatButton>
      ) : (
        <span>{label}</span>
      )}
    </span>
  ),
);
TimelineMessageLabel.displayName = 'TimelineMessageLabel';
