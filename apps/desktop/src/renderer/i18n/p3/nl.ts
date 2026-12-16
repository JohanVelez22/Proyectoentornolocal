import type { TextosP3 } from './es';

/** Asistentes paso a paso, P3 (nl). Misma forma que `es.ts`. */
export const p3Nl: TextosP3 = {
  asistente: {
    pasoDe: (n: number, total: number) => `Stap ${n} van ${total}`,
    numero: (n: number) => `Stap ${n}: `,
    hechosDe: (n: number, total: number) => `${n} van ${total} stappen klaar`,
    completo: 'Alles is klaar',
    comprobar: 'Opnieuw controleren',
    progreso: 'Voortgang van de handleiding',
    opcional: 'Optioneel',
    estados: {
      pendiente: 'In afwachting',
      ahora: 'Deze is nu aan de beurt',
      'en-curso': 'Bezig',
      hecho: 'Klaar',
      error: 'Er is een probleem',
      reinicio: 'Herstart nodig',
    },
    motivoBloqueado: (n: number, titulo: string) => `Rond eerst stap ${n} af: ${titulo}.`,
    necesitaReinicio:
      'Start de computer opnieuw op om deze stap af te ronden. Daarna gaat deze handleiding verder waar u gebleven was.',
    anuncio: (n: number, titulo: string, estado: string) => `Stap ${n}, ${titulo}: ${estado}.`,
    siguiente: (n: number, titulo: string) => `Nu is stap ${n} aan de beurt: ${titulo}.`,
  },
  wsl: {
    titulo: 'Handleiding om WSL te installeren',
    activar: {
      titulo: 'WSL inschakelen in Windows',
      explicacion:
        'WSL is het onderdeel van Windows waarmee u Linux kunt gebruiken zonder Windows te verlaten. Het wordt één keer ingeschakeld en Windows vraagt om beheerdersrechten.',
      hecho: 'WSL is ingeschakeld in Windows.',
      requisitos: 'Wat er op uw computer is gecontroleerd',
    },
    reiniciar: {
      titulo: 'De computer opnieuw opstarten',
      explicacion:
        'Windows rondt het inschakelen van WSL af bij het opnieuw opstarten. De computer start nooit vanzelf opnieuw op: u bepaalt wanneer.',
      hecho: 'Opnieuw opstarten is niet nodig: WSL reageert al.',
    },
    distro: {
      titulo: 'Een Linux-distributie installeren',
      explicacion:
        'Een distributie is de Linux die u gaat gebruiken. Weet u niet welke u moet kiezen, dan is Ubuntu de meest gangbare.',
      hecho: (distro: string) => `Geïnstalleerd: ${distro}.`,
      accion: 'De distributie installeren…',
      elija: 'Kies een distributie uit de lijst.',
    },
    usuario: {
      titulo: 'Uw Linux-gebruiker aanmaken',
      explicacion:
        'De eerste keer dat Linux wordt geopend, vraagt het om een nieuwe gebruikersnaam en een nieuw wachtwoord. Dat hoeven niet die van Windows te zijn.',
      hecho: (distro: string) => `${distro} heeft al een gebruiker.`,
      abrir: (distro: string) => `${distro} openen om de gebruiker aan te maken`,
      pasos:
        'Er wordt een terminal geopend. Typ een gebruikersnaam in kleine letters, druk op Enter en typ het wachtwoord twee keer: het is niet zichtbaar terwijl u typt, dat is normaal. Kom daarna hier terug en klik op ‘Opnieuw controleren’.',
      desconocido:
        'Er kon niet worden gecontroleerd of de gebruiker al bestaat. Als de terminal bij het openen niet vraagt om er een aan te maken, is deze stap al klaar.',
    },
    comprobar: {
      titulo: 'Controleren of het werkt',
      explicacion:
        'Open een Linux-terminal om te bevestigen dat die reageert. Vanaf hier kunt u die openen wanneer u wilt.',
    },
  },
  sandbox: {
    titulo: 'Handleiding voor Windows Sandbox',
    requisitos: {
      titulo: 'Uw computer controleren',
      explicacion:
        'Windows Sandbox vereist Windows Pro, Enterprise of Education en ingeschakelde processorvirtualisatie.',
      hecho: 'Uw computer kan Windows Sandbox gebruiken.',
      hechoProducto: (producto: string) => `${producto} kan Windows Sandbox gebruiken.`,
    },
    activar: {
      titulo: 'Het onderdeel inschakelen',
      explicacion:
        'Het zit in uw Windows, maar staat uit. Het wordt één keer ingeschakeld en Windows vraagt om beheerdersrechten.',
      hecho: 'Het onderdeel is ingeschakeld.',
      noActivable:
        'Er kon niet worden bevestigd dat uw Windows-editie Windows Sandbox bevat; daarom wordt inschakelen hier niet aangeboden. U kunt het zelf inschakelen in ‘Windows-onderdelen’, door ‘Windows Sandbox’ aan te vinken.',
    },
    reiniciar: {
      titulo: 'De computer opnieuw opstarten',
      explicacion:
        'Windows rondt de installatie van Windows Sandbox af bij het opnieuw opstarten. De computer start nooit vanzelf opnieuw op: u bepaalt wanneer.',
      hecho: 'Opnieuw opstarten is niet nodig.',
    },
    abrir: {
      titulo: 'Windows Sandbox openen',
      explicacion:
        'Kies een lege Windows of een met een map van u en open die. Bij het sluiten wordt alles gewist wat er binnen is gebeurd.',
      hecho: 'Windows Sandbox is klaar om te openen.',
    },
  },
  ohMyPosh: {
    titulo: 'Handleiding om de terminal aan te passen',
    politica: {
      titulo: 'PowerShell toestaan uw profiel te laden',
      explicacion:
        'Het profiel is een bestand dat PowerShell bij het openen leest; daar wordt het thema ingeschakeld. Windows is zo ingesteld dat het dit niet leest: u moet het één keer toestaan, alleen voor uw gebruiker.',
      hecho: 'PowerShell kan uw profiel nu laden.',
      desconocido:
        'Deze instelling kon niet worden gelezen. Ga door met de andere stappen; ziet u aan het einde het thema niet, kom dan hier terug.',
    },
    programa: {
      titulo: 'Oh My Posh installeren',
      explicacion:
        'Dit is het programma dat de terminalregel met kleuren en pictogrammen tekent. Het wordt van de officiële pagina gedownload en vóór gebruik gecontroleerd.',
    },
    fuente: {
      titulo: 'Een lettertype met pictogrammen installeren',
      explicacion:
        'De pictogrammen van het thema hebben een lettertype van het type ‘Nerd Font’ nodig. Zonder ziet u vakjes in plaats van pictogrammen.',
    },
    perfil: {
      titulo: 'Een thema kiezen en toepassen',
      explicacion:
        'Kies een thema en bekijk vooraf de exacte wijziging die in uw profiel wordt geschreven. Er wordt een kopie bewaard voor het geval u terug wilt.',
      hecho: (tema: string) => `Thema toegepast in uw profiel: ${tema}.`,
    },
    resultado: {
      titulo: 'Het resultaat bekijken',
      explicacion:
        'Open een nieuwe terminal om het thema te zien. Hier kunt u ook de kleuren en het lettertype aanpassen.',
      hecho: 'Alles is toegepast: open een nieuwe terminal om het te zien.',
    },
  },
  contenedores: {
    titulo: 'Handleiding om met containers te beginnen',
    abrirGuia: 'Installatiehandleiding',
    cerrarGuia: 'Handleiding verbergen',
    motor: {
      titulo: 'De engine kiezen',
      explicacion:
        'De engine is het programma dat containers maakt en laat draaien. Eén is genoeg.',
      podmanTexto:
        'Gratis en open source, ook in bedrijven. Het is licht en laat geen programma voortdurend draaien.',
      dockerTexto:
        'De bekendste, met een eigen bedieningsvenster. Gratis voor persoonlijk gebruik; grote bedrijven hebben een betaalde licentie nodig.',
      recomendado: 'Aanbevolen',
      yaInstalado: 'Al geïnstalleerd',
      recomendacionPodman: 'Hebt u Docker Desktop niet, dan raden wij Podman aan.',
      recomendacionDocker: 'U hebt Docker Desktop al: het eenvoudigst is daarmee door te gaan.',
      hecho: (motor: string) => `Gekozen engine: ${motor}.`,
      elegir: (motor: string) => `${motor} gebruiken`,
    },
    instalar: {
      titulo: (motor: string) => `${motor} installeren`,
      tituloSinMotor: 'De engine installeren',
      explicacion:
        'De installatie gebeurt met winget, het officiële installatieprogramma van Windows, dat de SHA-256-vingerafdruk van de download controleert voordat die wordt uitgevoerd. Windows vraagt om beheerdersrechten.',
      hecho: (motor: string) => `${motor} is geïnstalleerd.`,
      hechoVersion: (motor: string, version: string) => `${motor} ${version} is geïnstalleerd.`,
      accion: (motor: string) => `${motor} installeren`,
      despues:
        'Klik na afloop op ‘Opnieuw controleren’. Verschijnt het nog steeds niet, sluit WolfCore Dev dan en open het opnieuw.',
      paginaOficial: 'De officiële pagina openen',
    },
    maquina: {
      titulo: 'De eerste machine maken',
      tituloDocker: 'Docker Desktop starten',
      explicacion:
        'In Windows zijn containers Linux-programma’s. Podman laat ze draaien in een ‘machine’: een kleine Linux die op uw computer leeft. Die wordt één keer gemaakt en downloadt ongeveer 1 GB.',
      explicacionDocker:
        'Open Docker Desktop via het menu Start en wacht tot het meldt dat het draait. De eerste keer wordt u gevraagd de voorwaarden te accepteren. Klik daarna op ‘Opnieuw controleren’.',
      hecho: 'De Podman-machine staat aan.',
      hechoDocker: 'Docker Desktop draait.',
    },
    prueba: {
      titulo: 'Proberen met een container',
      explicacion:
        'Er wordt een heel kleine testcontainer gedownload die groet en zichzelf verwijdert. Als die reageert, werkt alles.',
      accion: 'De testcontainer uitvoeren',
      repetir: 'De test herhalen',
      confirmarTitulo: 'De testcontainer uitvoeren?',
      confirmar: (imagen: string) =>
        `De officiële image ‘${imagen}’ wordt gedownload en één keer uitgevoerd. De container verwijdert zichzelf na afloop; de image blijft op uw computer staan en neemt heel weinig ruimte in.`,
      hecho: 'De testcontainer heeft gereageerd: alles werkt.',
      salida: 'Dit zei de container:',
      fallo:
        'De testcontainer kon niet worden uitgevoerd. Controleer uw internetverbinding en probeer het opnieuw.',
      comando: 'Gelijkwaardige opdracht, voor als u die liever zelf uitvoert:',
    },
  },
};
