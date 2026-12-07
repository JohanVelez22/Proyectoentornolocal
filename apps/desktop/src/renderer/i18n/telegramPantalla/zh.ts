import type { TextosTelegramPantalla } from './es';

/** Pantalla Telegram (P9a) en zh. Misma forma que `es.ts`. */
export const telegramPantallaZh: TextosTelegramPantalla = {
  descripcion:
    '您的 Telegram 机器人：连接、对话、回答所用的模型和事件。这一部分只回答问题，不会从聊天中执行任何操作。',
  etiquetaPestanas: 'Telegram 分区',
  pestanas: {
    conexion: '连接',
    conversacion: '对话',
    modelo: '模型',
    eventos: '事件',
  },
  proximamente: '即将推出',
  proximos: {
    comandos: '命令和权限',
    comandosAyuda: '选择机器人接受哪些命令以及谁可以使用。',
    seguridad: '安全（PIN）',
    seguridadAyuda: '在聊天中执行任何操作之前要求输入 PIN。',
  },
  tarjetaAjustes: {
    texto:
      'Telegram 有自己的页面：连接、对话、回答所用的模型和事件。',
    abrir: '打开 Telegram',
  },
  modelo: {
    titulo: '回答所用的模型',
    ayuda:
      '聊天中的自由文本由 Zen-Pas 使用您在此选择的模型回答：可以是本机的模型，也可以是在 AI 中配置的任何提供商。',
    responde: '使用：{modelo}',
    sinModelo:
      '目前没有可用的模型：机器人会在聊天中说明无法回答。',
    nube: 'Telegram 聊天消息将发送给 {proveedor}。',
    nubeAyuda:
      '机器人第一次会在聊天中提醒您，并等待您回复“是”。密钥防护保持开启：包含密钥的消息不会发出。',
    ultima: '上次回答：{modelo}，{segundos} 秒。',
    lentaTitulo: '本地模型回答较慢',
    lenta:
      '上次回答用了 {segundos} 秒。可以试试更轻量的本地模型或云端模型（此时聊天文本会离开您的电脑）。',
    irIa: '在 AI 中查看模型',
    escribiendo: '模型思考时，聊天会显示“正在输入…”。',
  },
  conversacion: {
    titulo: '对话',
    ayuda:
      '已关联聊天收到和发送的内容，不含令牌和密钥。仅保存在本机。',
    verComoChat: '以聊天形式查看',
    mensajeRecibido: '收到消息的时间 {hora}',
    mensajeEnviado: '发送消息的时间 {hora}',
    sistema: '系统',
  },
  eventos: {
    titulo: '事件',
    ayuda:
      '机器人的每条消息、命令和回复，含 id、聊天、结果和耗时。绝不包含令牌或密钥。',
    tope: '保留最近 {n} 条事件。',
    vacio: '还没有事件。',
    columnas: {
      id: 'Id',
      hora: '时间',
      chat: '聊天',
      usuario: '用户',
      tipo: '类型',
      resumen: '摘要',
      resultado: '结果',
      duracion: '耗时',
    },
    tipos: { mensaje: '消息', comando: '命令', respuesta: '回复' },
    resultados: {
      ok: '成功',
      error: '错误',
      ignorado: '已忽略',
      limitado: '限流',
      pendiente: '进行中',
    },
    exportar: '导出 CSV',
    exportado: 'CSV 已保存。',
    verEnRegistros: '在日志中查看',
    borrar: '清除事件',
    borrarTitulo: '清除 Telegram 事件？',
    borrarTexto: '将清除本机上的事件列表，Telegram 中不会有任何变化。',
    errorExportar: '无法导出 CSV',
  },
};

