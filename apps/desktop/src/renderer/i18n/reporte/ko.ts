/** Textos de «Reportar un problema» (ko); la forma de referencia es `reporte/es.ts`. */
import type { reporteEs } from './es';

export const reporteKo: typeof reporteEs = {
  boton: '문제 신고',
  esteError: '이 문제 신고',
  titulo: '문제 신고',
  intro:
    '무슨 일이 있었는지 직접 적어 주세요. 여기서는 아무것도 전송되지 않습니다. 텍스트를 복사해 GitHub 신고 페이지에 붙여 넣으시면 됩니다.',
  publico:
    '신고 내용은 공개됩니다. 누구나 읽을 수 있습니다. 비밀번호, 키, 고객의 데이터는 적지 마세요.',
  cuenta: '신고를 게시하려면 GitHub 계정이 필요합니다(무료).',
  hacia: '무엇을 하고 계셨나요?',
  haciaEjemplo: '예: 서비스에서 MySQL을 켜고 있었습니다.',
  esperaba: '어떻게 되기를 기대하셨나요?',
  esperabaEjemplo: '예: MySQL이 켜진 상태로 유지되는 것.',
  paso: '실제로는 어떻게 되었나요?',
  pasoEjemplo: '예: 오류 알림이 나타나고 계속 꺼져 있었습니다.',
  incluir: '기술 요약 포함(권장)',
  incluirAyuda:
    'WolfCore Dev 버전, 시스템 버전, 서비스, 최근 오류가 들어갑니다. 사용자 이름, 경로, 프로젝트, 도메인, IP 주소, 이메일은 들어가지 않습니다.',
  vista: '복사되는 내용은 이것이 전부입니다',
  vistaAyuda:
    '복사하기 전에 읽어 보세요. 개인 정보로 보이는 부분은 이미 [ruta], [correo] 같은 표시로 바뀌었습니다.',
  preparando: '기술 요약을 준비하는 중…',
  sinResumen: '기술 요약을 준비하지 못했습니다. 요약 없이 신고 내용을 복사할 수 있습니다.',
  copiarAbrir: '복사하고 GitHub 열기',
  soloCopiar: '복사만 하기',
  copiado: '텍스트를 복사했습니다',
  copiadoPegar: '열린 페이지에 붙여 넣고(Ctrl+V) 그곳에서 게시하세요.',
  faltaTexto: '적어도 무슨 일이 있었는지는 적어 주세요.',
  encabezados: {
    hacia: '하고 있던 일',
    esperaba: '기대한 것',
    paso: '일어난 일',
    sinRespuesta: '(답변 없음)',
  },
  resumen: {
    titulo: '기술 요약',
    sistema: '시스템',
    servicios: '서비스',
    sinVersion: '버전 없음',
    encendido: '켜짐',
    apagado: '꺼짐',
    iniciando: '시작 중',
    error: '오류 있음',
    externo: '외부',
    errores: '이번 세션의 최근 오류',
    sinErrores: '없음',
    sinCodigo: '코드 없음',
  },
  errorEn: '{herramienta}: {error}',
  guia: {
    boton: '초보자 안내서',
    inicio: '단계별로 읽고 싶으신가요?',
    inicioEnlace: '초보자 안내서 열기',
  },
};
