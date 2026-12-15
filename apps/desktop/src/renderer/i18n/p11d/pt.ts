import type { TextosP11d } from './es';

/** P11 (pt). Misma forma que `es.ts`. */
export const p11dPt: TextosP11d = {
  git: {
    pestana: 'Novidades',
    boton: (n: number): string => `Novidades (${n})`,
    botonAyuda:
      'Commits novos do remoto e, com o GitHub conectado, issues, pull requests e comentários novos.',
    descripcion:
      'O que há de novo no remoto deste projeto. Nada muda na sua pasta até você clicar em «Trazer alterações».',
    commitsTitulo: (rama: string): string => `Commits novos em ${rama}`,
    commitsNinguno: 'Não há commits novos no remoto.',
    sinRevisar:
      'O remoto deste projeto ainda não foi consultado. Clique em «Atualizar» para ver agora.',
    sinRemoto: 'Este ramo não segue nenhum ramo remoto: não há nada para trazer.',
    errorRemoto:
      'Não foi possível consultar o remoto. Verifique a conexão e se o Git tem acesso ao repositório (teste «git fetch» no Terminal) e clique em «Atualizar».',
    yMas: (n: number): string => `…e mais ${n}.`,
    traer: 'Trazer alterações',
    consultado: (fecha: string): string => `Consultado: ${fecha}`,
    actualizar: 'Atualizar',
    githubTitulo: 'No GitHub',
    githubNinguna: 'Não há issues, pull requests nem comentários novos.',
    githubSinSesion:
      'Conecte sua conta do GitHub para ver aqui os issues, os pull requests e os comentários novos deste repositório.',
    githubError:
      'Não foi possível consultar o GitHub. Verifique a conexão e se sua conta tem acesso a este repositório e clique em «Atualizar».',
    githubLimite:
      'O GitHub pediu para esperar antes de consultar de novo. Mostra-se o último que foi visto; tente mais tarde.',
    githubNota:
      'Somente leitura: «Marcar como lido» fica guardado neste computador, não no GitHub.',
    tipoIssue: 'Issue',
    tipoPr: 'Pull request',
    tipoComentario: 'Comentário',
    abrir: 'Abrir',
    marcarLeido: 'Marcar como lido',
    marcarTodo: 'Marcar tudo como lido',
    nuevo: 'Novo',
    errorAccion: 'Não foi possível concluir a ação',
    ajustesIndice: 'Histórico, Git e e-mail',
  },
};
