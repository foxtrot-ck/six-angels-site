// f-ck.co's guide (/company/guide), built from the one neutral guide (lib/guide/data.ts, which Club Maxim's
// /straight-talk shows too) and f-ck.co's own copy (content/company-guide.ts, content/company/<lang>/guide.ts): the chapters in f-ck.co's order,
// each with its entries and its quiz, every text already in the page language with f-ck.co's wording applied. The
// facts and sources are never copied: an edit in lib/guide/data.ts reaches both sites.
// Pure data in, plain strings out: the page (components/company/guide) only lays it out, and the tests read the
// same result the page shows.
import type { ChapterCopy, ChapterTone, CompanyGuideCopy, GuideScopeKey } from '@/content/company-guide';
import { DEFAULT_GUIDE } from './data';
import { guideSources, type Guide, type GuideSource } from './types';

export interface CGSource {
  name: string;
  url: string;
  date: string | null;
  checked: string | null;
}

export interface CGOption {
  id: 'yes' | 'no' | 'green' | 'red';
  label: string;
  correct: boolean;
}

export interface CGQuestion {
  id: string;
  /** "True or false?", "Would you?", "Green or red?" */
  kind: string;
  prompt: string;
  /** exactly one is correct */
  options: CGOption[];
  /** the verdict in a few words: "False.", "No. Go now.", "Red flag." */
  verdict: string;
  why: string;
  source: { name: string; url: string };
}

export interface CGItem {
  id: string;
  country: GuideScopeKey;
  /** the country's name, "Europe" or "Everywhere" */
  scope: string;
  /** a small heading: the law's topic, a resource's kind */
  topic?: string;
  /** a bold heading: a rule, a model, a resource's name, a flag */
  title?: string;
  text: string;
  /** the myth itself (myths) */
  myth?: string;
  /** the big figure (numbers) */
  value?: string;
  unit?: string;
  /** the flag of a flag entry */
  flag?: 'green' | 'red';
  /** where it applies, for the Europe models */
  where?: string;
  phone?: string;
  phoneText?: string;
  url?: string;
  /** an emergency number */
  hot?: boolean;
  sources: CGSource[];
  draft: boolean;
}

export interface CGChapter {
  id: string;
  /** "01" … */
  num: string;
  tone: ChapterTone;
  layout: ChapterCopy['source'];
  label: string;
  title: string[];
  lead: string;
  byCountry: boolean;
  items: CGItem[];
  quiz?: { title: string; intro: string; questions: CGQuestion[] };
  note?: string;
  caveat?: string;
  /** the reporting line, at the top of the chapter */
  hotline?: { phone: string; phoneText: string; label: string; note: string; source: CGSource; country: GuideScopeKey };
}

export interface CompanyGuide {
  copy: CompanyGuideCopy;
  chapters: CGChapter[];
  questionCount: number;
  sources: CGSource[];
  /** the day the facts were last read in their sources (the latest `checked`) */
  checked: string;
}

const pad = (n: number) => String(n).padStart(2, '0');
const plain = (s: GuideSource): CGSource => ({ name: s.name, url: s.url, date: s.date, checked: s.checked });

export function buildCompanyGuide(copy: CompanyGuideCopy, guide: Guide = DEFAULT_GUIDE): CompanyGuide {
  const lang = copy.lang.slice(0, 2).toLowerCase();
  const read = (said: { en: string; de: string }) => (said as unknown as Record<string, string>)[lang] ?? said.en;
  /** the text of one field of one entry: f-ck.co's wording where it has one, else the neutral guide's */
  const t = (id: string, field: string, said: { en: string; de: string }) => copy.overrides[id]?.[field] ?? read(said);
  const scope = (c: GuideScopeKey) => copy.words.countries[c];
  const srcs = (source: GuideSource | undefined, more: GuideSource[] = []) => [...(source ? [source] : []), ...more].map(plain);
  const w = copy.words;

  const items = (c: ChapterCopy): CGItem[] => {
    switch (c.source) {
      case 'numbers':
        return guide.numbers.items.map(f => ({ id: f.id, country: f.country, scope: scope(f.country), value: f.value, unit: f.unit && (copy.overrides[f.id]?.unit ?? read(f.unit)), text: t(f.id, 'claim', f.claim), sources: srcs(f.source, f.more), draft: Boolean(f.draft) }));
      case 'law':
      case 'safer':
      case 'money':
      case 'act':
      case 'workers': {
        const facts = c.source === 'law' ? guide.law.facts : c.source === 'safer' ? guide.safer.facts : c.source === 'money' ? guide.money.facts : c.source === 'act' ? guide.act.steps : guide.workers.facts;
        return facts.map(f => ({ id: f.id, country: f.country, scope: scope(f.country), topic: f.topic && t(f.id, 'topic', f.topic), text: t(f.id, 'claim', f.claim), sources: srcs(f.source, f.more), draft: Boolean(f.draft) }));
      }
      case 'flags':
        return guide.flags.cards.map(f => ({ id: f.id, country: 'all', scope: scope('all'), flag: f.flag, title: t(f.id, 'text', f.text), text: t(f.id, 'why', f.why), sources: srcs(f.source, f.more), draft: false }));
      case 'rules':
        return guide.rules.items.map(r => ({ id: r.id, country: 'all', scope: scope('all'), title: t(r.id, 'title', r.title), text: t(r.id, 'text', r.text), sources: srcs(r.source, r.more), draft: false }));
      case 'myths':
        return guide.myths.items.map(m => ({ id: m.id, country: m.country, scope: scope(m.country), myth: t(m.id, 'myth', m.myth), text: t(m.id, 'fact', m.fact), sources: srcs(m.source, m.more), draft: false }));
      case 'europe':
        return guide.europe.models.map(m => ({ id: m.id, country: 'eu', scope: scope('eu'), title: t(m.id, 'name', m.name), where: m.where && t(m.id, 'where', m.where), text: t(m.id, 'text', m.text), sources: srcs(m.source, m.more), draft: Boolean(m.draft) }));
      case 'resources':
        return guide.resources.items.map(r => ({
          id: r.id,
          country: r.country,
          scope: scope(r.country),
          topic: w.kinds[r.kind],
          title: copy.overrides[r.id]?.name ?? (lang === 'de' ? (r.nameDe ?? r.name) : r.name),
          text: t(r.id, 'what', r.what),
          phone: r.phone,
          phoneText: r.phoneText ?? r.phone,
          url: r.url,
          hot: r.kind === 'emergency',
          sources: srcs(r.source),
          draft: Boolean(r.draft),
        }));
    }
  };

  const question = (id: string): CGQuestion => {
    const c = guide.quiz.cards.find(x => x.id === id);
    if (!c) throw new Error(`company guide: no quiz card "${id}" in the neutral guide`);
    const k = c.kind === 'truth' ? w.truth : w.would;
    return {
      id: c.id,
      kind: k.label,
      prompt: t(c.id, 'prompt', c.prompt),
      options: [
        { id: 'yes', label: k.yes, correct: c.answer === true },
        { id: 'no', label: k.no, correct: c.answer === false },
      ],
      verdict: t(c.id, 'verdict', c.verdict),
      why: t(c.id, 'why', c.why),
      source: { name: c.source.name, url: c.source.url },
    };
  };

  const flagQuestions = (): CGQuestion[] =>
    guide.flags.cards.map(f => ({
      id: f.id,
      kind: w.flag.label,
      prompt: t(f.id, 'text', f.text),
      options: [
        { id: 'green', label: w.flag.green, correct: f.flag === 'green' },
        { id: 'red', label: w.flag.red, correct: f.flag === 'red' },
      ],
      verdict: `${f.flag === 'green' ? w.flag.green : w.flag.red}.`,
      why: t(f.id, 'why', f.why),
      source: f.source ? { name: f.source.name, url: f.source.url } : { name: '', url: '' },
    }));

  const hotline = guide.numbers.hotline[0];
  const hotlineRes = hotline && guide.resources.items.find(r => r.id === hotline.resource);

  const chapters: CGChapter[] = copy.chapters.map((c, i) => ({
    id: c.id,
    num: pad(i + 1),
    tone: c.tone,
    layout: c.source,
    label: c.label,
    title: c.title,
    lead: c.lead,
    byCountry: Boolean(c.byCountry),
    items: items(c),
    quiz: c.quiz && { title: c.quiz.title, intro: c.quiz.intro, questions: c.quiz.cards === 'flags' ? flagQuestions() : c.quiz.cards.map(question) },
    note: c.note,
    caveat: c.caveat,
    hotline:
      c.source === 'act' && hotline && hotlineRes?.phone
        ? { phone: hotlineRes.phone, phoneText: hotlineRes.phoneText ?? hotlineRes.phone, label: w.hotline, note: w.hotlineNote, source: plain(hotlineRes.source), country: hotline.country }
        : undefined,
  }));

  const sources = guideSources({ ...guide, about: undefined }).map(plain);
  const checked = sources.reduce((max, s) => (s.checked && s.checked > max ? s.checked : max), '');
  return { copy, chapters, questionCount: chapters.reduce((n, c) => n + (c.quiz?.questions.length ?? 0), 0), sources, checked };
}
