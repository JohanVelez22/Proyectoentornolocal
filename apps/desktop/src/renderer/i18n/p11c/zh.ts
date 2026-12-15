import type { TextosP11c } from './es';

/** Refuerzos de seguridad (zh). Misma forma que `es.ts`. */
export const p11cZh: TextosP11c = {
  codigos: {
    'bd.respaldo_peligroso':
      '该备份包含备份并不需要的指令，这些指令可以在此计算机上读写文件或运行程序（{motivo}）。未恢复任何内容。',
    'git.config_no_confiable':
      '该仓库带有自己的配置（{clave}），它可以在此计算机上运行程序。如果您信任它，请在项目中勾选“我信任此仓库”。',
  },
  ui: {},
};
