/** Textos de la ronda de diseño del 15 dic (ko); la forma de referencia es `p11e/es.ts`. */
import type { p11eEs } from './es';

export const p11eKo: typeof p11eEs = {
  hecho: {
    configurado: '설정됨',
    listo: '준비됨',
    guardado: '저장됨',
    conectado: '연결됨',
    pendiente: '대기 중',
    sinConfigurar: '설정 안 됨',
  },
  ayuda: {
    nota: '아무것도 전송되지 않습니다. Zen-Pas가 질문이 입력된 상태로 열리므로 먼저 확인하실 수 있습니다.',
    ocultado: '키와 사용자 이름은 가렸습니다.',
    queHacer: '할 수 있는 일',
  },
  juego: {
    descripcion:
      '이 컴퓨터에 설치된 환경으로 PHP, JavaScript, Python, SQL, Go, Java, Bash를 연습하고 시험해 보세요.',
  },
  inicio: {
    avisos: '이 컴퓨터의 알림 ({n})',
    avance: '{m}단계 중 {n}단계 완료',
    todoListo: '모두 준비됨: {m}단계 중 {n}단계',
    iaInvitacion: '로컬 AI(선택): Zen-Pas가 인터넷 없이 이 컴퓨터에서 답할 수 있습니다.',
  },
  servicios: {
    nadaPendiente: '시작할 항목이 없습니다',
  },
  errores: {
    'herramientas.juego_archivo':
      '이 파일은 여기서 열거나 저장할 수 없습니다(256 KiB 이하의 .php, .js, .py, .sql, .go, .java 또는 .sh 텍스트 파일이어야 합니다).',
  },
};
