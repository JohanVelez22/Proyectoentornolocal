import type { TextosR20 } from './es';

export const r20Zh: TextosR20 = {
  pin: {
    recTitulo: '恢复代码',
    recTexto:
      '请保存在这台电脑之外：写在纸上或存入密码管理器。它只显示一次，忘记当前 PIN 时可用来创建新的 PIN。',
    recGuardado: '我已保存',
    recHay: '您已有保存的恢复代码。',
    recFalta: '您还没有恢复代码。',
    recCrear: '创建新代码',
    recCrearTexto: '之前的代码将失效。请输入当前 PIN。',
    olvidoAyuda: '只能在这台电脑上重置，并且需要证明是您本人。您的聊天会收到通知。',
    como: '如何证明是您本人',
    porCodigo: '恢复代码',
    porCorreo: '邮件验证码',
    porEspera: '等待 24 小时',
    esperaTexto:
      '如果既没有代码也没有邮箱，可以申请等待 24 小时。您的聊天会收到通知，如果是别人申请的，可以在聊天中用 /cancelar_espera 取消。等待结束后即可创建新的 PIN；远程操作会被关闭。',
    esperaPedir: '开始等待',
    esperaCancelar: '取消等待',
    esperaHasta: '从 {fecha} 起可以创建新的 PIN。',
    esperaLista: '等待已结束：现在可以创建新的 PIN。',
    correoPin: '请输入当前 PIN 以绑定邮箱。',
    correoCuales:
      '验证码可以发送到任何邮箱，包括 Outlook 或 Hotmail。发送可使用 Gmail 加应用专用密码；微软已不再允许用密码通过 Outlook 或 Hotmail 发送。',
    quitarCorreoTexto: '如果忘记 PIN，只能使用恢复代码或等待 24 小时来重置。',
    sinProveedorGuia:
      '为了把验证码发给您，应用需要一个能发送邮件的账号。最简单的是您的 Gmail：一分钟即可设置。验证码可以发到任何邮箱，包括 Outlook 或 Hotmail。',
    configurarGmail: '用 Gmail 设置',
  },
  gmail: {
    titulo: '如何用您的 Gmail 发送',
    paso1: '如果还没有开启，请为您的 Google 账号开启两步验证。',
    paso2: '创建一个应用专用密码（16 个字母）。它不是您的账号密码，可随时删除。',
    paso3: '在下方用户处填写您的 Gmail 地址并粘贴该应用专用密码。发件人会自动填写。',
    boton: '创建应用专用密码',
  },
  comandos: {
    proyectos: '您的项目及其运行状态',
    cancelar_espera: '停止重置 PIN 的 24 小时等待',
    git: '分支、未提交的更改和最近的提交',
    captura: '这台电脑的屏幕截图',
    tunel: '打开或关闭项目的公开链接',
    compartidas: '这些命令、权限和 PIN 同样适用于 WhatsApp。',
  },
  wa: {
    resumen:
      '通过 WhatsApp 接收通知并与您的电脑对话。有两种方式：用二维码关联的 WAHA，以及 Meta 官方方式。',
    titulo: '通过 WhatsApp 对话',
    texto:
      '可以询问与 Telegram 相同的内容：服务状态、项目、截图、公开链接、Git 更改以及向 Zen-Pas 提问，也支持语音消息。使用相同的 PIN 和权限。',
    permisos: '权限和 PIN',
    via: '连接方式',
    viaWaha: '二维码（WAHA）',
    viaMeta: 'Meta 官方',
    wahaTexto:
      '免费，无需 Meta 账号。WAHA 是开源软件，在这台电脑的 Docker 或 Podman 容器中运行，像 WhatsApp Web 一样关联。',
    wahaRiesgo:
      'WAHA 不是 Meta 的官方方式:WhatsApp 可能会封停该号码。借助应用的防护措施,风险很低:只回复您的号码,从不主动发消息或发给其他人,不群发,并以真人节奏回复(标为已读、显示“正在输入…”、回复之间留出间隔)。最稳妥的做法是关联第二个号码。',
    metaTexto:
      '不会给您的号码带来风险。需要完成下方通知助手的第 1 步和第 2 步，以及 App Secret。Meta 只允许在您最后一条消息后的 24 小时内回复。',
    telefono: '您的 WhatsApp 号码',
    telefonoAyuda: '包含国家代码（例如 57 300 123 4567）。应用只回复这个号码。',
    motor: '容器使用',
    tunel: '公开链接使用',
    encender: '开启',
    apagar: '关闭',
    encenderTitulo: '要开启 WhatsApp 对话吗？',
    encenderBaja: '将下载 WAHA（约 {mb} MB，仅首次）并在这台电脑上启动。',
    encenderWaha: '将在这台电脑上启动 WAHA。',
    encenderMeta: '将打开一个公开链接，只接受由 Meta 签名的消息。',
    fases: {
      apagado: '已关闭',
      descargando: '正在下载 WAHA…',
      arrancando: '正在启动…',
      qr: '等待您扫描二维码',
      telefono: '请在手机上确认关联',
      conectado: '已连接',
      tunel: '正在打开链接…',
      registrando: '正在将地址发送给 Meta…',
      error: '无法连接',
    },
    qrTexto:
      '在手机上打开 WhatsApp › 已关联的设备 › 关联设备，然后扫描此二维码。它每隔几秒会变化。',
    qrAlt: '用于关联 WhatsApp 的二维码',
    otroQr: '生成新的二维码',
    vinculadoOtro: '已关联：+{numero}。请从您的 WhatsApp 向它发送 /ayuda。',
    vinculadoPropio: '已关联您自己的号码：请在与自己的聊天中发送 /ayuda。',
    listoMeta: '请向您 Meta 账号的号码发送 /ayuda。',
    secreto: 'Meta 的 App Secret',
    secretoAyuda:
      '在您的 Meta 应用中：设置 › 基本 › App Secret（应用密钥）。用于核实每条消息都来自 Meta。会加密保存。',
    secretoHay: 'App Secret 已保存。',
    webhookTexto:
      '仅首次需要：在 Meta 中打开 WhatsApp › 配置，粘贴这两项内容，点击“验证并保存”，然后启用“messages”字段。',
    url: '回调网址',
    verificacion: '验证口令',
    webhookBien: 'Meta 已开始投递消息。',
    avisos: '同时将应用的通知发送到此聊天',
    desvincular: '取消关联',
    desvincularTitulo: '要取消关联 WhatsApp 吗？',
    desvincularTexto: '会话将关闭，此对话保存在这台电脑上的内容将被删除。',
  },
  salir: {
    detalle: '如果保持运行，关闭应用后您的项目仍可正常工作。',
  },
  aislado: {
    titulo: '隔离环境',
    texto:
      '在一次性容器中打开控制台：只能以只读方式查看项目文件夹，没有网络连接，退出后即删除。请将此命令粘贴到终端。',
    nota: '它与系统共用内核，隔离程度低于虚拟机。对于不信任的程序，请使用“工具 › 虚拟机”。',
    requiere: '需要 Docker 或 Podman。',
  },
  codigos: {
    'telegram.prueba_requerida': '要创建新的 PIN，需要恢复代码、邮件验证码，或等待满 24 小时。',
    'telegram.recuperacion_incorrecta': '恢复代码不正确。请检查每个字母和数字。',
    'whatsapp.waha_fallo':
      'WAHA 没有响应或无法关联。请确认 Docker 或 Podman 正在运行，然后点击“开启”。',
    'whatsapp.waha_puerto': '没有可供 WAHA 使用的空闲端口。请关闭某个程序后重试。',
    'whatsapp.secreto_invalido': 'App Secret 无效：应为 32 个字符，由数字和 a 到 f 的字母组成。',
    'whatsapp.webhook_rechazado': 'Meta 未接受该地址。请检查 App Secret 和令牌权限，然后重新开启。',
  },
};
