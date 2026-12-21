import { Ban, ShieldCheck } from 'lucide-react';
import type { ProfileView } from '@/lib/directory/profile-view';
import { Section } from './section';
import { PROFILE_LABELS, type ProfileLabels } from '@/lib/directory/profile-labels';

export function BoundariesSection({ boundaries, labels: t = PROFILE_LABELS }: { boundaries: NonNullable<ProfileView['boundaries']>; labels?: ProfileLabels }) {
  // "ID verification required" is a booking requirement, not something she does not do: it stands with the
  // safety card below, never in the hard-limits list
  const requirements = (boundaries.hardLimits ?? []).filter(limit => limit.value === 'id_verification_mandatory');
  const limits = [
    ...(boundaries.hardLimits ?? []).filter(limit => limit.value !== 'id_verification_mandatory').map(limit => ({ key: `limit-${limit.value}`, label: limit.label })),
    ...(boundaries.declinedServices ?? []).map(service => ({
      key: `service-${service.id}-${service.direction?.value ?? ''}`,
      label: service.direction ? `${service.label} (${service.direction.label})` : service.label,
    })),
  ];
  return (
    <Section id="boundaries" title={t.boundariesTitle} intro={t.boundariesIntro}>
      {(boundaries.condomRequired || boundaries.saferSexStatement || requirements.length > 0) && (
        <div className="mb-6 flex gap-3.5 rounded-card bg-muted/60 p-5">
          <ShieldCheck className="mt-0.5 size-5 shrink-0" aria-hidden />
          <div className="space-y-1.5">
            {boundaries.condomRequired && <p className="text-ui font-semibold">{t.condomsRequired}</p>}
            {requirements.map(r => (
              <p key={r.value} className="text-ui font-semibold">
                {r.label}
              </p>
            ))}
            {boundaries.saferSexStatement && <p className="max-w-[60ch] text-ui leading-6 text-foreground/85">{boundaries.saferSexStatement}</p>}
          </div>
        </div>
      )}
      {limits.length > 0 && (
        <ul aria-label={t.hardLimits} className="grid gap-x-8 gap-y-3.5 sm:grid-cols-2">
          {limits.map(limit => (
            <li key={limit.key} className="flex items-start gap-3 text-ui">
              <Ban className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
              {limit.label}
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
