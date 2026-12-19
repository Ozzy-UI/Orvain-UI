import { CommandMenuEmpty } from '../../../CommandMenu/CommandMenuEmpty';

export interface CmEmptyProps {
  title: string;
  help: string;
}

/** The empty state: the isometric picture, then what is missing and what to try. */
export function CmEmpty({ title, help }: CmEmptyProps) {
  return <CommandMenuEmpty title={title} description={help} />;
}
