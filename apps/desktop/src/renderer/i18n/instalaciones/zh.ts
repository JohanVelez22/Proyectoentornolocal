import type { TextosInstalaciones } from './es';

export const instalacionesZh: TextosInstalaciones = {
  codigos: {
    'herramientas.instalacion_cancelada': '管理员权限已取消：未安装任何内容。',
    'ia.lmstudio_sin_cli': '找不到 LM Studio 的 lms 工具：请先打开一次 LM Studio，然后重试。',
    'ia.catalogo_sin_red': '无法读取在线目录:继续使用应用已有的目录。',
    'ia.catalogo_invalido': '在线目录的响应无效或过大:已丢弃,继续使用应用已有的目录。',
    'ia.lmstudio_descarga_fallo': 'LM Studio 无法下载该模型(代码 {codigo})。',
    'ia.explorador_nombre': '模型名称无效。',
    'ia.servidor_imagen':
      '无法连接到本地图像服务器。请确认 ComfyUI 或 Stable Diffusion WebUI 正在运行，然后重试。',
    'ia.respuesta_grande': '提供商返回的图片过大。请尝试更小的尺寸或其他提供商。',
    'ia.imagen_no_generada': '提供方没有返回任何图像。',
    'ia.sin_modelo_imagen': '该提供方没有可生成图像的模型：请选择其他提供方或安装支持图像的模型。',
    'ia.lmstudio_servidor_fallo': '无法启动 LM Studio 服务器（代码 {codigo}）。',
    'ia.lmstudio_sin_app': '在此电脑上未找到 LM Studio。',
  },
  ui: {
    winget: {
      instalar: '安装',
      actualizar: '更新',
      seEjecutara: 'WolfCore Dev 将原样执行此命令：',
      confirmar: '是，安装',
      ejecutando: (s: number) => `正在安装…（${s} 秒）。可能需要几分钟：请不要关闭 WolfCore Dev。`,
      hecho: '安装完成。',
      yaEstaba: '已经安装且是最新版本。',
      fallo: '安装没有顺利完成：请查看包含详情的通知。',
      verSalida: '查看安装程序的输出',
      sinWinget: '此电脑没有 winget（应用安装程序）：请从 Microsoft Store 安装。',
      instalado: '已安装',
      noInstalado: '未安装',
      paginaOficial: '官方页面',
    },
    progreso: {
      fases: {
        preparando: '正在准备…',
        descargando: '正在下载…',
        verificando: '正在校验下载…',
        instalando: '正在安装…',
      },
      bytes: (hecho: string, total: string) => `${hecho} / ${total}`,
      porcentaje: (n: number) => `${n} %`,
      segundos: (s: number) => `${s} s`,
      etiqueta: '安装进度',
      aviso: '可能需要几分钟：请不要关闭 WolfCore Dev。',
      desinstalar: {
        fases: {
          deteniendo: '正在停止…',
          quitando: '正在删除文件…',
          limpiando: '正在清理…',
        },
        etiqueta: '卸载进度',
        aviso: '可能需要片刻：请勿关闭 WolfCore Dev。',
      },
    },
    pwsh: {
      titulo: 'PowerShell 7',
      intro:
        '新版 PowerShell。Windows 自带 Windows PowerShell 5.1；本页的部分组件（如 CompletionPredictor）需要 PowerShell 7。',
      instalada: (v: string) => `已安装：${v}`,
      instaladaSinVersion: '已安装',
      noInstalada: '未安装',
      ultima: (v: string) => `最新发布：${v}`,
      sinUltima: '无法查询最新版本（离线）。',
      desactualizada: '有更新的版本',
      alDia: '已是最新',
      instalar: '安装 PowerShell 7',
      actualizar: '更新 PowerShell 7',
      viaWinget: '使用 winget 安装，仅限当前用户，无需管理员权限。将执行以下命令：',
      viaMsi: '此电脑没有 winget：将使用 PowerShell 官方 MSI 安装程序。步骤如下：',
      pasoDescargar: '从 github.com/PowerShell/PowerShell 的发布页下载官方 MSI。',
      pasoHuella: '用同一发布的 hashes.sha256 文件核对其 SHA-256。没有校验值就不安装。',
      pasoMsiexec:
        '以管理员权限运行 msiexec /package <MSI> /quiet /norestart（Windows 会询问一次）。',
      hecho: '完成。请打开新的终端来使用 PowerShell 7。',
      hechoMsi: (v: string) => `PowerShell ${v} 已安装。请打开新的终端来使用。`,
    },
    pasos: {
      titulo: '安装所有缺少的内容',
      ayuda:
        '请检查这些命令：确认后，WolfCore Dev 会在无需管理员权限的情况下依次执行，并显示每一项的进度。',
      boton: (n: number) => `安装缺少的内容（${n}）`,
      nada: '没有可从这里安装的缺少项。',
      confirmar: '是，执行这些命令',
      progreso: (i: number, n: number) => `第 ${i} 步，共 ${n} 步`,
      estado: {
        pendiente: '等待中',
        enCurso: '进行中…',
        ok: '完成',
        fallo: '失败',
      },
      terminado: (ok: number, n: number) => `已完成：${n} 项中安装了 ${ok} 项。`,
    },
    filtro: {
      otroSistema: (sistema: string) =>
        `此电脑不是 ${sistema}：WolfCore Dev 只会安装到它所运行的系统上。在您的 ${sistema} 电脑上，请使用上方指南中的命令。`,
      linuxSinWsl: '要从此电脑安装到 Linux，需要一个 WSL 发行版：请用 WSL 工具创建。',
    },
    lmStudio: {
      instalarAyuda: '未安装 LM Studio。将使用 winget（ElementLabs.LMStudio）仅为当前用户安装：',
      sinCli:
        'LM Studio 已安装，但尚未创建它的 lms 工具。请从这里打开它，WolfCore Dev 会自动检查。',
      iniciar: '启动服务器',
      iniciarAyuda: '仅在 127.0.0.1:1234 上启动 LM Studio 服务器（其他电脑看不到）。将执行：',
      iniciando: (s: number) => `正在启动服务器…（${s} 秒）`,
      iniciado: 'LM Studio 服务器已在 127.0.0.1:1234 上启动。',
      abrir: '打开 LM Studio',
      abriendo: '正在打开 LM Studio…',
      esperandoCli: (s: number) => `正在等待 LM Studio 准备完毕…（${s} 秒）`,
      noAparecio: 'LM Studio 尚未创建 lms 工具。请让它加载完成，然后点击“重新检查”。',
      abrirFallo: '无法打开 LM Studio。',
      listo: '完成：lms 工具现已可用。',
    },
    agentes: {
      grupoCli: '命令行（CLI）',
      grupoCliAyuda:
        '在终端中使用。npm 包用 WolfCore Dev 的 Node 安装；Antigravity CLI 用 winget 安装。',
      grupoGui: '带界面（GUI）',
      grupoGuiAyuda: '桌面应用。通过 winget 从其官方包安装，校验值会被验证。',
      sinHermes:
        'Hermes Agent 在 winget 中没有桌面应用，其安装程序是未公布校验值的脚本：WolfCore Dev 不会运行它。请按照其官方指南操作。',
    },
    locales: {
      puerto: '端口',
      guardarPuerto: '保存端口',
      puertoGuardado: (p: number) => `已保存端口 ${p}：下次启动时使用。`,
      autoIniciar: 'WolfCore Dev 启动时开启',
      ayuda: '始终只在 127.0.0.1 上（其他电脑看不到）。端口范围为 1024 到 65535，且必须空闲。',
    },
    omni: {
      instalar: '安装 OmniRoute',
      instalarAyuda:
        '使用 WolfCore Dev 的 Node 安装到其专属文件夹（不改动您的全局 npm）。之后会自动检查。',
      instalado: '已检查：OmniRoute 已安装。现在可以启动它。',
    },
  },
};
