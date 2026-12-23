import type { TextosP11c } from './es';
import { p12Zh } from '../p12/zh';

/** Refuerzos de seguridad (zh). Misma forma que `es.ts`. */
export const p11cZh: TextosP11c = {
  codigos: {
    'git.submodulos_no_confiable':
      '该仓库包含子模块，它们带有自己的配置，可能在此计算机上运行程序。此操作不会在未信任的项目中执行：如果您了解其来源，请使用“信任此项目”。',
    'bd.respaldo_peligroso':
      '该备份包含备份并不需要的指令，这些指令可以在此计算机上读写文件或运行程序（{motivo}）。未恢复任何内容。',
    'git.config_no_confiable': p12Zh.codigos['git.config_no_confiable'],
    'sitios.carpeta_no_apta':
      '该文件夹包含 Web 服务器不允许出现在路径中的字符（{caracter}）。请使用不含 $ " ; { } 的文件夹。',
    'proyectos.programa_no_encontrado':
      '在 PATH 中找不到程序“{nombre}”。请安装它，或在命令中写出完整路径。',
  },
  ui: {
    portable: {
      avisoHistorial:
        '完整的 git 历史会一并导出：所有提交过的内容，包括之后删除的内容。分享文件前，请检查旧提交中没有密钥。',
      avisoPlantillaEnv: '{archivos} 会原样导出，不加密：请确认其中只有示例值，没有真实密钥。',
    },
    confianza: {
      gitApagado: '未信任的项目：此仓库的 git 钩子和过滤器已关闭。',
      remotoApagado: '未信任的项目：WolfCore Dev 不会自行查询其远程仓库，因此这里不会显示更新。',
      confiar: '信任此项目',
      titulo: '信任此项目？',
      texto:
        '信任后，git 将运行此仓库定义的钩子和过滤器，WolfCore Dev 也可以查询其远程仓库并运行其配方。仅在您了解代码来源时才这样做。',
      hecho: '项目已标记为受信任。',
    },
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
        '关闭时，每当助手要停止服务、关闭隧道、拉取 git 更改或在您的日程中创建活动，WolfCore Dev 都会请您确认。如果您之前已开启，现在它也适用于创建活动。只有在信任已连接的助手时才开启。删除、恢复、发布和运行配方始终需要确认。',
      avisoAgenda:
        '已连接的助手可以读取您的日程，包括从 Google 日历导入的活动。只连接您信任的助手。',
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
