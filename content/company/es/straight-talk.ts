// Sin rodeos (/company/es/straight-talk): las preguntas incómodas sobre f-ck.co, respondidas. Reescrito a partir de
// content/company-straight-talk.ts; regla de la verdad y lenguaje neutro como en ./company.ts.
import type { StraightTalkContent } from '@/content/company-straight-talk';
import { pageLinks } from '../links';

const L = pageLinks('es');

export const STRAIGHT_TALK: StraightTalkContent = {
  meta: {
    title: 'Sin rodeos · f-ck.co',
    description: 'De quién es f-ck.co, quién lo paga, qué hace con tus datos, qué no puede ver y qué no está construido todavía.',
  },
  hero: {
    label: 'Sin rodeos',
    title: 'Las preguntas incómodas. Respondidas antes de que las hagas.',
    intro: 'Todo lo que toca el trabajo sexual te debe respuestas claras: de quién es, quién paga, qué sabe de ti y qué pasa cuando quiebra. Aquí van las nuestras. Donde la respuesta honesta es «todavía no lo hemos decidido», eso es lo que pone. Aun así, más de lo que te cuentan la mayoría de las plataformas.',
    back: { href: L.home, label: 'Volver a f-ck.co' },
  },
  indexLabel: 'En esta página',
  sections: [
    {
      id: 'who-owns-this',
      title: '¿De quién es esto?',
      short: 'Todavía no de quien debería.',
      // TODO(owner): la entidad (forma, sede, fecha de fundación), quién es miembro, cómo se vota y desde cuándo.
      paragraphs: [
        'Hoy los derechos de autor están a nombre de Matthew Herren, que los guarda para la asociación sin ánimo de lucro hasta que exista y luego se los traspasa. Esa asociación, con quienes trabajan, los clubs y quienes construyen las herramientas como miembros, todavía no está fundada.',
        'Quién es miembro, cómo se vota y desde cuándo: sin decidir. Preferimos decirlo antes que dibujarte un organigrama precioso de algo que no existe.',
        'El plan no tiene inversores de fuera ni venta final. Cuando existan los estatutos, se publicarán enteros antes de pedirle a nadie que confíe en ellos.',
      ],
    },
    {
      id: 'who-pays',
      title: '¿Quién lo paga?',
      short: 'Nadie, de momento. Esto es lo que ya está decidido.',
      // TODO(owner): el modelo de membresía y las posibles cuotas (nada decidido, nada construido).
      paragraphs: [
        'Ahora mismo nadie paga nada, porque nadie puede usarlo de verdad todavía. Cómo se cubren los costes de funcionamiento no está decidido. La idea es que los cubran los miembros, a precio de coste.',
        'Lo que sí está decidido es por qué no vamos a cobrar nunca. Si te parece un modelo de negocio de mierda, perfecto. No pretende serlo.',
      ],
      list: {
        items: [
          { text: 'Ninguna comisión sobre lo que gana nadie. Ni un porcentaje, ni una «tarifa de servicio».' },
          { text: 'Nada de posiciones pagadas. Nadie se compra un puesto arriba de la lista.' },
          { text: 'Nada de vender ni alquilar datos. A nadie. Para nada.' },
          { text: 'Un modelo de membresía que cubra los costes de funcionamiento.', status: 'coming' },
        ],
      },
    },
    {
      id: 'your-data',
      title: '¿Qué hacéis con mis datos?',
      short: 'Lo mínimo que pide el trabajo.',
      paragraphs: [
        'Tu perfil es una ficha que firmas con tu propia clave. La pasarela guarda la ficha completa y a un directorio solo le pasa la versión pública, y solo a los directorios a los que dijiste que sí. Vuelves a decir que no, y les llega la orden de borrarte, al momento.',
      ],
      list: {
        items: [
          { text: 'Cada campo tiene su ajuste: público, solo para directorios o privado. Los más personales empiezan en privado.' },
          { text: 'Las fotos se recodifican sin metadatos y se guardan con nombres aleatorios. Nunca con el tuyo.' },
          { text: 'Puedes descargarlo todo en un solo archivo cuando quieras.' },
          { text: 'Borrar es borrar. Los directorios reciben la orden de purgar, las fotos y los mensajes desaparecen, y lo único que guardamos es una nota de que un perfil existió.' },
          { text: 'Para denunciar no hace falta cuenta. No guardamos la IP ni el navegador de quien denuncia, y las denuncias se borran a los 90 días.' },
          { text: 'Nada de reseñas de personas. A propósito. Lo que la clientela opine de tu cuerpo es problema suyo, no de tu perfil.' },
        ],
      },
      after: ['Todo esto está construido y probado con datos de prueba. Todavía no ha llevado ningún perfil real.'],
    },
    {
      id: 'what-we-cannot-see',
      title: '¿Qué no podéis ver?',
      short: 'Menos de lo que crees. Y lo que sí.',
      paragraphs: [
        'Tu clave vive en tu dispositivo. La pasarela nunca firma nada en tu nombre, así que no puede falsificar tu consentimiento aunque alguien nos apriete. Los archivos de recuperación y las passkeys van sellados para que la pasarela no pueda abrirlos. Y cuando alguien hace una denuncia, no sabemos quién es.',
        'Ahora la parte que casi todas las plataformas se saltan. Vemos todo lo que escribes en la pasarela, porque tiene que guardarlo para poder servirlo. Los mensajes no tienen cifrado de extremo a extremo: están legibles en el servidor y se borran a los 30 días. No escribas en ellos nada que no dirías con la gerencia del club detrás de ti.',
      ],
    },
    {
      id: 'if-we-disappear',
      title: '¿Qué pasa si desaparecéis?',
      short: 'La versión honesta, que todavía no es gran cosa.',
      // TODO(owner): qué dicen los estatutos sobre la disolución: servidores, datos, código, quién hereda el esquema.
      paragraphs: [
        'Las startups se mueren a cada puto rato, normalmente con tus datos olvidados en un cajón. Así estamos: te quedas con tu clave y con una exportación de tu ficha en un solo archivo, y la ficha sigue un formato documentado y versionado.',
        'Las licencias ya están elegidas: el código es AGPL-3.0 y el esquema Apache-2.0, así que cualquiera puede cogerlo y ponerlo en marcha. Pero mientras el formato y el código no estén publicados de verdad, nadie más podría montar fácilmente lo que montamos nosotros. Precisamente por eso publicar va primero y no «algún día». Qué pasa con los servidores y los datos si la asociación se disuelve va en los estatutos, y los estatutos todavía no existen.',
      ],
    },
    {
      id: 'not-built-yet',
      title: '¿Qué no está construido todavía?',
      short: 'Mucho. Aquí va la lista.',
      paragraphs: ['Mejor leerlo aquí que descubrirlo a mitad de camino. Todo lo que sigue es un plan, no un producto.'],
      list: {
        items: [
          { text: 'La publicación como código abierto. Las licencias están elegidas (código AGPL-3.0, esquema Apache-2.0, documentación CC BY 4.0); el código simplemente no ha salido todavía.', status: 'coming' },
          // TODO(owner): la entidad y los estatutos.
          { text: 'La propia asociación sin ánimo de lucro, y sus estatutos.', status: 'coming' },
          { text: 'El modelo de membresía, y quién paga los costes de funcionamiento.', status: 'coming' },
          { text: 'La app de iPhone de verdad, y Android. La app de iPhone funciona en dispositivos de prueba y todavía no puede publicar. No en la App Store: primero la web, el iPhone más adelante a través de una tienda alternativa de la UE.', status: 'coming' },
          { text: 'El chat con la clientela, traducido o no.', status: 'coming' },
          { text: 'Las respuestas sugeridas del asistente de escritura. El redactor de perfiles ya funciona en el móvil, en dispositivos de prueba.', status: 'coming' },
          { text: 'La app de trabajo del día a día. De momento es un diseño; primero llega la versión web.', status: 'coming' },
          { text: 'La comprobación de identidad y edad por parte de la plataforma. Hasta que exista, aquí nadie lleva la etiqueta de «verificado».', status: 'coming' },
          { text: 'Un lanzamiento con perfiles reales. Hoy el directorio funciona con perfiles de prueba inventados.', status: 'coming' },
          // TODO(owner): una dirección de contacto.
          { text: 'Una dirección de contacto. Sí, ya pillamos la ironía.', status: 'coming' },
        ],
      },
    },
    {
      id: 'never',
      title: '¿Qué no haréis nunca?',
      short: 'Lo que pondríamos por escrito.',
      // TODO(owner): confirmar cada línea como compromiso y escribirla en los estatutos.
      paragraphs: ['Algunas cosas el software ya las hace imposibles. El resto irá a los estatutos en cuanto haya estatutos.'],
      list: {
        items: [
          { text: 'Llevarnos una parte de lo que gana nadie.' },
          { text: 'Vender posiciones, datos, ni a ti.' },
          { text: 'Firmar nada en tu nombre. El software no nos deja.' },
          { text: 'Mostrar un perfil en una web a la que la persona no ha dicho que sí.' },
          { text: 'Poner estrellitas a las personas.' },
          { text: 'Llamar «verificado» a nadie sin haberlo verificado.' },
          { text: 'Hacer como que algo está terminado cuando no lo está. Mira la lista de arriba.' },
          { text: 'Pedir perdón por lo que es esto. Es trabajo sexual. Paga el alquiler. Se merece un software decente.' },
        ],
      },
    },
  ],
  end: {
    title: '¿Te falta alguna pregunta?',
    body: 'Pregúntanos. En cuanto haya una dirección a la que preguntar.',
    links: [
      { href: L.home, label: 'Volver a f-ck.co' },
      { href: L.directory, label: 'Ver el directorio' },
    ],
  },
};
