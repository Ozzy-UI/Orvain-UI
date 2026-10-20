/** Shared test-case titles for packages/{react,vue}/src/__tests__/Theming.test.* (compiled tokens + status text colours). */
export const theming = {
  name: 'Theming tokens',
  darkOptIn: 'dark values only apply under data-theme="dark" or data-theme="system", never from the OS alone',
  systemMatchesDark: 'data-theme="system" in an OS-dark context declares exactly the data-theme="dark" values',
  fontFamilySans: '--orvain-global-font-family-sans aliases the primary typeface',
  statusText: 'status text colours reach 4.5:1 on white and on the tints they sit on',
  solidFills: 'labels on solid status fills reach 4.5:1',
  componentText: 'status-coloured component text uses content tokens, not focus-ring tokens',
} as const;
