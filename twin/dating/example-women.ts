// The dating flavour's one profile (twin/README.md), in place of clubs/six-angels/example-women.ts. Meret is invented and
// her pictures are AI-generated. What she likes and what is not for her stand where the site lists offers and limits; they
// are words all four languages share, because the site writes a word it does not know as it finds it.
import type { ExampleProfile } from '@/clubs/six-angels/examples';

export const EXAMPLES: Record<number, ExampleProfile> = {
  1: {
    name: 'Meret', ground: '#2f5d4a', age: 34, nationality: 'CH',
    languages: [{ code: 'de', level: 'native' }, { code: 'en', level: 'fluent' }, { code: 'fr', level: 'conversational' }],
    height_cm: 174, build: 'tall', hair_colour: 'blonde', hair_length: 'long', eye_colour: 'hazel',
    offered: ['espresso', 'gelato', 'jazz', 'minigolf', 'fondue', 'podcasts', 'yoga'],
    boundaries: ['karaoke', 'crypto', 'spoiler'], house: 'waedenswil',
    headline: {
      de: 'Sucht jemanden, der auch bei Regen an den See geht',
      en: 'Looking for someone who walks by the lake in the rain, too',
      fr: 'Cherche quelqu’un qui va au bord du lac même sous la pluie',
      it: 'Cerco qualcuno che vada al lago anche con la pioggia',
    },
    bio: {
      de: 'Ich plane Gärten und vergesse, meine eigenen Pflanzen zu giessen. Am Wochenende bin ich am See, im Winter auf den Ski, danach immer irgendwo beim Kaffee. Ich suche etwas Ernstes mit jemandem, der sich selbst nicht zu ernst nimmt. Beim Minigolf verliere ich mit Würde.',
      en: 'I plan gardens and forget to water my own plants. At weekends I am by the lake, in winter on skis, and afterwards always somewhere with coffee. I am looking for something serious with someone who does not take themselves too seriously. I lose at minigolf with dignity.',
      fr: 'Je dessine des jardins et j’oublie d’arroser mes propres plantes. Le week-end, je suis au bord du lac, en hiver sur les skis, et ensuite toujours devant un café. Je cherche une relation sérieuse avec quelqu’un qui ne se prend pas trop au sérieux. Au minigolf, je perds avec dignité.',
      it: 'Progetto giardini e dimentico di annaffiare le mie piante. Nel fine settimana sono al lago, d’inverno sugli sci, e poi sempre davanti a un caffè. Cerco una storia seria con qualcuno che non si prenda troppo sul serio. A minigolf perdo con dignità.',
    },
    photos: [
      { de: 'Meret im grünen Pullover, von nahem', en: 'Meret in a green jumper, close up', fr: 'Meret en pull vert, de près', it: 'Meret con un maglione verde, da vicino' },
      { de: 'Meret in der roten Skijacke', en: 'Meret in a red ski jacket', fr: 'Meret en veste de ski rouge', it: 'Meret con una giacca da sci rossa' },
      { de: 'Meret in Pullover und Jeans', en: 'Meret in a jumper and jeans', fr: 'Meret en pull et en jean', it: 'Meret con maglione e jeans' },
    ],
  },
};
