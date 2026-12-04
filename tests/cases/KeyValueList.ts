/** Shared test-case titles for packages/{react,vue}/src/__tests__/KeyValueList.test.* */
export const keyValueList = {
  name: 'KeyValueList',
  semantics: 'is a <dl> of items, each a <div> holding the <dt> label and the <dd> value',
  defaults: 'defaults to the stacked layout, the plain label and the md size',
  props: 'layout, size, labelStyle, valueFirst and columns land on the list as classes',
  items: 'items renders one pair per entry, in order',
  icon: 'icon puts a glyph before the label',
  richLabel: 'a label can carry rich content (an element and text)',
  passThrough: 'class and data attributes reach the list and the item',
} as const;
