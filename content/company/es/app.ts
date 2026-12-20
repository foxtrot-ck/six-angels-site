// La app de trabajo (/company/es/app): un diseño, nada que descargar. Reescrito a partir de content/company-app.ts;
// regla de la verdad y lenguaje neutro como en ./company.ts.
import type { CompanyAppContent } from '@/content/company-app';
import { pageLinks } from '../links';
import { SCREENS } from './company';

const L = pageLinks('es');

export const APP: CompanyAppContent = {
  meta: {
    title: 'La app · f-ck.co',
    description: 'La app de trabajo que está diseñando f-ck.co: dónde apareces, qué espera tu respuesta, cuándo trabajas y un botón que lo esconde todo. Una maqueta, no una descarga.',
  },

  hero: {
    label: 'La app de trabajo',
    status: 'preview',
    title: 'Todo tu curro, en una mano.',
    sub: 'Una app para las tres cosas que necesitas saber entre cita y cita: dónde apareces, qué espera tu respuesta y cuándo trabajas. Sin feed. Sin algoritmo. Sin intermediarios decidiendo lo que ves.',
    notice: 'Esto es un diseño, no una app que puedas tener. Nada que descargar, nada en ninguna tienda, ninguna beta. Si alguien te ofrece una, te está vendiendo humo.',
    screens: [SCREENS.whereShown, SCREENS.today, SCREENS.schedule],
    primary: { href: '#tabs', label: 'Date una vuelta' },
    secondary: { href: '#phasing', label: 'Qué se construye y cuándo' },
  },

  tabs: {
    label: 'Cuatro pestañas y una flor del pánico',
    title: 'Cuatro pestañas y una flor del pánico.',
    intro: 'Los ajustes y la seguridad van detrás de una rueda dentada, no en una pestaña. Una pestaña llamada «Seguridad» le diría a cualquiera que mire por encima de tu hombro exactamente qué app es esta.',
    items: [
      {
        id: 'today',
        name: 'Hoy',
        title: 'Todas las notificaciones se abren aquí.',
        body: 'Primero el turno de esta noche. Luego todo lo que espera por ti: un club que pide mostrarte, un turno por confirmar, un anuncio a punto de caducar. Un toque para aceptar, un toque para «No puedo ir».',
        screen: SCREENS.today,
        phase: 'v1 · web',
      },
      {
        id: 'messages',
        name: 'Mensajes',
        title: 'Solo te escribe la gente con la que trabajas.',
        body: 'Conversaciones con tus clubs y con el directorio. La clientela no puede escribirte, no en la v1. Y abajo pone lo que la mayoría de las apps entierra: los mensajes se guardan 30 días y no tienen cifrado de extremo a extremo.',
        screen: SCREENS.messages,
        phase: 'v1 · web',
      },
      {
        id: 'chat',
        name: 'Chat',
        title: 'Las horas se acuerdan con botones, no por escrito.',
        body: 'Una nueva hora de turno llega como una tarjeta con «Confirmar» y «Mantener la hora», para que nadie pueda decir que «dijiste a las nueve» en algún punto del hilo. Las respuestas rápidas se encargan de lo aburrido. Traducir el alemán de un club llega más tarde, en la app nativa, con tu consentimiento para cada conversación.',
        screen: SCREENS.chat,
        phase: 'v1 · web, traducción v2',
      },
      {
        id: 'schedule',
        name: 'Agenda',
        title: 'Todos los locales, una semana.',
        body: 'Los turnos de todos los clubs en una sola lista, los días libres que bloquean propuestas nuevas y tu horario habitual. «Disponible ahora» se apaga solo a las dos horas, porque nadie debería quedarse anunciado como libre para siempre. Ese interruptor espera una decisión de quienes dirigen el proyecto.',
        screen: SCREENS.schedule,
        phase: 'v1 · web, «Disponible ahora» v2',
      },
      {
        id: 'profile',
        name: 'Perfil',
        title: 'Tu perfil, como lo ve la clientela.',
        body: 'Un interruptor de «ver como»: público, visita verificada, solo yo. Los cambios se acumulan y salen juntos con una sola firma: Firmar y publicar. Nadie más puede publicarte.',
        screen: SCREENS.profile,
        phase: 'v1 · web',
      },
      {
        id: 'where-shown',
        name: 'Dónde aparezco',
        title: 'Cada interruptor es tu firma.',
        body: 'Cada sitio que te muestra, cada uno con la fecha de fin que firmaste. Cambias un interruptor y esa web tiene que quitarte al momento. Abajo del todo: desliza para esconderte en todas partes.',
        screen: SCREENS.whereShown,
        phase: 'v1 · web',
      },
    ],
  },

  hide: {
    label: 'La flor',
    title: 'Un toque y es una floristería.',
    body: 'La flor junto a la barra de pestañas esconde toda la app detrás de una pantalla neutra, al instante. Las webs de los clubs ya la tienen: un toque y la página se convierte en una floristería inventada. Pasarla a la app es parte de la v1. Porque hay días en que el problema es quien tienes detrás.',
    status: 'coming',
    note: 'Hecha en las webs de los clubs; falta pasarla a la app',
  },

  never: {
    label: 'Lo que no hará nunca',
    title: 'Cuatro cosas que esta app no hace. Jamás.',
    items: [
      { title: 'Sin reservas.', body: 'Los turnos los acuerdas con los locales. La clientela no te reserva a través de una app que se hace pasar por tu mánager.' },
      { title: 'Sin pagos.', body: 'Ni señales, ni caja, ni monedero. Las empresas de pagos ya odian este negocio; no vamos a darles encima las llaves.' },
      { title: 'Sin comisión.', body: 'Ni de tus turnos, ni de tus tarifas, ni de nada. Las tarifas salen solo de lo que escribiste tú.' },
      { title: 'Sin puntuaciones.', body: 'Nadie te va a poner tres estrellas. No eres un Uber.' },
    ],
  },

  phasing: {
    label: 'Fases',
    title: 'Qué se construye, y en qué orden.',
    intro: 'Primero la web, porque sale sin pedirle permiso a Apple. Luego una app nativa para iPhone. Luego lo que necesita un abogado o una decisión de quienes dirigen el proyecto antes de que nadie escriba una línea.',
    columns: ['Cuándo', 'Qué', 'Qué hay detrás'],
    rows: [
      { phase: 'v1 · web', feature: 'Hoy y «Te está esperando»', backend: 'Backend construido, en pruebas', status: 'testing' },
      { phase: 'v1 · web', feature: 'Mensajes con los locales: silenciar, denunciar, solo lectura al irte', backend: 'Backend construido, en pruebas', status: 'testing' },
      { phase: 'v1 · web', feature: 'Agenda: turnos en todos los locales, confirmar, mover, cancelar, repetir cada semana', backend: 'Backend construido, en pruebas', status: 'testing' },
      { phase: 'v1 · web', feature: 'Dónde aparezco: permitir, prorrogar, salir, fechas de fin, peticiones de clubs', backend: 'Backend construido, en pruebas', status: 'testing' },
      { phase: 'v1 · web', feature: 'Perfil: ver como, editar, firmar y publicar, horario habitual', backend: 'Backend construido, en pruebas', status: 'testing' },
      { phase: 'v1 · web', feature: 'Seguridad: notificaciones sin contenido, horas de silencio, código de emergencia, cerrar sesión en todas partes, exportar, borrar', backend: 'Backend construido, en pruebas', status: 'testing' },
      { phase: 'v1 · web', feature: 'El botón de la flor dentro de la app', backend: 'Hecho en las webs de los clubs; falta pasarlo', status: 'coming' },
      { phase: 'v1 · web', feature: 'Esconderte en todas partes de un solo deslizamiento', backend: 'Nuevo', status: 'coming' },
      { phase: 'v1 · web', feature: 'Días libres que bloquean propuestas; respuestas rápidas', backend: 'Nuevo', status: 'coming' },
      { phase: 'v2 · iPhone', feature: 'Bloqueo con Face ID, difuminado en el selector de apps, widgets sin nombres', backend: 'Nuevo, nativo', status: 'coming' },
      { phase: 'v2 · iPhone', feature: 'Traducción de mensajes, con consentimiento para cada conversación', backend: 'Nuevo; la traducción del perfil ya existe', status: 'coming' },
      { phase: 'v2 · iPhone', feature: '«Disponible ahora» que se apaga solo a las dos horas', backend: 'Nuevo; decisión de quienes dirigen el proyecto', status: 'coming' },
      { phase: 'Más adelante', feature: 'Respuestas sugeridas con tu propio estilo, una ayuda para el calendario; sugiere, nunca envía', backend: 'En parte en la app de iPhone (Ronald)', status: 'coming' },
      { phase: 'Más adelante', feature: 'Giras, un temporizador de seguridad para avisar de que estás bien, un diario de ingresos en el móvil, mensajes de la clientela, Android', backend: 'Decisiones de quienes dirigen el proyecto y cuestiones legales', status: 'coming' },
    ],
    footnote: 'La app de iPhone que existe hoy crea un perfil en el dispositivo, con Ronald, pero todavía no puede publicar. Antes de cualquiera de estas pestañas necesita un guardado firmado.',
  },

  openSource: {
    label: 'Código abierto',
    title: 'Publicada como todo lo demás.',
    body: 'La app es AGPL-3.0 como el resto del software, así que cualquiera puede comprobar qué envía, qué guarda y qué hace de verdad esa flor. «Confía en nosotros» no es un modelo de seguridad. Tampoco va a estar en la App Store: primero la web, el iPhone más adelante a través de una tienda alternativa de la UE, donde nadie en Cupertino tiene derecho a veto ni se lleva su parte.',
    status: 'coming',
    note: 'AGPL-3.0; el código todavía no es público',
  },

  closing: {
    title: '¿Quieres darle forma antes de que salga?',
    sub: 'Si trabajas en esto y tienes opinión sobre lo que tu móvil debería hacer por ti, la queremos. Dirección de contacto: próximamente.',
    links: [
      { href: L.home, label: 'Volver a f-ck.co' },
      { href: L.straightTalk, label: 'Leer «Sin rodeos»' },
    ],
  },
};
