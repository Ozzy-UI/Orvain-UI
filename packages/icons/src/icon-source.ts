import type { IconDefinition } from './types';
import type { IconName } from './generated/registry';

/**
 * What a component prop that shows an icon accepts: a name (`'chevron-down'`,
 * resolved through the registered icons, see `registerIcons`) or a definition
 * (`iconChevronDown`, only that icon is bundled).
 *
 * `NoInfer` keeps generic inference (Vue's `withDefaults(defineProps<…>())`)
 * from expanding the name union against the object type, which otherwise
 * fails with TS2590 "union type too complex". Needs TypeScript ≥ 5.4.
 */
export type IconSource = NoInfer<IconName | IconDefinition>;
