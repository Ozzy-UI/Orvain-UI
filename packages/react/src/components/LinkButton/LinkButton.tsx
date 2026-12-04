import {
  forwardRef,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type ReactElement,
  type ReactNode,
} from 'react';
import { Link, type LinkIcon, type LinkProps, type LinkTone } from '../Link';

/**
 * @deprecated Use `Link` with `variant="standalone"` and `tone`: `neutral` → `muted`,
 * `inverseOnDark` → `inverse`; the others keep their name.
 */
export type LinkButtonIntent =
  | 'neutral'
  | 'ink'
  | 'inverseOnDark'
  | 'brand'
  | 'success'
  | 'warning'
  | 'error'
  | 'placeholder';
/** @deprecated Use `LinkState`. Forced visual state — for docs / visual tests only, not product code. */
export type LinkButtonState = 'default' | 'hover' | 'focused' | 'pressed';

type CommonProps = {
  label?: string;
  children?: ReactNode;
  intent?: LinkButtonIntent;
  /** Figma "Default Underline?" — underline always on, plus a hover surface. */
  defaultUnderline?: boolean;
  leftIcon?: boolean;
  rightIcon?: boolean;
  swapLeftIcon?: ReactNode | null;
  swapRightIcon?: ReactNode | null;
  disabled?: boolean;
  state?: LinkButtonState;
  className?: string;
};

/** @deprecated Use `LinkAsButtonProps`. */
export type LinkButtonAsButtonProps = CommonProps & {
  href?: undefined;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'disabled'>;

/** @deprecated Use `LinkAsLinkProps`. */
export type LinkButtonAsLinkProps = CommonProps & {
  href: string;
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children' | 'href'>;

/** @deprecated Use `LinkProps`. */
export type LinkButtonProps = LinkButtonAsButtonProps | LinkButtonAsLinkProps;

const TONE: Record<LinkButtonIntent, LinkTone> = {
  neutral: 'muted',
  ink: 'ink',
  inverseOnDark: 'inverse',
  brand: 'brand',
  success: 'success',
  warning: 'warning',
  error: 'error',
  placeholder: 'placeholder',
};

const icon = (show: boolean, swap: ReactNode | null | undefined): LinkIcon =>
  swap != null ? (swap as ReactElement) : show ? 'chevron' : 'none';

/**
 * @deprecated Use `Link` with `variant="standalone"`: `intent` → `tone` (`neutral` →
 * `muted`, `inverseOnDark` → `inverse`), `defaultUnderline` → `underline="always"`,
 * `leftIcon` / `swapLeftIcon` → `leadingIcon`, `rightIcon` / `swapRightIcon` →
 * `trailingIcon`, `label` → children. It draws exactly what `Link` draws.
 */
export const LinkButton = forwardRef<HTMLButtonElement | HTMLAnchorElement, LinkButtonProps>((props, ref) => {
  const {
    label,
    children,
    intent = 'neutral',
    defaultUnderline = false,
    leftIcon = true,
    rightIcon = true,
    swapLeftIcon = null,
    swapRightIcon = null,
    state = 'default',
    ...rest
  } = props as CommonProps & { [key: string]: unknown };
  return (
    <Link
      {...(rest as LinkProps)}
      ref={ref}
      variant="standalone"
      tone={TONE[intent]}
      underline={defaultUnderline ? 'always' : 'hover'}
      leadingIcon={icon(leftIcon, swapLeftIcon)}
      trailingIcon={icon(rightIcon, swapRightIcon)}
      state={state}
    >
      {children ?? label}
    </Link>
  );
});

LinkButton.displayName = 'LinkButton';
