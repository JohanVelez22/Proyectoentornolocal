import type { TextosPiezasTerminal } from './es';

export const piezasTerminalDe: TextosPiezasTerminal = {
  lista: {
    nombre: 'Terminal-Werkzeuge',
    descripcion:
      'fzf, zoxide, bat, ripgrep, eza, delta und mehr, mit ihrer Shell-Integration, dazu unterhaltsame Effekte zum Ausprobieren.',
  },
  codigos: {
    'herramientas.pieza_no_disponible':
      'Dieses Element wird auf diesem System oder mit diesem Paketmanager nicht angeboten.',
    'herramientas.pieza_gestor_ausente':
      '{gestor} wurde auf diesem Computer nicht gefunden: Installieren Sie ihn oder wählen Sie einen anderen Paketmanager.',
    'herramientas.pieza_requiere_terminal':
      'Dies erfordert Berechtigungen (sudo): Öffnen Sie es in einem Terminal mit dem Befehl und führen Sie es selbst aus.',
    'herramientas.pieza_instalacion_fallo':
      'Die Installation wurde nicht korrekt abgeschlossen (Code {codigo}).',
    'herramientas.pieza_no_instalada': 'Installieren Sie es zuerst, um es auszuprobieren.',
    'herramientas.pieza_ocupado':
      'Es läuft bereits eine Installation: Warten Sie, bis sie abgeschlossen ist.',
  },
  ui: {
    introPersonalizar:
      'Autovervollständigung, Symbole beim Auflisten und Verlauf für PowerShell, Zsh und Bash. Jedes Element wird mit einem offiziellen Paketmanager installiert und über einen markierten Block in seiner Konfigurationsdatei aktiviert, mit Vorschau und Sicherungskopie.',
    introUtilidades:
      'Sehr nützliche Kommandozeilenwerkzeuge und einige unterhaltsame Effekte. Sie werden mit offiziellen Paketmanagern installiert, die die Integrität prüfen; was Berechtigungen erfordert, führen Sie selbst in einem Terminal aus.',
    titulo: 'Autovervollständigung, Symbole und Verlauf',
    destino: 'Wo',
    esteEquipo: 'Dieser Computer',
    wslDe: (distro: string) => `WSL: ${distro}`,
    sinWsl:
      'Unter Windows funktionieren Zsh, Bash und die Effekte innerhalb von WSL. Installieren Sie eine Distribution mit dem WSL-Werkzeug, um sie hier zu nutzen.',
    usuarioWsl: (usuario: string) => `Benutzer der Distribution: ${usuario}`,
    cargando: 'Installierte Komponenten werden geprüft…',
    seccionInstalar: 'Installieren',
    seccionConfigurar: 'In der Shell aktivieren',
    seccionUtilidades: 'Werkzeuge',
    seccionIntegracion: 'Shell-Integration (optional)',
    seccionEfectos: 'Unterhaltsame Effekte',
    funcionaEn: 'Funktioniert unter:',
    soloWslChip: 'Windows (nur WSL)',
    avisoSoloWsl:
      'Unter Windows funktioniert es nur innerhalb von WSL: Wählen Sie unter „Wo“ eine Distribution, um es zu installieren.',
    noDisponible: 'Auf diesem System nicht verfügbar.',
    instalado: (version: string) => `Installiert (Version ${version})`,
    instaladoSinVersion: 'Installiert',
    noInstalado: 'Nicht installiert',
    instalarCon: (gestor: string) => `Mit ${gestor} installieren`,
    sinGestor:
      'Es gibt hier keinen offiziellen Paketmanager zur Installation: Sehen Sie sich die Projektseite an.',
    paginaOficial: 'Offizielle Seite',
    asiSeVe: 'So sieht es aus',
    probar: 'Ausprobieren',
    probarAyuda: 'Öffnet sich in einem separaten Terminal. Zum Beenden drücken Sie q oder Ctrl+C.',
    probando: 'Ein Terminal mit dem Effekt wurde geöffnet.',
    comandoApp: 'Genau dieser Befehl wird ausgeführt, ohne Administratorrechte:',
    comandoTerminal:
      'Erfordert Berechtigungen (sudo): Es öffnet sich ein Terminal mit diesem Befehl, den Sie dort ausführen.',
    comandoCopiar:
      'Kopieren Sie ihn und führen Sie ihn selbst in Ihrem Terminal aus (die App führt ihn nicht aus).',
    acuerdosWinget: (nombre: string, id: string) =>
      `Die Lizenzvereinbarungen von ${nombre} (${id}) und der winget-Quelle werden akzeptiert.`,
    comandoExacto: 'Genauer Befehl, der ausgeführt wird:',
    instalarAhora: 'Installieren',
    instalando: 'Wird installiert…',
    abrirTerminal: 'Terminal mit dem Befehl öffnen',
    terminalAbierta:
      'Ein Terminal mit dem Befehl wurde geöffnet. Prüfen Sie erneut, wenn es fertig ist.',
    instaladoOk: 'Installation abgeschlossen. Öffnen Sie ein neues Terminal, um es zu nutzen.',
    comprobar: 'Erneut prüfen',
    archivo: 'Datei',
    activo: 'Aktiviert',
    vistaPrevia: 'Vorschau',
    quitar: 'Entfernen',
    aplicarPoner: 'Aktivieren',
    aplicarQuitar: 'Block entfernen',
    sinCambios: 'Keine Änderungen: Die Datei ist bereits so.',
    aplicado: 'Datei aktualisiert. Öffnen Sie ein neues Terminal, um es zu sehen.',
    copia: (ruta: string) => `Sicherungskopie der vorherigen Datei: ${ruta}`,
    modoNoRestaurado:
      'Die Dateiberechtigungen innerhalb von WSL konnten nicht wiederhergestellt werden: Prüfen Sie sie mit ls -l.',
    usa: (nombres: string) => `Benötigt: ${nombres}`,
    nota: 'WolfCore Dev schreibt nur einen Block zwischen den Markierungen „# >>> WolfCore Dev“, der Rest bleibt unverändert. Durch das Entfernen wird die Datei wieder in den vorherigen Zustand versetzt.',
    esteEquipoWindows: 'Windows (dieser Computer)',
    destinoAyuda:
      'Wählen Sie, wo die Installation erfolgt: unter diesem Windows oder in einer Linux-Distribution von WSL.',
    instalarEnWsl: (distro: string) => `In WSL installieren (${distro})`,
    instalarWslPrimero: 'Zuerst WSL installieren',
    scriptOficial: 'Offizielles Skript',
  },
  piezas: {
    psreadline: 'Vorschläge aus dem Verlauf beim Tippen, Menüs mit Tab und Suche.',
    terminalIcons: 'Symbole und Farben nach Dateityp beim Auflisten von Ordnern in PowerShell.',
    psfzf: 'Verbindet fzf mit PowerShell: Ctrl+R für den Verlauf und Ctrl+T für Dateien.',
    poshGit: 'Git-Status im Prompt und Tab-Vervollständigung für git-Befehle.',
    completionPredictor:
      'Vorhersagen aus der eigenen Vervollständigung von PowerShell, in der PSReadLine-Liste (PowerShell 7.2 oder neuer).',
    zsh: 'Moderne Shell mit erweiterter Autovervollständigung; die Grundlage für Oh My Zsh.',
    ohmyzsh: 'Konfigurations-Framework für Zsh mit Themes und Plugins.',
    zshAutosuggestions:
      'Schlägt den Befehl anhand Ihres Verlaufs in Grau vor; übernehmen Sie ihn mit der Pfeiltaste →.',
    zshSyntaxHighlighting: 'Färbt Befehle beim Tippen ein und markiert Fehler.',
    bashCompletion: 'Tab-Vervollständigung für Hunderte von Programmen in Bash.',
    lsd: 'ls mit Symbolen und Farben (Alternative zu eza).',
    fzf: 'Unscharfe Suche für Dateien, Verlauf und beliebige Listen.',
    zoxide: 'Intelligentes cd: z projekt springt in den am häufigsten genutzten Ordner.',
    bat: 'cat mit Syntaxhervorhebung und Zeilennummern.',
    ripgrep: 'Sehr schnelle Textsuche in Ordnern (rg).',
    fd: 'Dateien nach Namen suchen, einfacher und schneller als find.',
    eza: 'Modernes ls mit Symbolen, Farben und Git-Status.',
    delta: 'Gut lesbare Git-Diffs mit Farben und Hervorhebung.',
    lazygit: 'Git-Oberfläche im Terminal, per Tastatur bedienbar.',
    tealdeer: 'tldr: kurze, praktische Beispiele zu jedem Befehl.',
    fastfetch: 'Systemübersicht mit dem Logo des Betriebssystems.',
    btop: 'Monitor für CPU, Arbeitsspeicher, Festplatte, Netzwerk und Prozesse (btop4win unter Windows).',
    atuin: 'Verlauf mit Volltextsuche in SQLite; hier nur lokal, ohne Synchronisierung.',
    pipes: 'Bunte Rohre, die über den Bildschirm wachsen.',
    cbonsai: 'Ein Bonsai, der im Terminal wächst.',
    asciiquarium: 'Ein animiertes ASCII-Aquarium.',
    ttyClock: 'Große Digitaluhr im Terminal.',
    cmatrix: 'Der grüne Matrix-Regen.',
    lavat: 'Animierte Lavalampe.',
  },
  integraciones: {
    'ps-autocompletado':
      'Vorschläge als Liste beim Tippen und Menü mit Tab (PSReadLine 2.2 oder neuer).',
    'ps-historial':
      'Verlauf ohne Duplikate, der sofort gespeichert wird; die Pfeiltasten suchen nach dem bereits Getippten.',
    'ps-iconos': 'Lädt Terminal-Icons beim Start von PowerShell.',
    'ps-git':
      'Lädt posh-git beim Öffnen von PowerShell (mit Oh My Posh bleibt dessen Prompt maßgeblich).',
    'ps-predictor':
      'Lädt CompletionPredictor und schaltet Plugin-Vorhersagen ein (nur PowerShell 7).',
    autocompletado:
      'Zsh: Vervollständigungsmenü und zsh-autosuggestions. Bash: bash-completion und Tab ohne Unterscheidung von Groß- und Kleinschreibung.',
    resaltado: 'Lädt zsh-syntax-highlighting (steht am Ende der Datei).',
    historial:
      'Großer Verlauf, zwischen Terminals geteilt und ohne Duplikate; die Pfeiltasten suchen nach dem bereits Getippten.',
    'iconos-ls': 'ls, ll und lt mit Symbolen über eza (oder lsd, falls eza fehlt).',
    fzf: 'Ctrl+R durchsucht den Verlauf und Ctrl+T die Dateien.',
    zoxide: 'Aktiviert den Befehl z, um zwischen Ordnern zu springen.',
    bat: 'cat verwendet stattdessen bat (unter Debian und Ubuntu heißt es batcat).',
    delta: 'Git verwendet delta zur Anzeige von Diffs (in .gitconfig).',
    atuin:
      'Ctrl+R mit atuin, nur lokal: Es wird nichts synchronisiert, außer Sie erstellen ein Konto.',
  },
};
