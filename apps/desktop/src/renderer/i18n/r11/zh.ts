import type { TextosR11 } from './es';

/** Ronda del 11 de diciembre (zh). Misma forma que `es.ts`. */
export const r11Zh: TextosR11 = {
  pdf: {
    pistaEditar: '双击、按 Enter，或单击已选中的内容即可编辑文字',
    editarTexto: '编辑文字',
    editarTextoAyuda: '在所选文字或批注中输入（也可双击或按 Enter）',
    cambiadoTitulo: 'PDF 已在编辑器之外被更改',
    cambiadoTexto: (nombre: string) =>
      `自您在此处打开后，其他程序更改、移动或删除了 ${nombre}。目前尚未保存任何内容：如果现在替换，该更改将会丢失。`,
    cambiadoOpciones:
      '最稳妥的做法是把您的工作另存为副本。“重新加载”会读取磁盘上现在的内容，并放弃您在此处的编辑。“仍然替换”会先保存磁盘上现有内容的副本。',
    cambiadoCopia: '另存为副本…',
    cambiadoRecargar: '重新加载',
    cambiadoReemplazar: '仍然替换',
  },
  redes: {
    tipos: { wifi: 'Wi-Fi', ethernet: '有线', otro: '其他网络' },
    recomendada: '推荐',
    sinSalida: '无法访问互联网',
    elegir: '这台电脑连接了多个网络。请选择手机也在其中的那个网络。',
    consejo:
      '手机必须与这台电脑连接同一个 Wi-Fi 网络（不能使用移动数据或访客网络）。不会提供 VPN 的地址：手机无法访问它们。',
  },
  disco: {
    progreso: (hechas: number, total: number) => `已检查 ${hechas}/${total} 个类别`,
    encontrado: (x: string) => `目前已找到：${x}`,
    detenerYVer: '停止并查看已找到的内容',
    incompleto: '搜索未完成：显示的是目前已找到的内容。“更多清理选项”会检查全部内容。',
  },
  sandbox: {
    intro:
      'Windows Sandbox 是您电脑中的一次性 Windows：可以试用安装程序、脚本或可疑文件，关闭后其中发生的一切都会被删除。',
    comprobar: '重新检查',
    comprobando: '正在检查 Windows Sandbox…',
    estados: {
      disponible: '可以使用',
      'no-activada': '未启用',
      'reinicio-pendiente': '需要重启',
      'virtualizacion-apagada': '虚拟化已关闭',
      'edicion-home': 'Windows Home 不包含',
      'no-windows': '仅限 Windows',
    },
    motivos: {
      'no-windows': 'Windows Sandbox 仅存在于 Windows 中。',
      'edicion-home':
        'Windows Sandbox 仅包含在 Windows Pro、Enterprise 和 Education 中。您的电脑是 Windows Home，因此无法在此启用。',
      'no-activada':
        '您的 Windows 包含 Windows Sandbox，但该功能尚未启用。您可以在“工具”› Windows Sandbox 中启用它。',
      'reinicio-pendiente': 'Windows Sandbox 已启用：需要重启电脑后才能使用。',
      'virtualizacion-apagada': '处理器虚拟化在 BIOS/UEFI 中已关闭，而 Windows Sandbox 需要它。',
    },
    irActivar: '在“工具”中启用',
    homeTitulo: 'Windows Home 不包含 Windows Sandbox',
    homeTexto:
      'Microsoft 仅在 Windows Pro、Enterprise 和 Education 中提供它。Home 中没有可启用的内容：要使用它，需要升级到 Windows Pro。',
    verHomeAPro: '查看“家庭版升级专业版”',
    activarTitulo: '启用 Windows Sandbox',
    activarIntro:
      '您的 Windows 已包含它，但目前处于关闭状态。WolfCore Dev 通过 Windows 官方工具 DISM 来启用：Windows 会请求一次管理员权限，之后需要重启。',
    activar: '启用 Windows Sandbox',
    activando: '正在启用该功能（可能需要几分钟）…',
    dlgTitulo: '启用 Windows Sandbox？',
    dlgOrden: '将以管理员权限运行：',
    dlgEfecto:
      '仅启用“Windows 沙盒”功能，不会更改其他任何内容。使用它需要重启电脑，且重启绝不会自动进行。',
    dlgEntiendo: '我了解 Windows 将请求管理员权限',
    dlgBoton: '启用',
    resActivado: 'Windows Sandbox 已启用。请重启电脑后开始使用。',
    resCancelado: '已取消管理员权限请求。未做任何更改。',
    resTiempo: '管理员权限请求未及时得到响应。未做任何更改。',
    resFallo: 'Windows 无法启用该功能。下方的步骤说明了发生的情况。',
    reinicioTitulo: '重启电脑',
    reinicioTexto:
      'Windows 会在重启时完成 Windows Sandbox 的安装。请先保存您的工作，然后回到这里：系统会自动检测到。',
    reiniciarAhora: '立即重启…',
    masTarde: '稍后重启',
    recordatorio: '重启后请回到此工具：Windows Sandbox 将可以使用。',
    programado: '电脑将在一分钟后重启。',
    horaReinicio: '重启时间：',
    cancelarReinicio: '取消重启',
    reinicioCancelado: '已取消重启。',
    dlgReinicioTitulo: '现在重启电脑？',
    dlgReinicioTexto: '电脑将在 60 秒后重启。请保存您的工作；在此之前，您可以在这里取消。',
    dlgReinicioBoton: '60 秒后重启',
    virtTexto:
      '请在电脑的 BIOS/UEFI 中启用虚拟化（通常称为 Intel VT-x、AMD-V 或 SVM），然后重新检查。',
    usarTitulo: '您想打开什么？',
    vacio: '空白的 Windows',
    vacioAyuda: '不含您的任何文件夹：用于从零开始下载并试用某些内容。',
    conCarpeta: '带有您的文件夹',
    conCarpetaAyuda: '该文件夹会显示在 Sandbox 内；默认为只读。',
    elegirCarpeta: '选择文件夹…',
    cambiarCarpeta: '更改…',
    escritura: '允许 Sandbox 修改该文件夹',
    avisoEscritura:
      '开启写入后，您在 Sandbox 内运行的内容可能会更改或删除您电脑上该文件夹中的文件。除非必要，请保持只读。',
    dondeEsta: '在 Sandbox 内，该文件夹会以“Carpeta”（即 Sandbox 中的文件夹名称）显示在桌面上。',
    abrir: '打开 Windows Sandbox',
    faltaCarpeta: '请先选择文件夹。',
    confirmarVacio: '将打开一个不含您任何文件夹的一次性 Windows。',
    confirmarCarpeta: (carpeta: string) =>
      `将打开一个一次性 Windows，并以只读方式挂载文件夹“${carpeta}”。`,
    confirmarCarpetaEscritura: (carpeta: string) =>
      `将打开一个一次性 Windows，并以可写入方式挂载文件夹“${carpeta}”：您在其中运行的内容可以更改它。`,
  },
  chat: {
    irAlFinal: '跳到末尾',
    irAlFinalNuevos: (n: number) => `跳到末尾：${n} 条新消息`,
  },
};
