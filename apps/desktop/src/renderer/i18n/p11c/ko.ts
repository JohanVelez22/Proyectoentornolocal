import type { TextosP11c } from './es';

/** Refuerzos de seguridad (ko). Misma forma que `es.ts`. */
export const p11cKo: TextosP11c = {
  codigos: {
    'bd.respaldo_peligroso':
      '이 백업에는 백업에 필요하지 않으며 이 컴퓨터에서 파일을 읽거나 쓰거나 프로그램을 실행할 수 있는 명령이 들어 있습니다({motivo}). 아무것도 복원되지 않았습니다.',
    'git.config_no_confiable':
      '이 저장소에는 이 컴퓨터에서 프로그램을 실행할 수 있는 자체 설정({clave})이 들어 있습니다. 신뢰한다면 프로젝트에서 “이 저장소를 신뢰합니다”를 선택하십시오.',
    'sitios.carpeta_no_apta':
      '폴더에 웹 서버가 경로에서 허용하지 않는 문자({caracter})가 있습니다. $ " ; { } 가 없는 폴더를 사용하십시오.',
    'proyectos.programa_no_encontrado':
      'PATH에서 프로그램 "{nombre}"을(를) 찾을 수 없습니다. 설치하거나 명령에 전체 경로를 입력하십시오.',
  },
  ui: {
    correo: {
      reintentar: '다시 시도',
      reanudado: '이메일 알림을 재개했습니다. 다음 알림부터 전송됩니다.',
    },
    respaldo: {
      incompleta: '불완전',
      tituloNube: '백업이 저장되었지만 불완전합니다',
      tituloCopia: '최근 백업이 불완전합니다',
      intro: '요청한 내용이 모두 포함되지 않았습니다. 이전의 완전한 백업은 삭제되지 않았습니다.',
      mas: '외 {n}건.',
      instanciaNoIncluida:
        '{instancia}의 데이터베이스가 포함되지 않았습니다. 인스턴스가 꺼져 있거나 응답하지 않습니다.',
    },
    mcp: {
      copiarAyuda:
        'Claude Code에 서버를 등록하는 명령을 복사합니다. 토큰은 들어 있지 않습니다. 에이전트는 WolfCore Dev에서 열 때 토큰을 받습니다.',
      tokenCambia:
        '토큰은 서버가 시작될 때마다 바뀝니다. 이전에 연 에이전트는 더 이상 연결되지 않습니다. WolfCore Dev에서 다시 열거나 다시 연결하십시오.',
      reconectar: '어시스턴트 다시 연결',
      regenerado: '토큰을 다시 생성했습니다. WolfCore Dev에서 에이전트를 다시 여십시오.',
    },
  },
};
