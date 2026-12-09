import type { TextosQ5b } from './es';

/** Ronda Q5b (zh): Agregar un servicio, phpMyAdmin e IA › Local. Misma forma que `es.ts`. */
export const q5bZh: TextosQ5b = {
  agregar: {
    titulo: '添加服务',
    descripcion: '这里列出尚未安装的服务。选择一个版本，然后点击“安装”。',
    otraVersion: '想要其他版本或更换版本？',
    irVersiones: '前往“版本”',
    todoInstalado: '所有可用的服务都已安装。',
    paraQue: {
      nginx: '在浏览器中显示您的网站，是推荐的 Web 服务器。',
      php: '运行用 PHP 编写的项目，例如 Laravel 或 WordPress。',
      apache: '另一种 Web 服务器；项目使用 .htaccess 文件时很有用。',
      mysql: '保存项目的数据；与 PHP 搭配最常用的数据库。',
      mariadb: 'MySQL 的自由替代品，适用于几乎相同的项目。',
      postgresql: '功能强大的数据库，常与 Laravel、Django 和 Node 搭配使用。',
      redis: '用于缓存、会话和任务队列的高速内存。',
      mongodb: '文档型数据库，适合保存类似 JSON 数据的项目。',
      mongosh: '用于查询和管理 MongoDB 的终端。',
      mailpit: '接收项目发出的邮件而不真正发送。推荐。',
      smtp4dev: '项目邮件的测试收件箱，带独立窗口。',
      inbucket: '项目邮件的测试收件箱，在浏览器中使用。',
      papercut: '项目邮件的测试收件箱，适用于 Windows。',
      ollama: '在您的电脑上运行 AI 模型，无需联网或账号。',
      meilisearch: '项目的快速搜索引擎（例如配合 Laravel Scout）。',
      cloudflared: '为项目提供临时公网地址，方便展示给他人。',
      ngrok: '同样的功能，使用您的 ngrok 账号：公网地址用于测试或分享。',
    },
  },
  pma: {
    abrir: '打开 phpMyAdmin',
    encenderMotor: '请先启动 MySQL 或 MariaDB，才能打开 phpMyAdmin。',
    sinProyectos: '还没有项目使用 MySQL 或 MariaDB 数据库。',
  },
  iaLocal: {
    cualUso: '该用哪一个？',
    cualUsoOllama: 'Ollama 最简单：在后台运行，推荐入门使用。',
    cualUsoLmStudio: 'LM Studio 是带独立窗口的应用，使用来自 Hugging Face 的 GGUF 模型。',
    motores: '本地 AI 引擎',
    estados: { encendido: '已开启', apagado: '已关闭', noInstalado: '未安装' },
    irAOllama: '前往 AI › 本地 › Ollama',
    irALmStudio: '前往 AI › 本地 › LM Studio',
  },
};
