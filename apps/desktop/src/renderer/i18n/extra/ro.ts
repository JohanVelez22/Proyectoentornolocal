import type { TextosParciales } from '../es';

/**
 * ro: traducción parcial de lo más visible (navegación, acciones, estados, Inicio, apariencia e
 * idioma, Oh My Posh). Sin revisión nativa. Lo que falte sale en inglés (ver `completar` en
 * `i18n/index.ts`).
 */
export const roExtra: TextosParciales = {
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
      hostsFaltan: 'Necesită atenție',
    },
  },
  navGrupos: {
    trabajo: 'Lucru',
    entorno: 'Mediu',
    utilidades: 'Utilitare',
  },
  barra: {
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
    traduccionAutomatica: 'Traducere automată, revizuită',
  },
  herramientas: {
    chmod: {
      archivoPorDefecto: 'fișier',
      setgid:
        'setgid: rulează cu permisiunile grupului; într-un folder, tot ce se creează nou în interior moștenește grupul',
    },
  },
};
