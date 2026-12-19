/** Shared test-case titles for packages/{react,vue}/src/__tests__/Alert.test.* */
export const alert = {
  name: 'Alert',
  tint: 'default look is the soft wash alert: title, body, pill actions and a × only with a dismiss handler',
  bar: 'bar look is the page banner (soft or solid): Banner intents map onto it and the × reports a dismiss',
  card: 'card look: tinted status square with the status glyph, title, body, pill actions and a ×',
  wash: 'wash look: tinted card with a solid status square; busy turns a spinner in the square',
  placement: 'card actions sit below the text, in a footer with the meta line, or inline on the title line',
  toggle: 'expandable toggle: the chevron reports the open state asked for and the body clamps while closed',
  header: 'expandable header: the whole header is the disclosure and the details sit in a labelled region',
  slots: 'before, after and the dismiss adornment land at the start, the end and inside the ×',
} as const;
