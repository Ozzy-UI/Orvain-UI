import type { InjectionKey } from 'vue';

/**
 * Internal: the class EditorToolbar gives every `toolbar` EditorIconButton drawn inside
 * its bar, its own items and the ones its `custom` slot draws (assignee, mention,
 * link…), so a custom control gets the same round shape and states as its neighbours.
 */
export const editorToolbarButtonClass: InjectionKey<string> = Symbol('editorToolbarButtonClass');
