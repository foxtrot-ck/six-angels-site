// f-ck.co en español (de España): la portada y /why, /how, /build, /status. Reescrito a partir de content/company.ts,
// no traducido palabra por palabra; hechos, estados y etiquetas exactamente como en inglés (la regla de la verdad está
// allí).
// Neutro: a quien trabaja se le habla de tú, sin adjetivos ni participios que concuerden con ese «tú»; en lo demás
// «quienes trabajan», «la gente que trabaja ahí», «la clientela». Sin arrobas, sin «-e», sin masculino genérico para
// quien trabaja ni formas solo en femenino; donde el idioma obliga a elegir género, se reformula. Glosario:
// ./glossary.ts.
import type { CompanyContent, NavLink, PageId } from '@/content/company';
import { appScreens, pageLinks } from '../links';

const L = pageLinks('es');
const PAGE_HREF: Record<PageId, string> = { why: L.why, how: L.how, build: L.build, status: L.status };
const PAGES: NavLink[] = [
  { href: L.why, label: 'Por qué' },
  { href: L.how, label: 'Cómo funciona' },
  { href: L.build, label: 'Qué construimos' },
  { href: L.status, label: 'En qué punto estamos' },
];
const STRAIGHT_TALK: NavLink = { href: L.straightTalk, label: 'Sin rodeos' };
const APP_PAGE: NavLink = { href: L.app, label: 'La app' };
// la documentación solo existe en inglés
const DOCS_PAGE: NavLink = { href: L.docs, label: 'Docs (en inglés)' };
const GUIDE_PAGE: NavLink = { href: L.guide, label: 'La guía' };
const OPEN_BOOKS: NavLink = { href: L.open, label: 'Cuentas claras' };

export const SCREENS = appScreens({
  today: 'Pantalla Hoy de la maqueta de la app (interfaz en inglés): el turno de esta noche en Test Club, de 21:00 a 02:00, confirmado, con los botones «Message club» y «I can’t come», y debajo las solicitudes que esperan respuesta.',
  profile: 'Pantalla Perfil: el perfil tal como lo ve la clientela, visible en 2 sitios, 2 cambios sin publicar con un botón «Sign and publish», y debajo fotos, presentación y servicios.',
  whereShown: 'Panel «Where I’m shown»: Test Club y The Directory activados con fecha de fin, Velvet Room en pausa, Club Nord pidiendo mostrar el perfil y, abajo del todo, «Slide to hide me everywhere».',
  messages: 'Pantalla Mensajes: conversaciones con Test Club, Velvet Room, The Directory y Blue Bar, con una nota que dice que solo pueden escribir los sitios donde se trabaja y que los mensajes no tienen cifrado de extremo a extremo.',
  chat: 'Chat con Test Club: una nueva hora de turno propuesta como tarjeta con los botones «Confirm» y «Keep 20:00», respuestas rápidas y un mensaje en alemán con su traducción.',
  schedule: 'Pantalla Agenda: una tira con la semana, un interruptor «Available now» que se apaga solo a las 2 horas, los turnos de esta semana con su estado y el horario habitual.',
});

export const COMPANY: CompanyContent = {
  meta: {
    title: 'f-ck.co · Infraestructura para el trabajo sexual, en manos de quienes lo hacen',
    description:
      'f-ck.co construye el software con el que funcionan el trabajo sexual, los clubs y los burdeles. No está en venta, no se lleva comisión y se está montando para que pertenezca a quienes lo usan.',
  },
  wordmark: 'f-ck.co',
  skipLink: 'Ir al contenido',
  scheme: { label: 'Tema', change: 'Cambiar a', options: { system: 'Como este dispositivo', light: 'Claro', dark: 'Oscuro' } },
  nav: {
    label: 'f-ck.co',
    links: PAGES,
    more: { label: 'Más', links: [OPEN_BOOKS, APP_PAGE, GUIDE_PAGE, STRAIGHT_TALK, DOCS_PAGE] },
    directory: { href: L.directory, label: 'Directorio' },
    menu: 'Menú',
  },

  hero: {
    // «en constitución»: la entidad aún no existe.
    eyebrow: 'Una organización tecnológica sin ánimo de lucro para el trabajo sexual · en constitución',
    title: 'El oficio más antiguo del mundo. Ya iba siendo hora de un software decente.',
    sub: 'El oficio más antiguo funciona con el peor software. Así que hacemos uno mejor: herramientas para el trabajo sexual, los clubs y los burdeles que no se llevan comisión, no se pueden vender y se están montando para que pertenezcan a quienes las usan. Sí, el nombre es una broma. El software no.',
    primary: { href: PAGE_HREF.why, label: 'Por qué nos tomamos la molestia' },
    secondary: { href: L.directory, label: 'Ver el directorio' },
    tertiary: { href: STRAIGHT_TALK.href, label: 'Sin rodeos: las preguntas incómodas, respondidas' },
  },

  manifesto: {
    label: 'La versión corta',
    title: 'Ocho frases. Luego te puedes ir.',
    lines: [
      { text: 'El trabajo sexual es trabajo. Su software también debería currar.' },
      { text: 'Tu perfil es tuyo. Solo guardamos la copia que firmaste.' },
      { text: 'Sin comisión. Ni un 20 %. Ni un 2 %. Ni «una pequeña tarifa de servicio».' },
      { text: 'Retiras tu consentimiento y desapareces. Ya, no «en un plazo de 14 días hábiles».' },
      { text: 'Nada de estrellitas para la gente. Aquí nadie es un hotel.' },
      { text: 'Nadie a quien vender la empresa, así que nadie a quien venderte.' },
      // licencia elegida (AGPL-3.0-or-later, LICENSING.md); el repositorio sigue siendo privado, la publicación llegará
      { text: 'No te fíes de nosotros. Lee el código. En AGPL, el día que sea público.', status: 'coming' },
      { text: 'No nos ponemos rojos. Ya se encargan las empresas de pagos, por todo el mundo.' },
    ],
  },

  chapters: {
    label: 'La versión larga',
    title: 'Cuatro páginas cortas. Nos saltamos los preliminares.',
    items: [
      {
        title: 'Por qué',
        body: 'Porque alquilar tu propia cara a una plataforma es un trato de mierda. Lo que falla en todas las webs hasta ahora, y de quién debería ser la siguiente.',
        link: { href: PAGE_HREF.why, label: 'Por qué existimos' },
      },
      {
        title: 'Cómo funciona',
        body: 'Cuatro reglas, una ficha firmada, cero letra pequeña. La mecánica, con pruebas.',
        link: { href: PAGE_HREF.how, label: 'Cómo funciona' },
      },
      {
        title: 'Qué construimos',
        body: 'Perfiles, una pasarela, un directorio, webs de clubs y una app. Fontanería, sobre todo. Nada sexy, y a propósito.',
        link: { href: PAGE_HREF.build, label: 'Qué construimos' },
      },
      {
        title: 'En qué punto estamos',
        body: 'Qué es real y qué sigue siendo una diapositiva. Spoiler: todavía nadie lo usa de verdad, y lo decimos antes de que preguntes.',
        link: { href: PAGE_HREF.status, label: 'La lista honesta' },
      },
    ],
  },

  pages: {
    why: {
      meta: {
        title: 'Por qué · f-ck.co',
        description: 'Cada plataforma del trabajo sexual es el negocio de otra persona. Por qué f-ck.co construye la que pertenece a quienes trabajan en ella.',
      },
      label: 'Por qué',
      title: 'El oficio más antiguo. Los timos más viejos.',
      sub: 'Todas las plataformas de este negocio juegan la misma jugada: tú pones el trabajo, ellas se quedan la tienda. Este es el trato tal como está, y el que construimos en su lugar.',
      next: { title: 'Bonito discurso. ¿Y cómo funciona en la práctica?', link: { href: PAGE_HREF.how, label: 'Cómo funciona' } },
    },
    how: {
      meta: {
        title: 'Cómo funciona · f-ck.co',
        description: 'Cuatro reglas, un perfil firmado con tu propia clave y código que puede leer cualquiera. Así funciona f-ck.co.',
      },
      label: 'Cómo funciona',
      title: 'La confianza está bien. La firma, mejor.',
      sub: 'Cuatro reglas, una ficha firmada y código que puede leer cualquiera. Nada de esto te pide que nos creas sin más. Esa es la gracia.',
      next: { title: 'Vale. ¿Y qué habéis construido de verdad?', link: { href: PAGE_HREF.build, label: 'Qué construimos' } },
    },
    build: {
      meta: {
        title: 'Qué construimos · f-ck.co',
        description: 'La ficha de perfil, la pasarela, el directorio, las webs de clubs y la app: qué construye f-ck.co y hasta dónde ha llegado cada pieza.',
      },
      label: 'Qué construimos',
      title: 'Fontanería. Nada sexy, a propósito.',
      sub: 'El glamour es cosa de otro departamento. El nuestro son fichas, firmas y cosas que no se caen a las dos de la madrugada. Todavía nadie usa de verdad nada de lo que hay aquí abajo; las etiquetas dicen exactamente hasta dónde ha llegado cada pieza.',
      next: { title: '¿Y cuánto de todo esto es real?', link: { href: PAGE_HREF.status, label: 'Ver en qué punto estamos' } },
    },
    status: {
      meta: {
        title: 'En qué punto estamos · f-ck.co',
        description: 'Qué está construido, qué está en pruebas y qué es solo un plan en f-ck.co. Nada está activo todavía con gente real.',
      },
      label: 'En qué punto estamos',
      title: 'Qué es real, y qué sigue siendo una diapositiva.',
      sub: 'Casi todas las empresas esconden esta página. La nuestra está en el menú. Nada de aquí está activo con gente real: o funciona con datos de prueba, o no está construido.',
      next: { title: '¿Te quedan preguntas? Bien. A todo el mundo le quedan.', link: { href: STRAIGHT_TALK.href, label: 'Leer sin rodeos' } },
    },
  },

  mission: {
    label: 'El problema',
    title: 'Estás alquilando tu propia cara.',
    body: 'Hasta ahora, cada plataforma del trabajo sexual ha sido el negocio de otra persona. Es suyo tu perfil, tus fotos, tus reseñas y tu clientela. Sube los precios cuando le da la gana y te desconecta el día que a una empresa de pagos le da un soponcio. Quien se queda una parte de lo que ganas y decide dónde puedes trabajar tiene nombre desde hace siglos. Ahora, además, tiene condiciones de uso. Nosotros construimos lo contrario: infraestructura compartida, a precio de coste, donde tu ficha es tuya y se va contigo cuando te vas.',
  },

  principles: {
    label: 'Las reglas',
    title: 'Cuatro reglas. Sin letra pequeña.',
    items: [
      {
        title: 'De la gente que está dentro.',
        body: 'Quienes trabajan, los locales y la gente que construye las herramientas lo sostienen en común. Sin inversión de fuera, sin pelotazo final, nadie a quien venderte. El capital riesgo tiene una palabra para un plan así. La palabra es «no».',
        // TODO(owner): forma jurídica, miembros, votos. Todavía no existe nada.
        status: 'coming',
        note: 'Estructura jurídica en marcha',
      },
      {
        title: 'Todo a la vista.',
        body: 'El código, el formato del perfil y las reglas que seguimos se publican, para que cualquiera pueda revisarlos, ponerlos en marcha o construir algo mejor. Este negocio es famoso por su discreción. Nuestro código no tiene ninguna.',
        status: 'coming',
        note: 'Licencias elegidas; primera publicación en camino',
      },
      {
        title: 'Tu perfil es tuyo. Técnicamente, no sentimentalmente.',
        body: 'Un perfil es una ficha que firmas con tu propia clave. Tú decides qué clubs y qué webs pueden mostrarlo, y durante cuánto tiempo. Retiras tu consentimiento y desaparece de su página. Sin tickets, sin ofertas para que te quedes, sin «sentimos que te vayas».',
        status: 'testing',
        note: 'Construido, funciona con datos de prueba',
      },
      {
        title: 'Sin comisión.',
        body: 'No nos quedamos parte de lo que gana nadie, no vendemos posicionamiento y no vendemos datos. Los costes de funcionamiento los cubren los miembros, a precio de coste. Venimos a joder el modelo de negocio, no a ti. El lucro es el fetiche de otros.',
        // TODO(owner): el modelo de membresía, quién paga qué (nada decidido, nada construido).
        status: 'coming',
        note: 'Modelo de membresía sin decidir',
      },
    ],
  },

  build: {
    label: 'Las piezas',
    title: 'Siete piezas. Ni un solo marketplace.',
    intro: 'Sin reservas, sin pagos, sin feed. Solo las piezas que cada plataforma se guardaba para sí, devueltas.',
    items: [
      {
        title: 'La ficha de perfil',
        body: 'Un único perfil que va contigo a todas partes, firmado con tu propia clave: el European Independent Worker Profile, Master Record v2.5. Un nombre que solo puede querer un comité de normalización. Cada campo es público, solo para el directorio o privado, y los más personales empiezan en privado.',
        status: 'testing',
        note: 'Esquema versionado en uso; documentación publicada primero',
        link: { href: L.docs, label: 'Leer la documentación del esquema (en inglés)' },
      },
      {
        title: 'La pasarela',
        body: 'Aquí montas tu perfil y dices sí o no, local por local. Sin contraseña, sin dirección de correo: una clave en tu propio dispositivo. Nunca firma nada por ti, porque entonces el consentimiento se iría a la mierda.',
        status: 'testing',
        note: 'Probada de principio a fin con datos de prueba',
      },
      {
        title: 'El directorio',
        body: 'Un directorio público que solo enseña lo que quienes trabajan han aceptado enseñar. Sin reservas, sin pagos, sin reseñas. Está en línea, lleno de perfiles de prueba inventados, y pide con educación a los buscadores que miren hacia otro lado.',
        status: 'testing',
        note: 'En línea, solo con perfiles de prueba',
      },
      {
        title: 'Webs de clubs',
        body: 'La web propia de un club o un burdel, hecha con los perfiles que la gente que trabaja ahí ha decidido compartir. Retiras tu consentimiento y desapareces también de la web. Por una vez, la banca no siempre gana.',
        status: 'testing',
        note: 'Una web de demostración, tras una contraseña',
      },
      {
        title: 'La app',
        body: 'Una app de iPhone ya monta un perfil en el dispositivo, pero todavía no puede publicar. No va a pasar por la App Store, donde el sexo da más miedo que las tragaperras: primero la web, el iPhone más adelante a través de una tienda alternativa de la UE. La app de trabajo del día a día es de momento una maqueta. Android todavía no.',
        status: 'testing',
        note: 'Versión de iPhone en dispositivos de prueba; la app de trabajo es una maqueta',
        link: { href: APP_PAGE.href, label: 'Ver la app' },
      },
      {
        title: 'Mensajes',
        body: 'Mensajes entre un club y la gente que trabaja ahí: solo texto, números de teléfono y enlaces rechazados, borrados a los 30 días. El chat con la clientela espera hasta que el bloqueo, las denuncias y los límites estén bien atados, porque conocemos internet. El chat traducido tampoco existe todavía.',
        status: 'testing',
        note: 'Solo entre club y quien trabaja ahí; clientela: próximamente',
      },
      {
        title: 'Una ayuda para escribir en el móvil',
        body: 'Ronald es una pequeña ayuda para escribir que funciona en el propio móvil. En la app de iPhone, Ronald ya redacta y pule tu perfil. La traducción al alemán o al francés solo sale a la nube después de que hayas visto exactamente qué se envía. Lo siguiente son sugerencias de respuesta con tu estilo. Ronald sugiere. Ronald nunca envía.',
        status: 'testing',
        note: 'En la app de iPhone, en dispositivos de prueba',
      },
    ],
  },

  app: {
    label: 'La app',
    title: 'La app que de verdad abrirás entre una cita y otra.',
    body: 'Tres preguntas, un vistazo: dónde salgo, qué me espera, cuándo trabajo. Cuatro pestañas y una flor que lo esconde todo. Sin feed, sin algoritmo, sin la mierda del «engagement».',
    status: 'preview',
    note: 'Una maqueta. Nada que descargar todavía.',
    screens: [SCREENS.whereShown, SCREENS.today, SCREENS.chat],
    link: { href: APP_PAGE.href, label: 'Ver la app' },
  },

  code: {
    label: 'La ficha',
    title: 'Un consentimiento que se comprueba, no que se cree.',
    body: 'Cada guardado va firmado con la clave de la persona que trabaja. Cada sí a un club o a una web es una declaración firmada aparte, con fecha de fin. Un directorio que no sabe comprobar la firma no puede mostrar el perfil. «Tú confía, que está todo bien» no es un formato de datos.',
    file: 'test-worker.example.jsonc',
    caption: 'Estructura sacada del esquema v2.5 y del código de firma de la pasarela. Todos los valores son inventados; esta persona no existe.',
    // el código se queda como está (en inglés, como el esquema)
    lines: [
      '// your record, as directories get it',
      '// signed: wsp/public-projection/v1',
      '{',
      '  "schema_version": "2.5",',
      '  "profile_id": "3f1c2a9e-7b4d-4e8a-9c21-0d5e6f7a8b90",',
      '  "identity": { "public": { "working_name": "Test Worker" } },',
      '  "visibility": {',
      '    "/identity/public/attributes/measurements": "private",',
      '    "/location/districts": "private"',
      '  }',
      '}',
      '',
      '// consent: one signed grant per directory',
      '{',
      '  "statement": {',
      '    "profile_id": "3f1c2a9e-7b4d-4e8a-9c21-0d5e6f7a8b90",',
      '    "directory_id": "test-club",',
      '    "allowed": true,',
      '    "until": "2027-03-01"',
      '  },',
      '  "signature_meta": {',
      '    "algorithm": "Ed25519",',
      '    "canonicalization": "RFC-8785-JCS",',
      '    "purpose": "wsp/grant/v1",',
      '    "signedAt": "2026-12-01T21:04:00Z",',
      '    "signature": "kZ3x…fake…Q9w"',
      '  }',
      '}',
    ],
  },

  ownership: {
    label: 'Propiedad',
    title: 'Nadie a quien venderte.',
    body: 'Una empresa se puede comprar, y a quien la compre después le puede importar una mierda lo que te pase a ti, al trabajo sexual o a cualquier cosa que no sea dar el pelotazo. Así que no montamos una. Una organización sin ánimo de lucro que pertenece a sus miembros no se puede vender a sus espaldas: quien depende de ella decide qué pasa con ella. Ese es todo el truco, y no hay truco.',
    // TODO(owner): la entidad y sus estatutos. Publicarlos aquí cuando existan.
    note: {
      title: 'La entidad jurídica se está constituyendo.',
      body: 'Todavía no existe. Cuando existan los estatutos, estarán aquí, palabra por palabra.',
      status: 'coming',
    },
  },

  openSource: {
    label: 'Código abierto',
    title: 'Léelo. Úsalo. Y que te forkeen.',
    body: 'En este negocio la confianza se gana enseñando lo que haces, no con una foto de banco de imágenes de un apretón de manos. El software es AGPL-3.0: ponlo en marcha, cámbialo, cobra por él si quieres, pero si pones en marcha una versión cambiada, publicas los cambios. Nadie construye una plataforma cerrada a costa de quienes trabajan. El esquema del perfil es Apache-2.0, para que cualquier web pueda adoptarlo sin pedir permiso. La documentación es CC BY 4.0. El nombre no tiene licencia: haz todos los forks que quieras, pero ponle otro nombre al tuyo.',
    // TODO(owner): un acuerdo para quien contribuya, la marca, la cesión de los derechos de autor a la entidad.
    note: {
      title: 'Licencias elegidas. Primera publicación: próximamente.',
      body: 'El repositorio sigue siendo privado, así que no hay nada público. La documentación del esquema sale primero. Hasta entonces, este párrafo es una promesa, y deberías tratarlo como tal.',
      status: 'coming',
    },
  },

  status: {
    label: 'La lista',
    title: 'Cada pieza, sin retoques.',
    intro: '«Activo» querría decir que lo usa gente real. Verás que la columna nunca lo dice. Te ibas a enterar igual, así que aquí está.',
    columns: ['Qué', 'Estado', 'Dónde está'],
    rows: [
      { item: 'Ficha de perfil (Master Record v2.5)', status: 'testing', detail: 'Versiones del esquema de la 2.2 a la 2.5 con migraciones; la usan la pasarela y el directorio.' },
      { item: 'Perfiles firmados y consentimiento firmado', status: 'testing', detail: 'Ed25519 sobre JSON canónico; los directorios vuelven a comprobar cada firma.' },
      { item: 'Retirar el consentimiento, anuncios que caducan', status: 'testing', detail: 'Retirarlo quita el perfil al momento; un anuncio de club termina como mucho a los 90 días, salvo que se vuelva a firmar.' },
      { item: 'Código de emergencia para suspender', status: 'testing', detail: 'Tecleado desde cualquier dispositivo, desconecta el perfil en todas partes.' },
      { item: 'Denuncias sin cuenta', status: 'testing', detail: 'No se guarda ni la IP ni el navegador; las denuncias se borran a los 90 días.' },
      { item: 'Directorio público', status: 'testing', detail: 'En línea con 18 perfiles de prueba inventados. Solo en inglés. Sin reseñas, sin reservas.' },
      { item: 'Webs de clubs', status: 'testing', detail: 'Hechas a partir de un único código base; existe una web de demostración, con contraseña.' },
      { item: 'Mensajes entre club y quien trabaja ahí', status: 'testing', detail: 'Solo texto, datos de contacto rechazados, borrados a los 30 días. Sin cifrado de extremo a extremo.' },
      { item: 'App de iPhone', status: 'testing', detail: 'Monta un perfil en el dispositivo. Todavía no puede publicar. No va a la App Store: en su lugar, una tienda de la UE y la web.' },
      { item: 'App de Android', status: 'coming', detail: 'Sin empezar.' },
      { item: 'Chat con la clientela, traducido o no', status: 'coming', detail: 'Sin construir. Espera al bloqueo, las denuncias y los límites.' },
      { item: 'Ayuda para escribir en el dispositivo (Ronald)', status: 'testing', detail: 'En la app de iPhone: texto del perfil en el móvil, traducción en la nube solo con consentimiento. Sugerencias de respuesta: próximamente.' },
      { item: 'La app de trabajo del día a día', status: 'preview', detail: 'Diseñada, sin construir: Hoy, Mensajes, Agenda, Perfil y un botón para esconderlo todo. Primero la web, luego el iPhone.' },
      { item: 'Comprobación de identidad y edad por parte de la plataforma', status: 'coming', detail: 'Sin construir. Por eso no le ponemos a nadie la etiqueta «verificado».' },
      { item: 'Publicación en código abierto', status: 'coming', detail: 'Licencias elegidas: código AGPL-3.0, esquema Apache-2.0, documentación CC BY 4.0. El repositorio sigue siendo privado; la documentación del esquema sale primero.' },
      { item: 'Entidad sin ánimo de lucro y estatutos', status: 'coming', detail: 'En constitución.' },
      { item: 'Membresía: quién paga los costes de funcionamiento', status: 'coming', detail: 'Sin decidir.' },
    ],
  },

  closing: {
    title: 'Hecho para el trabajo sexual, por gente que lo dice en voz alta.',
    sub: '¿Trabajas en esto? ¿Llevas un club o un burdel? ¿Escribes código y quieres que por una vez sirva de algo? Escríbenos.',
    // TODO(owner): dirección de contacto. Todavía no hay ninguna, así que el botón no lleva a ningún sitio.
    contact: { label: 'Contacto: próximamente', href: null },
    straightTalk: { href: STRAIGHT_TALK.href, label: 'Leer sin rodeos' },
  },

  footer: {
    line: 'Una organización tecnológica sin ánimo de lucro, en constitución.',
    columns: [
      { title: 'Quiénes somos', links: [...PAGES, OPEN_BOOKS] },
      { title: 'Más', links: [APP_PAGE, DOCS_PAGE, STRAIGHT_TALK, GUIDE_PAGE, { href: L.directory, label: 'Directorio' }] },
    ],
    fine: 'Sin inversores. Sin comisión. Sin chorradas sobre ninguna de las dos cosas.',
    legal: '© 2026 Matthew Herren, de forma provisional, hasta que exista la entidad. Código AGPL-3.0 · Esquema Apache-2.0 · Docs CC BY 4.0',
  },
};
