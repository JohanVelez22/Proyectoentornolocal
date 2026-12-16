/** Textos del pulido de la 0.3.0 (zh); la forma de referencia es `p12/es.ts`. */
import type { p12Es } from './es';

export const p12Zh: typeof p12Es = {
  codigos: {
    'bd.env_no_confiado':
      '要让 WolfCore Dev 能修改 .env，请先在项目卡片上使用“信任此项目”。也可以手动更改端口。',
    'tuneles.sitio_no_confiable': '{dominio} 尚未受信任：发布前请在项目卡片上使用“信任此项目”。',
    'proyectos.no_confiado': '请在项目卡片上使用“信任此项目”以执行配方。',
    'reverb.no_confiado': '请在项目卡片上使用“信任此项目”以开启 Reverb。',
    'tareas.sitio_no_confiado': '请在项目卡片上使用“信任此项目”以运行其任务。',
    'tareas.receta_cambio': '自您信任该项目以来，其配方已更改：请检查后再次使用“信任此项目”。',
    'git.config_no_confiable':
      '该仓库带有自己的配置（{clave}），可在此计算机上运行程序。如果您信任它，请在项目卡片上使用“信任此项目”。',
  },
  confianza: {
    tareaNoConfiado: '项目未标记为受信任：请使用“信任此项目”以便运行。',
    tunel: '此项目不受信任：请在其卡片上使用“信任此项目”后才能发布。',
    pruebas: '此项目不受信任：在您信任它之前，不会运行其测试。',
    casilla: '信任此项目：执行其安装步骤',
    asistente: '请检查配方，并在向导中勾选“信任此项目”后才能执行。',
    importados: '在您于其卡片上使用“信任此项目”之前，任何导入的站点都不会执行配方。',
  },
  wsl: {
    intro:
      '在 WSL 发行版中安装 Oh My Zsh 或 Oh My Bash 并选择主题。只会在您的 .zshrc 或 .bashrc 中写入一个带标记的块，并提供预览和带日期的副本。如果不喜欢，“恢复之前的外观”会将其恢复原样。',
    volver: '恢复之前的外观',
    volverTema: '将恢复主题“{tema}”，即上次更改之前使用的主题。',
    volverSinTema: '将移除 WolfCore Dev 设置的主题，终端会恢复之前的外观。',
    volverConserva: '只更改 WolfCore Dev 的带标记块：您之后在文件中写入的内容都会保留。',
    volverHecho: '完成：终端已恢复之前的外观。',
    volverPista: '如果不喜欢此更改，请使用“恢复之前的外观”。',
  },
  telnet: {
    ecoLocal:
      '此服务器不会回显您输入的内容，因此由 WolfCore Dev 在屏幕上显示。注意：如果它要求输入密码，输入时密码也会显示出来。',
  },
};
