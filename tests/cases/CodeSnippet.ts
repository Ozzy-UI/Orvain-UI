/** Shared test names of the CodeSnippet options (React and Vue run the same cases). */
export const codeSnippet = {
  framed: 'CodeSnippet: the framed default keeps the file name, Copy and one keyboard-scrollable code region',
  flush: 'CodeSnippet: appearance="flush" draws one row per line with its number, no frame and no built-in header when hidden',
  diff: 'CodeSnippet: diff lines show the + / − sign, the add / delete kind and the old and new numbers',
  header: 'CodeSnippet: a custom header replaces the file name + Copy row; headerActions sit before Copy',
  annotation: 'CodeSnippet: an annotation row renders under its line only',
  hooks: 'CodeSnippet: lineProps and regionProps land on the rows and the region; table exposes row and cell roles',
  wrap: 'CodeSnippet: a flush snippet that wraps has no extra tab stop',
} as const;
