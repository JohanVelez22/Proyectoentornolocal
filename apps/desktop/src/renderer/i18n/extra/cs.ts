import type { TextosParciales } from '../es';

/**
 * cs: traducción parcial de lo más visible (navegación, acciones, estados, Inicio, apariencia e
 * idioma, Oh My Posh). Sin revisión nativa. Lo que falte sale en inglés (ver `completar` en
 * `i18n/index.ts`).
 */
export const csExtra: TextosParciales = {
  clienteHttpUi: {
    respuesta: 'Odpověď',
  },
  tarjetaProyecto: {
    detalles: 'Podrobnosti',
    compartir: 'Sdílet',
  },
  guiaVideo: {
    noDisponible: 'Toto video není v této verzi k dispozici.',
  },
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
    },
  },
  navGrupos: {
    trabajo: 'Práce',
    entorno: 'Prostředí',
    utilidades: 'Pomůcky',
  },
  barra: {
    plegarMenu: 'Sbalit nabídku',
    desplegarMenu: 'Rozbalit nabídku',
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
    traduccionParcial: 'Částečný překlad',
  },
  errores: {
    codigos: {
      'herramientas.ohmyposh_no_instalado':
        'Oh My Posh není nainstalován: nejprve jej nainstalujte.',
      'herramientas.ohmyposh_alterado':
        'Program Oh My Posh se od instalace změnil, proto se Váš profil nezapíše. Nainstalujte jej znovu.',
    },
  },

  herramientas: {
    ohMyPosh: {
      intro:
        'Oh My Posh zobrazuje v PowerShellu barevný příkazový řádek s údaji o Gitu. WolfCore Dev jej stahuje z oficiálního vydání (s ověřeným otiskem) a do Vašeho profilu zapíše jen jeden označený blok, s náhledem a zálohou.',
      programa: 'Program',
      instalado: (version: string) => `Nainstalováno (verze ${version})`,
      noInstalado: 'Nenainstalováno',
      alterado: 'Soubor se od instalace změnil, proto se nepoužije. Nainstalujte jej znovu.',
      instalar: 'Nainstalovat Oh My Posh',
      instalando: 'Instalace…',
      perfil: 'Profil PowerShellu',
      perfilNoInstalado: 'nenainstalováno',
      vistaPrevia: 'Náhled profilu',
      sinCambios: 'Beze změn: profil už takto vypadá.',
      poner: 'Zapsat do profilu',
      quitar: 'Odebrat blok',
      aplicado: 'Profil byl aktualizován. Otevřete nový terminál a uvidíte jej.',
      copia: (ruta: string) => `Záloha předchozího profilu: ${ruta}`,
      fuente: 'Písmo Nerd Font',
      fuenteDetectada: 'V tomto počítači je nainstalováno písmo Nerd Font.',
      fuenteNo:
        'Písmo Nerd Font nebylo nalezeno: bez něj se ikony Oh My Posh zobrazí jako čtverečky.',
      fuenteGuia:
        'WolfCore Dev písma neinstaluje. Nainstalujte si jedno pro svého uživatele, bez oprávnění správce: stáhněte jej (například Meslo LGM) z nerdfonts.com, otevřete soubor .ttf a klikněte na „Nainstalovat“, nebo spusťte níže uvedený příkaz v PowerShellu. Poté jej vyberte v nastavení terminálu.',
      nota: 'WolfCore Dev Váš profil nikdy nespouští: zapíše jen blok mezi značky WolfCore Dev a vše ostatní zůstane beze změny.',
      hayBloque: 'Tento profil už obsahuje blok WolfCore Dev.',
    },
    lista: {
      ohMyPosh: {
        nombre: 'Oh My Posh',
        descripcion:
          'Příkazový řádek PowerShellu s náhledem, zálohou a vlastním blokem ve Vašem profilu.',
      },
    },
    chmod: {
      archivoPorDefecto: 'soubor',
      setgid:
        'setgid: spouští se s oprávněními skupiny; ve složce zdědí skupinu vše, co v ní nově vznikne',
    },
  },
};
