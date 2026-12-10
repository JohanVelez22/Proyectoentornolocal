import type { TextosP2 } from './es';

/** Ronda del 11 de diciembre, P2 (ru). Misma forma que `es.ts`. */
export const p2Ru: TextosP2 = {
  motivos: {
    sinCambios: 'Нет изменений для сохранения.',
  },
  agentes: {
    quitarRegistro: 'Удалить регистрацию',
    estados: {
      huerfano:
        'WolfCore Dev всё ещё зарегистрирован в его настройках после прошлой установки. Установите его, чтобы пользоваться, или удалите регистрацию.',
      instalable: 'Устанавливается через npm с Node из WolfCore Dev.',
      winget: 'Устанавливается через winget — официальный установщик Windows.',
      manual: 'Устанавливается вручную: в руководстве описано, как.',
      sinConectar: 'Подключите его, чтобы он пользовался инструментами WolfCore Dev.',
      conectado: 'Подключён: пользуется инструментами WolfCore Dev.',
    },
  },
  gestor: {
    compatibles:
      'SQL-базы открываются в Adminer (MySQL, MariaDB и PostgreSQL). phpMyAdmin в разделе «Службы» открывает только MySQL и MariaDB.',
    sinGestor:
      'MongoDB не открывается в веб-менеджере: Adminer и phpMyAdmin работают только с SQL-базами. Используйте mongosh или MongoDB Compass.',
    instalarAdminer: 'Установить Adminer',
    instalarPhp: 'Установить PHP',
    encenderPhp: 'Запустить PHP',
    encenderMotor: (m: string) => `Запустить ${m}`,
    motivos: {
      faltaPhp: 'Adminer работает на PHP: установите версию PHP, чтобы открывать базы отсюда.',
      noInstalado:
        'Чтобы открывать базы отсюда, установите Adminer: это один файл, настраивать ничего не нужно.',
      phpApagado: 'Adminer работает на PHP: запустите его, чтобы открыть базы.',
    },
  },
  ftp: {
    redLocalSi:
      'Включено: другие устройства вашей сети смогут подключаться, пока FTP-сервер запущен.',
    redLocalNo: 'Выключено: подключиться может только этот компьютер (127.0.0.1).',
    porProyecto: 'Каждый проект включает свой доступ в разделе «Проекты».',
  },
  carga: {
    cargando: 'Загрузка…',
    tarde: 'Это занимает больше времени, чем обычно. Можно подождать или отменить.',
  },
  disco: {
    ocupados: (u: string, p: number) => `${u} занято (${p}%)`,
  },
};
