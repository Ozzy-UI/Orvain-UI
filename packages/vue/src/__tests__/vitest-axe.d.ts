// vitest-axe 0.1 augments the pre-1.0 `Vi` namespace; declare its matcher on Vitest 2's Assertion.
import 'vitest';

declare module 'vitest' {
  interface Assertion {
    toHaveNoViolations(): void;
  }
}
