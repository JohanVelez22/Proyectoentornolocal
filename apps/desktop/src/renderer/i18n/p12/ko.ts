/** Textos del pulido de la 0.3.0 (ko); la forma de referencia es `p12/es.ts`. */
import type { p12Es } from './es';

export const p12Ko: typeof p12Es = {
  codigos: {
    'bd.env_no_confiado':
      'WolfCore Dev가 .env를 변경할 수 있도록 먼저 프로젝트 카드에서 “이 프로젝트 신뢰”을(를) 사용하세요. 또는 포트를 직접 변경하세요.',
    'tuneles.sitio_no_confiable':
      '{dominio}은(는) 아직 신뢰되지 않았습니다. 게시하기 전에 프로젝트 카드에서 “이 프로젝트 신뢰”을(를) 사용하세요.',
    'proyectos.no_confiado':
      '레시피를 실행하려면 프로젝트 카드에서 “이 프로젝트 신뢰”을(를) 사용하세요.',
    'reverb.no_confiado': 'Reverb를 켜려면 프로젝트 카드에서 “이 프로젝트 신뢰”을(를) 사용하세요.',
    'tareas.sitio_no_confiado':
      '작업을 실행하려면 프로젝트 카드에서 “이 프로젝트 신뢰”을(를) 사용하세요.',
    'tareas.receta_cambio':
      '신뢰한 이후 프로젝트 레시피가 변경되었습니다. 검토한 뒤 “이 프로젝트 신뢰”을(를) 다시 사용하세요.',
    'git.config_no_confiable':
      '저장소에 이 컴퓨터에서 프로그램을 실행할 수 있는 자체 설정({clave})이 있습니다. 신뢰한다면 프로젝트 카드에서 “이 프로젝트 신뢰”을(를) 사용하세요.',
  },
  confianza: {
    tareaNoConfiado:
      '프로젝트가 신뢰됨으로 표시되지 않았습니다. 실행하려면 “이 프로젝트 신뢰”을(를) 사용하세요.',
    tunel:
      '이 프로젝트는 신뢰되지 않았습니다. 게시하려면 카드에서 “이 프로젝트 신뢰”을(를) 사용하세요.',
    pruebas: '이 프로젝트는 신뢰되지 않았습니다. 신뢰하기 전에는 테스트가 실행되지 않습니다.',
    casilla: '이 프로젝트 신뢰: 설치 단계 실행 허용',
    asistente: '레시피를 검토하고 마법사에서 “이 프로젝트 신뢰”에 체크해야 실행할 수 있습니다.',
    importados:
      '가져온 사이트는 카드에서 “이 프로젝트 신뢰”을(를) 사용하기 전까지 레시피를 실행하지 않습니다.',
  },
  wsl: {
    intro:
      'WSL 배포판 안에 Oh My Zsh 또는 Oh My Bash를 설치하고 테마를 선택하세요. .zshrc 또는 .bashrc에는 표시된 블록만 기록되며, 미리보기와 날짜가 있는 사본이 함께 제공됩니다. 마음에 들지 않으면 “이전 모양으로 돌아가기”(으)로 원래대로 되돌릴 수 있습니다.',
    volver: '이전 모양으로 돌아가기',
    volverTema: '테마 “{tema}”(으)로 돌아갑니다. 마지막 변경 전에 쓰던 테마입니다.',
    volverSinTema: 'WolfCore Dev가 설정한 테마를 제거하고 터미널이 이전 모양으로 돌아갑니다.',
    volverConserva:
      'WolfCore Dev의 표시된 블록만 바뀝니다. 이후에 파일에 직접 쓴 내용은 그대로 유지됩니다.',
    volverHecho: '완료: 터미널이 이전 모양으로 돌아왔습니다.',
    volverPista: '변경이 마음에 들지 않으면 “이전 모양으로 돌아가기”을(를) 사용하세요.',
  },
  telnet: {
    ecoLocal:
      '이 서버는 입력한 내용을 되돌려 보내지 않으므로 WolfCore Dev가 화면에 표시합니다. 주의: 비밀번호를 요청하는 경우 입력하는 동안 비밀번호도 보입니다.',
  },
};
