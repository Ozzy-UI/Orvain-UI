/** Shared test-case titles for packages/{react,vue}/src/__tests__/ChipSelection.test.*
 *  (Tag selectedTone / showCheck and TagChipGroup selection). */
export const chipSelection = {
  tone: 'Tag selectedTone="inverse": the selected chip takes the inverse class; the default keeps brand',
  indicator: 'Tag showCheck: the tick replaces the leading slot only while selected',
  single: 'TagChipGroup selection="single": toggle chips with aria-pressed; one on at a time; pressing it again keeps it on',
  multiple: 'TagChipGroup selection="multiple": each chip toggles and the selection is reported as a list',
  controlled: 'TagChipGroup value: controlled chips follow the value; uncontrolled starts from defaultValue',
  noSelection: 'TagChipGroup selection="none" (default): dismissible chips, no toggles',
  axe: 'chip selection: no axe violations',
} as const;
