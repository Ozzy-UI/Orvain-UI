/** Demo content and labels of the alert blocks (English). Everything the block says is data: pass `copy` to replace any of it. */

export type AlertStatus = 'success' | 'info' | 'warning' | 'error';
export type AlertKind = 'simple' | 'actions' | 'expandable';
/** refined = bar timer along the bottom edge, ring = the close button is the timer, wash = the tint is the timer. */
export type AlertLook = 'refined' | 'ring' | 'wash';

export interface AlertSimpleCopy {
  t: string;
  L: string;
}
export interface AlertActionsCopy {
  t: string;
  b: string;
  p: string;
  s: string;
  bt: string;
  job: string;
  dt: string;
  db: string;
  Lt: string;
  Lb: string;
  Lp: string;
  Ls: string;
}
export interface AlertExpandableCopy {
  t: string;
  b: string;
  f: [string, string][];
  tl: [string, string, number?][];
  p: string;
  s: string;
  Lt: string;
  Lb: string;
}
export interface AlertScreenCopy {
  crumb: string;
  title: string;
  rows: [string, string][];
}
export interface AlertBlockLabels {
  statusGroup: string;
  success: string;
  info: string;
  warning: string;
  error: string;
  dismiss: string;
  showDetails: string;
  hideDetails: string;
  staysOpen: string;
  closesIn: string;
  seconds: string;
  paused: string;
  pausedOpen: string;
  working: string;
  cancel: string;
  closed: string;
  showAgain: string;
  pinned: string;
  secondsLeft: string;
  secondLeft: string;
  timerNote: string;
  workspace: string;
}
export interface AlertBlockCopy {
  simple: Record<AlertStatus, AlertSimpleCopy>;
  actions: Record<AlertStatus, AlertActionsCopy>;
  expandable: Record<AlertStatus, AlertExpandableCopy>;
  screens: Record<'simple' | 'actions' | 'expandable', AlertScreenCopy>;
  hints: Record<'simple' | 'actions' | 'expandable', string>;
}

export const DEFAULT_ALERT_LABELS: AlertBlockLabels = {
  statusGroup: 'Status',
  success: 'Success',
  info: 'Info',
  warning: 'Warning',
  error: 'Error',
  dismiss: 'Dismiss',
  showDetails: 'Show details',
  hideDetails: 'Hide details',
  staysOpen: 'Stays until you close it',
  closesIn: 'Closes in',
  seconds: 's',
  paused: 'Paused',
  pausedOpen: 'Paused while open',
  working: 'Working\u2026',
  cancel: 'Cancel',
  closed: 'Alert closed',
  showAgain: 'Show again',
  pinned: 'Pinned',
  secondsLeft: 'about {n} s left',
  secondLeft: 'about 1 s left',
  timerNote: 'Closes after {n} seconds. Hover or focus pauses it.',
  workspace: 'Northwind design',
};

export const DEFAULT_ALERT_COPY: AlertBlockCopy = {
  simple: {
    success: {
      t: 'Your changes are live',
      L: 'Your changes to the Orvain UI 2.4 release notes, the pricing page and the onboarding emails are live for everyone',
    },
    info: {
      t: 'Syncing resumed for 3 projects',
      L: 'Syncing resumed for Northwind marketing site, Orvain UI documentation and the quarterly planning workspace',
    },
    warning: {
      t: 'This share link expires in 24 hours',
      L: 'The share link for “Quarterly planning, Northwind, final review copy” expires in 24 hours, on Saturday at 18:00',
    },
    error: {
      t: "We couldn't publish your changes",
      L: "We couldn't publish your changes to the Orvain UI 2.4 release notes because the review from Amelia Hernández-Okafor is still pending",
    },
  },
  actions: {
    success: {
      t: 'Workspace backup finished',
      b: "Last night's snapshot of Orvain Design System finished at 03:12. The 30 most recent are kept, and the last two are always pinned.",
      p: 'Restore from this',
      s: 'View the log',
      bt: 'Restoring the workspace',
      job: '40 GB',
      dt: 'Workspace restored to 03:12',
      db: "Everything is back as it was at 03:12. Today's edits are kept as a separate version.",
      Lt: "Last night's workspace backup of Orvain Design System and its 214 linked libraries finished",
      Lb: 'The snapshot finished at 03:12 and holds 40 GB across 214 linked libraries. The 30 most recent snapshots are kept, the last two are always pinned, and older ones move to cold storage after 90 days.',
      Lp: 'Restore the workspace from this snapshot',
      Ls: 'View the full backup log',
    },
    info: {
      t: 'Orvain UI 2.5 is ready to install',
      b: 'Adds the quick date picker and 14 fixes. Installing takes about a minute and keeps your settings.',
      p: 'Install now',
      s: 'Release notes',
      bt: 'Installing Orvain UI 2.5',
      job: '86 MB',
      dt: 'Orvain UI 2.5 is installed',
      db: 'Every project picks it up on its next reload.',
      Lt: 'Orvain UI 2.5, with the quick date picker and the new status modals, is ready to install',
      Lb: 'Adds the quick date picker, the status modals and 14 fixes across forms and navigation. Installing takes about a minute, keeps your settings and tokens, and can be rolled back from the release history.',
      Lp: 'Install Orvain UI 2.5 now',
      Ls: 'Read the full release notes',
    },
    warning: {
      t: 'Storage is 92% full',
      b: '37 of 40 GB used. Uploads stop at 40 GB, and clearing backups older than 90 days frees about 18 GB.',
      p: 'Clear old backups',
      s: 'Upgrade plan',
      bt: 'Clearing old backups',
      job: '18 GB',
      dt: '18 GB freed',
      db: 'Storage is at 48%: 19 of 40 GB used.',
      Lt: 'Workspace storage for Northwind design is 92% full, and uploads stop at 40 GB',
      Lb: '37 of 40 GB used across 1,284 files and 30 backups. Uploads stop at 40 GB, and clearing backups older than 90 days frees about 18 GB without touching any file in use.',
      Lp: 'Clear backups older than 90 days',
      Ls: 'Upgrade to the 200 GB plan',
    },
    error: {
      t: 'Workspace backup failed',
      b: "Last night's snapshot stopped at 03:12 with 40 GB still to copy. Nothing already backed up was lost, and the next run picks up where this one left off.",
      p: 'Run it again',
      s: 'View the log',
      bt: 'Backing up the workspace',
      job: '40 GB',
      dt: 'Workspace backup finished',
      db: 'The snapshot finished at 03:16 and is ready to restore from.',
      Lt: "Last night's workspace backup of Orvain Design System and its 214 linked libraries failed",
      Lb: 'The snapshot stopped at 03:12 with 40 GB still to copy because the storage provider timed out. Nothing already backed up was lost, and the next run picks up exactly where this one left off.',
      Lp: 'Run the backup again now',
      Ls: 'View the full backup log',
    },
  },
  expandable: {
    success: {
      t: 'Payment method updated',
      b: 'Visa ending 4242 is now the card on file. The next invoice, on 1 November, is charged to it, and receipts go to billing@northwind.dev.',
      f: [
        ['Card', 'Visa •••• 4242'],
        ['Next charge', '1 Nov · $240.00'],
        ['Receipts to', 'billing@northwind.dev'],
      ],
      tl: [
        ['09:41', 'Visa ending 4242 added by Cara', 1],
        ['09:41', 'Verified by the bank'],
        ['1 Nov', 'Next invoice charged to it'],
      ],
      p: 'View the invoice',
      s: 'Manage billing',
      Lt: 'The payment method for Northwind design (Business plan, 20 seats) was updated by Cara Delacroix-Whitfield',
      Lb: 'Visa ending 4242 is now the card on file for the Business plan. The next invoice, on 1 November, is charged to it, receipts go to billing@northwind.dev, and the old Mastercard ending 8812 has been removed from the account.',
    },
    info: {
      t: 'Maintenance on Sunday at 02:00 UTC',
      b: "Editing is read-only for about 20 minutes while the database moves. Nothing saved is affected, and comments made in that window post once it's back.",
      f: [
        ['When', 'Sun 9 Nov, 02:00–02:20'],
        ['Affects', 'Editing and uploads'],
        ['Still works', 'Viewing and exports'],
      ],
      tl: [
        ['02:00', 'Editing pauses, viewing stays on'],
        ['02:10', 'Database moves to the new region', 1],
        ['02:20', 'Editing is back, queued comments post'],
      ],
      p: 'Add to calendar',
      s: 'Status page',
      Lt: 'Scheduled maintenance on Sunday 9 November at 02:00 UTC while the workspace database moves to the EU region',
      Lb: "Editing is read-only for about 20 minutes while the database moves to the new region. Nothing saved is affected, viewing and exports keep working, and comments made in that window are queued and post once it's back.",
    },
    warning: {
      t: '3 seats expire on 30 November',
      b: 'Cara, Noah and Mia keep access until the end of the month. After that, their drafts move to the shared folder and their comments stay.',
      f: [
        ['Seats', '3 of 20'],
        ['Expire', '30 Nov'],
        ['Their drafts', 'Move to Shared'],
      ],
      tl: [
        ['Today', 'Renewal reminder sent to you'],
        ['23 Nov', 'Last reminder to the owners'],
        ['30 Nov', 'Seats expire, drafts move to Shared', 1],
      ],
      p: 'Renew seats',
      s: 'Manage seats',
      Lt: '3 seats on the Business plan expire on 30 November unless they are renewed before then',
      Lb: 'Cara Delacroix-Whitfield, Noah Abernathy and Mia Oyelaran-Castellanos keep access until the end of the month. After that, their 46 drafts move to the shared folder, their comments stay, and they can be invited back at any time.',
    },
    error: {
      t: 'Payment method declined',
      b: 'Visa ending 4242 was declined by the issuing bank. The plan stays active until 1 November, so there is time to add another card.',
      f: [
        ['Card', 'Visa •••• 4242'],
        ['Reason', 'Declined by the bank'],
        ['Active until', '1 Nov'],
      ],
      tl: [
        ['03:12', 'Charge of $240.00 attempted'],
        ['03:12', 'Declined by the issuing bank', 1],
        ['1 Nov', 'Plan pauses without a valid card'],
      ],
      p: 'Add another card',
      s: 'Contact support',
      Lt: 'The payment method for Northwind design (Business plan, 20 seats) was declined by the issuing bank',
      Lb: 'Visa ending 4242 was declined by the issuing bank when the $240.00 renewal was charged at 03:12. The plan stays active until 1 November, so there is time to add another card or ask the bank to approve the charge.',
    },
  },
  screens: {
    simple: {
      crumb: 'Releases',
      title: 'Drafts',
      rows: [
        ['Orvain UI 2.4 release notes', 'Published \u00b7 2 h ago'],
        ['Pricing page copy', 'In review \u00b7 Yesterday'],
        ['Onboarding emails', 'Draft \u00b7 3 days ago'],
      ],
    },
    actions: {
      crumb: 'Backups',
      title: 'Snapshots',
      rows: [
        ['Nightly snapshot', '03:12 \u00b7 40 GB'],
        ['Weekly snapshot', 'Sun 03:00 \u00b7 38 GB'],
        ['Manual snapshot', '2 Nov \u00b7 37 GB'],
      ],
    },
    expandable: {
      crumb: 'Billing',
      title: 'Invoices',
      rows: [
        ['Invoice #1042', '1 Oct \u00b7 $240.00'],
        ['Invoice #1031', '1 Sep \u00b7 $240.00'],
        ['Invoice #1019', '1 Aug \u00b7 $220.00'],
      ],
    },
  },
  hints: {
    simple: 'Hover or focus pauses the timer',
    actions: 'Press the main action',
    expandable: 'Open it to read the rest',
  },
};
