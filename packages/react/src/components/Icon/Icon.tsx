import { forwardRef } from 'react';
import type { IconDefinition, IconName } from '@orvain/icons';
import { IconBase, type IconBaseProps } from './IconBase';

export interface IconProps extends Omit<IconBaseProps, 'icon' | 'name' | 'color'> {
  color?: string;
  /** Icon name (`"chevron-down"`). Renders the icon registered under that name:
   *  register the ones you use with `registerIcons(…)` or every icon with
   *  `import '@orvain/icons/all'` (see the README, "Icons"). */
  name?: IconName;
  /** Icon definition (`import { iconChevronDown } from '@orvain/icons'`): needs
   *  no registration, and only the icons you import are bundled. Wins over
   *  `name` when both are given. */
  icon?: IconDefinition;
}

export const Icon = forwardRef<SVGSVGElement, IconProps>(({ name, icon, ...rest }, ref) => (
  <IconBase ref={ref} icon={icon ?? name} {...rest} />
));

Icon.displayName = 'Icon';
