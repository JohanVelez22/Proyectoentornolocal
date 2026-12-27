import type { TextosR28 } from './es';

export const r28Zh: TextosR28 = {
  wireguard: {
    titulo: 'WireGuard（VPN）',
    intro:
      '创建或导入 WireGuard 隧道，并将其作为 Windows 服务启用。用于加密连接到你的服务器或专用网络。',
    privadaNunca: '私钥在你的电脑上生成，永不离开本机：不会显示，也不会发送到此界面。',
    guiaTitulo: 'WireGuard 在这里如何工作',
    guia1: 'WireGuard 是一种现代 VPN：它通过加密隧道把你的电脑连接到另一端（服务器或网络）。',
    guia2:
      '创建隧道时，WolfCore Dev 会在你的电脑上生成密钥对。私钥受保护保存且不显示；请复制公钥并交给服务器。',
    guia3:
      '导入 `.conf` 时会保存一份清理后的副本。如果文件包含系统命令（PostUp/PreUp/PostDown/PreDown），会向你显示，但出于安全不会执行。',
    guia4: '启用隧道会将其安装为 Windows 服务，并需要管理员权限。会先确认名称和目标（Endpoint）。',
    guia5: 'WireGuard 程序必须安装在电脑上（来自官方网站）。WolfCore Dev 使用前会检查其签名。',
    necesitaInstalar: '要启用隧道，电脑上需要安装 WireGuard 程序。',
    enlaceDescarga: '下载 WireGuard（官方网站）',

    tusTuneles: '你的隧道',
    sinTuneles: '还没有隧道。创建一个或导入 `.conf` 文件。',
    estadoActivo: '已启用',
    estadoInactivo: '已停用',
    estadoAusente: '未安装',
    activar: '启用',
    desactivar: '停用',
    verDetalle: '查看详情',

    crearTitulo: '创建隧道',
    importarTitulo: '导入 .conf',

    nombre: '隧道名称',
    nombreEjemplo: '家、办公室……',
    nombreAyuda: '字母、数字以及「-」「_」「.」（最多 32 个）。将作为 Windows 服务名称。',
    direcciones: '地址（Address）',
    direccionesAyuda: 'VPN 内的 IP，例如 10.0.0.2/32。多个用逗号分隔。',
    dns: 'DNS（可选）',
    dnsAyuda: 'VPN 的 DNS 服务器，例如 1.1.1.1。多个用逗号分隔。',
    listenPort: '监听端口（可选）',
    peerTitulo: '对端（Peer）',
    clavePublicaPeer: '服务器的公钥',
    endpoint: 'Endpoint（主机:端口）',
    endpointAyuda: '服务器的公网地址，例如 vpn.example.com:51820。',
    allowedIPs: '允许的 IP（AllowedIPs）',
    allowedIpsAyuda: '哪些流量走 VPN。0.0.0.0/0, ::/0 表示全部。',
    presharedKey: '预共享密钥（可选）',
    crear: '创建隧道',
    creado: '隧道已创建。请将此公钥交给服务器以完成连接：',
    copiarPublica: '复制公钥',
    privadaGuardada: '私钥已在你的电脑上受保护地保存；任何时候都不会显示。',
    listo: '完成',

    pegar: '在此粘贴 `.conf` 文件的内容',
    revisar: '检查',
    revisionTitulo: '将导入以下内容：',
    comandosAviso: '文件包含系统命令（PostUp/PreUp/PostDown/PreDown）。出于安全不会执行：',
    importarGuardar: '导入并保存',
    importado: '隧道已导入。',

    detalleTitulo: '隧道详情',
    clavePublica: '公钥',
    clavePrivada: '私钥（已隐藏）',

    borrarConfirma: '将删除已保存的隧道。这不会停用已启用的隧道；如有需要请先停用。',

    activarTitulo: '启用隧道',
    activarTexto: (nombre: string, endpoint: string): string =>
      `将启用「${nombre}」并连接到 ${endpoint}。Windows 将请求管理员权限。`,
    activarSinEndpoint: (nombre: string): string =>
      `将启用「${nombre}」。Windows 将请求管理员权限。`,
    activarOk: '启用',
    activado: '隧道已启用。',
    desactivado: '隧道已停用。',
    errorActivar: '无法启用隧道。',
    errorDesactivar: '无法停用隧道。',
    noCopiado: '无法复制。',
  },
  codigos: {
    'archivos.ruta_invalida': 'That path is not valid.',
    'archivos.nombre_invalido':
      'That name is not valid: do not use folder separators or special characters.',
    'archivos.no_existe': 'That is no longer here: read the folder again.',
    'archivos.no_carpeta': 'That is not a folder.',
    'archivos.sin_permiso': 'You do not have permission for that.',
    'archivos.disco_lleno': 'There is no space left on the disk.',
    'archivos.fallo': 'The file operation could not be completed.',
    'archivos.ya_existe': 'There is already something named «{nombre}».',
    'archivos.sin_confirmar': 'The deletion needs to be confirmed.',
    'archivos.no_borrado': 'It could not be sent to the Recycle Bin.',
    'red.ruta_invalida': 'That network path is not valid.',
    'red.nombre_invalido': 'That name is not valid.',
    'red.sin_acceso':
      'Windows does not have access to that share yet. Use «Connect with Windows» to sign in.',
    'red.no_encontrado': 'That network share was not found.',
    'red.no_carpeta': 'That is not a folder.',
    'red.fallo': 'The network share could not be read.',
    'red.ya_existe': 'There is already something named «{nombre}».',
    'red.no_agregado': 'That network share isn’t on the list. Add it first.',
    'wireguard.ya_existe': 'There is already a tunnel named «{nombre}».',
    'wireguard.sin_confirmacion': 'The action needs to be confirmed.',
    'wireguard.no_borrado': 'The tunnel could not be sent to the Recycle Bin.',
  },
  ficha: {
    nombre: 'WireGuard（VPN）',
    descripcion: '创建或导入 WireGuard 隧道，并作为 Windows 服务启用。',
  },
};
