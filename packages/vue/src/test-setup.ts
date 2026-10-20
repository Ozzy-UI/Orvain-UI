import '@testing-library/jest-dom/vitest';
import 'vitest-axe/extend-expect';
import * as axeMatchers from 'vitest-axe/matchers';
import { expect } from 'vitest';
import '../../../tests/setup/jsdom-polyfills';

expect.extend(axeMatchers);
