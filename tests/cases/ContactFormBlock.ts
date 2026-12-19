/** Shared test-case titles for packages/{react,vue}/src/__tests__/ContactFormBlock.test.* (the contact form block). */
export const contactFormBlock = {
  name: 'Contact form block',
  quiet: 'ContactFormBlock: nothing is flagged while you type; an untouched field is not checked when you leave it',
  blurTyped: 'ContactFormBlock: leaving a field you typed in checks it and says what to fix',
  summary: 'ContactFormBlock: Send with gaps opens an alert summary with one chip per field, and nothing typed is cleared',
  fixTicks: 'ContactFormBlock: fixing a field ticks its chip and the count; when the last is fixed the banner folds away',
  sendFlow: 'ContactFormBlock: a valid Send holds the button busy, then the column becomes the confirmation and the rail ticks Received',
  another: 'ContactFormBlock: Send another message brings the empty form back',
} as const;
