import type { TextosP7 } from './es';

/** P7 (nl). Misma forma que `es.ts`. */
export const p7Nl: TextosP7 = {
  codigos: {
    'herramientas.juego_solucion_bloqueada':
      'De oplossing wordt getoond na {intentos} pogingen. U kunt eerst een hint vragen.',
    'herramientas.juego_sin_confirmar':
      'Bevestig voordat u de voortgang wist: dit kan niet ongedaan worden gemaakt.',
  },
  ui: {
    modos: {
      editor: 'Vrije editor',
      guiados: 'Begeleide opdrachten',
      repaso: 'Snelle herhaling',
    },
    editor: {
      sqlAyuda:
        'SQL draait op een tijdelijke SQLite-database in het geheugen, nooit op uw echte databases. Hebt u tabellen nodig, maak ze dan aan onder ‘Standaardinvoer’.',
      goAyuda: 'Go wordt gecompileerd voordat het draait: de eerste keer kan langer duren.',
      compilacion: 'Het programma kon niet worden gecompileerd. Dit meldde de compiler:',
      instalar: 'Installeren',
      faltaSql:
        'SQL gebruikt de SQLite die met Python wordt meegeleverd. Installeer Python om het te gebruiken.',
      faltaBash:
        'Bash wordt niet vanuit WolfCore Dev geïnstalleerd: het hoort bij Git voor Windows (git-scm.com). Installeer het en open dit hulpmiddel opnieuw.',
    },
    intro:
      'Schrijf een programma dat de invoer leest en het antwoord afdrukt. Het draait op deze computer met elke test van de opdracht en de uitvoer wordt vergeleken met de verwachte uitvoer.',
    marcador: {
      aria: 'Uw voortgang',
      puntos: 'Punten',
      racha: 'Dagenreeks',
      mejor: 'Beste: {n}',
      retos: 'Opgeloste opdrachten',
      de: '{a} van {b}',
      insignias: 'Badges',
      faltan: 'Nog {n} punten tot {rango}',
      rangoMaximo: 'Hoogste rang bereikt',
    },
    rangos: ['Leerling', 'Beoefenaar', 'Bekwaam', 'Gevorderd', 'Meester'],
    sonido: 'Geluid bij het oplossen van een opdracht',
    reiniciar: {
      boton: 'Voortgang wissen',
      titulo: 'Alle voortgang wissen?',
      texto:
        'Punten, reeksen, badges en opgeloste opdrachten worden gewist. Dit kan niet ongedaan worden gemaakt.',
      confirmar: 'Voortgang wissen',
      cancelar: 'Annuleren',
      hecho: 'Voortgang gewist.',
      motivo: 'Er is nog geen voortgang om te wissen.',
    },
    mapa: {
      lenguajes: 'Taal',
      aria: '{lenguaje}-opdrachten',
      niveles: {
        n1: 'Basis',
        n2: 'Gemiddeld',
        n3: 'Gevorderd',
      },
      estados: {
        superado: 'Opgelost',
        abierto: 'Beschikbaar',
        bloqueado: 'Vergrendeld',
      },
      nodo: 'Opdracht {n}: {titulo}. {estado}',
      sinInstalar: 'Niet geïnstalleerd',
    },
    reto: {
      cabecera: 'Opdracht {n} · {nivel}',
      puntos: '{n} punten',
      enIngles:
        'Deze opdrachttekst is nog niet in uw taal vertaald: hij wordt in het Engels getoond.',
      ejemplos: 'Voorbeelden',
      datos: 'Voorbeeldgegevens',
      entrada: 'Invoer',
      esperado: 'Verwachte uitvoer',
      obtenido: 'Uw uitvoer',
      sinSalida: '(niets)',
      editorAria: 'Code van de opdracht',
      comprobar: 'Controleren',
      comprobando: 'Bezig met controleren…',
      detener: 'Stoppen',
      restablecer: 'Code herstellen',
      pista: 'Hint vragen ({n} van {total})',
      sinPistas: 'U hebt alle hints van deze opdracht gezien.',
      pistaTitulo: 'Hint {n}',
      pistaCoste: 'Elke hint kost 20% van de punten van de opdracht.',
      verSolucion: 'Oplossing tonen',
      solucion: 'Oplossing',
      solucionMotivo: 'Beschikbaar na {n} pogingen.',
      solucionCoste:
        'Als u de oplossing bekijkt voordat u de opdracht oplost, levert die nog maar 10% van de punten op.',
      usarSolucion: 'Naar de editor kopiëren',
      vacio: 'Schrijf uw code voordat u controleert.',
      instaleMotivo: 'Installeer {lenguaje} om deze opdracht te controleren.',
      atajo: 'Ctrl+Enter controleert',
      siguiente: 'Volgende opdracht',
      bloqueado: 'Los een van de vorige opdrachten op om deze te openen.',
    },
    resultado: {
      resumen: '{a} van {b} tests geslaagd',
      superado: 'Opdracht opgelost',
      ganados: '+{n} punten',
      yaSuperado: 'U had deze opdracht al opgelost: ze levert niet opnieuw punten op.',
      compilacion: 'Het programma kon niet worden gecompileerd',
      detenido: 'Controle gestopt. Dit telt niet als poging.',
      prueba: 'Test {n}',
      oculta: 'verborgen',
      estados: {
        pasa: 'Goed',
        falla: 'Andere uitvoer',
        error: 'Geëindigd met een fout',
        plazo: 'Tijd overschreden',
        detenido: 'Gestopt',
        sin_ejecutar: 'Niet uitgevoerd',
      },
      error: 'Fout',
      ocultaAyuda:
        'Verborgen tests tonen hun gegevens niet: bekijk de randgevallen in de opdrachttekst.',
      nuevaInsignia: 'Nieuwe badge: {nombre}',
      subeRango: 'Nieuwe rang: {nombre}',
    },
    insignias: {
      titulo: 'Badges',
      obtenida: 'Behaald',
      pendiente: 'Nog te behalen',
      lista: {
        primerReto: {
          nombre: 'Eerste stap',
          como: 'Los uw eerste opdracht op.',
        },
        sinPistas: {
          nombre: 'Zonder hulp',
          como: 'Los 5 opdrachten op zonder hints te vragen.',
        },
        alPrimero: {
          nombre: 'In één keer',
          como: 'Los 3 opdrachten op bij de eerste poging.',
        },
        dificil: {
          nombre: 'Grote opdracht',
          como: 'Los een gevorderde opdracht op zonder de oplossing te bekijken.',
        },
        poliglota: {
          nombre: 'Polyglot',
          como: 'Los opdrachten op in 3 verschillende talen.',
        },
        lenguajeCompleto: {
          nombre: 'Volledige kaart',
          como: 'Los alle opdrachten van één taal op.',
        },
        racha3: {
          nombre: 'Volharding',
          como: 'Los 3 dagen achter elkaar opdrachten op.',
        },
        racha7: {
          nombre: 'Volle week',
          como: 'Los 7 dagen achter elkaar opdrachten op.',
        },
        puntos100: {
          nombre: '100 punten',
          como: 'Bereik 100 punten.',
        },
        puntos300: {
          nombre: '300 punten',
          como: 'Bereik 300 punten.',
        },
      },
    },
    cargando: 'Opdrachten laden…',
  },
};
