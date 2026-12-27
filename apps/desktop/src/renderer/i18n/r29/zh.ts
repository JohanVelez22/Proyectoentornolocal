/** Textos de «Optimizar Windows» (R29) en chino simplificado. */
import type { TextosR29 } from './es';

export const r29Zh: TextosR29 = {
  optimizar: {
    titulo: '优化 Windows',
    intro:
      '面向开发用电脑的可撤销设置，让 Windows 更轻快、更注重隐私。应用任何更改之前，会先保存原有状态并向您显示预览；“撤销”可将其还原。',
    noWindows: '此工具仅适用于 Windows。',

    guiaTitulo: '工作方式以及不会改动的内容',
    guia1:
      '选择所需的设置并点击“应用”：WolfCore Dev 会先保存原有状态，然后请您确认，确认框中会列出将要更改的所有内容。',
    guia2:
      '隐私和外观设置不需要管理员权限。服务和电源设置需要：它们会一起应用，只弹出一次管理员提示。',
    guia3: '“撤销”会精确还原到您上一次应用之前的状态（原始的值和类型；原本不存在的项会被删除）。',
    guia4:
      '外观和隐私方面的更改在重启资源管理器或注销后才会完全生效。您可以随时使用“重启资源管理器”按钮。',
    guia5:
      '绝不改动安全功能：Defender、Firewall、用户帐户控制 (UAC)、Windows Update、SmartScreen、内核隔离、BitLocker 和“hosts”文件均不受影响。',

    cargando: '正在读取当前状态…',
    catPrivacidad: '隐私',
    catVisual: '视觉性能',
    catServicios: '非必要服务',
    catEnergia: '电源',
    catRendimiento: '性能',
    catComodidad: '便捷',

    sinAdmin: '无需管理员',
    necesitaAdmin: '需要管理员',
    yaAplicado: '已应用',
    noDisponible: '此电脑上不可用',

    seleccionarTodo: '全选',
    seleccionarMinimo: '仅最低限度',
    limpiar: '清除选择',
    aplicar: '应用所选项',
    deshacer: '撤销上次更改',
    reiniciarExplorador: '重启资源管理器',

    reversibleNota:
      '所有操作都可撤销：原有状态会被保存，“撤销”即可还原。未经您确认不会应用任何更改。',
    reinicioNota: '部分外观更改在重启资源管理器或注销后才会完全生效。',
    nadaSeleccionado: '请至少选择一项设置。',
    aplicadoOk: '设置已应用。',
    deshechoOk: '已还原原有状态。',
    exploradorOk: '资源管理器已重启。',
    cancelado: '已取消；未做任何更改。',
    denegado: '未获确认，因此未做任何更改。',
    aislado: '已阻止：这是测试数据文件夹，因此没有更改任何实际内容。',
    error: '无法完成该操作。',
    ignorados: '部分已保存的条目无效，已原样保留（列表以外的内容未做任何更改）。',

    minimoEtiqueta: '包含在「仅最小化」中',
    deshacerTitulo: '撤销：将还原以下内容',
    deshacerNada: '暂时没有可撤销的内容。',
    // Nombre, detalle y riesgo de cada ajuste (por ID).
    ajPublicidadNombre: '广告 ID',
    ajPublicidadDetalle: '关闭应用用于个性化广告的标识符。',
    ajPublicidadRiesgo: '无风险；广告的个性化程度会降低。',
    ajExperienciasNombre: '个性化体验',
    ajExperienciasDetalle: '停止使用诊断数据来个性化提示和广告。不影响更新。',
    ajExperienciasRiesgo: '无风险。',
    ajRegistroAppsNombre: '应用启动跟踪',
    ajRegistroAppsDetalle: '不再记录您打开的应用以便在“开始”菜单中推荐。',
    ajRegistroAppsRiesgo: '无风险；“开始”菜单不再推荐最近使用的应用。',
    ajContenidoNombre: '建议的内容和应用',
    ajContenidoDetalle: '移除“开始”菜单和“设置”中的建议内容与推广应用。',
    ajContenidoRiesgo: '无风险。',
    ajTransparenciaNombre: '透明效果',
    ajTransparenciaDetalle: '关闭透明效果，减轻桌面合成负担。',
    ajTransparenciaRiesgo: '仅影响外观。',
    ajAnimacionesNombre: '动画',
    ajAnimacionesDetalle: '关闭窗口最小化/最大化动画以及任务栏动画。',
    ajAnimacionesRiesgo: '仅影响外观；界面感觉更快。',
    ajXboxNombre: 'Xbox 服务',
    ajXboxDetalle: '将 Xbox 服务设为“手动”，开发环境不需要它们在后台运行。',
    ajXboxRiesgo: '无风险：如果您使用 Xbox 或 Game Bar，这些服务会在需要时启动。',
    ajMapasNombre: '地图下载',
    ajMapasDetalle: '将离线地图下载服务设为“手动”。',
    ajMapasRiesgo: '如果您不使用离线地图，则无风险。',
    ajEnergiaNombre: '“高性能”计划',
    ajEnergiaDetalle: '启用“高性能”电源计划，避免编译和服务运行时降频。',
    ajEnergiaRiesgo: '在笔记本电脑上会更耗电；可以切换回原来的计划。',
    ajAppsFondoNombre: '后台应用',
    ajAppsFondoDetalle:
      '阻止商店应用在您的账户后台运行（在 Windows 11 上效果有限，改为按应用管理）。',
    ajAppsFondoRiesgo: '无风险；每个应用在打开时仍可使用。',
    ajAnunciosBloqueoNombre: '锁屏广告',
    ajAnunciosBloqueoDetalle: '从锁屏中移除 Windows 聚焦的趣味知识、提示和广告。',
    ajAnunciosBloqueoRiesgo: '无风险；不再显示推广内容。',
    ajGrabacionNombre: '后台录制（Game Bar）',
    ajGrabacionDetalle: '关闭占用 CPU 和磁盘的 Game Bar（Xbox DVR）后台录制。',
    ajGrabacionRiesgo: '无风险；仍可手动录制。',
    ajExtensionesNombre: '显示文件扩展名',
    ajExtensionesDetalle: '在文件资源管理器中显示所有文件的扩展名（.exe、.txt…）。',
    ajExtensionesRiesgo: '无风险；有助于识别文件、避免被骗。',
    crearPuntoEtiqueta: '应用前创建一个还原点',
    crearPuntoNota: 'Windows 会请求两次权限：一次用于还原点，一次用于应用更改。',
    bateriaNota: '已不勾选“高性能”以节省电池；若计算机已接通电源，可自行勾选。',
    puntoRecienteTitulo: '已存在一个最近的还原点',
    puntoRecienteMsg:
      'Windows 在过去 24 小时内已创建过还原点，不会这么快再创建一个。您可以使用最近的还原点来应用更改。',
    puntoUsarlo: '使用它应用',
    puntoApagadaTitulo: '系统保护已关闭',
    puntoApagadaMsg:
      '由于系统保护已关闭，无法创建还原点。您可以自己在 Windows 中开启它，或不使用还原点直接应用更改。',
    puntoFalloTitulo: '无法创建还原点',
    puntoFalloMsg: 'Windows 无法创建还原点。您可以稍后重试，或不使用还原点直接应用更改。',
    aplicarSinPunto: '不使用还原点应用',
  },
  ficha: {
    nombre: '优化 Windows',
    descripcion: '可撤销的隐私、性能和服务设置，支持“撤销”。',
  },
};
