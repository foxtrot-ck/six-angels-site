'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { DialogBody } from '@/components/ui/dialog';
import { ResponsiveDialog } from '@/components/ui/responsive-dialog';
import type { ProfileView } from '@/lib/directory/profile-view';
import { ServiceItem } from './service-item';
import { fillLabel, PROFILE_LABELS, type ProfileLabels } from '@/lib/directory/profile-labels';

interface ServicesDialogProps {
  name: string;
  services: NonNullable<ProfileView['services']>;
  /** the fixed words (default: the directory's English) */
  labels?: ProfileLabels;
}

/** "Show all services": the whole menu, grouped by how each service is offered, with the worker's notes */
export function ServicesDialog({ name, services, labels: t = PROFILE_LABELS }: ServicesDialogProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" className="mt-8" onClick={() => setOpen(true)}>
        {fillLabel(t.showAllServices, { n: services.count })}
      </Button>
      <ResponsiveDialog open={open} onOpenChange={setOpen} title={t.servicesTitle} description={fillLabel(t.servicesDescription, { name })} className="max-w-xl">
        <DialogBody className="space-y-8">
          {services.groups.map(group => (
            <section key={group.status.value} aria-labelledby={`services-${group.status.value}`}>
              <h3 id={`services-${group.status.value}`} className="mb-4 label text-muted-foreground">
                {group.status.label} · {group.items.length}
              </h3>
              <ul className="space-y-4">
                {group.items.map(service => (
                  <li key={`${service.id}-${service.direction?.value ?? ''}`}>
                    <ServiceItem service={service} showNote />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </DialogBody>
      </ResponsiveDialog>
    </>
  );
}
