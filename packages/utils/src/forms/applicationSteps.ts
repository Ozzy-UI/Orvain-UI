import type { OrvainMessageKey, OrvainMessageValues } from '../i18n/types';
import { EMAIL_RE } from './formEngine';
import { FORM_COUNTRIES, formCountry, formDialText, formPhoneGroup, formPhoneNeed } from './phone';
import { stepText, type StepAnswers, type StepDef, type StepFile } from './stepForm';

/**
 * The application form's five steps (about you, location, dependants, documents, review): the
 * fields each checks, the words that go with them and how an answer reads in a rail or a receipt.
 * The three application blocks share it, in React and in Vue.
 */
export type ApplicationT = (key: OrvainMessageKey, values?: OrvainMessageValues) => string;

export type ApplicationStepKey = 'you' | 'loc' | 'dep' | 'docs' | 'rev';
export const APPLICATION_STEP_KEYS: readonly ApplicationStepKey[] = ['you', 'loc', 'dep', 'docs', 'rev'];
/** About how many minutes each step takes. */
export const APPLICATION_MINUTES: Record<ApplicationStepKey, number> = { you: 3, loc: 2, dep: 1, docs: 2, rev: 1 };

export interface ApplicationPhone {
  /** Lower-case country code, which is also the flag's name. */
  c: string;
  /** The national digits, without the dial code or spaces. */
  d: string;
}

export interface ApplicationStepText {
  key: ApplicationStepKey;
  title: string;
  label: string;
  sub: string;
  minutes: number;
}

export const applicationStepText = (t: ApplicationT): ApplicationStepText[] =>
  APPLICATION_STEP_KEYS.map((key) => ({
    key,
    title: t(`data.formApplication.${key}.title`),
    label: t(`data.formApplication.${key}.label`),
    sub: t(`data.formApplication.${key}.sub`),
    minutes: APPLICATION_MINUTES[key],
  }));

const name = (x: unknown) => (typeof x === 'string' ? x.trim() : '');
const files = (x: unknown): StepFile[] => (Array.isArray(x) ? (x as StepFile[]) : []);
const phoneOf = (x: unknown): ApplicationPhone => (x && typeof x === 'object' && 'd' in x ? (x as ApplicationPhone) : { c: 'gb', d: '' });

/** The steps the engine runs: their fields, and what each says when it fails. */
export function applicationStepDefs(t: ApplicationT): StepDef[] {
  const enter = (label: string) => t('data.formApplication.errEnter', { field: label.toLowerCase() });
  const firstName = t('data.formBlocks.firstName');
  const lastName = t('data.formBlocks.lastName');
  const email = t('data.formBlocks.email');
  const text = (key: string, label: string, miss: string, short?: string) => ({
    key,
    label,
    ...(short ? { short } : {}),
    check: (v: string) => (!v.trim() ? miss : ''),
  });
  const uploads = (key: string, label: string, miss: string, req: boolean) => ({
    key,
    label,
    check: (_: string, raw: unknown) => {
      const list = files(raw);
      if (req && !list.some((f) => f.done)) return miss;
      return list.some((f) => !f.done) ? t('data.formApplication.errWait') : '';
    },
  });
  return [
    {
      key: 'you',
      minutes: APPLICATION_MINUTES.you,
      fields: [
        text('first', firstName, enter(firstName)),
        text('last', lastName, enter(lastName)),
        {
          key: 'email',
          label: email,
          short: t('data.formApplication.shortEmail'),
          check: (v) => (!v.trim() ? enter(email) : EMAIL_RE.test(v.trim()) ? '' : t('data.formApplication.errEmail')),
        },
        {
          key: 'phone',
          label: t('data.formApplication.phone'),
          check: (_, raw) => {
            const p = phoneOf(raw);
            if (!p.d) return t('data.formApplication.errPhone');
            const k = formCountry(p.c);
            return p.d.length === formPhoneNeed(k)
              ? ''
              : t('data.formApplication.errPhoneLen', { country: k.short ?? k.name, n: formPhoneNeed(k), dial: formDialText(k) });
          },
        },
        uploads('cv', t('data.formApplication.cv'), t('data.formApplication.errCv'), true),
      ],
    },
    {
      key: 'loc',
      minutes: APPLICATION_MINUTES.loc,
      fields: [
        text('country', t('data.formApplication.country'), t('data.formApplication.errCountry')),
        text('city', t('data.formApplication.city'), t('data.formApplication.errCity'), t('data.formApplication.shortCity')),
        text('street', t('data.formApplication.street'), t('data.formApplication.errStreet'), t('data.formApplication.shortStreet')),
      ],
    },
    {
      key: 'dep',
      minutes: APPLICATION_MINUTES.dep,
      fields: [text('applying', t('data.formApplication.applying'), t('data.formApplication.errApplying'))],
    },
    { key: 'docs', minutes: APPLICATION_MINUTES.docs, fields: [uploads('docs', t('data.formApplication.docs'), '', false)] },
    {
      key: 'rev',
      minutes: APPLICATION_MINUTES.rev,
      fields: [
        {
          key: 'ok',
          label: t('data.formApplication.confirm'),
          short: t('data.formApplication.shortConfirm'),
          text: stepText,
          check: (v) => (v ? '' : t('data.formApplication.errConfirm')),
        },
      ],
    },
  ];
}

/** "+351 912 345 678", or '' when no digits yet. */
export function applicationPhoneText(raw: unknown): string {
  const p = phoneOf(raw);
  if (!p.d) return '';
  const k = formCountry(p.c);
  return `${formDialText(k)} ${formPhoneGroup(p.d, k.groups)}`;
}

/** One line for a finished step: what the rail and the receipts show under its name. */
export function applicationAnswer(key: ApplicationStepKey, a: StepAnswers, t: ApplicationT): string {
  if (key === 'you') {
    const who = [name(a.first), name(a.last)].filter(Boolean).join(' ');
    const cv = files(a.cv).some((f) => f.done) ? t('data.formApplication.ansCv') : '';
    return [who, name(a.email), cv].filter(Boolean).join(' · ');
  }
  if (key === 'loc') {
    const co = typeof a.country === 'string' && a.country ? FORM_COUNTRIES.find((c) => c.code === a.country) : undefined;
    return [name(a.street), [name(a.city), name(a.postcode)].filter(Boolean).join(' '), co ? co.name : ''].filter(Boolean).join(', ');
  }
  if (key === 'dep') {
    if (a.applying === 'solo') return t('data.formApplication.solo');
    if (a.applying !== 'family') return '';
    const n = typeof a.deps === 'number' ? a.deps : 1;
    const base = t(n === 1 ? 'data.formApplication.ansOther' : 'data.formApplication.ansOthers', { n });
    return name(a.depNames) ? `${base}: ${name(a.depNames)}` : base;
  }
  if (key === 'docs') {
    const n = files(a.docs).filter((f) => f.done).length;
    return n ? t(n === 1 ? 'data.formApplication.ansFile' : 'data.formApplication.ansFiles', { n }) : t('data.formApplication.ansNone');
  }
  return '';
}

export interface ApplicationReviewSection {
  /** The step an Edit link opens. */
  step: number;
  key: ApplicationStepKey;
  title: string;
  rows: { label: string; value: string }[];
}

/** The review: every earlier step as a section of label/value rows, with what is missing left blank. */
export function applicationReview(a: StepAnswers, t: ApplicationT): ApplicationReviewSection[] {
  const co = typeof a.country === 'string' && a.country ? FORM_COUNTRIES.find((c) => c.code === a.country) : undefined;
  const names = (x: unknown) => files(x).filter((f) => f.done).map((f) => f.name).join(', ');
  return [
    {
      step: 0,
      key: 'you',
      title: t('data.formApplication.you.title'),
      rows: [
        { label: t('data.formApplication.reviewName'), value: [name(a.first), name(a.last)].filter(Boolean).join(' ') },
        { label: t('data.formApplication.reviewEmail'), value: name(a.email) },
        { label: t('data.formApplication.reviewPhone'), value: applicationPhoneText(a.phone) },
        { label: t('data.formApplication.reviewCv'), value: names(a.cv) },
      ],
    },
    {
      step: 1,
      key: 'loc',
      title: t('data.formApplication.loc.label'),
      rows: [{ label: t('data.formApplication.reviewAddress'), value: [name(a.street), [name(a.city), name(a.postcode)].filter(Boolean).join(' '), co?.name ?? ''].filter(Boolean).join(', ') }],
    },
    { step: 2, key: 'dep', title: t('data.formApplication.dep.label'), rows: [{ label: t('data.formApplication.reviewApplying'), value: applicationAnswer('dep', a, t) }] },
    {
      step: 3,
      key: 'docs',
      title: t('data.formApplication.docs.label'),
      rows: [{ label: t('data.formApplication.files'), value: names(a.docs) || t('data.formApplication.ansNone') }],
    },
  ];
}

/** The demo reference a submitted application shows. */
export const APPLICATION_REF = 'APP-48213';
