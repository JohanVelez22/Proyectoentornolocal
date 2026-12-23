import type { TextosPiezasTerminal } from './es';

export const piezasTerminalNl: TextosPiezasTerminal = {
  lista: {
    nombre: 'Terminalhulpmiddelen',
    descripcion:
      'fzf, zoxide, bat, ripgrep, eza, delta en meer, met hun shell-integratie, plus leuke effecten om te proberen.',
  },
  codigos: {
    'herramientas.pieza_no_disponible':
      'Dit onderdeel wordt niet aangeboden op dit systeem of met deze pakketbeheerder.',
    'herramientas.pieza_gestor_ausente':
      '{gestor} is niet gevonden op deze computer: installeer het of kies een andere pakketbeheerder.',
    'herramientas.pieza_requiere_terminal':
      'Dit vereist rechten (sudo): open het in een terminal met de opdracht en voer het zelf uit.',
    'herramientas.pieza_instalacion_fallo':
      'De installatie is niet correct voltooid (code {codigo}).',
    'herramientas.pieza_no_instalada': 'Installeer het eerst om het te kunnen proberen.',
    'herramientas.pieza_ocupado': 'Er loopt al een installatie: wacht tot deze klaar is.',
  },
  ui: {
    introPersonalizar:
      'Automatisch aanvullen, pictogrammen bij het weergeven van mappen en geschiedenis voor PowerShell, Zsh en Bash. Elk onderdeel wordt geïnstalleerd met een officiële pakketbeheerder en geactiveerd met een gemarkeerd blok in het configuratiebestand, met voorbeeld en reservekopie.',
    introUtilidades:
      'Zeer nuttige opdrachtregelprogramma’s en enkele leuke effecten. Ze worden geïnstalleerd met officiële pakketbeheerders die de integriteit controleren; wat rechten vereist, voert u zelf uit in een terminal.',
    titulo: 'Automatisch aanvullen, pictogrammen en geschiedenis',
    destino: 'Waar',
    esteEquipo: 'Deze computer',
    wslDe: (distro: string) => `WSL: ${distro}`,
    sinWsl:
      'Op Windows werken Zsh, Bash en de effecten binnen WSL. Installeer een distributie met het WSL-hulpmiddel om ze hier te gebruiken.',
    usuarioWsl: (usuario: string) => `Gebruiker van de distributie: ${usuario}`,
    cargando: 'Controleren wat er is geïnstalleerd…',
    seccionInstalar: 'Installeren',
    seccionConfigurar: 'Activeren in de shell',
    seccionUtilidades: 'Hulpmiddelen',
    seccionIntegracion: 'Shell-integratie (optioneel)',
    seccionEfectos: 'Leuke effecten',
    funcionaEn: 'Werkt op:',
    soloWslChip: 'Windows (alleen WSL)',
    avisoSoloWsl:
      'Op Windows werkt dit alleen binnen WSL: kies een distributie bij “Waar” om het te installeren.',
    noDisponible: 'Niet beschikbaar op dit systeem.',
    instalado: (version: string) => `Geïnstalleerd (versie ${version})`,
    instaladoSinVersion: 'Geïnstalleerd',
    noInstalado: 'Niet geïnstalleerd',
    instalarCon: (gestor: string) => `Installeren met ${gestor}`,
    sinGestor:
      'Er is hier geen officiële pakketbeheerder om het te installeren: zie de projectpagina.',
    paginaOficial: 'Officiële pagina',
    asiSeVe: 'Zo ziet het eruit',
    probar: 'Proberen',
    probarAyuda: 'Wordt geopend in een aparte terminal. Druk op q of Ctrl+C om af te sluiten.',
    probando: 'Er is een terminal met het effect geopend.',
    comandoApp: 'Precies deze opdracht wordt uitgevoerd, zonder beheerdersrechten:',
    comandoTerminal:
      'Vereist rechten (sudo): er wordt een terminal geopend met deze opdracht en u voert hem daar uit.',
    comandoCopiar: 'Kopieer hem en voer hem zelf uit in uw terminal (de app voert hem niet uit).',
    acuerdosWinget: (nombre: string, id: string) =>
      `De licentieovereenkomsten van ${nombre} (${id}) en van de winget-bron worden geaccepteerd.`,
    comandoExacto: 'Exacte opdracht die wordt uitgevoerd:',
    instalarAhora: 'Installeren',
    instalando: 'Bezig met installeren…',
    abrirTerminal: 'Terminal openen met de opdracht',
    terminalAbierta:
      'Er is een terminal met de opdracht geopend. Controleer opnieuw wanneer deze klaar is.',
    instaladoOk: 'Installatie voltooid. Open een nieuwe terminal om het te gebruiken.',
    comprobar: 'Opnieuw controleren',
    archivo: 'Bestand',
    activo: 'Geactiveerd',
    vistaPrevia: 'Voorbeeld',
    quitar: 'Verwijderen',
    aplicarPoner: 'Activeren',
    aplicarQuitar: 'Het blok verwijderen',
    sinCambios: 'Geen wijzigingen: het bestand is al zo.',
    aplicado: 'Bestand bijgewerkt. Open een nieuwe terminal om het te zien.',
    copia: (ruta: string) => `Kopie van het vorige bestand: ${ruta}`,
    modoNoRestaurado:
      'De bestandsrechten binnen WSL konden niet worden hersteld: controleer ze met ls -l.',
    usa: (nombres: string) => `Vereist: ${nombres}`,
    nota: 'WolfCore Dev schrijft alleen een blok tussen de markeringen “# >>> WolfCore Dev” en laat de rest ongewijzigd. Door het te verwijderen wordt het bestand teruggezet zoals het was.',
    esteEquipoWindows: 'Windows (deze computer)',
    destinoAyuda:
      'Kies waar het wordt geïnstalleerd: op deze Windows of in een Linux-distributie van WSL.',
    instalarEnWsl: (distro: string) => `Installeren in WSL (${distro})`,
    instalarWslPrimero: 'Eerst WSL installeren',
    scriptOficial: 'Officieel script',
  },
  piezas: {
    psreadline: 'Voorspellingen uit de geschiedenis tijdens het typen, menu’s met Tab en zoeken.',
    terminalIcons:
      'Pictogrammen en kleuren per bestandstype bij het weergeven van mappen in PowerShell.',
    psfzf: 'Koppelt fzf aan PowerShell: Ctrl+R voor de geschiedenis en Ctrl+T voor bestanden.',
    poshGit: 'Git-status in de prompt en Tab-aanvulling voor git-opdrachten.',
    completionPredictor:
      'Voorspellingen uit de eigen aanvulling van PowerShell, in de lijst van PSReadLine (PowerShell 7.2 of later).',
    zsh: 'Moderne shell met geavanceerd aanvullen; de basis van Oh My Zsh.',
    ohmyzsh: 'Configuratieframework voor Zsh met thema’s en plug-ins.',
    zshAutosuggestions:
      'Stelt de opdracht in grijs voor op basis van uw geschiedenis; accepteer met de pijl →.',
    zshSyntaxHighlighting: 'Kleurt opdrachten tijdens het typen en markeert fouten.',
    bashCompletion: 'Aanvullen met Tab voor honderden programma’s in Bash.',
    lsd: 'ls met pictogrammen en kleuren (alternatief voor eza).',
    fzf: 'Fuzzy zoeker voor bestanden, geschiedenis en elke lijst.',
    zoxide: 'Slimme cd: z project springt naar de map die u het meest gebruikt.',
    bat: 'cat met syntaxisaccentuering en regelnummers.',
    ripgrep: 'Zeer snel zoeken naar tekst in mappen (rg).',
    fd: 'Bestanden zoeken op naam, eenvoudiger en sneller dan find.',
    eza: 'Moderne ls met pictogrammen, kleuren en Git-status.',
    delta: 'Leesbare Git-verschillen, met kleuren en accentuering.',
    lazygit: 'Git-interface in de terminal, met het toetsenbord.',
    tealdeer: 'tldr: korte, praktische voorbeelden voor elke opdracht.',
    fastfetch: 'Systeemoverzicht met het logo van het besturingssysteem.',
    btop: 'Monitor voor CPU, geheugen, schijf, netwerk en processen (btop4win op Windows).',
    atuin:
      'Geschiedenis met volledig doorzoeken in SQLite; hier alleen lokaal, zonder synchronisatie.',
    pipes: 'Kleurrijke buizen die over het scherm groeien.',
    cbonsai: 'Een bonsai die in de terminal groeit.',
    asciiquarium: 'Een geanimeerd ASCII-aquarium.',
    ttyClock: 'Grote digitale klok in de terminal.',
    cmatrix: 'De groene Matrix-regen.',
    lavat: 'Geanimeerde lavalamp.',
  },
  integraciones: {
    'ps-autocompletado':
      'Voorspellingen als lijst tijdens het typen en een menu met Tab (PSReadLine 2.2 of later).',
    'ps-historial':
      'Geschiedenis zonder duplicaten, direct opgeslagen; de pijltjes zoeken op wat u al hebt getypt.',
    'ps-iconos': 'Laadt Terminal-Icons bij het starten van PowerShell.',
    'ps-git':
      'Laadt posh-git bij het openen van PowerShell (met Oh My Posh blijft diens prompt leidend).',
    'ps-predictor':
      'Laadt CompletionPredictor en zet voorspellingen van plug-ins aan (alleen PowerShell 7).',
    autocompletado:
      'Zsh: aanvulmenu en zsh-autosuggestions. Bash: bash-completion en hoofdletterongevoelige Tab.',
    resaltado: 'Laadt zsh-syntax-highlighting (komt aan het einde van het bestand).',
    historial:
      'Grote geschiedenis, gedeeld tussen terminals en zonder duplicaten; de pijltjes zoeken op wat u al hebt getypt.',
    'iconos-ls': 'ls, ll en lt met pictogrammen via eza (of lsd als eza ontbreekt).',
    fzf: 'Ctrl+R zoekt in de geschiedenis en Ctrl+T in de bestanden.',
    zoxide: 'Activeert de opdracht z om tussen mappen te springen.',
    bat: 'cat gebruikt voortaan bat (op Debian en Ubuntu heet het batcat).',
    delta: 'Git gebruikt delta om verschillen te tonen (in .gitconfig).',
    atuin:
      'Ctrl+R met atuin, alleen lokaal: er wordt niets gesynchroniseerd tenzij u een account aanmaakt.',
  },
};
