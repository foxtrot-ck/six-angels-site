import type { ProfileView } from '@/lib/directory/profile-view';
import { Section } from './section';
import { ServiceItem } from './service-item';
import { ServicesDialog } from './services-dialog';
import { PROFILE_LABELS, type ProfileLabels } from '@/lib/directory/profile-labels';

interface ServicesGridProps {
  name: string;
  services: NonNullable<ProfileView['services']>;
  /** the fixed words (default: the directory's English) */
  labels?: ProfileLabels;
}

/** services shown on the page before "show all" */
const PREVIEW = 8;

export function ServicesGrid({ name, services, labels: t = PROFILE_LABELS }: ServicesGridProps) {
  const all = services.groups.flatMap(group => group.items.map(service => ({ service, status: group.status })));
  return (
    <Section id="services" title={t.servicesTitle} intro={t.servicesIntro}>
      <ul className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
        {all.slice(0, PREVIEW).map(({ service, status }) => (
          <li key={`${status.value}-${service.id}-${service.direction?.value ?? ''}`}>
            <ServiceItem service={service} status={status.value === 'included' ? undefined : status.label} />
          </li>
        ))}
      </ul>
      {services.count > PREVIEW && <ServicesDialog name={name} services={services} labels={t} />}
    </Section>
  );
}
