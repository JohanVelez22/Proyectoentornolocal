import type { TextosParciales } from '../es';

/**
 * cs: traducción parcial de lo más visible (navegación, acciones, estados, Inicio, apariencia e
 * idioma, Oh My Posh). Sin revisión nativa. Lo que falte sale en inglés (ver `completar` en
 * `i18n/index.ts`).
 */
export const csExtra: TextosParciales = {
  app: {
    lema: 'Vaše místní prostředí, připravené k práci',
  },
  nav: {
    inicio: 'Domů',
    proyectos: 'Projekty',
    agentes: 'Agenti',
    servicios: 'Služby',
    basesDeDatos: 'Databáze',
    correo: 'Pošta',
    php: 'PHP',
    ia: 'AI',
    tuneles: 'Tunely',
    contenedores: 'Kontejnery',
    herramientas: 'Nástroje',
    doctor: 'Doctor',
    depuracion: 'Ladění',
    registros: 'Protokoly',
    ajustes: 'Nastavení',
    contraer: 'Sbalit nabídku',
    expandir: 'Rozbalit nabídku',
  },
  resumenGlobal: {
    servicios: (n: number) =>
      `${n} ${n === 1 ? 'služba běží' : n >= 2 && n <= 4 ? 'služby běží' : 'služeb běží'}`,
    tuneles: (n: number) =>
      `${n} ${n === 1 ? 'aktivní tunel' : n >= 2 && n <= 4 ? 'aktivní tunely' : 'aktivních tunelů'}`,
    cargando: 'Připojování k jádru…',
    sinConexion: 'Bez připojení k jádru',
    cortoApagado: 'Vše vypnuto',
    cortoEncendidos: (n: number) => `${n} běží`,
    cortoCargando: 'Připojování…',
    cortoSinConexion: 'Offline',
    irAServicios: 'Otevřít Služby',
  },
  estado: {
    encendido: 'Běží',
    apagado: 'Zastaveno',
    iniciando: 'Spouští se…',
    error: 'Chyba',
    externo: 'Externí',
    activo: 'Aktivní',
    aviso: 'Pozor',
  },
  acciones: {
    ejemploPrefijo: 'např.',
    encender: 'Spustit',
    apagar: 'Zastavit',
    iniciarTodo: 'Spustit vše',
    detenerTodo: 'Zastavit vše',
    abrir: 'Otevřít',
    copiar: 'Kopírovat',
    copiado: 'Zkopírováno do schránky',
    copiarCompleto: 'Kopírovat celý text',
    guardar: 'Uložit',
    cerrar: 'Zavřít',
    abrirCarpeta: 'Otevřít složku',
    instalar: 'Nainstalovat',
    reintentar: 'Zkusit znovu',
    cancelar: 'Zrušit',
    borrar: 'Smazat',
    editar: 'Upravit',
    duplicar: 'Duplikovat',
    renovar: 'Obnovit',
    masAcciones: 'Další akce',
    actualizar: 'Aktualizovat',
    quitar: 'Odebrat',
    reinstalar: 'Přeinstalovat',
  },
  inicio: {
    titulo: 'Domů',
    bienvenida: 'Vaše vývojové prostředí na první pohled.',
    tiles: {
      servicios: 'Běžící služby',
      serviciosDe: (total: number) => `z ${total}`,
      sitios: 'Projekty',
      tuneles: 'Aktivní tunely',
      hosts: 'Čekající hosts',
      hostsOk: 'Vše v pořádku',
      hostsFaltan: 'Vyžaduje pozornost',
    },
  },
  navGrupos: {
    trabajo: 'Práce',
    entorno: 'Prostředí',
    utilidades: 'Pomůcky',
  },
  barra: {
    paleta: 'Hledat nebo spustit příkaz',
    tema: 'Změnit motiv',
    idioma: 'Změnit jazyk',
  },
  preferencias: {
    titulo: 'Vzhled a jazyk',
    descripcion: 'Změny se projeví okamžitě a uloží se v tomto počítači.',
    tema: 'Motiv',
    temas: { sistema: 'Systémový', claro: 'Světlý', oscuro: 'Tmavý' },
    idioma: 'Jazyk',
    traduccionAutomatica: 'Strojový překlad, zkontrolováno',
  },
  herramientas: {
    chmod: {
      archivoPorDefecto: 'soubor',
      setgid:
        'setgid: spouští se s oprávněními skupiny; ve složce zdědí skupinu vše, co v ní nově vznikne',
    },
  },
};
