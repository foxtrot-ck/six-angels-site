// Cuentas claras (/company/es/open): cada cifra de la organización. Reescrito a partir de content/company-open.ts;
// regla de la verdad allí (una cifra solo cuando la ha dado quien es propietario), lenguaje neutro como en
// ./company.ts. Los importes se quedan como están.
import type { OpenContent } from '@/content/company-open';
import { pageLinks } from '../links';

const L = pageLinks('es');

export const OPEN: OpenContent = {
  page: {
    meta: {
      title: 'Cuentas claras · f-ck.co',
      description: 'Todas las cifras de f-ck.co: ingresos, sueldos, inversores, costes. Casi todas son cero, y todas son públicas.',
    },
    label: 'Cuentas claras',
    title: 'Cuentas claras y caja vacía.',
    sub: 'Casi todas las empresas publican sus cifras cuando quedan bonitas. Las nuestras están todas a cero, así que es el momento perfecto para empezar. Todo lo que ingresemos, gastemos o nos paguemos irá a esta página.',
    next: { title: '¿Los ceros no te convencen? Haz las preguntas incómodas.', link: { href: L.straightTalk, label: 'Leer «Sin rodeos»' } },
  },

  ledger: {
    label: 'El libro de cuentas',
    title: 'Todas las cifras que tenemos.',
    intro: 'A diciembre de 2026. Se lee rápido.',
    columns: ['Qué', 'Cuánto', 'La historia'],
    rows: [
      { item: 'Ingresos', amount: 'CHF 0', note: 'Todavía no hay nada a la venta, así que no se ha vendido nada.' },
      { item: 'Nuestra parte de lo que gana nadie', amount: 'CHF 0', note: 'Esto no es un estado provisional. Es una regla, y se queda en cero.' },
      { item: 'Inversores', amount: '0', note: 'Nadie tiene un trozo, así que nadie espera una venta.' },
      // TODO(owner): confirmar que todavía nadie cobra por trabajar en esto.
      { item: 'Sueldos pagados', amount: 'CHF 0', note: 'Todavía nadie cobra por trabajar en esto. Cuando alguien cobre, la cifra aparecerá aquí primero.' },
      { item: 'Gente que lo usa de verdad', amount: '0', note: 'Solo datos de prueba. Los detalles, en la página «En qué punto estamos».' },
      // TODO(owner): los costes mensuales reales (alojamiento, dominios, herramientas) y quién los paga.
      { item: 'Costes de funcionamiento', status: 'coming', note: 'Alojamiento, dominios y herramientas, pagados de forma privada por ahora. La cifra mensual irá aquí.' },
      { item: 'Dinero en el banco', amount: 'Sin banco', note: 'Todavía no hay entidad jurídica, así que no hay cuenta donde guardar dinero.' },
    ],
    credit: 'Idea robada, con todo el respeto, a Buffer y Cal.com, que abrieron sus cuentas antes.',
  },

  later: {
    label: 'Cuando haya dinero',
    title: 'Lo que aparece aquí el día que exista.',
    intro: 'Nada de esto funciona todavía, porque no hay nada que contar. Son promesas; exígenoslas.',
    items: [
      {
        title: 'Cada franco que entra.',
        body: 'Cuotas de miembros, subvenciones, donaciones: cuánto y de qué tipo de fuente. Totales por tipo, nunca una lista de quién pagó.',
        status: 'coming',
      },
      {
        title: 'Cada franco que sale.',
        body: 'Alojamiento, asesoría legal, sueldos, todo, mes a mes. Si compramos una mesa de ping-pong, verás la mesa de ping-pong.',
        status: 'coming',
      },
      {
        // TODO(owner): la fórmula de los sueldos. No hay nada decidido.
        title: 'Sueldo por fórmula.',
        body: 'Una fórmula pública decide lo que cobra cada puesto, y los resultados se publican. Sin tratos bajo cuerda. Los nombres solo aparecen si la persona quiere: construir software para el trabajo sexual no debería costarle a nadie su privacidad.',
        status: 'coming',
        note: 'Fórmula sin decidir',
      },
      {
        title: 'Los estatutos y las votaciones.',
        body: 'Quién tiene voto, qué se sometió a votación y cómo salió. Palabra por palabra, no un comunicado de prensa.',
        status: 'coming',
        note: 'Espera a la asociación',
      },
    ],
  },

  line: {
    label: 'El límite',
    title: 'Transparencia con lo nuestro. Silencio con lo tuyo.',
    body: 'La transparencia es para la organización, no para la gente que la usa. Nada sobre quienes trabajan o sobre los locales llega nunca a esta página: ni nombres, ni ingresos, ni cifras tan pequeñas que señalen a alguien. Los trapos sucios los lavamos en público. Los nuestros, no los tuyos.',
  },
};
