import type { TextosParciales } from '../es';

/**
 * ro: traducción parcial de lo más visible (navegación, acciones, estados, Inicio, apariencia e
 * idioma, Oh My Posh). Sin revisión nativa. Lo que falte sale en inglés (ver `completar` en
 * `i18n/index.ts`).
 */
export const roExtra: TextosParciales = {
  clienteHttpUi: {
    respuesta: 'Răspuns',
  },
  tarjetaProyecto: {
    detalles: 'Detalii',
    compartir: 'Distribuie',
  },
  guiaVideo: {
    noDisponible: 'Acest videoclip nu este disponibil în această versiune.',
  },
  app: {
    lema: 'Mediul dumneavoastră local, gata de lucru',
  },
  nav: {
    inicio: 'Acasă',
    proyectos: 'Proiecte',
    agentes: 'Agenți',
    servicios: 'Servicii',
    basesDeDatos: 'Baze de date',
    correo: 'Poștă',
    php: 'PHP',
    ia: 'AI',
    tuneles: 'Tunele',
    contenedores: 'Containere',
    herramientas: 'Instrumente',
    doctor: 'Doctor',
    depuracion: 'Depanare',
    registros: 'Jurnale',
    ajustes: 'Setări',
    contraer: 'Restrânge meniul',
    expandir: 'Extinde meniul',
  },
  resumenGlobal: {
    servicios: (n: number) => `${n} ${n === 1 ? 'serviciu pornit' : 'servicii pornite'}`,
    tuneles: (n: number) => `${n} ${n === 1 ? 'tunel activ' : 'tunele active'}`,
    cargando: 'Se conectează la nucleu…',
    sinConexion: 'Fără conexiune la nucleu',
    cortoApagado: 'Totul oprit',
    cortoEncendidos: (n: number) => `${n} pornite`,
    cortoCargando: 'Se conectează…',
    cortoSinConexion: 'Offline',
    irAServicios: 'Deschide Servicii',
  },
  estado: {
    encendido: 'Pornit',
    apagado: 'Oprit',
    iniciando: 'Pornește…',
    error: 'Eroare',
    externo: 'Extern',
    activo: 'Activ',
    aviso: 'Atenție',
  },
  acciones: {
    ejemploPrefijo: 'ex.',
    encender: 'Pornește',
    apagar: 'Oprește',
    iniciarTodo: 'Pornește tot',
    detenerTodo: 'Oprește tot',
    abrir: 'Deschide',
    copiar: 'Copiază',
    copiado: 'Copiat în clipboard',
    copiarCompleto: 'Copiază tot textul',
    guardar: 'Salvează',
    cerrar: 'Închide',
    abrirCarpeta: 'Deschide folderul',
    instalar: 'Instalează',
    reintentar: 'Reîncearcă',
    cancelar: 'Anulează',
    borrar: 'Șterge',
    editar: 'Editează',
    duplicar: 'Dublează',
    renovar: 'Reînnoiește',
    masAcciones: 'Mai multe acțiuni',
    actualizar: 'Actualizează',
    quitar: 'Elimină',
    reinstalar: 'Reinstalează',
  },
  inicio: {
    titulo: 'Acasă',
    bienvenida: 'Mediul dumneavoastră de dezvoltare dintr-o privire.',
    tiles: {
      servicios: 'Servicii pornite',
      serviciosDe: (total: number) => `din ${total}`,
      sitios: 'Proiecte',
      tuneles: 'Tunele active',
      hosts: 'Hosts în așteptare',
      hostsOk: 'Totul în regulă',
    },
  },
  navGrupos: {
    trabajo: 'Lucru',
    entorno: 'Mediu',
    utilidades: 'Utilitare',
  },
  barra: {
    plegarMenu: 'Restrânge meniul',
    desplegarMenu: 'Extinde meniul',
    paleta: 'Căutați sau rulați o comandă',
    tema: 'Schimbați tema',
    idioma: 'Schimbați limba',
  },
  preferencias: {
    titulo: 'Aspect și limbă',
    descripcion: 'Modificările se aplică imediat și se salvează pe acest calculator.',
    tema: 'Temă',
    temas: { sistema: 'Sistem', claro: 'Luminoasă', oscuro: 'Întunecată' },
    idioma: 'Limbă',
    traduccionParcial: 'Traducere parțială',
  },
  errores: {
    codigos: {
      'herramientas.ohmyposh_no_instalado': 'Oh My Posh nu este instalat: instalați-l mai întâi.',
      'herramientas.ohmyposh_alterado':
        'Programul Oh My Posh s-a schimbat după instalare, deci profilul dumneavoastră nu se scrie. Reinstalați-l.',
    },
  },

  herramientas: {
    ohMyPosh: {
      intro:
        'Oh My Posh afișează în PowerShell un prompt colorat cu informații despre Git. WolfCore Dev îl descarcă din versiunea oficială (cu amprentă verificată) și scrie în profilul dumneavoastră doar un bloc marcat, cu previzualizare și copie de rezervă.',
      programa: 'Program',
      instalado: (version: string) => `Instalat (versiunea ${version})`,
      noInstalado: 'Neinstalat',
      alterado: 'Fișierul s-a schimbat după instalare, deci nu va fi folosit. Reinstalați-l.',
      instalar: 'Instalează Oh My Posh',
      instalando: 'Se instalează…',
      perfil: 'Profil PowerShell',
      perfilNoInstalado: 'neinstalat',
      vistaPrevia: 'Previzualizarea profilului',
      sinCambios: 'Fără modificări: profilul arată deja așa.',
      poner: 'Scrie în profil',
      quitar: 'Elimină blocul',
      aplicado: 'Profil actualizat. Deschideți un terminal nou pentru a-l vedea.',
      copia: (ruta: string) => `Copia profilului anterior: ${ruta}`,
      fuente: 'Font Nerd Font',
      fuenteDetectada: 'Pe acest calculator este instalat un Nerd Font.',
      fuenteNo:
        'Nu a fost detectat niciun Nerd Font: fără el, pictogramele Oh My Posh apar ca pătrate.',
      fuenteGuia:
        'WolfCore Dev nu instalează fonturi. Instalați unul pentru utilizatorul dumneavoastră, fără administrator: descărcați unul (de exemplu Meslo LGM) de pe nerdfonts.com, deschideți fișierul .ttf și apăsați „Instalare” sau rulați comanda de mai jos în PowerShell. Apoi alegeți-l în setările terminalului.',
      nota: 'WolfCore Dev nu rulează niciodată profilul dumneavoastră: scrie doar blocul dintre marcajele WolfCore Dev, iar restul rămâne neschimbat.',
      hayBloque: 'Acest profil are deja blocul WolfCore Dev.',
    },
    lista: {
      ohMyPosh: {
        nombre: 'Oh My Posh',
        descripcion:
          'Prompt PowerShell cu previzualizare, copie de rezervă și un bloc propriu în profil.',
      },
    },
    chmod: {
      archivoPorDefecto: 'fișier',
      setgid:
        'setgid: rulează cu permisiunile grupului; într-un folder, tot ce se creează nou în interior moștenește grupul',
    },
  },
};
