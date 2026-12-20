import type { ProfileView } from '@/lib/directory/profile-view';
import { ExpandableText } from './expandable-text';
import { Section } from './section';
import { fillLabel, PROFILE_LABELS, type ProfileLabels } from '@/lib/directory/profile-labels';

interface AboutSectionProps {
  name: string;
  bio?: string[];
  about?: ProfileView['about'];
  /** the fixed words (default: the directory's English) */
  labels?: ProfileLabels;
}

export function AboutSection({ name, bio, about, labels: t = PROFILE_LABELS }: AboutSectionProps) {
  const text = [...(bio ?? []), ...(about?.text ?? [])];
  return (
    <Section id="about" title={fillLabel(t.aboutTitle, { name })}>
      {text.length > 0 && <ExpandableText paragraphs={text} labels={{ more: t.readMore, less: t.showLess }} />}
      {(about?.clothingStyles || about?.favourites) && (
        <dl className="mt-8 grid gap-x-8 gap-y-5 rounded-card bg-muted/60 p-5 sm:grid-cols-2">
          {about.clothingStyles && (
            <div>
              <dt className="text-small text-muted-foreground">{t.style}</dt>
              <dd className="mt-0.5 text-ui font-semibold">{about.clothingStyles.map(style => style.label).join(', ')}</dd>
            </div>
          )}
          {about.favourites?.map(favourite => (
            <div key={favourite.topic.value}>
              <dt className="text-small text-muted-foreground">{favourite.topic.label}</dt>
              <dd className="mt-0.5 text-ui font-semibold">{favourite.values.join(', ')}</dd>
            </div>
          ))}
        </dl>
      )}
    </Section>
  );
}
