// The words of the club's "Message" button and its sheet, in a plain module so server components (her page, the club
// page) can use them as text; the button itself is a client component (components/club-site/message-button.tsx).
import { asWritten } from '@/lib/club-site/as-written';

export const MESSAGE_WORDS = asWritten({
  en: { message: 'Message', club: 'Message the club', title: 'Private chat is coming', text: 'We are building our own private chat. Until it is ready, you can reach the club by phone.', demo: 'Demo — sends nothing', call: 'Call', close: 'Close' },
  de: { message: 'Nachricht', club: 'Dem Club schreiben', title: 'Der private Chat kommt bald', text: 'Wir bauen gerade unseren eigenen, privaten Chat. Bis er bereit ist, erreichst du den Club telefonisch.', demo: 'Demo — sendet nichts', call: 'Anrufen', close: 'Schliessen' },
  fr: { message: 'Message', club: 'Écrire au club', title: 'Le chat privé arrive', text: 'Nous construisons notre propre chat privé. En attendant, tu peux joindre le club par téléphone.', demo: 'Démo — rien n’est envoyé', call: 'Appeler', close: 'Fermer' },
  it: { message: 'Messaggio', club: 'Scrivi al club', title: 'La chat privata arriva presto', text: 'Stiamo costruendo la nostra chat privata. Nel frattempo puoi raggiungere il club per telefono.', demo: 'Demo — non invia nulla', call: 'Chiama', close: 'Chiudi' },
} as const);

export const messageWords = (locale: string) => MESSAGE_WORDS[(['de', 'fr', 'it'] as const).find(l => locale.toLowerCase().startsWith(l)) ?? 'en'];
