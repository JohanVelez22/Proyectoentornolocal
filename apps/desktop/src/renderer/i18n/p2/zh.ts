import type { TextosP2 } from './es';

/** Ronda del 11 de diciembre, P2 (zh). Misma forma que `es.ts`. */
export const p2Zh: TextosP2 = {
  motivos: {
    sinCambios: '没有需要保存的更改。',
  },
  agentes: {
    quitarRegistro: '移除注册',
    estados: {
      huerfano: '之前安装留下的 WolfCore Dev 注册仍在其配置中。请安装后使用，或移除注册。',
      instalable: '使用 WolfCore Dev 自带的 Node 通过 npm 安装。',
      winget: '使用 Windows 官方安装程序 winget 安装。',
      manual: '需要手动安装：指南中有说明。',
      sinConectar: '连接后即可使用 WolfCore Dev 的工具。',
      conectado: '已连接：正在使用 WolfCore Dev 的工具。',
    },
  },
  gestor: {
    compatibles:
      'SQL 数据库用 Adminer 打开（MySQL、MariaDB 和 PostgreSQL）。“服务”中的 phpMyAdmin 只能打开 MySQL 和 MariaDB。',
    sinGestor:
      'MongoDB 无法用网页管理工具打开：Adminer 和 phpMyAdmin 只支持 SQL 数据库。请使用 mongosh 或 MongoDB Compass。',
    instalarAdminer: '安装 Adminer',
    instalarPhp: '安装 PHP',
    encenderPhp: '启动 PHP',
    encenderMotor: (m: string) => `启动 ${m}`,
    motivos: {
      faltaPhp: 'Adminer 依赖 PHP：请安装一个 PHP 版本，才能从这里打开数据库。',
      noInstalado: '要从这里打开数据库，请安装 Adminer：只有一个文件，无需配置。',
      phpApagado: 'Adminer 依赖 PHP：请启动 PHP 后再打开数据库。',
    },
  },
  ftp: {
    redLocalSi: '已开启：FTP 服务器运行时，同一网络中的其他设备可以连接。',
    redLocalNo: '已关闭：只有本机可以连接（127.0.0.1）。',
    porProyecto: '每个项目在“项目”中开启自己的访问。',
  },
  carga: {
    cargando: '正在加载…',
    tarde: '耗时比平常更长。您可以继续等待或取消。',
  },
  disco: {
    ocupados: (u: string, p: number) => `已用 ${u}（${p}%）`,
  },
};
