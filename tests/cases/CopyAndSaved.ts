/** Shared test-case titles for packages/{react,vue}/src/__tests__/CopyAndSaved.test.* (the copy option on IconButton / FlatButton, and SavedNote's saving step, dot look and action). */
export const copyAndSaved = {
  name: 'Copy option and saved note',
  iconButtonCopy: 'IconButton copy: a click puts the text on the clipboard, swaps to the tick, announces "Copied" and reports the value, then rests after the copy time',
  iconButtonCopyTip: 'IconButton copy: copyTip shows the copied words above, a function value is read at click time and copyAnnounce false leaves the announcing to the caller',
  flatButtonCopy: 'FlatButton copy: the label swaps to doneLabel and back after the copy time, and the click handler still runs',
  flatButtonCopyRight: 'FlatButton copy: with no left icon the right icon turns into the tick, and without doneLabel the copy is announced',
  savedNoteSaving: 'SavedNote saving: the mark is a breathing dot and savingLabel replaces the words',
  savedNoteDot: 'SavedNote dot: a status dot, live words and an action after them',
} as const;
