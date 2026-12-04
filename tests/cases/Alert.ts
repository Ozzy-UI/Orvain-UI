/** Shared test-case titles for packages/{react,vue}/src/__tests__/Alert.test.* */
export const alert = {
  name: 'Alert',
  tint: 'default tint look is the inline alert: title, body, link actions and a × only with a dismiss handler',
  bar: 'bar look is the page banner: Banner intents map onto it and the × reports a dismiss',
  wrappers: 'Banner and PremiumBanner are wrappers that draw the same markup as the Alert looks',
  card: 'card look: tinted status square with the status glyph, title, body, pill actions and a ×',
  wash: 'wash look: tinted card with a solid status square; busy turns the glyph into a turning refresh',
  placement: 'card actions sit below the text, in a footer with the meta line, or inline on the title line',
  toggle: 'expandable toggle: the chevron reports the open state asked for and the body clamps while closed',
  header: 'expandable header: the whole header is the disclosure and the details sit in a labelled region',
  slots: 'before, after and the dismiss adornment land at the start, the end and inside the ×',
  insight: 'insight look: solid 40px square, title over one line, actions and a ×',
} as const;
