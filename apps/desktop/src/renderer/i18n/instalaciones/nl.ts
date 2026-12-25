import type { TextosInstalaciones } from './es';

export const instalacionesNl: TextosInstalaciones = {
  codigos: {
    'herramientas.instalacion_cancelada':
      'De beheerdersmachtiging is geannuleerd: er is niets geïnstalleerd.',
    'ia.lmstudio_sin_cli':
      'Het lms-hulpprogramma van LM Studio is niet gevonden: open LM Studio één keer en probeer het opnieuw.',
    'ia.catalogo_sin_red':
      'De online catalogus kon niet worden gelezen: de catalogus die de app al heeft blijft in gebruik.',
    'ia.catalogo_invalido':
      'Het antwoord van de online catalogus is ongeldig of te groot: het is genegeerd en de catalogus die de app al heeft blijft in gebruik.',
    'ia.lmstudio_descarga_fallo': 'LM Studio kon het model niet downloaden (code {codigo}).',
    'ia.explorador_nombre': 'De modelnaam is ongeldig.',
    'ia.servidor_imagen':
      'Kan geen verbinding maken met de lokale afbeeldingsserver. Controleer of ComfyUI of Stable Diffusion WebUI draait en probeer het opnieuw.',
    'ia.respuesta_grande':
      'De provider gaf een te grote afbeelding terug. Probeer een kleiner formaat of een andere provider.',
    'ia.imagen_no_generada': 'De aanbieder gaf geen afbeelding terug.',
    'ia.sin_modelo_imagen':
      'Deze aanbieder heeft geen model dat afbeeldingen maakt: kies een andere of installeer er een die afbeeldingen ondersteunt.',
    'ia.lmstudio_servidor_fallo':
      'De server van LM Studio kon niet worden gestart (code {codigo}).',
    'ia.lmstudio_sin_app': 'LM Studio is niet gevonden op deze computer.',
  },
  ui: {
    winget: {
      instalar: 'Installeren',
      actualizar: 'Bijwerken',
      seEjecutara: 'WolfCore Dev voert precies deze opdracht uit:',
      confirmar: 'Ja, installeren',
      ejecutando: (s: number) =>
        `Bezig met installeren… (${s} s). Dit kan enkele minuten duren: sluit WolfCore Dev niet.`,
      hecho: 'Installatie voltooid.',
      yaEstaba: 'Was al geïnstalleerd en bijgewerkt.',
      fallo: 'De installatie is niet goed afgerond: bekijk de melding met de details.',
      verSalida: 'Uitvoer van het installatieprogramma tonen',
      sinWinget:
        'Deze computer heeft geen winget (App Installer): installeer het via de Microsoft Store.',
      instalado: 'Geïnstalleerd',
      noInstalado: 'Niet geïnstalleerd',
      paginaOficial: 'Officiële pagina',
    },
    progreso: {
      fases: {
        preparando: 'Voorbereiden…',
        descargando: 'Downloaden…',
        verificando: 'Download controleren…',
        instalando: 'Installeren…',
      },
      bytes: (hecho: string, total: string) => `${hecho} / ${total}`,
      porcentaje: (n: number) => `${n} %`,
      segundos: (s: number) => `${s} s`,
      etiqueta: 'Voortgang van de installatie',
      aviso: 'Dit kan enkele minuten duren: sluit WolfCore Dev niet af.',
      desinstalar: {
        fases: {
          deteniendo: 'Stoppen…',
          quitando: 'Bestanden verwijderen…',
          limpiando: 'Opruimen…',
        },
        etiqueta: 'Voortgang van de verwijdering',
        aviso: 'Dit kan even duren: sluit WolfCore Dev niet.',
      },
    },
    pwsh: {
      titulo: 'PowerShell 7',
      intro:
        'De moderne versie van PowerShell. Windows bevat Windows PowerShell 5.1; meerdere onderdelen op deze pagina (zoals CompletionPredictor) hebben PowerShell 7 nodig.',
      instalada: (v: string) => `Geïnstalleerd: ${v}`,
      instaladaSinVersion: 'Geïnstalleerd',
      noInstalada: 'Niet geïnstalleerd',
      ultima: (v: string) => `Nieuwste versie: ${v}`,
      sinUltima: 'Kon de nieuwste versie niet opvragen (offline).',
      desactualizada: 'Er is een nieuwere versie',
      alDia: 'Bijgewerkt',
      instalar: 'PowerShell 7 installeren',
      actualizar: 'PowerShell 7 bijwerken',
      viaWinget:
        'Wordt geïnstalleerd met winget, alleen voor uw gebruiker en zonder beheerdersrechten. Deze opdracht wordt uitgevoerd:',
      viaMsi:
        'Deze computer heeft geen winget: het officiële MSI-installatieprogramma van PowerShell wordt gebruikt. Dit zijn de stappen:',
      pasoDescargar:
        'Het officiële MSI downloaden uit de release van github.com/PowerShell/PowerShell.',
      pasoHuella:
        'De SHA-256 controleren met het bestand hashes.sha256 van dezelfde release. Zonder vingerafdruk wordt niets geïnstalleerd.',
      pasoMsiexec:
        'msiexec /package <MSI> /quiet /norestart uitvoeren met beheerdersrechten (Windows vraagt het één keer).',
      hecho: 'Klaar. Open een nieuwe terminal om PowerShell 7 te gebruiken.',
      hechoMsi: (v: string) =>
        `PowerShell ${v} is geïnstalleerd. Open een nieuwe terminal om het te gebruiken.`,
    },
    pasos: {
      titulo: 'Alles installeren wat ontbreekt',
      ayuda:
        'Controleer de opdrachten: na bevestiging voert WolfCore Dev ze na elkaar uit, zonder beheerdersrechten, en toont de voortgang van elke opdracht.',
      boton: (n: number) => `Installeren wat ontbreekt (${n})`,
      nada: 'Er ontbreekt niets dat hier kan worden geïnstalleerd.',
      confirmar: 'Ja, opdrachten uitvoeren',
      progreso: (i: number, n: number) => `Stap ${i} van ${n}`,
      estado: {
        pendiente: 'In afwachting',
        enCurso: 'Bezig…',
        ok: 'Klaar',
        fallo: 'Mislukt',
      },
      terminado: (ok: number, n: number) => `Klaar: ${ok} van ${n} geïnstalleerd.`,
    },
    filtro: {
      otroSistema: (sistema: string) =>
        `Deze computer is geen ${sistema}: WolfCore Dev installeert alleen op het systeem waar het open is. Gebruik op uw ${sistema}-computer de opdrachten uit de handleiding hierboven.`,
      linuxSinWsl:
        'Om vanaf deze computer op Linux te installeren is een WSL-distributie nodig: maak die aan met het WSL-hulpmiddel.',
    },
    lmStudio: {
      instalarAyuda:
        'LM Studio is niet geïnstalleerd. Het wordt geïnstalleerd met winget (ElementLabs.LMStudio), alleen voor uw gebruiker:',
      sinCli:
        'LM Studio is geïnstalleerd, maar heeft zijn lms-hulpprogramma nog niet aangemaakt. Open het van hieruit en WolfCore Dev controleert het zelf.',
      iniciar: 'Server starten',
      iniciarAyuda:
        'Start de server van LM Studio alleen op 127.0.0.1:1234 (niet zichtbaar vanaf andere computers). Uitgevoerd wordt:',
      iniciando: (s: number) => `Server wordt gestart… (${s} s)`,
      iniciado: 'Server van LM Studio gestart op 127.0.0.1:1234.',
      abrir: 'LM Studio openen',
      abriendo: 'LM Studio wordt geopend…',
      esperandoCli: (s: number) => `Wachten tot LM Studio klaar is met voorbereiden… (${s} s)`,
      noAparecio:
        'LM Studio heeft zijn lms-hulpprogramma nog niet aangemaakt. Laat het volledig laden en druk op «Opnieuw controleren».',
      abrirFallo: 'LM Studio kon niet worden geopend.',
      listo: 'Klaar: het lms-hulpprogramma is nu beschikbaar.',
    },
    agentes: {
      grupoCli: 'Console (CLI)',
      grupoCliAyuda:
        'Worden in een terminal gebruikt. npm-pakketten worden geïnstalleerd met de Node van WolfCore Dev; Antigravity CLI met winget.',
      grupoGui: 'Met interface (GUI)',
      grupoGuiAyuda:
        'Desktoptoepassingen. Ze worden met winget geïnstalleerd uit hun officiële pakket, waarvan de vingerafdruk wordt gecontroleerd.',
      sinHermes:
        'Hermes Agent heeft geen desktop-app in winget en het installatieprogramma is een script zonder gepubliceerde vingerafdruk: WolfCore Dev voert het niet uit. Volg de officiële handleiding.',
    },
    locales: {
      puerto: 'Poort',
      guardarPuerto: 'Poort opslaan',
      puertoGuardado: (p: number) => `Poort ${p} opgeslagen: wordt gebruikt bij de volgende start.`,
      autoIniciar: 'Starten wanneer WolfCore Dev start',
      ayuda:
        'Altijd alleen op 127.0.0.1 (niet zichtbaar vanaf andere computers). De poort ligt tussen 1024 en 65535 en moet vrij zijn.',
    },
    omni: {
      instalar: 'OmniRoute installeren',
      instalarAyuda:
        'Wordt geïnstalleerd met de Node van WolfCore Dev in een eigen map (uw globale npm blijft ongemoeid). Daarna wordt het automatisch gecontroleerd.',
      instalado: 'Gecontroleerd: OmniRoute is geïnstalleerd. U kunt het nu starten.',
    },
  },
};
