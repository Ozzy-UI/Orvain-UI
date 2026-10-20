import type { ComputedRef, InjectionKey } from 'vue';

/** Shares the group's `disabled` with its items so they become natively disabled. */
export const buttonGroupDisabledKey: InjectionKey<ComputedRef<boolean>> = Symbol('ButtonGroupDisabled');

/** Shares the group's look (variant / Neutral Grey/Dark / Fancy) with its items. */
export interface ButtonGroupAppearance {
  variant: 'default' | 'v2';
  neutral: boolean;
  fancy: boolean;
  /** The selected item draws its fill as a sliding layer (see `slide`). */
  slide?: boolean;
}

export const buttonGroupAppearanceKey: InjectionKey<ComputedRef<ButtonGroupAppearance>> =
  Symbol('ButtonGroupAppearance');
