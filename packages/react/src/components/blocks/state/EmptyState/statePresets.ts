import type { OrvainTranslate } from '@orvain/utils';
import type { IllustrationName } from '@orvain/assets';

/**
 * The shared table behind the EmptyState presets: preset name -> its default
 * illustration and the i18n keys of its copy.
 * `illustration={false}` on a preset drops the picture; there is no icon fallback.
 */
export const STATE_PRESETS = {
  error: {
    illustration: 'something-went-wrong-filled-floor',
    titleKey: 'data.errorState.title',
  },
  notFound: {
    illustration: 'not-found-filled-floor',
    titleKey: 'data.notFoundState.title',
    descriptionKey: 'data.notFoundState.description',
  },
  maintenance: {
    illustration: 'under-maintenance-filled-floor',
    titleKey: 'data.maintenanceState.title',
    descriptionKey: 'data.maintenanceState.description',
  },
  permissionDenied: {
    illustration: 'locked-filled-floor',
    titleKey: 'data.permissionDeniedState.title',
    descriptionKey: 'data.permissionDeniedState.description',
  },
  success: {
    illustration: 'success-filled-floor',
  },
} as const satisfies Record<
  string,
  {
    illustration: IllustrationName;
    titleKey?: string;
    descriptionKey?: string;
  }
>;

export type StatePresetName = keyof typeof STATE_PRESETS;

/** The preset's default title and description, translated with `t` (empty for `success`). */
export function statePresetCopy(
  name: StatePresetName,
  t: OrvainTranslate,
): { title?: string; description?: string } {
  const preset = STATE_PRESETS[name] as { illustration: IllustrationName; titleKey?: string; descriptionKey?: string };
  return {
    ...(preset.titleKey ? { title: t(preset.titleKey as never) } : {}),
    ...(preset.descriptionKey ? { description: t(preset.descriptionKey as never) } : {}),
  };
}
