import type { TextosP3 } from './es';

/** Asistentes paso a paso, P3 (zh). Misma forma que `es.ts`. */
export const p3Zh: TextosP3 = {
  asistente: {
    pasoDe: (n: number, total: number) => `第 ${n} 步，共 ${total} 步`,
    numero: (n: number) => `第 ${n} 步：`,
    hechosDe: (n: number, total: number) => `已完成 ${n}/${total} 步`,
    completo: '全部就绪',
    comprobar: '重新检测',
    progreso: '向导进度',
    opcional: '可选',
    estados: {
      pendiente: '待处理',
      ahora: '现在轮到这一步',
      'en-curso': '进行中',
      hecho: '已完成',
      error: '出现问题',
      reinicio: '需要重启',
    },
    motivoBloqueado: (n: number, titulo: string) => `请先完成第 ${n} 步：${titulo}。`,
    necesitaReinicio: '请重启电脑以完成这一步。回来后，本向导会从您离开的地方继续。',
    anuncio: (n: number, titulo: string, estado: string) => `第 ${n} 步，${titulo}：${estado}。`,
    siguiente: (n: number, titulo: string) => `现在轮到第 ${n} 步：${titulo}。`,
  },
  wsl: {
    titulo: 'WSL 安装向导',
    activar: {
      titulo: '在 Windows 中启用 WSL',
      explicacion:
        'WSL 是 Windows 的一个组成部分，让您不必离开 Windows 就能使用 Linux。只需启用一次，Windows 会请求管理员权限。',
      hecho: 'WSL 已在 Windows 中启用。',
      requisitos: '在您的电脑上检测到的情况',
    },
    reiniciar: {
      titulo: '重启电脑',
      explicacion: 'Windows 会在重启时完成 WSL 的启用。电脑绝不会自行重启：何时重启由您决定。',
      hecho: '无需重启：WSL 已能响应。',
    },
    distro: {
      titulo: '安装 Linux 发行版',
      explicacion: '发行版就是您将要使用的 Linux。如果不知道选哪个，Ubuntu 是最常用的。',
      hecho: (distro: string) => `已安装：${distro}。`,
      accion: '安装发行版…',
      elija: '请从列表中选择一个发行版。',
    },
    usuario: {
      titulo: '创建您的 Linux 用户',
      explicacion: '首次打开时，Linux 会要求您设置新的用户名和密码。它们不必与 Windows 的相同。',
      hecho: (distro: string) => `${distro} 已有用户。`,
      abrir: (distro: string) => `打开 ${distro} 以创建用户`,
      pasos:
        '将打开一个终端。请输入小写的用户名，按回车键，然后输入两次密码：输入时不会显示，这是正常的。之后回到这里，点击“重新检测”。',
      desconocido: '无法检测用户是否已存在。如果打开终端时没有要求您创建用户，则这一步已经完成。',
    },
    comprobar: {
      titulo: '检查是否可用',
      explicacion: '打开一个 Linux 终端，确认它能响应。您随时可以从这里打开它。',
    },
  },
  sandbox: {
    titulo: 'Windows Sandbox 向导',
    requisitos: {
      titulo: '检查您的电脑',
      explicacion: 'Windows Sandbox 需要 Windows 专业版、企业版或教育版，并且已开启处理器虚拟化。',
      hecho: '您的电脑可以使用 Windows Sandbox。',
      hechoProducto: (producto: string) => `${producto} 可以使用 Windows Sandbox。`,
    },
    activar: {
      titulo: '启用该功能',
      explicacion:
        '它已包含在您的 Windows 中，但处于关闭状态。只需开启一次，Windows 会请求管理员权限。',
      hecho: '该功能已启用。',
      noActivable:
        '无法确认您的 Windows 版本是否包含 Windows Sandbox，因此这里不提供启用操作。您可以在“Windows 功能”中勾选“Windows 沙盒”自行启用。',
    },
    reiniciar: {
      titulo: '重启电脑',
      explicacion:
        'Windows 会在重启时完成 Windows Sandbox 的安装。电脑绝不会自行重启：何时重启由您决定。',
      hecho: '无需重启。',
    },
    abrir: {
      titulo: '打开 Windows Sandbox',
      explicacion:
        '选择一个空白的 Windows，或带有您某个文件夹的 Windows，然后打开。关闭后，里面发生的一切都会被清除。',
      hecho: 'Windows Sandbox 已可以打开。',
    },
  },
  ohMyPosh: {
    titulo: '终端个性化向导',
    politica: {
      titulo: '允许 PowerShell 加载您的配置文件',
      explicacion:
        '配置文件是 PowerShell 启动时读取的文件，主题就在其中启用。Windows 默认设置为不读取它：需要允许一次，且仅对您的用户生效。',
      hecho: 'PowerShell 现在可以加载您的配置文件。',
      desconocido: '无法读取此设置。请继续其他步骤；如果最后看不到主题，再回到这里。',
    },
    programa: {
      titulo: '安装 Oh My Posh',
      explicacion: '它是用颜色和图标绘制终端提示行的程序。从其官方页面下载，并在使用前进行校验。',
    },
    fuente: {
      titulo: '安装带图标的字体',
      explicacion: '主题的图标需要“Nerd Font”类型的字体。没有它，图标会显示为方块。',
    },
    perfil: {
      titulo: '选择主题并应用',
      explicacion:
        '选择一个主题，并预先查看将写入您配置文件的确切更改。会保存一份副本，以便您想恢复时使用。',
      hecho: (tema: string) => `已应用到您配置文件的主题：${tema}。`,
    },
    resultado: {
      titulo: '查看效果',
      explicacion: '打开一个新终端查看主题。您也可以在这里调整颜色和字体。',
      hecho: '已全部应用：打开一个新终端即可看到。',
    },
  },
  contenedores: {
    titulo: '容器入门向导',
    abrirGuia: '安装向导',
    cerrarGuia: '隐藏向导',
    motor: {
      titulo: '选择引擎',
      explicacion: '引擎是创建并运行容器的程序。只需要一个。',
      podmanTexto: '免费且开源，企业使用也免费。它很轻量，不会留下一直运行的程序。',
      dockerTexto: '最知名的引擎，带有自己的控制窗口。个人使用免费；大型企业需要付费许可。',
      recomendado: '推荐',
      yaInstalado: '已安装',
      recomendacionPodman: '如果您没有 Docker Desktop，我们推荐 Podman。',
      recomendacionDocker: '您已有 Docker Desktop：最简单的做法是继续使用它。',
      hecho: (motor: string) => `已选引擎：${motor}。`,
      elegir: (motor: string) => `使用 ${motor}`,
    },
    instalar: {
      titulo: (motor: string) => `安装 ${motor}`,
      tituloSinMotor: '安装引擎',
      explicacion:
        '通过 Windows 官方安装工具 winget 安装，它会在运行前校验下载文件的 SHA-256 指纹。Windows 会请求管理员权限。',
      hecho: (motor: string) => `${motor} 已安装。`,
      hechoVersion: (motor: string, version: string) => `${motor} ${version} 已安装。`,
      accion: (motor: string) => `安装 ${motor}`,
      despues: '完成后，点击“重新检测”。如果仍未出现，请关闭 WolfCore Dev 后重新打开。',
      paginaOficial: '打开官方页面',
    },
    maquina: {
      titulo: '创建第一台虚拟机',
      tituloDocker: '启动 Docker Desktop',
      explicacion:
        '在 Windows 上，容器是 Linux 程序。Podman 让它们在一台“虚拟机”中运行：即驻留在您电脑中的一个小型 Linux。只需创建一次，会下载约 1 GB。',
      explicacionDocker:
        '从“开始”菜单打开 Docker Desktop，等待它显示正在运行。首次使用时会要求您接受其条款。然后点击“重新检测”。',
      hecho: 'Podman 虚拟机已启动。',
      hechoDocker: 'Docker Desktop 正在运行。',
    },
    prueba: {
      titulo: '用一个容器试一试',
      explicacion:
        '将下载一个很小的测试容器，它会打个招呼，然后自行删除。如果它有响应，说明一切正常。',
      accion: '运行测试容器',
      repetir: '重新测试',
      confirmarTitulo: '要运行测试容器吗？',
      confirmar: (imagen: string) =>
        `将下载官方镜像“${imagen}”并运行一次。容器结束后会自行删除；镜像会留在您的电脑上，占用空间很小。`,
      hecho: '测试容器已响应：一切正常。',
      salida: '容器的输出：',
      fallo: '测试容器无法运行。请检查您的网络连接后重试。',
      comando: '等效命令，如果您想自己运行：',
    },
  },
};
