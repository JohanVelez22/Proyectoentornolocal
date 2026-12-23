import type { TextosP11c } from './es';
import { p12Ko } from '../p12/ko';

/** Refuerzos de seguridad (ko). Misma forma que `es.ts`. */
export const p11cKo: TextosP11c = {
  codigos: {
    'git.submodulos_no_confiable':
      '이 저장소에는 서브모듈이 있으며, 서브모듈은 자체 구성을 가져와 이 컴퓨터에서 프로그램을 실행할 수 있습니다. 이 작업은 신뢰하지 않는 프로젝트에서는 실행되지 않습니다. 출처를 알고 있다면 “이 프로젝트 신뢰”를 사용하세요.',
    'bd.respaldo_peligroso':
      '이 백업에는 백업에 필요하지 않으며 이 컴퓨터에서 파일을 읽거나 쓰거나 프로그램을 실행할 수 있는 명령이 들어 있습니다({motivo}). 아무것도 복원되지 않았습니다.',
    'git.config_no_confiable': p12Ko.codigos['git.config_no_confiable'],
    'sitios.carpeta_no_apta':
      '폴더에 웹 서버가 경로에서 허용하지 않는 문자({caracter})가 있습니다. $ " ; { } 가 없는 폴더를 사용하십시오.',
    'proyectos.programa_no_encontrado':
      'PATH에서 프로그램 "{nombre}"을(를) 찾을 수 없습니다. 설치하거나 명령에 전체 경로를 입력하십시오.',
  },
  ui: {
    portable: {
      avisoHistorial:
        'git 기록 전체가 함께 내보내집니다. 커밋된 적이 있는 모든 내용이며 나중에 삭제한 것도 포함됩니다. 파일을 공유하기 전에 오래된 커밋에 키가 없는지 확인하세요.',
      avisoPlantillaEnv:
        '{archivos}은(는) 암호화 없이 그대로 내보내집니다. 예시 값만 있고 실제 키가 없는지 확인하세요.',
    },
    confianza: {
      gitApagado: '신뢰하지 않는 프로젝트: 이 저장소의 git 훅과 필터가 꺼져 있습니다.',
      remotoApagado:
        '신뢰하지 않는 프로젝트: WolfCore Dev가 원격 저장소를 스스로 확인하지 않으므로 여기에 새 소식이 나타나지 않습니다.',
      confiar: '이 프로젝트 신뢰',
      titulo: '이 프로젝트를 신뢰하시겠습니까?',
      texto:
        '신뢰하면 git이 이 저장소가 정의한 훅과 필터를 실행하고, WolfCore Dev가 원격 저장소를 확인하고 레시피를 실행할 수 있습니다. 코드의 출처를 알고 있을 때만 진행하세요.',
      hecho: '프로젝트를 신뢰함으로 표시했습니다.',
    },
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
      sinPreguntar: '묻지 않고 허용',
      sinPreguntarAyuda:
        '꺼져 있으면 어시스턴트가 서비스를 중지하거나 터널을 닫거나 git 변경 사항을 가져오거나 캘린더에 일정을 만들려 할 때마다 확인을 요청합니다. 이미 켜 두었다면 이제 일정 만들기에도 적용됩니다. 연결된 어시스턴트를 신뢰할 때만 켜세요. 삭제, 복원, 게시, 레시피 실행은 항상 확인을 요청합니다.',
      avisoAgenda:
        '연결된 어시스턴트는 Google Calendar에서 가져온 일정을 포함해 캘린더를 읽을 수 있습니다. 신뢰하는 어시스턴트만 연결하세요.',
      campoServicio: '서비스',
      notaModo:
        '기본적으로 각 어시스턴트는 “wolf mcp”로 연결됩니다. 파일에는 실행 명령만 있고 토큰은 없으며, WolfCore Dev를 다시 시작해도 연결이 유지됩니다. HTTP로 연결한 것은 WolfCore Dev(AI › 에이전트)에서 열 때만 작동합니다.',
      antiguo: 'HTTP로 연결됨: WolfCore Dev를 다시 시작할 때마다 작동이 멈춥니다.',
      cambiarPuente: 'wolf mcp로 전환',
      conectarHttp: 'HTTP로 연결',
      copiarAyudaPuente:
        '“wolf mcp”로 Claude Code에 서버를 등록하는 명령을 복사합니다. 토큰이 없으며 WolfCore Dev를 다시 시작해도 유효합니다. HTTP 대안도 포함됩니다. 해당 명령은 PowerShell과 bash에서 작동하며, cmd에서는 JSON 블록을 사용하세요.',
      tokenCambiaPuente:
        '토큰은 서버가 시작될 때마다 바뀝니다. “wolf mcp”로 연결한 어시스턴트는 영향을 받지 않으며, HTTP로 연결한 것은 연결이 끊깁니다. 어시스턴트 연결에서 전환하세요.',
      reconectar: '어시스턴트 다시 연결',
      regenerado: '토큰을 다시 생성했습니다. WolfCore Dev에서 에이전트를 다시 여십시오.',
    },
  },
};
