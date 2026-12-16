import type { TextosP5 } from './es';

/** P5, perfiles de uso (zh). Misma forma que `es.ts`. */
export const p5Zh: TextosP5 = {
  titulo: '使用配置',
  descripcion:
    '选择您想看到多少内容。配置只显示或隐藏菜单模块和工具：不会卸载任何东西，搜索（Ctrl+K）可以找到全部内容。',
  pregunta: '您想看到多少内容？',
  notaAsistente: '您可以随时在 设置 › 使用配置 中更改。不会卸载任何东西，Ctrl+K 可以找到全部内容。',
  perfiles: {
    novato: {
      nombre: '新手',
      texto: '我刚开始：只保留创建和打开站点所需的内容。',
    },
    intermedio: {
      nombre: '进阶',
      texto: '我已经在做项目：增加隧道、调试、日志和更多工具。',
    },
    experto: {
      nombre: '专家',
      texto: '我全都要：所有模块和所有工具。',
    },
    personalizado: {
      nombre: '自定义',
      texto: '由您逐项决定显示什么。',
    },
  },
  personalizar: '选择显示的内容',
  resumen: (modulos: number, herramientas: number) =>
    `显示 ${modulos} 个模块和 ${herramientas} 个工具`,
  modulos: '菜单模块',
  herramientas: '工具',
  siempreVisible: '始终显示',
  motivoEsencial: '使用本应用所必需，无法隐藏。',
  notaPersonalizar: '勾选或取消勾选后，您的配置将变为自定义。',
  restablecer: '重置',
  restablecerAyuda: (perfil: string) => `恢复为“${perfil}”配置并放弃您的更改。`,
  mostrarOcultar: '显示或隐藏工具',
  ocultasEnPerfil: (n: number) =>
    n === 1 ? '您的配置中隐藏了 1 个工具' : `您的配置中隐藏了 ${n} 个工具`,
  ocultoEnPerfil: '已在您的配置中隐藏',
  mostrarEnMenu: (nombre: string) => `在菜单中显示“${nombre}”`,
  mostrarEnHerramientas: (nombre: string) => `在工具中显示“${nombre}”`,
  mostrar: '显示',
  errorGuardar: '无法保存配置',
};
