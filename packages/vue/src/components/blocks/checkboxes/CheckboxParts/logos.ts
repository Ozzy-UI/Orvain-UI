/* The apps the connected-app blocks show, by key: each one is a logo from the logo set
   (`@orvain/assets`), drawn by `Logo`. Internal to the blocks, not exported. */
import type { LogoName } from '@orvain/assets';

export interface AppMark {
  name: string;
  /** The logo set name. */
  logo: LogoName;
}

export const APP_MARKS: Record<string, AppMark> = {
  github: { name: 'GitHub', logo: 'github' },
  figma: { name: 'Figma', logo: 'figma' },
  linear: { name: 'Linear', logo: 'linear' },
  notion: { name: 'Notion', logo: 'notion' },
  googledrive: { name: 'Google Drive', logo: 'google-drive' },
  dropbox: { name: 'Dropbox', logo: 'dropbox' },
  zoom: { name: 'Zoom', logo: 'zoom' },
  gmail: { name: 'Gmail', logo: 'gmail' },
  googlecalendar: { name: 'Google Calendar', logo: 'google-calendar' },
  asana: { name: 'Asana', logo: 'asana' },
  okta: { name: 'Okta', logo: 'okta' },
  applemusic: { name: 'Apple Music', logo: 'apple-music' },
  discord: { name: 'Discord', logo: 'discord' },
  stripe: { name: 'Stripe', logo: 'stripe' },
  hubspot: { name: 'HubSpot', logo: 'hubspot' },
  youtube: { name: 'YouTube', logo: 'youtube' },
  x: { name: 'X', logo: 'twitter-x' },
  instagram: { name: 'Instagram', logo: 'instagram' },
  airbnb: { name: 'Airbnb', logo: 'airbnb' },
  googleg: { name: 'Google', logo: 'google' },
  google: { name: 'Google', logo: 'google' },
};

export const appMark = (key: string | undefined): AppMark | undefined => (key ? APP_MARKS[key] : undefined);
