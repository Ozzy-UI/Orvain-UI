export { MessageComposer } from './MessageComposer';
export type {
  MessageComposerProps,
  MessageComposerReply,
  MessageComposerFile,
} from './MessageComposer';
// The same components with the icon-name lookup installed (see ./*.public.ts);
// the package entries export these. Library code imports the plain ones.
export { MessageComposerWithIconNames } from './MessageComposer.public';
