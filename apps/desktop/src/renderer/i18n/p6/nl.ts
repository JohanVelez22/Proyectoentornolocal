import type { TextosP6 } from './es';

/** ‘Lokale AI voorbereiden’, P6 (nl). Zelfde vorm als `es.ts`. */
export const p6Nl: TextosP6 = {
  titulo: 'Lokale AI voorbereiden',
  intro:
    'Zen-Pas en de Chat kunnen vanaf uw computer antwoorden, zonder iets naar internet te sturen. Deze gids installeert Ollama, downloadt de modellen die bij uw computer passen en zet ze klaar. Er wordt niets gedownload totdat u erom vraagt.',
  abrir: 'Lokale AI voorbereiden',
  abrirDetalle:
    'Een gids in zes stappen: Ollama installeren, modellen kiezen voor uw computer en ze testen.',
  ahoraNo: 'Nu niet',
  ahoraNoDetalle: 'U kunt altijd naar deze gids terugkeren in AI › Lokale modellen.',
  terminar: 'Voltooien',
  cargando: 'Uw computer wordt gelezen…',
  errorLeer: 'Uw computer kon niet worden gelezen. Klik op ‘Opnieuw controleren’.',
  completo:
    'De lokale AI is klaar. Zen-Pas en de Chat kunnen nu antwoorden zonder uw computer te verlaten.',
  instalar: {
    titulo: 'Ollama installeren',
    explicacion:
      'Ollama is het gratis programma dat de modellen op uw computer laat werken. Het wordt opgeslagen in de map van WolfCore Dev en verandert verder niets.',
    hecho: (version: string) => `Ollama ${version} geïnstalleerd`,
    hechoSinVersion: 'Ollama geïnstalleerd',
    hechoExterno: 'De Ollama die al op uw computer staat, wordt gebruikt',
    accion: 'Ollama installeren',
    huella: (version: string) =>
      `Ollama ${version} wordt van de officiële pagina gedownload en de SHA-256-controlesom wordt gecontroleerd voordat het wordt gebruikt.`,
    sinHuella:
      'Er is op dit moment geen Ollama-versie met een gepubliceerde SHA-256-controlesom, dus deze wordt niet vanuit deze gids geïnstalleerd. U kunt dit nakijken in Services.',
    irServicios: 'Services openen',
    fallo:
      'Ollama kon niet worden geïnstalleerd. Controleer uw internetverbinding en probeer het opnieuw.',
  },
  iniciar: {
    titulo: 'Ollama starten',
    explicacion:
      'Ollama moet aan staan om modellen te downloaden en te gebruiken. Het luistert alleen op deze computer (127.0.0.1).',
    hecho: 'Ollama staat aan',
    hechoExterno: 'Uw Ollama staat al aan',
    accion: 'Ollama starten',
    fallo:
      'Ollama is niet gestart. Open Services om te zien wat er is gebeurd en probeer het opnieuw.',
  },
  elegir: {
    titulo: 'De modellen kiezen',
    explicacion:
      'Op basis van het geheugen van uw computer wordt een niveau aanbevolen. U kunt van niveau wisselen of uitvinken wat u niet wilt.',
    hecho: (n: number, tam: string) =>
      n === 1 ? `1 model om te downloaden · ${tam}` : `${n} modellen om te downloaden · ${tam}`,
    hechoNada: 'De modellen zijn al gedownload',
    niveles: {
      ligero: {
        nombre: 'Licht',
        porQue: 'Voor computers met 8 GB RAM: snelle antwoorden op eenvoudige vragen.',
      },
      equilibrado: {
        nombre: 'Gebalanceerd',
        porQue:
          'Voor 16 GB RAM of een grafische kaart van 8 GB: goede balans tussen kwaliteit en snelheid.',
      },
      potente: {
        nombre: 'Krachtig',
        porQue:
          'Voor 32 GB RAM of een grafische kaart van 16 GB: de beste antwoorden, in ruil voor meer ruimte.',
      },
    },
    nivelesGrupo: 'Niveau',
    ocupa: (tam: string) => `Neemt ${tam} in beslag.`,
    yaTodo: 'U hebt het al gedownload.',
    recomendado: 'Aanbevolen',
    noCabe: (ram: number, vram: number, tiene: string) =>
      `Vereist ${ram} GB RAM of een grafische kaart van ${vram} GB; uw computer heeft ${tiene}.`,
    noCabeSinTarjeta: (ram: number, tiene: string) =>
      `Vereist ${ram} GB RAM; uw computer heeft ${tiene}.`,
    ramDe: (ram: string) => `${ram} RAM`,
    ramYTarjeta: (ram: string, vram: string) => `${ram} RAM en een grafische kaart van ${vram}`,
    memoriaDesconocida: 'geheugen dat niet kon worden gelezen',
    motivo: {
      vram: (nivel: string, vram: string) =>
        `Het niveau ${nivel} wordt aanbevolen omdat uw grafische kaart ${vram} geheugen heeft.`,
      ram: (nivel: string, ram: string) =>
        `Het niveau ${nivel} wordt aanbevolen omdat uw computer ${ram} RAM heeft.`,
      insuficiente:
        'Uw computer heeft niet genoeg geheugen om een lokaal model goed te laten antwoorden: er is minstens 8 GB RAM nodig.',
      desconocido:
        'Het geheugen van uw computer kon niet worden gelezen, dus er wordt geen niveau aanbevolen. U kunt de modellen handmatig kiezen.',
    },
    nube: 'U kunt Zen-Pas en de Chat gebruiken met een cloudprovider: u hebt alleen een sleutel nodig.',
    irNube: 'AI › Cloud openen',
    modelos: 'Modellen van dit niveau',
    usos: { chat: 'Chatten', codigo: 'Programmeren', incrustaciones: 'Zoeken in documenten' },
    idiomas: { multilingue: 'Meerdere talen', ingles: 'Het best in het Engels' },
    alternativa: 'Andere optie',
    yaDescargado: 'Al gedownload',
    noCabeModelo: (ram: number) => `Vraagt ${ram} GB RAM: het zal traag zijn of niet laden`,
    descarga: (tam: string, necesario: string) =>
      `Download: ${tam}. Vereiste vrije ruimte: ${necesario}.`,
    libre: (libre: string) => `Vrij op de schijf van de modellen: ${libre}.`,
    libreDesconocido: 'De vrije ruimte op de schijf van de modellen kon niet worden gelezen.',
    sinDisco: 'Er is niet genoeg ruimte. Vink een model uit of maak schijfruimte vrij.',
    sinChat: 'Vink minstens één model aan om mee te chatten.',
    sinNivel: 'Kies eerst een niveau.',
    confirmar: 'Deze selectie gebruiken',
    cambiar: 'Selectie wijzigen',
    aMano: 'Modellen handmatig kiezen',
    externo:
      'De Ollama die antwoordt is niet die van WolfCore Dev en de modellen ervan worden door dat programma beheerd. Om vanaf hier te downloaden, installeert en start u de Ollama van WolfCore Dev in Services.',
  },
  descargar: {
    titulo: 'De modellen downloaden',
    explicacion:
      'Ze worden een voor een gedownload uit de officiële Ollama-bibliotheek. U kunt de applicatie ondertussen blijven gebruiken.',
    hecho: (n: number) => (n === 1 ? '1 model klaar' : `${n} modellen klaar`),
    accion: (tam: string) => `${tam} downloaden`,
    continuar: 'Download voortzetten',
    cancelar: 'Download annuleren',
    estados: {
      cola: 'In de wachtrij',
      descargando: 'Bezig met downloaden',
      listo: 'Gedownload',
      cancelado: 'Geannuleerd',
      error: 'Kon niet worden gedownload',
    },
    avance: (hecho: string, total: string) => `${hecho} van ${total}`,
    progresoDe: (modelo: string) => `Download van ${modelo}`,
    fallo:
      'Een download is niet voltooid. Wat al is gedownload blijft bewaard: probeer het opnieuw om verder te gaan waar het stopte.',
  },
  asignar: {
    titulo: 'De modellen toewijzen',
    explicacion:
      'Kies welk model elk onderdeel van de applicatie gebruikt. U kunt dit later wijzigen in de modelkiezer van elk onderdeel.',
    zenpas: 'Zen-Pas (de assistent)',
    chat: 'Chat',
    incrustaciones: 'Zoeken in documenten',
    ninguno: 'Geen',
    notaIncrustaciones:
      'Het blijft gekozen voor het zoeken in uw documenten; het is niet geschikt om mee te chatten.',
    accion: 'Deze modellen gebruiken',
    sinModelo: 'Kies een model voor Zen-Pas en een voor de Chat.',
    hecho: (zenpas: string, chat: string) => `Zen-Pas: ${zenpas} · Chat: ${chat}`,
  },
  probar: {
    titulo: 'Testen',
    explicacion:
      'Een korte vraag om te controleren of het model op uw computer antwoordt. De eerste keer duurt langer omdat het model in het geheugen wordt geladen.',
    pregunta: 'Antwoord in één zin: wat is een webserver?',
    laPregunta: 'Vraag',
    accion: 'Test uitvoeren',
    repetir: 'Test herhalen',
    pensando: 'Het model is aan het antwoorden…',
    respuesta: 'Antwoord',
    hecho: (modelo: string, segundos: string) => `${modelo} antwoordde in ${segundos} s`,
    fallo:
      'Het model heeft niet geantwoord. Controleer of Ollama nog aan staat en probeer het opnieuw.',
  },
  auto: {
    opcion: 'Lokale AI voorbereiden',
    detalle: (modelo: string, tam: string) =>
      `Na afloop wordt Ollama geïnstalleerd en ${modelo} gedownload (${tam}). Zen-Pas en de Chat antwoorden dan vanaf uw computer, zonder iets naar internet te sturen.`,
    detalleYa: (modelo: string) =>
      `U hebt ${modelo} al: na afloop wordt het toegewezen aan Zen-Pas en de Chat, zonder iets te downloaden.`,
    cambiar: 'U kunt de optie nu uitvinken, of het model later wijzigen in AI › Lokale modellen.',
    titulo: 'Lokale AI',
    fases: {
      instalar: 'Ollama wordt geïnstalleerd…',
      iniciar: 'Ollama wordt gestart…',
      descargar: 'Het model wordt gedownload…',
      asignar: 'Het model wordt toegewezen…',
    },
    lista: (modelo: string) => `De lokale AI is klaar: Zen-Pas en de Chat gebruiken ${modelo}.`,
    cancelar: 'Annuleren',
    cancelada:
      'De voorbereiding van de lokale AI is geannuleerd. Wat al is gedownload, blijft bewaard.',
    reintentar: 'Opnieuw proberen',
    despues: 'U kunt dit ook later doen in AI › Lokale modellen.',
    sigue:
      'U kunt dit venster sluiten: de voorbereiding gaat door en de voortgang is te zien in AI › Lokale modellen.',
  },
};
