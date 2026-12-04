import { forwardRef, type MouseEvent, type ReactNode } from 'react';
import { Switch, type SwitchBadgeTone, type SwitchProps } from '../Switch';

/** @deprecated Use `SwitchBadgeTone`. */
export type SwitchWithLabelBadgeTone = SwitchBadgeTone;

/** @deprecated Use `Switch` with `labelLayout="beside"` (or any of `description`, `subLabel`,
 *  `badge`, `linkLabel`, `inline`). */
export interface SwitchWithLabelProps
  extends Omit<
    SwitchProps,
    'id' | 'aria-describedby' | 'label' | 'labelPlacement' | 'labelLayout' | 'appearance' | 'busy' | 'locked' | 'nudge' | 'rest'
  > {
  /** Primary label text. Figma "editLabel". */
  label?: ReactNode;
  /** Parenthetical sublabel next to the primary label. */
  subLabel?: ReactNode;
  /** Inline pill (defaults to "New") rendered to the right of the sublabel. */
  badge?: ReactNode;
  /** Pill colours: `brand` (default, Figma) or `neutral` grey. */
  badgeTone?: SwitchWithLabelBadgeTone;
  /** One wrapping row: switch, title and pill flow on a line and wrap as
   *  needed (orvain.dev detail cards). The pill sits outside the label, so it
   *  is not part of the switch's name. No description or link. */
  inline?: boolean;
  /** Description paragraph beneath the title row. */
  description?: ReactNode;
  /** Inline link rendered below the description. */
  linkLabel?: ReactNode;
  /** When provided, the link renders as an `<a>` with this href. */
  linkHref?: string;
  /** Click handler for the link (called on both anchor and button forms). */
  onLinkClick?: (event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => void;
  /** Figma "↔️ Right/Left Switch=Yes" — flips Switch to the right side
   *  (Switch `labelPlacement="start"`). */
  rightSwitch?: boolean;
  /** Figma "📌 State=Read-Only" — locks the switch (visually matches the
   *  disabled treatment per Figma, but stays focusable and announces its
   *  state) while keeping label colours default and the link visible. */
  readOnly?: boolean;
  /** Optional id passed to the underlying button; auto-generated via useId() otherwise. */
  id?: string;
  /** Overrides forwarded to the inner `<Switch>`.
   *  @example <SwitchWithLabel switchToggleProps={{ size: 'md', intent: 'grey' }} /> */
  switchToggleProps?: Partial<SwitchProps>;
}

/**
 * @deprecated Merged into `Switch`: use `<Switch labelLayout="beside" label="…" description="…" />`.
 * This wrapper renders exactly that and stays for existing imports.
 */
export const SwitchWithLabel = forwardRef<HTMLButtonElement, SwitchWithLabelProps>(
  ({ rightSwitch = false, intent = 'grey', badgeTone = 'brand', switchToggleProps, ...rest }, ref) => (
    <Switch
      ref={ref}
      labelLayout="beside"
      labelPlacement={rightSwitch ? 'start' : 'end'}
      intent={intent}
      badgeTone={badgeTone}
      {...rest}
      {...switchToggleProps}
    />
  ),
);

SwitchWithLabel.displayName = 'SwitchWithLabel';
