// Italian labels for the club record's vocabulary (lib/directory/club-view.ts has en / de / fr built in). Only the
// groups a club page shows: opening status, prices, payment, getting there. Passed as `labels` to toClubView when the
// page speaks Italian (lib/club-site/content.ts). TODO(native speaker): review. Pure.
import type { ClubViewOptions } from '@/lib/directory/club-view';

export const CLUB_LABELS_IT: NonNullable<ClubViewOptions['labels']> = {
  misc: {
    on_request: 'Su richiesta',
    open_until: 'Aperto ora · fino alle {time}',
    open_until_day: 'Aperto ora · fino a {day} {time}',
    opens_today: 'Chiuso · apre alle {time}',
    opens_day: 'Chiuso · apre {day} alle {time}',
    closed: 'Chiuso',
    closed_today: 'Oggi chiuso: {label}',
    by_appointment: 'Su appuntamento',
    closed_day: 'Chiuso',
    share: '{percent} %',
    walk: '{minutes} min a piedi',
    radius: 'entro {km} km',
  },
  duration: {
    '15m': '15 min', '30m': '30 min', '45m': '45 min', '1h': '1 ora', '90m': '90 min', '2h': '2 ore', '3h': '3 ore',
    half_day: 'Mezza giornata', full_day: 'Giornata intera', overnight: 'Notte', weekend: 'Weekend', dinner_date: 'Cena', custom: 'Altro',
  },
  rate_setting: { incall: 'Nella casa', outcall: 'A domicilio', virtual: 'Virtuale', event: 'Evento', travel: 'Viaggio' },
  pricing_model: { venue_rate_card: 'Prezzi della casa', set_by_each_worker: 'Ognuna fissa i propri prezzi', mixed: 'Prezzi della casa; alcune fissano i propri' },
  paid_to: { worker: 'Pagato direttamente a lei', venue: 'Pagato alla casa' },
  guest_fee_kind: { entry: 'Ingresso', day_pass: 'Ingresso giornaliero', evening_pass: 'Ingresso serale', night_pass: 'Ingresso notturno', couple_entry: 'Coppie', reduced_entry: 'Ingresso ridotto', membership: 'Abbonamento' },
  included_item: {
    towel: 'Asciugamano', bathrobe: 'Accappatoio', slippers: 'Ciabatte', locker: 'Armadietto', sauna: 'Sauna', pool: 'Piscina', buffet: 'Buffet',
    soft_drinks: 'Bibite analcoliche', hot_drinks: 'Caffè e tè', condoms: 'Preservativi', shower_products: 'Prodotti per la doccia', parking: 'Parcheggio', wifi: 'Wi-Fi',
  },
  extra_kind: { suite_upgrade: 'Suite', themed_room: 'Camera a tema', jacuzzi_room: 'Camera con idromassaggio', bdsm_room: 'Stanza BDSM', extra_time: 'Tempo extra', drinks: 'Bevande', champagne: 'Champagne', overnight_room: 'Camera per la notte' },
  payment_method: { cash: 'Contanti', crypto: 'Cripto', twint: 'TWINT', instant_bank_transfer: 'Bonifico istantaneo', card_reader: 'Carta', revolut: 'Revolut', paypal_friends: 'PayPal' },
  parking: { none: 'Nessun parcheggio', on_site: 'Parcheggio sul posto', nearby_public: 'Parcheggio pubblico vicino', street: 'Parcheggio in strada' },
  transit_mode: { train: 'Treno', tram: 'Tram', metro: 'Metro', bus: 'Bus', ferry: 'Battello' },
  exception_kind: { closed: 'Chiuso', special_hours: 'Orari speciali', event: 'Evento' },
};
