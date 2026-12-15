import type { TextosP5 } from './es';

/** P5, perfiles de uso (ko). Misma forma que `es.ts`. */
export const p5Ko: TextosP5 = {
  titulo: '사용 프로필',
  descripcion:
    '얼마나 많이 보이게 할지 선택하세요. 프로필은 메뉴 모듈과 도구를 표시하거나 숨길 뿐입니다. 아무것도 제거되지 않으며 검색(Ctrl+K)으로 모두 찾을 수 있습니다.',
  pregunta: '얼마나 많이 보이게 할까요?',
  notaAsistente:
    '설정 › 사용 프로필에서 언제든지 바꿀 수 있습니다. 아무것도 제거되지 않으며 Ctrl+K로 모두 찾을 수 있습니다.',
  perfiles: {
    novato: {
      nombre: '초보자',
      texto: '이제 시작합니다: 사이트를 만들고 여는 데 필요한 것만.',
    },
    intermedio: {
      nombre: '중급',
      texto: '이미 프로젝트를 만듭니다: 터널, 디버깅, 로그와 더 많은 도구 추가.',
    },
    experto: {
      nombre: '전문가',
      texto: '전부 원합니다: 모든 모듈과 모든 도구.',
    },
    personalizado: {
      nombre: '사용자 지정',
      texto: '무엇을 표시할지 항목별로 직접 정합니다.',
    },
  },
  personalizar: '표시할 항목 선택',
  resumen: (modulos: number, herramientas: number) =>
    `모듈 ${modulos}개와 도구 ${herramientas}개 표시 중`,
  modulos: '메뉴 모듈',
  herramientas: '도구',
  siempreVisible: '항상 표시',
  motivoEsencial: '앱 사용에 꼭 필요하므로 숨길 수 없습니다.',
  notaPersonalizar: '확인란을 선택하거나 해제하면 프로필이 사용자 지정으로 바뀝니다.',
  restablecer: '초기화',
  restablecerAyuda: (perfil: string) => `${perfil} 프로필로 돌아가고 변경 사항을 버립니다.`,
  mostrarOcultar: '도구 표시 또는 숨기기',
  ocultasEnPerfil: (n: number) =>
    n === 1 ? '프로필에서 도구 1개가 숨겨짐' : `프로필에서 도구 ${n}개가 숨겨짐`,
  ocultoEnPerfil: '프로필에서 숨겨짐',
  mostrarEnMenu: (nombre: string) => `“${nombre}”을(를) 메뉴에 표시`,
  mostrarEnHerramientas: (nombre: string) => `“${nombre}”을(를) 도구에 표시`,
  mostrar: '표시',
  errorGuardar: '프로필을 저장하지 못했습니다',
};
