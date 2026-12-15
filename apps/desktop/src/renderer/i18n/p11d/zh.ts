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
};
