// What "Write" and "Call" open in the dating flavour (twin/README.md), in place of lib/club-site/message-words.ts: that this is a design
// demo. Complete, not laid over the site's: these words are in the browser's code, and the site's own must not come with them.
const NOTICE = {
  en: { message: 'Message', club: 'Write to us', title: 'This is a design demo', text: 'Nothing is sent, and nobody is called. In a real app, your first message would start here.', call: 'Call', close: 'Got it' },
  de: { message: 'Nachricht', club: 'Schreib uns', title: 'Das ist eine Design-Demo', text: 'Hier wird nichts gesendet und niemand angerufen. In einer echten App würde deine erste Nachricht hier beginnen.', call: 'Anrufen', close: 'Alles klar' },
  fr: { message: 'Message', club: 'Écris-nous', title: 'Ceci est une démo de design', text: 'Rien n’est envoyé et personne n’est appelé. Dans une vraie app, ton premier message commencerait ici.', call: 'Appeler', close: 'Compris' },
  it: { message: 'Messaggio', club: 'Scrivici', title: 'Questa è una demo di design', text: 'Non viene inviato nulla e nessuno viene chiamato. In una vera app, il tuo primo messaggio inizierebbe qui.', call: 'Chiama', close: 'Ho capito' },
} as const;
const withDemo = <W extends { text: string }>(w: W) => ({ ...w, demo: w.text });

export const MESSAGE_WORDS = { en: withDemo(NOTICE.en), de: withDemo(NOTICE.de), fr: withDemo(NOTICE.fr), it: withDemo(NOTICE.it) };

export const messageWords = (locale: string) => MESSAGE_WORDS[(['de', 'fr', 'it'] as const).find(l => locale.toLowerCase().startsWith(l)) ?? 'en'];
