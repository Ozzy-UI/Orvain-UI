/** The demo content of the toast blocks: the messages, the sheet behind them, the jobs and the files. Plain data; pass nothing to use it. */

export type ToastIntent = 'info' | 'warning' | 'success' | 'error' | 'update';
export const TOAST_INTENTS: readonly ToastIntent[] = ['info', 'warning', 'success', 'error', 'update'];

/** The glyph name each status draws on its square: the one map the alerts, the insight cards and the toasts read. */
export const STATUS_GLYPH = {
  info: 'info-circle',
  warning: 'warning',
  success: 'check-circle-01',
  error: 'warning-octagon',
  update: 'refresh',
} as const;

/** The toast blocks' name for `STATUS_GLYPH`, indexable by any string. */
export const TOAST_GLYPH: Record<string, string> = STATUS_GLYPH;

export interface ToastMessage {
  k: ToastIntent;
  text: string;
  act: string;
  actIcon?: string;
  dur: number;
}

const pick = (long: boolean) => (s: string, l: string) => (long ? l : s);

const demoFile = (long: boolean): string =>
  pick(long)('Q3 revenue.xlsx', 'Q3 revenue — all eleven regions, July to September (final).xlsx');

export function intentMessage(k: ToastIntent, long: boolean): ToastMessage {
  const Ls = pick(long);
  const FILE = demoFile(long);
  return {
    info: {
      k,
      text: Ls(
        'Q3 revenue.xlsx is ready to download',
        `${FILE} is ready to download, with all eleven regions and the September close`,
      ),
      act: 'Download',
      dur: 5000,
    },
    warning: {
      k,
      text: Ls(
        'Two regions returned no September data',
        'Two of the eleven regions, Northern Europe and South-East Asia, returned no data for September',
      ),
      act: 'Review',
      dur: 8000,
    },
    success: {
      k,
      text: Ls('Q3 revenue.xlsx moved to Archive', `${FILE} moved to Archive, along with its three earlier versions`),
      act: 'Undo',
      actIcon: 'undo-02',
      dur: 5000,
    },
    error: {
      k,
      text: Ls(
        'Q3 revenue.xlsx failed to upload',
        `${FILE} failed to upload because the connection to the Finance workspace dropped at 62%`,
      ),
      act: 'Retry',
      dur: 0,
    },
    update: {
      k,
      text: Ls(
        'A newer version of this sheet is available',
        'Amelia Lindqvist-Okonkwo replaced this sheet four minutes ago; the copy open here is this morning’s',
      ),
      act: 'Reload',
      dur: 5000,
    },
  }[k];
}

/** The follow-up texts of the intent toasts. */
export const intentFollowUp = (long: boolean) => {
  const Ls = pick(long);
  const FILE = demoFile(long);
  return {
    downloaded: Ls('Q3 revenue.xlsx downloaded', `${FILE} downloaded to your computer`),
    movedBack: Ls('Moved back to Reports', `${FILE} is back in Reports`),
    again: Ls('Uploading again…', `Uploading ${FILE} again…`),
    uploaded: Ls('Q3 revenue.xlsx uploaded', `${FILE} uploaded, all 14,208 rows`),
    latest: Ls('Showing the latest version', 'Showing the latest version, saved by Amelia four minutes ago'),
  };
};

/** The sheet the toasts land on: its label and its column heads. */
export const SHEET_LABEL = 'First rows of the sheet';
export const SHEET_COLUMNS = ['Region', 'Jul', 'Aug', 'Sep'] as const;
/** Key caps of the shortcut hints. */
export const KEYCAPS = { alt: 'Alt', t: 'T', f6: 'F6', esc: 'Esc' } as const;

/** The sheet the toasts land on: a row is [region, Jul, Aug, Sep]; `null` is a missing cell. */
export function demoRows(long: boolean): (string | null)[][] {
  const Ls = pick(long);
  return [
    [Ls('North America', 'North America and the Caribbean'), '412,300', '398,120', '441,870'],
    [Ls('Northern Europe', 'Northern Europe and the Baltics'), '188,940', '176,400', null],
    [Ls('South-East Asia', 'South-East Asia and Oceania'), '96,210', '101,880', null],
    [Ls('Latin America', 'Latin America and Mexico'), '74,560', '79,020', '83,410'],
  ];
}

export interface ToastJob {
  icon: string;
  run: string;
  done?: string;
  doneSub?: string;
  fail?: string;
  failSub?: string;
  act: string;
  mb: number;
  failAt?: number;
}
export type ToastJobKey = 'upload' | 'pdf' | 'sync';
export const JOB_KEYS: readonly ToastJobKey[] = ['upload', 'pdf', 'sync'];
export function demoJobs(long: boolean): Record<ToastJobKey, ToastJob> {
  const Ls = pick(long);
  const FILE = demoFile(long);
  return {
    upload: {
      icon: 'upload-04',
      run: Ls('Uploading Q3 revenue.xlsx', `Uploading ${FILE}`),
      done: Ls('Q3 revenue.xlsx uploaded', `${FILE} uploaded`),
      doneSub: Ls(
        '14,208 rows are live on the dashboard',
        'All 14,208 rows were accepted and are live on the revenue dashboard',
      ),
      act: 'View',
      mb: 2.4,
    },
    pdf: {
      icon: 'download-04',
      run: Ls(
        'Exporting Board pack as PDF',
        'Exporting Board pack — November, with appendices and speaker notes as PDF',
      ),
      done: Ls('Board pack.pdf is ready', 'Board pack — November, with appendices and speaker notes.pdf is ready'),
      doneSub: Ls('24 pages · 6.8 MB', '24 pages, 6.8 MB, link works for seven days'),
      act: 'Download',
      mb: 6.8,
    },
    sync: {
      icon: 'refresh',
      run: Ls('Syncing with Google Sheets', 'Syncing Q3 revenue with the Finance team’s Google Sheets workbook'),
      fail: Ls('Sync stopped at 64%', 'Sync with Google Sheets stopped at 64% when the connection dropped'),
      failSub: Ls('Nothing was overwritten', 'Nothing in the workbook was overwritten; run it again to finish'),
      act: 'Retry',
      mb: 1.2,
      failAt: 0.64,
    },
  };
}

export type AttachAction = [label: string, tone: 'pri' | 'sec', action: string, icon?: string];
export interface AttachmentMessage {
  k: ToastIntent;
  title: string;
  tag: string;
  body: string;
  acts: AttachAction[];
  dur: number;
}
export function attachmentMessage(k: ToastIntent, long: boolean): AttachmentMessage {
  const Ls = pick(long);
  const FILE = demoFile(long);
  const all: Record<ToastIntent, AttachmentMessage> = {
    info: {
      k,
      title: Ls('Q3 revenue.xlsx is ready', `${FILE} is ready`),
      tag: 'Ready',
      body: Ls(
        'The export covers 1 July – 30 September across all eleven regions. The link works for seven days.',
        'The export covers 1 July – 30 September across all eleven regions, with the September close and the two late adjustments from Finance. The link works for seven days, then asks for a new one.',
      ),
      acts: [
        ['Open sheet', 'pri', 'open'],
        ['Copy link', 'sec', 'copy', 'link-01'],
      ],
      dur: 6000,
    },
    warning: {
      k,
      title: Ls('Q3 revenue.xlsx is missing rows', `${FILE} is missing rows`),
      tag: 'Missing rows',
      body: Ls(
        'Two of the eleven regions returned nothing for September. The file was built anyway, with those cells left blank.',
        'Northern Europe and South-East Asia returned nothing for September. The file was built anyway, with those cells left blank, so totals for the quarter are lower than they will be.',
      ),
      acts: [
        ['Review rows', 'pri', 'review'],
        ['Open anyway', 'sec', 'open'],
      ],
      dur: 9000,
    },
    success: {
      k,
      title: Ls('Q3 revenue.xlsx uploaded', `${FILE} uploaded`),
      tag: 'Uploaded',
      body: Ls(
        'All 14,208 rows were accepted and the figures are live on the revenue dashboard.',
        'All 14,208 rows were accepted, nothing was skipped, and the figures are live on the revenue dashboard for everyone in Finance.',
      ),
      acts: [
        ['View dashboard', 'pri', 'dash'],
        ['Undo', 'sec', 'undo', 'undo-02'],
      ],
      dur: 6000,
    },
    error: {
      k,
      title: Ls('Q3 revenue.xlsx failed to upload', `${FILE} failed to upload`),
      tag: 'Failed',
      body: Ls(
        'It stopped at 62% and nothing was written, so the dashboard still shows this morning’s figures.',
        'It stopped at 62% when the connection to the Finance workspace dropped. Nothing was written, so the dashboard still shows this morning’s figures.',
      ),
      acts: [
        ['Retry', 'pri', 'retry', 'refresh'],
        ['Choose another file', 'sec', 'choose'],
      ],
      dur: 0,
    },
    update: {
      k,
      title: Ls('Q3 revenue.xlsx has a newer version', `${FILE} has a newer version`),
      tag: 'Newer version',
      body: Ls(
        'Amelia replaced the sheet four minutes ago. The copy open here is the one from this morning.',
        'Amelia Lindqvist-Okonkwo replaced the sheet four minutes ago with the September close. The copy open here is the one from this morning.',
      ),
      acts: [
        ['Reload', 'pri', 'reload', 'refresh'],
        ['Keep this one', 'sec', 'keep'],
      ],
      dur: 6000,
    },
  };
  return all[k];
}
export const attachmentUndone = (long: boolean) => {
  const Ls = pick(long);
  return {
    title: Ls('Upload undone', `Upload of ${demoFile(long)} undone`),
    body: Ls(
      'The dashboard is back to this morning’s figures.',
      'The dashboard is back to this morning’s figures, and the file is still in Reports if you need it.',
    ),
  };
};
export const ATTACHMENT_SAYS: Record<string, string> = {
  open: 'Opening the sheet',
  dash: 'Opening the dashboard',
  choose: 'Choose a file',
  keep: 'Kept this version',
};

/** What the peek shows for an intent: the rows, how many are cut or flagged, and the note under them. */
export interface PeekPreview {
  rows: (string | null)[][];
  flag: boolean;
  cut?: number;
  note: string;
  noteError: boolean;
}
export function peekPreview(k: string, long: boolean): PeekPreview {
  const rows = demoRows(long);
  if (k === 'error')
    return { rows, flag: false, cut: 2, note: 'Stopped at row 8,812 of 14,208', noteError: true };
  if (k === 'warning')
    return { rows, flag: true, note: '2 empty cells · showing 4 of 14,208 rows', noteError: false };
  return {
    rows: rows.map((r) => [r[0] ?? '', r[1] ?? '', r[2] ?? '', r[3] || (String(r[0]).startsWith('North') ? '181,220' : '104,650')]),
    flag: false,
    note: 'Showing 4 of 14,208 rows',
    noteError: false,
  };
}

export type UploadKind = 'xls' | 'ppt' | 'pdf';
export interface UploadFile {
  id: number;
  n: string;
  t: UploadKind;
  mb: number;
  rate: number;
  failAt?: number;
  g: number;
  st: 'run' | 'ok' | 'bad' | 'gone';
}
export function demoUploads(long: boolean): UploadFile[] {
  const Ls = pick(long);
  const base: Omit<UploadFile, 'id' | 'g' | 'st'>[] = [
    { n: Ls('Q3 revenue.xlsx', demoFile(long)), t: 'xls', mb: 2.4, rate: 0.55 },
    {
      n: Ls('Board pack.pptx', 'Board pack — November, with appendices and speaker notes.pptx'),
      t: 'ppt',
      mb: 18.6,
      rate: 2.6,
    },
    {
      n: Ls('Brand guidelines.pdf', 'Brand guidelines 2026 — print and digital, full edition.pdf'),
      t: 'pdf',
      mb: 7.8,
      rate: 1.4,
      failAt: 0.4,
    },
  ];
  return base.map((f, id) => ({ ...f, id, g: 0, st: 'run' as const }));
}

/** The words of the tray header for the current files. */
export function trayHead(files: UploadFile[], long: boolean) {
  const Ls = pick(long);
  const fs = files.filter((f) => f.st !== 'gone');
  const tot = fs.reduce((s, f) => s + f.mb, 0) || 1;
  const got = fs.reduce((s, f) => s + f.g * f.mb, 0);
  const g = got / tot;
  const ok = fs.filter((f) => f.st === 'ok').length;
  const bad = fs.filter((f) => f.st === 'bad').length;
  const run = fs.filter((f) => f.st === 'run').length;
  if (run)
    return {
      state: 'run' as const,
      g,
      title: `Uploading ${run} file${run === 1 ? '' : 's'}`,
      pct: Math.min(99, Math.round(g * 100)),
      secs: Math.max(1, Math.round((tot - got) / 3.2)),
      sub: '',
    };
  if (bad)
    return {
      state: 'bad' as const,
      g,
      title: `${ok} of ${ok + bad} files uploaded`,
      pct: 0,
      secs: 0,
      sub: Ls('1 file needs another try', 'One file needs another try; the rest are in Reports'),
    };
  if (ok)
    return {
      state: 'ok' as const,
      g,
      title: `${ok} file${ok === 1 ? '' : 's'} uploaded`,
      pct: 0,
      secs: 0,
      sub: Ls('All in Reports', 'All in Reports, shared with Finance'),
    };
  return { state: 'empty' as const, g, title: '', pct: 0, secs: 0, sub: '' };
}
export const trayTileMeta = (f: UploadFile, long: boolean) =>
  f.st === 'bad'
    ? pick(long)('Connection dropped at 40%', 'The connection dropped at 40%; nothing was saved')
    : f.st === 'ok'
      ? `${f.mb.toFixed(1)} MB · uploaded`
      : '';
