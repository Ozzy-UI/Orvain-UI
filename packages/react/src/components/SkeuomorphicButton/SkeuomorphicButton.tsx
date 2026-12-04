import { forwardRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { FlatButton } from '../FlatButton/FlatButton';

/** @deprecated Use `FlatButton depth="raised"`. The unused `tertiary` look is gone. */
export type SkeuomorphicButtonVariant = 'primary' | 'secondary';
/** @deprecated Use `FlatButton depth="raised"` with `FlatButtonIntent`. */
export type SkeuomorphicButtonIntent = 'neutral' | 'brand' | 'success' | 'warning' | 'error' | 'inverseOnDark';
/** @deprecated Use `FlatButton depth="raised"`. */
export type SkeuomorphicButtonState = 'default' | 'hover' | 'focused' | 'pressed';
/** @deprecated Use `FlatButton depth="raised"` with `size` (2xs 24 · xs 32 · sm 40 · md 48 · lg 60 · xl 72). */
export type SkeuomorphicButtonSize = '2xs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';

type CommonProps = {
  label?: string;
  children?: ReactNode;
  variant?: SkeuomorphicButtonVariant;
  intent?: SkeuomorphicButtonIntent;
  pill?: boolean;
  leftIcon?: boolean;
  rightIcon?: boolean;
  swapLeftIcon?: ReactNode | null;
  swapRightIcon?: ReactNode | null;
  onlyIcon?: boolean;
  disabled?: boolean;
  state?: SkeuomorphicButtonState;
  size?: SkeuomorphicButtonSize;
  translucent?: boolean;
  className?: string;
};

type ButtonOnlyProps = CommonProps & { as?: 'button' } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'disabled'>;
type AnchorOnlyProps = CommonProps & { as: 'a'; href?: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children' | 'href'>;

/** @deprecated Use `FlatButton depth="raised"`. */
export type SkeuomorphicButtonProps = ButtonOnlyProps | AnchorOnlyProps;

/**
 * @deprecated Use `<FlatButton depth="raised">`: the same face, now an option of FlatButton.
 * This wrapper maps the old props (`onlyIcon`, `as="a"`, default intent `neutral`) and will be removed in a later major.
 */
export const SkeuomorphicButton = forwardRef<HTMLButtonElement | HTMLAnchorElement, SkeuomorphicButtonProps>((props, ref) => {
  const { as = 'button', onlyIcon = false, intent = 'neutral', variant = 'primary', leftIcon = true, rightIcon = true, state = 'default', swapLeftIcon, children, ...rest } = props as CommonProps & {
    as?: 'button' | 'a';
    href?: string;
    [key: string]: unknown;
  };
  const href = as === 'a' ? ((rest.href as string | undefined) ?? '') : undefined;
  return (
    <FlatButton
      ref={ref as never}
      {...(rest as object)}
      depth="raised"
      leftIcon={leftIcon}
      rightIcon={rightIcon}
      state={state}
      variant={variant}
      intent={intent}
      iconOnly={onlyIcon}
      swapLeftIcon={onlyIcon ? null : (swapLeftIcon ?? null)}
      swapSoloIcon={onlyIcon ? (swapLeftIcon ?? children ?? null) : null}
      {...(href !== undefined ? { href } : null)}
    >
      {onlyIcon ? undefined : children}
    </FlatButton>
  );
});

SkeuomorphicButton.displayName = 'SkeuomorphicButton';
