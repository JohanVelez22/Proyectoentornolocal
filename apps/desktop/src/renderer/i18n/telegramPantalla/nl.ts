import type { TextosTelegramPantalla } from './es';

/** Pantalla Telegram (P9a) en nl. Misma forma que `es.ts`. */
export const telegramPantallaNl: TextosTelegramPantalla = {
  descripcion:
    'Uw Telegram-bot: verbinding, gesprek, antwoordend model en gebeurtenissen. Dit deel beantwoordt alleen vragen: het voert geen acties uit vanuit de chat.',
  etiquetaPestanas: 'Telegram-onderdelen',
  pestanas: {
    conexion: 'Verbinding',
    conversacion: 'Gesprek',
    modelo: 'Model',
    eventos: 'Gebeurtenissen',
  },
  proximamente: 'Binnenkort',
  proximos: {
    comandos: 'Opdrachten en rechten',
    comandosAyuda: 'Kies welke opdrachten de bot accepteert en wie ze mag gebruiken.',
    seguridad: 'Beveiliging (pincode)',
    seguridadAyuda: 'Om een pincode vragen vóór elke actie vanuit de chat.',
  },
  tarjetaAjustes: {
    texto:
      'Telegram heeft een eigen scherm: verbinding, gesprek, antwoordend model en gebeurtenissen.',
    abrir: 'Telegram openen',
  },
  modelo: {
    titulo: 'Antwoordend model',
    ayuda:
      'Vrije tekst in de chat wordt door Zen-Pas beantwoord met het model dat u hier kiest: een model op deze computer of een in AI ingestelde aanbieder.',
    responde: 'Antwoordt met: {modelo}',
    sinModelo:
      'Er is nu geen model beschikbaar: de bot meldt in de chat dat hij niet kan antwoorden.',
    nube: 'Berichten uit de Telegram-chat worden naar {proveedor} verzonden.',
    nubeAyuda:
      'De bot waarschuwt u de eerste keer in de chat en wacht op uw «Ja». De geheimenbewaking blijft actief: een bericht met sleutels wordt niet verzonden.',
    ultima: 'Laatste antwoord: {modelo}, {segundos} s.',
    lentaTitulo: 'Het lokale model antwoordt traag',
    lenta:
      'Het laatste antwoord duurde {segundos} s. Probeer een lichter lokaal model of een model in de cloud (dan verlaat de chattekst uw computer).',
    irIa: 'Modellen bekijken in AI',
    escribiendo: 'Terwijl het model nadenkt, toont de chat «typt…».',
  },
  conversacion: {
    titulo: 'Gesprek',
    ayuda:
      'Wat de gekoppelde chat heeft ontvangen en verzonden, zonder token of sleutels. Alleen op deze computer opgeslagen.',
    verComoChat: 'Weergeven als chat',
    mensajeRecibido: 'Bericht ontvangen om {hora}',
    mensajeEnviado: 'Bericht verzonden om {hora}',
    sistema: 'Systeem',
  },
  eventos: {
    titulo: 'Gebeurtenissen',
    ayuda:
      'Elk bericht, elke opdracht en elk antwoord van de bot, met id, chat, resultaat en duur. Bevat nooit het token of sleutels.',
    tope: 'De laatste {n} gebeurtenissen worden bewaard.',
    vacio: 'Er zijn nog geen gebeurtenissen.',
    columnas: {
      id: 'Id',
      hora: 'Tijd',
      chat: 'Chat',
      usuario: 'Gebruiker',
      tipo: 'Type',
      resumen: 'Samenvatting',
      resultado: 'Resultaat',
      duracion: 'Duur',
    },
    tipos: { mensaje: 'Bericht', comando: 'Opdracht', respuesta: 'Antwoord' },
    resultados: {
      ok: 'Geslaagd',
      error: 'Fout',
      ignorado: 'Genegeerd',
      limitado: 'Limiet',
      pendiente: 'Bezig',
    },
    exportar: 'CSV exporteren',
    exportado: 'CSV opgeslagen.',
    verEnRegistros: 'Bekijken in Logboeken',
    borrar: 'Gebeurtenissen wissen',
    borrarTitulo: 'De Telegram-gebeurtenissen wissen?',
    borrarTexto: 'Wist de lijst met gebeurtenissen op deze computer. In Telegram verandert niets.',
    errorExportar: 'De CSV kon niet worden geëxporteerd',
  },
};

