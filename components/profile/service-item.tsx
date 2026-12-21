import type { ProfileService } from '@/lib/directory/profile-view';
import { SERVICE_ICONS, ServiceIcon } from './service-icon';

interface ServiceItemProps {
  service: ProfileService;
  /** the status label, when the list is not already grouped by status */
  status?: string;
  /** show the worker's note (the full list does) */
  showNote?: boolean;
}

/** one service: icon, label, and how it is offered (direction, touch, extra price) */
export function ServiceItem({ service, status, showNote = false }: ServiceItemProps) {
  const details = [service.direction?.label, service.touch?.label, status, service.extraPrice && `+ ${service.extraPrice.text}`].filter(Boolean);
  return (
    <div className="flex items-start gap-3.5">
      {service.icon && SERVICE_ICONS[service.icon] && (
        <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-sm bg-muted">
          <ServiceIcon name={service.icon} className="size-[18px]" />
        </span>
      )}
      <div className="min-w-0 pt-0.5">
        <p className="text-ui leading-5 font-semibold">{service.label}</p>
        {details.length > 0 && <p className="mt-0.5 text-small text-muted-foreground">{details.join(' · ')}</p>}
        {showNote && service.note && <p className="mt-1 text-small text-foreground/80">“{service.note}”</p>}
      </div>
    </div>
  );
}
