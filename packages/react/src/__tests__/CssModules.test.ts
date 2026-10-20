import { describe, expect, it } from 'vitest';
import { moduleClass } from '@orvain/utils';
import styles from '@orvain/styles/components/FlatButton/FlatButton.module.css';
import { cssModules as c } from '../../../../tests/cases/CssModules';

// The type-level cases are checked by `pnpm test:types`: each `@ts-expect-error`
// fails the type check if the line it marks ever compiles.
describe(c.name, () => {
  it(c.declaredKeys, () => {
    expect(styles.button).toBe('button');
    expect(styles.intentBrand).toBe('intentBrand');
    expect(Object.keys(styles)).not.toContain('typo');
  });

  it(c.unknownKeyIsTypeError, () => {
    // @ts-expect-error -- FlatButton.module.css declares no `.typo` class.
    expect(styles.typo).toBeUndefined();
  });

  it(c.moduleClass, () => {
    const key = (k: 'intentBrand' | 'intentMissing') => k;
    expect(moduleClass(styles, key('intentBrand'))).toBe('intentBrand');
    expect(moduleClass(styles, key('intentMissing'))).toBeUndefined();
  });

  it(c.moduleClassKeyFamily, () => {
    const misspelt = (k: 'intnetBrand' | 'intnetError') => k;
    // @ts-expect-error -- no key of this type is a FlatButton class.
    expect(moduleClass(styles, misspelt('intnetBrand'))).toBeUndefined();
  });
});
