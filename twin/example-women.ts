// The twin's cast (twin/README.md), in place of clubs/six-angels/example-women.ts: six drawn figures who receive visitors in
// drawing studios. Same shape, same count and about the same lengths of text, so every layout is tried as on the real site.
import type { ExampleProfile } from '@/clubs/six-angels/examples';

type Texts = ExampleProfile['headline'];
const t = (de: string, en: string, fr: string, it: string): Texts => ({ de, en, fr, it });

/** what a drawing of this figure shows */
const photos = (name: string): ExampleProfile['photos'] => [
  t(`${name}, gezeichnet, von nahem`, `${name}, drawn, close up`, `${name}, dessin, de près`, `${name}, disegno, da vicino`),
  t(`${name}, gezeichnet, halb zur Seite`, `${name}, drawn, half turned`, `${name}, dessin, de trois quarts`, `${name}, disegno, di tre quarti`),
  t(`${name}, gezeichnet, ganz`, `${name}, drawn, in full`, `${name}, dessin, en entier`, `${name}, disegno, per intero`),
];

export const EXAMPLES: Record<number, ExampleProfile> = {
  1: {
    name: 'Cone', ground: '#8a5a44', age: 34, nationality: 'CH',
    languages: [{ code: 'de', level: 'native' }, { code: 'en', level: 'fluent' }, { code: 'fr', level: 'conversational' }],
    height_cm: 172, build: 'tall', hair_colour: 'red', hair_length: 'short', eye_colour: 'green',
    offered: ['pencil_drawing', 'shadow_studies', 'paper_folding', 'colour_mixing', 'printmaking', 'clay_models', 'long_afternoon'],
    boundaries: ['glitter', 'permanent_marker', 'loud_music'], house: 'staefa',
    headline: t('Eine Spitze, ein runder Boden und viel Geduld', 'One point, one round base and a lot of patience', 'Une pointe, une base ronde et beaucoup de patience', 'Una punta, una base rotonda e tanta pazienza'),
    bio: t(
      'Bei mir zeichnest du zuerst den Schatten und erst danach die Form. Das klingt verkehrt und geht erstaunlich gut. Es gibt Tee, gutes Papier und ein grosses Fenster zum See. Bring nur Zeit mit.',
      'With me you draw the shadow first and the shape afterwards. It sounds the wrong way round and works surprisingly well. There is tea, good paper and a large window on the lake. All you bring is time.',
      'Chez moi, tu dessines d’abord l’ombre et ensuite la forme. Cela semble à l’envers et marche étonnamment bien. Il y a du thé, du bon papier et une grande fenêtre sur le lac. N’apporte que du temps.',
      'Da me disegni prima l’ombra e poi la forma. Sembra al contrario e funziona sorprendentemente bene. Ci sono tè, buona carta e una grande finestra sul lago. Porta soltanto un po’ di tempo.',
    ),
    photos: photos('Cone'),
  },
  2: {
    name: 'Cube', ground: '#3f5873', age: 29, nationality: 'IT',
    languages: [{ code: 'it', level: 'native' }, { code: 'de', level: 'fluent' }],
    height_cm: 160, build: 'athletic', hair_colour: 'blue', hair_length: 'short', eye_colour: 'grey',
    offered: ['perspective', 'cardboard_models', 'pencil_drawing', 'measuring_by_eye'],
    boundaries: ['crooked_rulers', 'oil_paint'], house: 'waedenswil',
    headline: t('Sechs Seiten, und jede ist gleich wichtig', 'Six sides, and each matters as much', 'Six faces, toutes aussi importantes', 'Sei facce, tutte ugualmente importanti'),
    bio: t(
      'Ich mag klare Kanten und ruhige Vormittage. Wir bauen zuerst ein Modell aus Karton und zeichnen es dann von allen Seiten. Wer noch nie einen Bleistift gespitzt hat, ist hier genau richtig.',
      'I like clear edges and quiet mornings. We build a model out of cardboard first and then draw it from every side. If you have never sharpened a pencil, you are in the right place.',
      'J’aime les arêtes nettes et les matinées calmes. Nous construisons d’abord un modèle en carton, puis nous le dessinons de tous les côtés. Si tu n’as jamais taillé un crayon, tu es au bon endroit.',
      'Mi piacciono gli spigoli netti e le mattine tranquille. Prima costruiamo un modello di cartone, poi lo disegniamo da ogni lato. Se non hai mai temperato una matita, sei nel posto giusto.',
    ),
    photos: photos('Cube'),
  },
  3: {
    name: 'Drum', ground: '#6b6a3a', age: 41, nationality: 'FR',
    languages: [{ code: 'fr', level: 'native' }, { code: 'en', level: 'fluent' }, { code: 'de', level: 'basic' }],
    height_cm: 165, build: 'curvy', hair_colour: 'auburn', hair_length: 'medium', eye_colour: 'brown',
    offered: ['printmaking', 'colour_mixing', 'pattern_design', 'pencil_drawing', 'long_afternoon'],
    boundaries: ['permanent_marker'], house: 'wohlen-ag',
    headline: t('Rund, ruhig und immer im Takt', 'Round, calm and always in time', 'Ronde, calme et toujours en rythme', 'Rotonda, calma e sempre a tempo'),
    bio: t(
      'Drucken ist Zeichnen mit Anlauf. Du schneidest ein Muster, wir rollen Farbe darüber, und am Schluss hängt dein Bogen an der Leine. Ich erkläre wenig und zeige viel.',
      'Printing is drawing with a run-up. You cut a pattern, we roll colour over it, and at the end your sheet hangs on the line. I explain little and show a lot.',
      'Imprimer, c’est dessiner avec de l’élan. Tu découpes un motif, nous passons la couleur au rouleau, et à la fin ta feuille sèche sur le fil. J’explique peu et je montre beaucoup.',
      'Stampare è disegnare con la rincorsa. Tu ritagli un motivo, noi passiamo il colore con il rullo e alla fine il tuo foglio è appeso al filo. Spiego poco e mostro molto.',
    ),
    photos: photos('Drum'),
  },
  4: {
    name: 'Kite', ground: '#7a3f55', age: 31, nationality: 'AT',
    languages: [{ code: 'de', level: 'native' }, { code: 'en', level: 'conversational' }],
    height_cm: 178, build: 'slim', hair_colour: 'black', hair_length: 'long', eye_colour: 'blue',
    offered: ['paper_folding', 'kite_building', 'colour_mixing', 'outdoor_sketching', 'pencil_drawing', 'watercolour'],
    boundaries: ['glitter', 'staples'], house: 'schindellegi',
    headline: t('Leicht, eckig und gern draussen', 'Light, angular and happiest outdoors', 'Légère, anguleuse et heureuse dehors', 'Leggera, spigolosa e felice all’aperto'),
    bio: t(
      'Bei gutem Wind gehen wir hinaus und skizzieren, bei Regen falten wir drinnen Papier. Beides dauert so lange, wie es dauert. Am Ende fliegt etwas, das du selbst gebaut hast.',
      'In a good wind we go out and sketch, in the rain we fold paper indoors. Both take as long as they take. In the end something flies that you built yourself.',
      'Par bon vent, nous sortons faire des croquis ; quand il pleut, nous plions du papier à l’intérieur. Cela dure le temps qu’il faut. À la fin, quelque chose vole que tu as construit toi-même.',
      'Con un buon vento usciamo a fare schizzi, con la pioggia pieghiamo carta al chiuso. Dura quanto deve durare. Alla fine vola qualcosa che hai costruito tu.',
    ),
    photos: photos('Kite'),
  },
  5: {
    name: 'Dome', ground: '#2f6660', age: 38, nationality: 'DE',
    languages: [{ code: 'de', level: 'native' }, { code: 'it', level: 'conversational' }, { code: 'en', level: 'fluent' }],
    height_cm: 158, build: 'athletic', hair_colour: 'grey', hair_length: 'short', eye_colour: 'hazel',
    offered: ['clay_models', 'shadow_studies', 'pencil_drawing'],
    boundaries: ['loud_music', 'glitter'], house: 'schlieren',
    headline: t('Unter mir ist immer Platz', 'There is always room underneath', 'Il y a toujours de la place dessous', 'Sotto c’è sempre posto'),
    bio: t(
      'Ton verzeiht fast alles. Darum fangen wir damit an und zeichnen erst, wenn du die Form in den Händen hattest. Nachher weisst du, warum ein Bogen hält.',
      'Clay forgives almost everything. That is why we start with it and draw only once you have held the shape in your hands. Afterwards you know why an arch stands.',
      'L’argile pardonne presque tout. C’est pourquoi nous commençons par elle et ne dessinons qu’une fois la forme passée entre tes mains. Après, tu sais pourquoi une arche tient.',
      'L’argilla perdona quasi tutto. Per questo cominciamo da lì e disegniamo solo dopo che hai avuto la forma tra le mani. Alla fine sai perché un arco sta in piedi.',
    ),
    photos: photos('Dome'),
  },
  6: {
    name: 'Prism', ground: '#5a4a80', age: 27, nationality: 'ES',
    languages: [{ code: 'es', level: 'native' }, { code: 'en', level: 'fluent' }, { code: 'fr', level: 'basic' }],
    height_cm: 169, build: 'slim', hair_colour: 'brown', hair_length: 'long', eye_colour: 'green',
    offered: ['colour_mixing', 'light_and_glass', 'watercolour', 'pattern_design', 'pencil_drawing'],
    boundaries: ['oil_paint'], house: 'zuerich-seebach',
    headline: t('Aus Weiss mache ich sieben Farben', 'I turn white into seven colours', 'Du blanc, je fais sept couleurs', 'Dal bianco ricavo sette colori'),
    bio: t(
      'Wir stellen ein Glas ans Fenster und malen, was das Licht daraus macht. Mehr Plan gibt es nicht. Wenn die Sonne weg ist, mischen wir die Farben nach, bis sie stimmen.',
      'We put a glass by the window and paint what the light makes of it. There is no more plan than that. When the sun is gone, we mix the colours again until they are right.',
      'Nous posons un verre près de la fenêtre et peignons ce que la lumière en fait. Il n’y a pas d’autre plan. Quand le soleil est parti, nous refaisons les couleurs jusqu’à ce qu’elles soient justes.',
      'Mettiamo un bicchiere alla finestra e dipingiamo quello che ne fa la luce. Non c’è altro piano. Quando il sole se ne va, rimescoliamo i colori finché sono giusti.',
    ),
    photos: photos('Prism'),
  },
};
