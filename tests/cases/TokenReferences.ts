/** Shared test-case titles for packages/{react,vue}/src/__tests__/TokenReferences.test.*. */
export const tokenReferences = {
  name: 'Token references',
  allDefined: 'every var(--orvain-…) in component CSS resolves to a token in tokens.css',
} as const;

/**
 * `--orvain-*` names component CSS may read without a token behind them:
 * documented consumer hooks that always carry a token fallback.
 */
export const tokenHookAllowlist: readonly RegExp[] = [
  /^--orvain-illustration-/,
  /^--orvain-global-font-family-sans$/,
];
