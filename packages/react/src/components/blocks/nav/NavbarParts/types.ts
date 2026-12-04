import type { HTMLAttributes } from 'react';
import type { NavbarContent, NavbarImages } from '@orvain/utils';

interface NavbarBlockBase extends Omit<HTMLAttributes<HTMLDivElement>, 'content' | 'children'> {
  /** Everything the bar says (links, panels, people); the demo content when left out. */
  content?: NavbarContent | undefined;
  /** Pictures by key (`mark`, `ethan`, `morgan`, `noah`, `sarah`, `kit`, `fig`); without one a person shows their initial. */
  images?: NavbarImages | undefined;
  /** A link, menu row or result was chosen (its label). */
  onNavigate?: ((label: string) => void) | undefined;
}

export interface MarketingNavbarBlockProps extends NavbarBlockBase {
  /** Start signed in. */
  defaultSignedIn?: boolean | undefined;
  onSignedInChange?: ((signedIn: boolean) => void) | undefined;
}
export type CompactNavbarBlockProps = MarketingNavbarBlockProps;

export interface AppTopBarBlockProps extends NavbarBlockBase {
  /** The page the bar starts on (index into its pages). */
  defaultPage?: number | undefined;
  onPageChange?: ((index: number) => void) | undefined;
  onSignOut?: (() => void) | undefined;
}
export type MarketingNavbarGlideBlockProps = MarketingNavbarBlockProps;
export type MarketingNavbarInkBlockProps = MarketingNavbarBlockProps;
export type CompactNavbarGlideBlockProps = CompactNavbarBlockProps;
export type CompactNavbarInkBlockProps = CompactNavbarBlockProps;
export type AppTopBarGlideBlockProps = AppTopBarBlockProps;
export type AppTopBarInkBlockProps = AppTopBarBlockProps;
