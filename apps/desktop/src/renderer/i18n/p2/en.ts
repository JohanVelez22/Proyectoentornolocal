import type { TextosP2 } from './es';

/** Ronda del 11 de diciembre, P2 (en). Misma forma que `es.ts`. */
export const p2En: TextosP2 = {
  motivos: {
    sinCambios: 'There are no changes to save.',
  },
  agentes: {
    quitarRegistro: 'Remove registration',
    estados: {
      huerfano:
        'WolfCore Dev is still registered in its settings from a previous installation. Install it to use it, or remove the registration.',
      instalable: "Installs with npm, using WolfCore Dev's Node.",
      winget: "Installs with winget, Windows' official installer.",
      manual: 'It is installed by hand: the guide explains how.',
      sinConectar: "Connect it so it can use WolfCore Dev's tools.",
      conectado: "Connected: it uses WolfCore Dev's tools.",
    },
  },
  gestor: {
    compatibles:
      'SQL databases open in Adminer (MySQL, MariaDB and PostgreSQL). phpMyAdmin, in Services, only opens MySQL and MariaDB.',
    sinGestor:
      'MongoDB does not open in a web manager: Adminer and phpMyAdmin only handle SQL databases. Use mongosh or MongoDB Compass.',
    instalarAdminer: 'Install Adminer',
    instalarPhp: 'Install PHP',
    encenderPhp: 'Start PHP',
    encenderMotor: (m: string) => `Start ${m}`,
    motivos: {
      faltaPhp: 'Adminer runs on PHP: install a PHP version to open the databases from here.',
      noInstalado:
        'To open the databases from here, install Adminer: it is a single file and needs no setup.',
      phpApagado: 'Adminer runs on PHP: start it to open the databases.',
    },
  },
  ftp: {
    redLocalSi: 'On: other devices on your network can connect while the FTP server is running.',
    redLocalNo: 'Off: only this computer can connect (127.0.0.1).',
    porProyecto: 'Each project turns on its access in Projects.',
  },
  carga: {
    cargando: 'Loading…',
    tarde: 'This is taking longer than usual. You can wait or cancel.',
  },
  disco: {
    ocupados: (u: string, p: number) => `${u} used (${p}%)`,
  },
};
