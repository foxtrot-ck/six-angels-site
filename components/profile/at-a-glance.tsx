import type { ProfileAttribute, ProfileView } from '@/lib/directory/profile-view';
import { PROFILE_LABELS, type ProfileLabels } from '@/lib/directory/profile-labels';

interface AtAGlanceProps {
  identity: NonNullable<ProfileView['identity']>;
  languages?: ProfileView['languages'];
  attributes?: ProfileAttribute[];
  /** the fixed words (default: the directory's English) */
  labels?: ProfileLabels;
}

/** the facts the worker chose to show, as dense rows: label left, value right, a hairline under each */
export function AtAGlance({ identity, languages, attributes, labels: t = PROFILE_LABELS }: AtAGlanceProps) {
  const level = (label: string) => (t.levelCase === 'lower' ? label.toLowerCase() : label);
  const rows = [
    identity.age && { label: t.age, value: identity.age },
    identity.gender && { label: t.gender, value: identity.gender.label },
    identity.pronouns?.length && { label: t.pronouns, value: identity.pronouns.map(p => p.label).join(', ') },
    languages?.length && { label: t.languages, value: languages.map(l => (l.level ? `${l.name} (${level(l.level.label)})` : l.name)).join(', ') },
    identity.nationality && { label: t.nationality, value: identity.nationality.name },
    identity.occupation && { label: t.alsoWorksAs, value: identity.occupation },
    ...(attributes ?? []).map(attribute => ({ label: t.attrs[attribute.key], value: attribute.text })),
  ].filter((row): row is { label: string; value: string } => !!row);
  if (rows.length === 0) return null;
  return (
    <section aria-labelledby="glance-heading" className="border-t border-rule py-8 md:py-10">
      <h2 id="glance-heading" className="sr-only">
        {t.glance}
      </h2>
      <dl className="grid gap-x-10 sm:grid-cols-2">
        {rows.map(row => (
          <div key={row.label} className="flex min-w-0 items-baseline justify-between gap-6 border-b border-rule py-3">
            <dt className="shrink-0 text-ui text-muted-foreground">{row.label}</dt>
            <dd className="min-w-0 text-right text-ui font-medium text-pretty">{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
