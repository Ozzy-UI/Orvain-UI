import type { OrvainMessageKey, OrvainMessages, OrvainMessageValues, OrvainTranslate } from './types';

export { orvainMessagesEn } from './en';
export * from './en/common';
export * from './en/forms';
export * from './en/dates';
export * from './en/editor';
export * from './en/data';
export * from './en/kpiMetricBlocksB';
export * from './en/dataFormStacked';
export * from './en/formApplication';
export * from './en/filterTable';
export * from './en/popoverContext';
export * from './en/popoversLinks';
export * from './en/popoverData';
export * from './en/metricPopover';
export * from './en/popoverPassword';
export * from './en/tablesShared';
export * from './en/breadcrumbFolded';
export * from './en/breadcrumbMenus';
export * from './en/breadcrumbGlide';
export * from './en/calendar';
export * from './en/progress';
export * from './en/timePickers';
export * from './en/color';
export * from './en/navigation';
export * from './en/general';
export * from './en/map';
export * from './en/aiBlocks';
export * from './en/aiPanelState';
export * from './en/billing';
export * from './en/media';
export * from './en/marketing';
export * from './en/tablesTb';
export * from './en/buttonGroups';
export { orvainMessagesAr } from './ar';
export { orvainMessagesFr } from './fr';
export type { OrvainMessageKey, OrvainMessages, OrvainMessageValues, OrvainTranslate } from './types';

/** Fills `{name}` placeholders; a placeholder without a value stays as written. */
export function formatMessage(template: string, values?: OrvainMessageValues): string {
  if (!values) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    Object.prototype.hasOwnProperty.call(values, name) ? String(values[name]) : match,
  );
}

/** Some of the English words: one or more of the `en…` groups, or the whole list. */
export type OrvainEnglishGroup = Partial<Record<OrvainMessageKey, string>>;

/**
 * A translator: a key comes from `messages` (the app's language), else from the
 * English groups given, else the key itself is shown (a key missing from both
 * is a bug, and shows up as such). Components pass only their own English
 * groups, so each bundles only its own words.
 */
export function createTranslator(
  messages: Partial<OrvainMessages> | undefined,
  ...english: OrvainEnglishGroup[]
): OrvainTranslate {
  return (key: OrvainMessageKey, values?: OrvainMessageValues) => {
    let template = messages?.[key];
    for (let i = 0; template === undefined && i < english.length; i++) template = english[i]![key];
    return formatMessage(template ?? key, values);
  };
}
export * from './en/dataSignIn';
