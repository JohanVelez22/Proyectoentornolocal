import type { TextosP2 } from './es';

/** Ronda del 11 de diciembre, P2 (uk). Misma forma que `es.ts`. */
export const p2Uk: TextosP2 = {
  motivos: {
    sinCambios: 'Немає змін для збереження.',
  },
  agentes: {
    quitarRegistro: 'Вилучити реєстрацію',
    estados: {
      huerfano:
        'WolfCore Dev досі зареєстровано в його налаштуваннях після попереднього встановлення. Установіть його, щоб користуватися, або вилучіть реєстрацію.',
      instalable: 'Установлюється через npm з Node від WolfCore Dev.',
      winget: 'Установлюється через winget — офіційний інсталятор Windows.',
      manual: 'Установлюється вручну: у посібнику пояснено, як.',
      sinConectar: 'Підключіть його, щоб він користувався інструментами WolfCore Dev.',
      conectado: 'Підключено: користується інструментами WolfCore Dev.',
    },
  },
  gestor: {
    compatibles:
      'SQL-бази відкриваються в Adminer (MySQL, MariaDB і PostgreSQL). phpMyAdmin у «Службах» відкриває лише MySQL і MariaDB.',
    sinGestor:
      'MongoDB не відкривається у веб-менеджері: Adminer і phpMyAdmin працюють лише з SQL-базами. Використовуйте mongosh або MongoDB Compass.',
    instalarAdminer: 'Установити Adminer',
    instalarPhp: 'Установити PHP',
    encenderPhp: 'Запустити PHP',
    encenderMotor: (m: string) => `Запустити ${m}`,
    motivos: {
      faltaPhp: 'Adminer працює на PHP: установіть версію PHP, щоб відкривати бази звідси.',
      noInstalado:
        'Щоб відкривати бази звідси, установіть Adminer: це один файл, налаштовувати нічого не треба.',
      phpApagado: 'Adminer працює на PHP: запустіть його, щоб відкрити бази.',
    },
  },
  ftp: {
    redLocalSi:
      'Увімкнено: інші пристрої вашої мережі зможуть підключатися, поки FTP-сервер працює.',
    redLocalNo: 'Вимкнено: підключитися може лише цей комп’ютер (127.0.0.1).',
    porProyecto: 'Кожен проєкт вмикає свій доступ у розділі «Проєкти».',
  },
  carga: {
    cargando: 'Завантаження…',
    tarde: 'Це триває довше, ніж зазвичай. Можна зачекати або скасувати.',
  },
  disco: {
    ocupados: (u: string, p: number) => `${u} зайнято (${p}%)`,
  },
};
