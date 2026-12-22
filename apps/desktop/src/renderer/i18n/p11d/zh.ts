import type { TextosP11d } from './es';

/** P11 (zh). Misma forma que `es.ts`. */
export const p11dZh: TextosP11d = {
  git: {
    pestana: '动态',
    boton: (n: number): string => `动态 (${n})`,
    botonAyuda: '远程仓库的新提交；连接 GitHub 后，还会显示新的议题、拉取请求和评论。',
    descripcion: '此项目远程仓库的新内容。在您点击“拉取更改”之前，您的文件夹不会有任何变化。',
    commitsTitulo: (rama: string): string => `${rama} 上的新提交`,
    commitsNinguno: '远程仓库没有新提交。',
    sinRevisar: '尚未查询此项目的远程仓库。点击“刷新”立即查看。',
    sinRemoto: '此分支没有跟踪任何远程分支：没有可拉取的内容。',
    errorRemoto:
      '无法查询远程仓库。请检查网络连接以及 Git 是否有权访问该仓库（可在终端中尝试“git fetch”），然后点击“刷新”。',
    yMas: (n: number): string => `……还有 ${n} 个。`,
    traer: '拉取更改',
    consultado: (fecha: string): string => `查询时间：${fecha}`,
    actualizar: '刷新',
    githubTitulo: '在 GitHub 上',
    githubNinguna: '没有新的议题、拉取请求或评论。',
    githubSinSesion: '连接您的 GitHub 账户，即可在此查看该仓库的新议题、拉取请求和评论。',
    githubError: '无法查询 GitHub。请检查网络连接以及您的账户是否有权访问此仓库，然后点击“刷新”。',
    githubLimite: 'GitHub 要求稍后再查询。当前显示的是上次看到的内容，请稍后重试。',
    githubNota: '只读：“标记为已读”仅保存在这台电脑上，不会写入 GitHub。',
    tipoIssue: '议题',
    tipoPr: '拉取请求',
    tipoComentario: '评论',
    abrir: '打开',
    marcarLeido: '标记为已读',
    marcarTodo: '全部标记为已读',
    nuevo: '新',
    errorAccion: '无法完成该操作',
    ajustesIndice: '历史、Git 和邮件',
  },
  remoto: {
    secciones: {
      etiqueta: 'WhatsApp 版块',
      compartido: '这些设置由 Telegram 和 WhatsApp 共用：在此所做的更改对两者都生效。',
      borrarEventosTitulo: '删除 WhatsApp 事件？',
      borrarEventosTexto: '将删除本机上的事件列表。WhatsApp 中不会有任何变化。',
      errorBorrar: '无法删除',
    },
    canalEtiqueta: '远程控制渠道',
    telegramResumen:
      '免费。需要一个 Telegram 账户，并用 @BotFather 创建机器人（约两分钟）。可用于接收通知，也可在聊天中下达命令。',
    necesitaTitulo: '需要什么',
    necesita1: '一个 Meta 开发者账户和一个带 WhatsApp 产品的应用。创建它们是免费的。',
    necesita2:
      '一个企业号码。Meta 提供免费的测试号码，只能向您授权的号码发送（最多五个）。长期使用请注册一个未在 WhatsApp 应用中使用的自有号码。',
    necesita3: '一个永久访问令牌和一个经 Meta 批准的消息模板。',
    cuestaTitulo: '费用',
    cuesta1: 'Meta 按接收号码所在国家对每条送达的消息收费。启用通知前请查看现行费率。',
    cuesta2:
      'WolfCore Dev 不收取任何费用，也不经过中间方：消息从您的电脑直接发往 Meta。为避免多花钱，每小时最多发送十条通知。',
    verTarifas: '查看 Meta 费率',
    asistenteTitulo: '配置 WhatsApp 通知',
    p1Titulo: '在 Meta 创建应用并复制其标识符',
    p1Texto:
      '在 Meta for Developers 中创建应用并添加 WhatsApp 产品。在“API 设置”中可以看到电话号码编号和 WhatsApp Business 账户编号：把它们复制到这里（仅数字；不是电话号码）。',
    abrirMeta: '打开 Meta for Developers',
    idNumero: '电话号码编号',
    idCuenta: 'WhatsApp Business 账户编号',
    p2Titulo: '粘贴访问令牌',
    p2Texto:
      '面板中的临时令牌几小时后就会过期。要持续发送通知，请在商务设置中创建系统用户，并生成具有 whatsapp_business_messaging 和 whatsapp_business_management 权限的永久令牌。',
    token: '访问令牌',
    tokenGuardado: (final: string): string =>
      `令牌已保存（以 ${final} 结尾）。它加密保存在这台电脑上。`,
    guardarComprobar: '保存并检查',
    numeroVerificado: (telefono: string, nombre: string): string =>
      `Meta 已识别：${telefono} · ${nombre}`,
    borrarToken: '删除令牌',
    borrarTokenTexto: '要从这台电脑删除 WhatsApp 令牌吗？WhatsApp 通知将被关闭。',
    p3Titulo: '填写您的 WhatsApp 号码',
    p3Texto:
      '这是接收通知的号码，需带国家代码（例如 57 300 123 4567）。如果使用 Meta 的测试号码，请先在 API 面板中把您的号码加入收件人列表。',
    destino: '接收通知的号码',
    p4Titulo: '发送测试消息',
    p4Texto:
      '将发送 Meta 为每个账户创建的“hello_world”模板。如果收到，说明令牌、标识符和您的号码都正确。',
    probar: '发送测试消息',
    probarTitulo: '要发送测试消息吗？',
    probarTexto: (numero: string): string =>
      `将向 ${numero} 发送一条真实的 WhatsApp 消息。Meta 可能按其费率收费。`,
    enviado: '消息已发送。请查看您的 WhatsApp。',
    p5Titulo: '创建通知模板',
    p5Texto:
      'Meta 只允许用已批准的模板发送通知（自由消息仅在您向该号码发消息后的 24 小时内有效）。请在 WhatsApp 管理工具 › 消息模板中创建此模板，类别选“实用”。审核通常只需几分钟，最长一天。',
    plantillaNombre: '模板名称',
    plantillaIdioma: '语言代码（es、zh_CN、en_US…）',
    plantillaCuerpoTitulo: '模板正文（原样复制）',
    plantillaCuerpo: 'WolfCore Dev 通知：{{1}}。详情：{{2}}。由您的电脑发送。',
    plantillaEjemplos: '变量示例：{{1}}“服务已停止”和 {{2}}“Nginx 已停止”。',
    comprobarPlantilla: '保存并检查模板',
    probarPlantilla: '用此模板测试',
    estadoAprobada: '已获 Meta 批准。',
    estadoPendiente: '审核中：几分钟后再检查。',
    estadoRechazada: 'Meta 拒绝或暂停了它：请在 WhatsApp 管理工具中查看原因，修改后再检查。',
    estadoOtroIdioma: '模板存在，但语言代码不同：请在此填写创建时选择的代码。',
    estadoNoExiste: '此账户中没有该名称的模板：请用完全相同的名称创建后再检查。',
    ejemploTitulo: '测试消息',
    ejemploCuerpo: '如果您看到这条消息，说明 WhatsApp 通知可用',
    p6Titulo: '启用通知并选择类型',
    p6Texto: '每条勾选的通知都用您的模板发送：同一来源每分钟最多一条，每小时最多十条。',
    activar: '通过 WhatsApp 发送通知',
    ultimoBien: (fecha: string): string => `上次发送：${fecha}。Meta 已接受。`,
    ultimoMal: (fecha: string, motivo: string): string => `上次发送：${fecha}。失败：${motivo}`,
    omitidos: (n: number): string => `因频率限制有 ${n} 条通知未发送。`,
    desvincular: '移除 WhatsApp',
    desvincularTexto: '要从这台电脑删除令牌和全部 WhatsApp 配置吗？Meta 那边不会有任何变化。',
  },
  ia: {
    avisoGratis:
      '免费额度有限制且经常变化，部分提供商会用您发送的内容改进其模型。请勿通过免费额度发送密钥、个人数据或私有代码。请始终使用您自己的密钥：分发他人密钥的服务不可信，这里也不提供。',
    entrena: '其免费额度可能会用您发送的内容改进模型。',
    freeTexto:
      '开源程序（FreeLLMAPI），安装在您的电脑上，把多家提供商的免费额度汇集到一个地址。您添加自己的密钥；不使用任何其他人的密钥。密钥处请粘贴该程序显示的统一密钥。',
    freeAviso:
      '适合个人试用：每家提供商仍有各自的限制和数据使用条款。它必须在您的电脑上运行才能响应。',
    freeRepositorio: '查看仓库和安装方法',
    enSuEquipo: '在您的电脑上',
  },
  codigos: {
    'whatsapp.argumento_invalido': '数据无效：{campo}。请检查后重试。',
    'whatsapp.token_invalido': '这段文字不像 Meta 访问令牌。请从应用面板完整复制，不要带空格。',
    'whatsapp.token_rechazado':
      'Meta 拒绝了令牌：它已过期或被撤销。请生成新的令牌（最好是系统用户的永久令牌）并粘贴到第 2 步。',
    'whatsapp.sin_permiso':
      '令牌没有此号码的权限。请授予 whatsapp_business_messaging 和 whatsapp_business_management 权限，并把 WhatsApp 账户分配给系统用户。',
    'whatsapp.destino_no_permitido':
      'Meta 不允许向该号码发送。使用测试号码时，请先在 API 面板中把它加入收件人列表。',
    'whatsapp.plantilla':
      'Meta 不接受该模板：该名称和语言的模板不存在、未获批准或变量不匹配。请在第 5 步检查。',
    'whatsapp.limite': 'Meta 暂时限制了发送。请等待几分钟后再试。',
    'whatsapp.no_entregable': '消息无法送达。请确认该号码有 WhatsApp 并带有国家代码。',
    'whatsapp.pago': 'Meta 要求 WhatsApp Business 账户有有效的付款方式。请在商务设置中添加。',
    'whatsapp.dato_rechazado': 'Meta 拒绝了某项数据。请检查第 1 步的标识符和目标号码。',
    'whatsapp.fallo': 'Meta 返回了错误（代码 {estado}）。请稍后重试。',
    'whatsapp.sin_red': '无法连接到 Meta。请检查您的互联网连接后重试。',
    'whatsapp.sin_confirmar': '请先在对话框中确认操作再继续。',
    'whatsapp.incompleto': '配置不完整：请完成向导前面的步骤（标识符、令牌和目标号码）。',
  },
};
