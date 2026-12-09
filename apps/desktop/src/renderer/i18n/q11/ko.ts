import type { TextosQ11 } from './es';

/** Ronda Q11 (ko): modo «Hablar», regla del Chat y guardar código. Misma forma que `es.ts`. */
export const q11Ko: TextosQ11 = {
  hablar: {
    boton: '말하기',
    abrir: '음성으로 대화',
    parar: '중지',
    pararAyuda: '음성 대화 끝내기 (Esc)',
    region: '음성 대화',
    estados: {
      escuchando: '듣는 중…',
      transcribiendo: '받아쓰는 중…',
      pensando: '생각하는 중…',
      hablando: '말하는 중…',
    },
    pistas: {
      escuchando: '원할 때 말하십시오. 말을 멈추면 전송됩니다.',
      transcribiendo: '음성을 텍스트로 바꾸는 중입니다.',
      pensando: '답변을 준비하고 있습니다. 말하면 끼어들 수 있습니다.',
      hablando: '말하면 끼어들 수 있습니다.',
    },
    manosLibres: '핸즈프리',
    manosLibresAyuda: '답변이 끝나면 자동으로 다시 듣습니다.',
    nivel: '마이크 음량',
    noEntendido: '알아듣지 못했습니다. 다시 말씀해 주십시오.',
    detenido: {
      silencio: '한동안 아무 소리도 들리지 않아 듣기를 멈췄습니다.',
      microfono:
        '마이크를 사용할 수 없습니다. 연결되어 있는지, Windows에서 허용하는지 확인하십시오.',
      pausa: '화면의 안내를 확인한 뒤 다시 말하기를 누르십시오.',
      error: '오류 때문에 음성 대화가 멈췄습니다.',
    },
    sinTranscripcionTitulo: '음성 텍스트 변환이 없습니다',
    sinTranscripcionTexto:
      '도우미와 대화하려면 음성을 텍스트로 바꿔야 합니다. AI › 음성에서 설정하십시오. 로컬 모델이면 인터넷 없이 작동합니다.',
    configurar: '음성 텍스트 변환 설정',
    vozSistema:
      '시스템 음성으로 답합니다. 더 자연스러운 음성을 원하면 AI › 음성에서 신경망 음성을 선택하십시오.',
    soloTexto: '이 컴퓨터에는 소리 내어 읽을 음성이 없습니다. 답변은 화면에만 표시됩니다.',
    cerrar: '닫기',
  },
  chat: {
    fueraDeNormas:
      '이 질문은 채팅 규칙에서 벗어납니다. WolfCore Dev 도움말은 Zen-Pas에게 물어보십시오.',
    abrirZenPas: 'Zen-Pas 열기',
    guardarArchivo: '파일로 저장',
    guardarArchivoAyuda: '이 코드를 컴퓨터의 파일로 저장합니다',
    archivoGuardado: '파일을 저장했습니다.',
    pegarAyuda: 'Ctrl+V로 스크린샷을 붙여 넣거나 파일을 대화로 끌어 놓으십시오.',
  },
};
