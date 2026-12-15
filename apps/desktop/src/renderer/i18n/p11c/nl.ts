import type { TextosP11c } from './es';

/** Refuerzos de seguridad (nl). Misma forma que `es.ts`. */
export const p11cNl: TextosP11c = {
  codigos: {
    'bd.respaldo_peligroso':
      'De back-up bevat instructies die een back-up niet nodig heeft en die op deze computer bestanden kunnen lezen of schrijven of programma’s kunnen uitvoeren ({motivo}). Er is niets hersteld.',
    'git.config_no_confiable':
      'De repository bevat een eigen configuratie ({clave}) die op deze computer programma’s kan uitvoeren. Als u die vertrouwt, vink dan bij het project ‘Ik vertrouw deze repository’ aan.',
    'sitios.carpeta_no_apta':
      'De map bevat een teken ({caracter}) dat webservers niet in een pad accepteren. Gebruik een map zonder $ " ; { }.',
    'proyectos.programa_no_encontrado':
      'Het programma "{nombre}" is niet gevonden in het PATH. Installeer het of geef in de opdracht het volledige pad op.',
  },
  ui: {
    correo: {
      reintentar: 'Opnieuw proberen',
      reanudado: 'E-mailmeldingen hervat: de volgende melding wordt verzonden.',
    },
    respaldo: {
      incompleta: 'Onvolledig',
      tituloNube: 'De back-up is opgeslagen, maar is onvolledig',
      tituloCopia: 'De laatste back-up is onvolledig',
      intro:
        'Niet alles wat gevraagd was, is opgenomen. Eerdere volledige back-ups zijn niet verwijderd.',
      mas: 'En nog {n}.',
      instanciaNoIncluida:
        'De databases van {instancia} zijn niet opgenomen: de instantie staat uit of reageert niet.',
    },
    mcp: {
      copiarAyuda:
        'Kopieert de opdracht waarmee de server in Claude Code wordt geregistreerd. Het token staat er niet in: de agent krijgt het wanneer u hem vanuit WolfCore Dev opent.',
      tokenCambia:
        'Het token verandert telkens wanneer de server start. Een eerder geopende agent maakt geen verbinding meer: open hem opnieuw vanuit WolfCore Dev of verbind hem opnieuw.',
      reconectar: 'Assistenten opnieuw verbinden',
      regenerado: 'Token opnieuw gegenereerd. Open uw agents opnieuw vanuit WolfCore Dev.',
    },
  },
};
