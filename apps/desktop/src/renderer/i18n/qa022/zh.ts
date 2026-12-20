import { r21Zh } from '../r21/zh';
import type { TextosQa022 } from './es';

/** Ronda de QA 0.2.2 (zh). Misma forma que `es.ts`. */
export const qa022Zh: TextosQa022 = {
  soltar: {
    enHerramienta: '松开即可在「{nombre}」中使用',
    noAdmite: '「{nombre}」不支持拖放文件。请使用其按钮选择文件。',
  },
  vozATexto: {
    cargando: '正在检查已安装的程序和模型…',
    falloEstado: '无法检查已安装的内容。',
  },
  listaComas: {
    escaparSinComillas: '仅当结果带引号时生效。请在引号下拉列表中选择。',
  },
  palabrasClave: {
    editorPdf: '合并 拆分 分割 旋转 签名 签字 批注 标注 高亮 页面',
    conversor: '转换 导出 合并 拆分 旋转 word excel 文档 表格',
    captura: '录制 录屏 屏幕 视频 截图 截屏 裁剪',
    cripto: '加密 编码 解码 摘要 哈希 标识符 令牌',
    infoArchivo: '校验 校验和 验证 大小 类型 属性 哈希',
    contrasenas: '生成 密码 安全 强度 随机',
    miRed: '网络 网速 设备 电脑 连接 路由器',
    puertos: '端口 占用 进程 结束 关闭 杀死 监听',
    imagenes: '图片 照片 调整大小 缩放 压缩 转换 图标 favicon 矢量化 增强',
    comprimir: '压缩 打包 减小 优化',
    descomprimir: '解压 提取 解包 打开 压缩包',
    vozATexto: '转写 转录 听写 音频 录音 字幕',
    textoAVoz: '朗读 配音 说话 语音 音频',
    imagenATexto: '识别 文字 扫描 提取 读取 照片 文档',
    buscar: '搜索 查找 替换 文本 文件',
    diff: '比较 差异 变更 版本',
    qr: '二维码 生成 链接 扫描 手机',
    entorno: '环境变量 路径 已安装版本',
    limpiezaDisco: '释放空间 删除 临时文件 垃圾 缓存',
    usoDisco: '空间 占用 大文件夹',
    tiempo: '日期 时间 时间戳 转换 时区',
    agenda: '日历 事件 提醒 约会 会议 任务',
    terminalRemota: '服务器 连接 远程 控制台',
    compartir: '共享 分享 发送 公开链接 传输 文件',
    editor: '编辑 打开 文件 文本 代码',
    grabadorTerminal: r21Zh.terminal.claves,
    grabadorVoz: r21Zh.voz.claves,
  },
  servicios: {
    integrado: 'WolfCore Dev 内置',
    nadaEncendido: '没有正在运行的服务或隧道。',
  },
  fortaleza: {
    porQue: '原因',
    comoMejorar: '如何改进',
    tiempo: '若包含它的数据库泄露，估计破解所需时间：{tiempo}。',
    menosDeUnSegundo: '不到一秒',
    siglos: '数百年',
  },
  analizadorUrl: {
    dominioReal: '真实域名',
    avisoImitacion: '注意：真实域名是 {dominio}，但它似乎在冒充 {marca}。',
    motivos: {
      marcaEnSubdominio: '品牌名称放在前面，作为另一个域名的子域名。',
      cifrasPorLetras: '用数字代替字母（1 代替 l，0 代替 o……）。',
      marcaEnOtroDominio: '该域名把品牌和其他词混在一起，并非官方域名。',
    },
    avisoTld: '该域名以 .{tld} 结尾，这种后缀常见于欺骗性链接。请确认它确实是所声称的网站。',
  },
  descomprimir: {
    archivos: {
      one: '{n} 个文件',
      few: '{n} 个文件',
      many: '{n} 个文件',
      other: '{n} 个文件',
    },
    carpetas: {
      one: '{n} 个文件夹',
      few: '{n} 个文件夹',
      many: '{n} 个文件夹',
      other: '{n} 个文件夹',
    },
    resumen: '{archivos}，{carpetas}',
    cancelado: '已取消。已解压的内容保留在 {ruta}（{archivos}，{bytes}）。',
    listo: '已解压到 {ruta}：{archivos}（{bytes}）。',
  },
  inicio: {
    ningunServicio: '未安装任何服务 · 安装一个',
  },
  areaJuego: {
    cargarEjemplo: '加载示例',
    elijaUno: '请选择…',
    instaleRuntime: '请在“服务 › 版本”中安装 {lenguaje} 后再运行。',
  },
  websocket: {
    noConecta: '无法连接。请检查地址、端口以及服务器是否已启动（代码 {codigo}）。',
    perdida: '连接在未正常关闭的情况下中断。请检查服务器是否仍在运行（代码 {codigo}）。',
  },
  cripto: {
    ayudaHash:
      '哈希是文本的指纹：同一文本总是得到相同结果，且无法由它还原文本。可用来检查文件或数据是否被改动。',
    ayudaBcrypt:
      'bcrypt 是用于保存密码的哈希：故意很慢，且每次结果不同。成本决定耗时（通常为 10–12）。',
    ayudaCodificar: 'Base64 和 URL 编码只改变文本的写法，并不保护它：任何人都能还原。',
    ayudaGenerar: '用于数据库和测试的唯一标识符（UUID），以及快速生成的随机密码。',
    ayudaJwt: 'JWT 是许多 API 使用的签名凭证。这里只读取其内容，不校验签名。',
    masContrasenas: '需要检测强度或更多选项？',
    abrirContrasenas: '打开“密码”',
  },
  ocr: {
    sinImagen: '请先选择、粘贴或拖入一张图片。',
    sinIdiomaElegido: '请至少勾选一种识别语言。',
    masIdiomas: '更多语言…',
  },
  idioma: {
    parcialDetalle: '约已翻译 {porcentaje}；缺少的部分以英文显示。',
  },
  versiones: {
    finProximo: '支持将于{cuando}结束',
    noRecomendada: '该系列即将停止安全补丁：不建议用于新项目。',
  },
  agentes: {
    detalles: '详细信息',
    programa: '程序',
    configuracion: '配置文件',
  },
  diff: {
    marcadorOriginal: '在此粘贴原始文本…',
    marcadorModificado: '在此粘贴修改后的版本…',
  },
  clienteHttp: {
    escribaUrl: '请输入 URL 以发送请求。',
  },
};
