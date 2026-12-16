import type { TextosParciales } from '../es';

/**
 * sv: traducción parcial de lo más visible (navegación, acciones, estados, Inicio, apariencia e
 * idioma, Oh My Posh). Sin revisión nativa. Lo que falte sale en inglés (ver `completar` en
 * `i18n/index.ts`).
 */
export const svExtra: TextosParciales = {
  clienteHttpUi: {
    respuesta: 'Svar',
  },
  tarjetaProyecto: {
    detalles: 'Detaljer',
    compartir: 'Dela',
  },
  guiaVideo: {
    noDisponible: 'Den här videon finns inte i den här versionen.',
  },
  app: {
    lema: 'Er lokala miljö, redo att arbeta',
  },
  nav: {
    inicio: 'Hem',
    proyectos: 'Projekt',
    agentes: 'Agenter',
    servicios: 'Tjänster',
    basesDeDatos: 'Databaser',
    correo: 'E-post',
    php: 'PHP',
    ia: 'AI',
    tuneles: 'Tunnlar',
    contenedores: 'Containrar',
    herramientas: 'Verktyg',
    doctor: 'Doctor',
    depuracion: 'Felsökning',
    registros: 'Loggar',
    ajustes: 'Inställningar',
    contraer: 'Dölj menyn',
    expandir: 'Visa menyn',
  },
  resumenGlobal: {
    servicios: (n: number) => `${n} ${n === 1 ? 'tjänst körs' : 'tjänster körs'}`,
    tuneles: (n: number) => `${n} ${n === 1 ? 'aktiv tunnel' : 'aktiva tunnlar'}`,
    cargando: 'Ansluter till kärnan…',
    sinConexion: 'Ingen anslutning till kärnan',
    cortoApagado: 'Allt av',
    cortoEncendidos: (n: number) => `${n} igång`,
    cortoCargando: 'Ansluter…',
    cortoSinConexion: 'Offline',
    irAServicios: 'Öppna Tjänster',
  },
  estado: {
    encendido: 'Körs',
    apagado: 'Stoppad',
    iniciando: 'Startar…',
    error: 'Fel',
    externo: 'Extern',
    activo: 'Aktiv',
    aviso: 'Obs',
  },
  acciones: {
    ejemploPrefijo: 't.ex.',
    encender: 'Starta',
    apagar: 'Stoppa',
    iniciarTodo: 'Starta alla',
    detenerTodo: 'Stoppa alla',
    abrir: 'Öppna',
    copiar: 'Kopiera',
    copiado: 'Kopierat till urklipp',
    copiarCompleto: 'Kopiera hela texten',
    guardar: 'Spara',
    cerrar: 'Stäng',
    abrirCarpeta: 'Öppna mapp',
    instalar: 'Installera',
    reintentar: 'Försök igen',
    cancelar: 'Avbryt',
    borrar: 'Radera',
    editar: 'Redigera',
    duplicar: 'Duplicera',
    renovar: 'Förnya',
    masAcciones: 'Fler åtgärder',
    actualizar: 'Uppdatera',
    quitar: 'Ta bort',
    reinstalar: 'Installera om',
  },
  inicio: {
    titulo: 'Hem',
    bienvenida: 'Er utvecklingsmiljö i överblick.',
    tiles: {
      servicios: 'Tjänster som körs',
      serviciosDe: (total: number) => `av ${total}`,
      sitios: 'Projekt',
      tuneles: 'Aktiva tunnlar',
      hosts: 'Väntande hosts',
      hostsOk: 'Allt väl',
    },
  },
  navGrupos: {
    trabajo: 'Arbete',
    entorno: 'Miljö',
    utilidades: 'Verktyg',
  },
  barra: {
    plegarMenu: 'Fäll ihop menyn',
    desplegarMenu: 'Fäll ut menyn',
    paleta: 'Sök eller kör ett kommando',
    tema: 'Byt tema',
    idioma: 'Byt språk',
  },
  preferencias: {
    titulo: 'Utseende och språk',
    descripcion: 'Ändringar tillämpas direkt och sparas på den här datorn.',
    tema: 'Tema',
    temas: { sistema: 'System', claro: 'Ljust', oscuro: 'Mörkt' },
    idioma: 'Språk',
    traduccionParcial: 'Delvis översatt',
  },
  errores: {
    codigos: {
      'herramientas.ohmyposh_no_instalado': 'Oh My Posh är inte installerat: installera det först.',
      'herramientas.ohmyposh_alterado':
        'Oh My Posh-programmet har ändrats sedan installationen, så Er profil skrivs inte. Installera det igen.',
    },
  },

  herramientas: {
    ohMyPosh: {
      intro:
        'Oh My Posh visar en färgglad prompt med Git-information i PowerShell. WolfCore Dev hämtar det från den officiella utgåvan (med verifierat kontrollsumma) och skriver bara ett markerat block i Er profil, med förhandsgranskning och säkerhetskopia.',
      programa: 'Program',
      instalado: (version: string) => `Installerat (version ${version})`,
      noInstalado: 'Inte installerat',
      alterado:
        'Filen har ändrats sedan installationen och används därför inte. Installera den igen.',
      instalar: 'Installera Oh My Posh',
      instalando: 'Installerar…',
      perfil: 'PowerShell-profil',
      perfilNoInstalado: 'inte installerat',
      vistaPrevia: 'Förhandsgranskning av profilen',
      sinCambios: 'Inga ändringar: profilen ser redan ut så här.',
      poner: 'Skriv till profilen',
      quitar: 'Ta bort blocket',
      aplicado: 'Profilen är uppdaterad. Öppna en ny terminal för att se den.',
      copia: (ruta: string) => `Kopia av den tidigare profilen: ${ruta}`,
      fuente: 'Nerd Font-teckensnitt',
      fuenteDetectada: 'Ett Nerd Font är installerat på den här datorn.',
      fuenteNo: 'Inget Nerd Font hittades: utan det visas Oh My Posh-ikonerna som rutor.',
      fuenteGuia:
        'WolfCore Dev installerar inte teckensnitt. Installera ett för Er användare, utan administratör: hämta ett (till exempel Meslo LGM) från nerdfonts.com, öppna .ttf-filen och klicka på ”Installera”, eller kör kommandot nedan i PowerShell. Välj det sedan i terminalens inställningar.',
      nota: 'WolfCore Dev kör aldrig Er profil: det skriver bara blocket mellan WolfCore Dev-märkena och allt annat förblir som det var.',
      hayBloque: 'Den här profilen har redan WolfCore Dev-blocket.',
    },
    lista: {
      ohMyPosh: {
        nombre: 'Oh My Posh',
        descripcion:
          'PowerShell-prompt med förhandsgranskning, säkerhetskopia och ett eget block i profilen.',
      },
    },
    chmod: {
      archivoPorDefecto: 'fil',
      setgid: 'setgid: körs med gruppens behörigheter; i en mapp ärver allt nyskapat gruppen',
    },
  },
};
