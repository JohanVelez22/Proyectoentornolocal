import type { TextosP11d } from './es';

/** P11 (ko). Misma forma que `es.ts`. */
export const p11dKo: TextosP11d = {
  git: {
    pestana: '새 소식',
    boton: (n: number): string => `새 소식 (${n})`,
    botonAyuda: '원격의 새 커밋과, GitHub 연결 시 새 이슈·풀 리퀘스트·댓글을 보여 줍니다.',
    descripcion:
      '이 프로젝트 원격의 새 소식입니다. «변경 사항 가져오기»를 누르기 전에는 폴더가 바뀌지 않습니다.',
    commitsTitulo: (rama: string): string => `${rama}의 새 커밋`,
    commitsNinguno: '원격에 새 커밋이 없습니다.',
    sinRevisar:
      '이 프로젝트의 원격을 아직 확인하지 않았습니다. «새로 고침»을 눌러 지금 확인하세요.',
    sinRemoto: '이 브랜치는 원격 브랜치를 추적하지 않습니다. 가져올 것이 없습니다.',
    errorRemoto:
      '원격을 확인할 수 없습니다. 연결 상태와 Git이 저장소에 접근할 수 있는지(터미널에서 «git fetch»를 실행해 보세요) 확인한 뒤 «새로 고침»을 누르세요.',
    yMas: (n: number): string => `…외 ${n}개.`,
    traer: '변경 사항 가져오기',
    consultado: (fecha: string): string => `확인: ${fecha}`,
    actualizar: '새로 고침',
    githubTitulo: 'GitHub에서',
    githubNinguna: '새 이슈, 풀 리퀘스트, 댓글이 없습니다.',
    githubSinSesion:
      'GitHub 계정을 연결하면 이 저장소의 새 이슈, 풀 리퀘스트, 댓글을 여기에서 볼 수 있습니다.',
    githubError:
      'GitHub를 확인할 수 없습니다. 연결 상태와 계정이 이 저장소에 접근할 수 있는지 확인한 뒤 «새로 고침»을 누르세요.',
    githubLimite:
      'GitHub가 다시 확인하기 전에 기다리라고 요청했습니다. 마지막으로 확인한 내용을 표시합니다. 나중에 다시 시도하세요.',
    githubNota: '읽기 전용: «읽음으로 표시»는 GitHub가 아니라 이 컴퓨터에 저장됩니다.',
    tipoIssue: '이슈',
    tipoPr: '풀 리퀘스트',
    tipoComentario: '댓글',
    abrir: '열기',
    marcarLeido: '읽음으로 표시',
    marcarTodo: '모두 읽음으로 표시',
    nuevo: '새 항목',
    errorAccion: '작업을 완료할 수 없습니다',
    ajustesIndice: '기록, Git, 이메일',
  },
};
