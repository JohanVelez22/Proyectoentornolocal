import type { TextosP11c } from './es';
import { p12Nl } from '../p12/nl';

/** Refuerzos de seguridad (nl). Misma forma que `es.ts`. */
export const p11cNl: TextosP11c = {
  codigos: {
    'git.submodulos_no_confiable':
      'De repository bevat submodules, die hun eigen configuratie meebrengen en programma’s op deze computer kunnen uitvoeren. Deze bewerking wordt niet uitgevoerd in een niet-vertrouwd project: gebruik ‘Dit project vertrouwen’ als u de herkomst kent.',
    'bd.respaldo_peligroso':
      'De back-up bevat instructies die een back-up niet nodig heeft en die op deze computer bestanden kunnen lezen of schrijven of programma’s kunnen uitvoeren ({motivo}). Er is niets hersteld.',
    'git.config_no_confiable': p12Nl.codigos['git.config_no_confiable'],
    'sitios.carpeta_no_apta':
      'De map bevat een teken ({caracter}) dat webservers niet in een pad accepteren. Gebruik een map zonder $ " ; { }.',
    'proyectos.programa_no_encontrado':
      'Het programma "{nombre}" is niet gevonden in het PATH. Installeer het of geef in de opdracht het volledige pad op.',
  },
  ui: {
    portable: {
      avisoHistorial:
        'De volledige git-geschiedenis gaat mee: alles wat ooit is gecommit, ook wat later is verwijderd. Controleer of oude commits geen sleutels bevatten voordat u het bestand deelt.',
      avisoPlantillaEnv:
        '{archivos} gaat ongewijzigd en onversleuteld mee: controleer of het alleen voorbeeldwaarden bevat en geen echte sleutels.',
    },
    confianza: {
      gitApagado:
        'Niet-vertrouwd project: de git-hooks en -filters van deze repository zijn uitgeschakeld.',
      remotoApagado:
        'Niet-vertrouwd project: WolfCore Dev raadpleegt de remote niet uit zichzelf, dus hier verschijnt geen nieuws.',
      confiar: 'Dit project vertrouwen',
      titulo: 'Dit project vertrouwen?',
      texto:
        'Na vertrouwen voert git de hooks en filters uit die deze repository definieert, en kan WolfCore Dev de remote raadplegen en het recept uitvoeren. Doe dit alleen als u de herkomst van de code kent.',
      hecho: 'Project gemarkeerd als vertrouwd.',
    },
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
      sinPreguntar: 'Toestaan zonder te vragen',
      sinPreguntarAyuda:
        'Uitgeschakeld vraagt WolfCore Dev om bevestiging telkens wanneer een assistent een dienst wil stoppen, een tunnel wil sluiten, git-wijzigingen wil ophalen of een afspraak in uw agenda wil maken. Had u het al ingeschakeld, dan geldt het nu ook voor het maken van afspraken. Schakel het alleen in als u de verbonden assistenten vertrouwt. Verwijderen, herstellen, publiceren en recepten uitvoeren vragen altijd om bevestiging.',
      avisoAgenda:
        'Verbonden assistenten kunnen uw agenda lezen, ook de afspraken uit Google Calendar. Verbind alleen assistenten die u vertrouwt.',
      campoServicio: 'Service',
      notaModo:
        'Standaard maakt elke assistent verbinding via ‘wolf mcp’: het bestand bevat alleen de opdracht waarmee die wordt gestart, zonder token, en de verbinding blijft geldig als WolfCore Dev opnieuw start. Een assistent die via HTTP is verbonden, werkt alleen als die vanuit WolfCore Dev wordt geopend (AI › Agents).',
      antiguo: 'Verbonden via HTTP: werkt niet meer telkens wanneer WolfCore Dev opnieuw start.',
      cambiarPuente: 'Overschakelen naar wolf mcp',
      conectarHttp: 'Verbinden via HTTP',
      copiarAyudaPuente:
        'Kopieert de opdracht die de server via ‘wolf mcp’ in Claude Code registreert: zonder token en geldig, ook als WolfCore Dev opnieuw start. Bevat het HTTP-alternatief: die opdracht werkt in PowerShell en bash; gebruik in cmd het JSON-blok.',
      tokenCambiaPuente:
        'Het token verandert telkens wanneer de server start. Assistenten die via ‘wolf mcp’ zijn verbonden merken daar niets van; een via HTTP verbonden assistent verliest de verbinding: schakel die om onder Assistenten verbinden.',
      reconectar: 'Assistenten opnieuw verbinden',
      regenerado: 'Token opnieuw gegenereerd. Open uw agents opnieuw vanuit WolfCore Dev.',
    },
  },
};
