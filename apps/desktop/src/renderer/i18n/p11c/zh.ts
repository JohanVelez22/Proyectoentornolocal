import type { TextosP11c } from './es';

/** Refuerzos de seguridad (zh). Misma forma que `es.ts`. */
export const p11cZh: TextosP11c = {
  codigos: {
    'bd.respaldo_peligroso':
      '该备份包含备份并不需要的指令，这些指令可以在此计算机上读写文件或运行程序（{motivo}）。未恢复任何内容。',
    'git.config_no_confiable':
      '该仓库带有自己的配置（{clave}），它可以在此计算机上运行程序。如果您信任它，请在项目中勾选“我信任此仓库”。',
    'sitios.carpeta_no_apta':
      '该文件夹包含 Web 服务器不允许出现在路径中的字符（{caracter}）。请使用不含 $ " ; { } 的文件夹。',
    'proyectos.programa_no_encontrado':
      '在 PATH 中找不到程序“{nombre}”。请安装它，或在命令中写出完整路径。',
  },
  ui: {
    correo: {
      reintentar: '重试',
      reanudado: '邮件通知已恢复：下一条通知将会发送。',
    },
    respaldo: {
      incompleta: '不完整',
      tituloNube: '备份已保存，但不完整',
      tituloCopia: '最近一次备份不完整',
      intro: '并非所有请求的内容都已包含。之前的完整备份未被删除。',
      mas: '还有 {n} 项。',
      instanciaNoIncluida: '未包含 {instancia} 的数据库：该实例已停止或无响应。',
    },
    mcp: {
      copiarAyuda:
        '复制在 Claude Code 中注册服务器的命令。其中不含令牌：从 WolfCore Dev 打开智能体时，它会收到令牌。',
      tokenCambia:
        '每次服务器启动时令牌都会更换。之前打开的智能体将无法连接：请从 WolfCore Dev 重新打开或重新连接。',
      reconectar: '重新连接助手',
      regenerado: '令牌已重新生成。请从 WolfCore Dev 重新打开您的智能体。',
    },
  },
};
