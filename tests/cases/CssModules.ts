/** Shared test-case titles for packages/{react,vue}/src/__tests__/CssModules.test.*. */
export const cssModules = {
  name: 'CSS Modules (@orvain/styles)',
  declaredKeys: 'a class map exports the classes its stylesheet declares, and nothing else',
  unknownKeyIsTypeError: 'reading a class the stylesheet does not declare is a type error',
  moduleClass: 'moduleClass gives the class for a declared key and undefined for an undeclared one',
  moduleClassKeyFamily: 'moduleClass rejects a key type the stylesheet shares no class with',
} as const;
