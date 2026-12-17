import type { TextosR18 } from './es';

export const r18Zh: TextosR18 = {
  sinInstalar: {
    ayuda:
      '需要时可以添加的内容。“安装最新版”会直接在这里下载并显示进度；“选择版本”会带您进入完整列表。',
    ultima: '安装最新版',
    elegir: '选择版本',
    buscando: '正在查找最新版本…',
    hecha: (v: string): string => `已安装版本 ${v}。`,
    sinHuella: '近期版本都没有可靠的校验值：请您在列表中自行选择版本。',
  },
  remoto: {
    texto:
      '在手机上接收通知并控制 WolfCore Dev。这里可以一眼看出每个渠道是否已连接；具体设置在“远程控制”页面。',
    telegram: '通过您的聊天接收通知和发送命令。免费。',
    whatsapp: '仅通知，使用您公司的 Meta 账户。',
    waActivo: '正在发送通知',
    waApagado: '已设置，通知已关闭',
    waSinConfigurar: '未设置',
    abrirWhatsapp: '打开 WhatsApp',
  },
  edicion: {
    comparar: '请选择一个版本，比较各自包含的内容。',
    incluyeHome: 'Windows Home 包含的内容',
    teniaHome: '您之前使用 Windows Home 时的内容',
    si: '包含',
    parte: '部分包含',
    no: '不包含',
    home: {
      bitlocker: '仅有基本的设备加密，而且并非所有电脑都支持。',
      hyperv: '没有 Windows 自带的虚拟机。',
      sandbox: '没有用于测试的一次性 Windows。',
      remoto: '您可以连接其他电脑，但别人无法连接这台电脑。',
    },
  },
  temas: {
    ultimo: '至少要保留一个收藏',
    ayuda: '最多可用星标标记 5 个主题：它们会与“跟随系统”一起显示在主题按钮中。',
    conteo: (n: number, max: number): string => `收藏：${n}/${max}`,
  },
  aislado: {
    nombre: '虚拟机',
    descripcion: '在独立的系统中尝试各种内容的程序，不会影响您的系统。',
    intro:
      'Windows Sandbox 仅在 Windows 上提供。在这台电脑上，您可以用虚拟机做同样的事：在一个独立的系统中试用程序，之后将其删除。',
    recomendado: '推荐',
    web: '官方网站',
    comando: '要安装，请将此命令粘贴到终端：',
    programas: {
      cajas: 'Linux 上最简单的选择：替您下载系统并创建虚拟机。',
      virtManager: 'QEMU 和 KVM 的图形管理器，可更细致地控制虚拟机。',
      virtualbox: '免费；在 Linux、macOS 和 Windows 上用法相同。',
      utm: '免费且简单；使用 QEMU 和 Apple 的虚拟化技术。',
      parallels: '付费；与 macOS 深度集成。',
      vmware: '免费；下载需要 Broadcom 账户。',
    },
  },
};
