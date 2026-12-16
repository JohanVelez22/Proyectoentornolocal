/** Textos del pulido de la 0.3.0 (nl); la forma de referencia es `p12/es.ts`. */
import type { p12Es } from './es';

export const p12Nl: typeof p12Es = {
  codigos: {
    'bd.env_no_confiado':
      'Gebruik eerst ‘Dit project vertrouwen’ op de projectkaart, zodat WolfCore Dev de .env kan wijzigen. Of wijzig de poort met de hand.',
    'tuneles.sitio_no_confiable':
      '{dominio} wordt nog niet vertrouwd: gebruik ‘Dit project vertrouwen’ op de projectkaart voordat u het publiceert.',
    'proyectos.no_confiado':
      'Gebruik ‘Dit project vertrouwen’ op de projectkaart om het recept uit te voeren.',
    'reverb.no_confiado':
      'Gebruik ‘Dit project vertrouwen’ op de projectkaart om Reverb in te schakelen.',
    'tareas.sitio_no_confiado':
      'Gebruik ‘Dit project vertrouwen’ op de projectkaart om de taken ervan uit te voeren.',
    'tareas.receta_cambio':
      'Het recept van het project is gewijzigd sinds u het vertrouwde: controleer het en gebruik opnieuw ‘Dit project vertrouwen’.',
    'git.config_no_confiable':
      'De repository bevat eigen configuratie ({clave}) die programma’s op deze computer kan uitvoeren. Als u de repository vertrouwt, gebruik dan ‘Dit project vertrouwen’ op de projectkaart.',
  },
  confianza: {
    tareaNoConfiado:
      'Het project is niet als vertrouwd gemarkeerd: gebruik ‘Dit project vertrouwen’ om de taak te laten lopen.',
    tunel:
      'Dit project wordt niet vertrouwd: gebruik ‘Dit project vertrouwen’ op de kaart ervan om het te kunnen publiceren.',
    pruebas:
      'Dit project wordt niet vertrouwd: de tests worden pas uitgevoerd wanneer u het vertrouwt.',
    casilla: 'Dit project vertrouwen: de installatiestappen uitvoeren',
    asistente:
      'Controleer het recept en vink ‘Dit project vertrouwen’ aan in de wizard om het te kunnen uitvoeren.',
    importados:
      'Geen enkele geïmporteerde site voert recepten uit totdat u ‘Dit project vertrouwen’ op de kaart ervan gebruikt.',
  },
  wsl: {
    intro:
      'Installeer Oh My Zsh of Oh My Bash in een WSL-distributie en kies het thema. Er wordt alleen een gemarkeerd blok in uw .zshrc of .bashrc geschreven, met voorbeeld en kopie met datum. Bevalt het niet, dan zet ‘Terug naar het vorige uiterlijk’ alles terug zoals het was.',
    volver: 'Terug naar het vorige uiterlijk',
    volverTema: 'Het thema ‘{tema}’ komt terug: het thema dat u vóór de laatste wijziging had.',
    volverSinTema:
      'Het thema dat WolfCore Dev heeft ingesteld wordt verwijderd en de terminal ziet er weer uit als daarvoor.',
    volverConserva:
      'Alleen het gemarkeerde blok van WolfCore Dev verandert: wat u daarna in het bestand hebt geschreven, blijft behouden.',
    volverHecho: 'Klaar: de terminal heeft weer het vorige uiterlijk.',
    volverPista: 'Bevalt de wijziging niet, gebruik dan ‘Terug naar het vorige uiterlijk’.',
  },
  telnet: {
    ecoLocal:
      'Deze server stuurt niet terug wat u typt, dus WolfCore Dev toont het op het scherm. Let op: als de server om een wachtwoord vraagt, is dat tijdens het typen ook zichtbaar.',
  },
};
