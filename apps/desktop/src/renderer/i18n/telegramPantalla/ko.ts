import type { TextosTelegramPantalla } from './es';

/** Pantalla Telegram (P9a) en ko. Misma forma que `es.ts`. */
export const telegramPantallaKo: TextosTelegramPantalla = {
  descripcion:
    'Telegram 봇: 연결, 대화, 응답에 쓰는 모델, 이벤트. 이 부분은 질문에 답하기만 하며 채팅에서 어떤 작업도 실행하지 않습니다.',
  etiquetaPestanas: 'Telegram 섹션',
  pestanas: {
    conexion: '연결',
    conversacion: '대화',
    modelo: '모델',
    eventos: '이벤트',
  },
  proximamente: '곧 제공',
  proximos: {
    comandos: '명령 및 권한',
    comandosAyuda: '봇이 받아들이는 명령과 사용할 수 있는 사람을 선택합니다.',
    seguridad: '보안(PIN)',
    seguridadAyuda: '채팅에서 어떤 작업이든 하기 전에 PIN을 요구합니다.',
  },
  tarjetaAjustes: {
    texto:
      'Telegram에는 전용 화면이 있습니다: 연결, 대화, 응답에 쓰는 모델, 이벤트.',
    abrir: 'Telegram 열기',
  },
  modelo: {
    titulo: '응답에 쓰는 모델',
    ayuda:
      '채팅의 자유 텍스트에는 여기서 고른 모델로 Zen-Pas가 답합니다. 이 컴퓨터의 모델이나 AI에서 설정한 모든 공급자를 쓸 수 있습니다.',
    responde: '응답 모델: {modelo}',
    sinModelo:
      '지금은 사용할 수 있는 모델이 없습니다. 봇이 채팅에서 답할 수 없다고 알려 줍니다.',
    nube: 'Telegram 채팅 메시지가 {proveedor}(으)로 전송됩니다.',
    nubeAyuda:
      '처음에는 봇이 채팅에서 알려 주고 “예”라는 답을 기다립니다. 비밀 보호는 계속 켜져 있어 키가 든 메시지는 전송되지 않습니다.',
    ultima: '마지막 응답: {modelo}, {segundos}초.',
    lentaTitulo: '로컬 모델의 응답이 느립니다',
    lenta:
      '마지막 응답에 {segundos}초가 걸렸습니다. 더 가벼운 로컬 모델이나 클라우드 모델을 사용해 보세요(이 경우 채팅 텍스트가 이 컴퓨터 밖으로 나갑니다).',
    irIa: 'AI에서 모델 보기',
    escribiendo: '모델이 생각하는 동안 채팅에는 “입력 중…”이 표시됩니다.',
  },
  conversacion: {
    titulo: '대화',
    ayuda:
      '연결된 채팅이 받고 보낸 내용입니다(토큰과 키 제외). 이 컴퓨터에만 저장됩니다.',
    verComoChat: '채팅으로 보기',
    mensajeRecibido: '{hora}에 받은 메시지',
    mensajeEnviado: '{hora}에 보낸 메시지',
    sistema: '시스템',
  },
  eventos: {
    titulo: '이벤트',
    ayuda:
      '봇의 모든 메시지, 명령, 답장을 id, 채팅, 결과, 소요 시간과 함께 기록합니다. 토큰이나 키는 포함되지 않습니다.',
    tope: '최근 이벤트 {n}개를 보관합니다.',
    vacio: '아직 이벤트가 없습니다.',
    columnas: {
      id: 'Id',
      hora: '시간',
      chat: '채팅',
      usuario: '사용자',
      tipo: '유형',
      resumen: '요약',
      resultado: '결과',
      duracion: '소요 시간',
    },
    tipos: { mensaje: '메시지', comando: '명령', respuesta: '답장' },
    resultados: {
      ok: '성공',
      error: '오류',
      ignorado: '무시됨',
      limitado: '제한',
      pendiente: '진행 중',
    },
    exportar: 'CSV 내보내기',
    exportado: 'CSV를 저장했습니다.',
    verEnRegistros: '로그에서 보기',
    borrar: '이벤트 지우기',
    borrarTitulo: 'Telegram 이벤트를 지울까요?',
    borrarTexto: '이 컴퓨터의 이벤트 목록을 지웁니다. Telegram에서는 아무것도 바뀌지 않습니다.',
    errorExportar: 'CSV를 내보내지 못했습니다',
  },
};

