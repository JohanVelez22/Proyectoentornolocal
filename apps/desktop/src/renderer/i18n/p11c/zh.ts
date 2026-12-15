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
      sinPreguntar: '无需询问即允许',
      sinPreguntarAyuda:
        '关闭时，每当助手要停止服务、关闭隧道或拉取 git 更改，WolfCore Dev 都会请您确认。仅在信任已连接的助手时才开启。删除、还原、发布和运行配方始终需要确认。',
      campoServicio: '服务',
      notaModo:
        '默认情况下，每个助手通过“wolf mcp”连接：其文件只包含启动命令，不含令牌，WolfCore Dev 重启后连接仍然有效。通过 HTTP 连接的助手只有从 WolfCore Dev（AI › 代理）打开时才能工作。',
      antiguo: '通过 HTTP 连接：WolfCore Dev 每次重启后都会失效。',
      cambiarPuente: '切换到 wolf mcp',
      conectarHttp: '通过 HTTP 连接',
      copiarAyudaPuente:
        '复制通过“wolf mcp”在 Claude Code 中注册服务器的命令：不含令牌，WolfCore Dev 重启后仍然有效。其中包含 HTTP 备选方式：其命令适用于 PowerShell 和 bash；在 cmd 中请使用 JSON 块。',
      tokenCambiaPuente:
        '令牌在服务器每次启动时都会更改。通过“wolf mcp”连接的助手不受影响；通过 HTTP 连接的助手将无法连接：请在“连接助手”中切换。',
      reconectar: '重新连接助手',
      regenerado: '令牌已重新生成。请从 WolfCore Dev 重新打开您的智能体。',
    },
  },
};
