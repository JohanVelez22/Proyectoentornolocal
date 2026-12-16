import type { TextosP6 } from './es';

/** “로컬 AI 준비하기”, P6 (ko). `es.ts`와 같은 형태. */
export const p6Ko: TextosP6 = {
  titulo: '로컬 AI 준비하기',
  intro:
    'Zen-Pas와 채팅은 인터넷으로 아무것도 보내지 않고 사용자의 컴퓨터에서 답변할 수 있습니다. 이 안내는 Ollama를 설치하고, 컴퓨터에 맞는 모델을 내려받아 바로 쓸 수 있게 준비합니다. 직접 요청하기 전에는 아무것도 내려받지 않습니다.',
  abrir: '로컬 AI 준비하기',
  abrirDetalle: '여섯 단계 안내: Ollama를 설치하고, 컴퓨터에 맞는 모델을 고르고, 시험해 봅니다.',
  ahoraNo: '나중에',
  ahoraNoDetalle: '이 안내는 언제든지 AI › 로컬 모델에서 다시 열 수 있습니다.',
  terminar: '마침',
  cargando: '컴퓨터 정보를 읽는 중…',
  errorLeer: '컴퓨터 정보를 읽지 못했습니다. “다시 확인”을 누르십시오.',
  completo:
    '로컬 AI가 준비되었습니다. 이제 Zen-Pas와 채팅이 컴퓨터 밖으로 나가지 않고 답변할 수 있습니다.',
  instalar: {
    titulo: 'Ollama 설치',
    explicacion:
      'Ollama는 컴퓨터에서 모델을 실행하는 무료 프로그램입니다. WolfCore Dev 폴더에 저장되며 다른 것은 바꾸지 않습니다.',
    hecho: (version: string) => `Ollama ${version} 설치됨`,
    hechoSinVersion: 'Ollama 설치됨',
    hechoExterno: '컴퓨터에 이미 있는 Ollama를 사용합니다',
    accion: 'Ollama 설치',
    huella: (version: string) =>
      `Ollama ${version}을(를) 공식 페이지에서 내려받고, 사용하기 전에 SHA-256 체크섬을 확인합니다.`,
    sinHuella:
      '현재 SHA-256 체크섬이 공개된 Ollama 버전이 없어 이 안내에서는 설치하지 않습니다. 서비스에서 확인할 수 있습니다.',
    irServicios: '서비스 열기',
    fallo: 'Ollama를 설치하지 못했습니다. 인터넷 연결을 확인하고 다시 시도하십시오.',
  },
  iniciar: {
    titulo: 'Ollama 시작',
    explicacion:
      '모델을 내려받고 사용하려면 Ollama가 켜져 있어야 합니다. 이 컴퓨터(127.0.0.1)에서만 수신합니다.',
    hecho: 'Ollama가 켜져 있습니다',
    hechoExterno: '사용 중인 Ollama가 이미 켜져 있습니다',
    accion: 'Ollama 시작',
    fallo: 'Ollama가 시작되지 않았습니다. 서비스를 열어 원인을 확인하고 다시 시도하십시오.',
  },
  elegir: {
    titulo: '모델 선택',
    explicacion:
      '컴퓨터의 메모리에 따라 단계를 추천합니다. 단계를 바꾸거나 원하지 않는 항목의 선택을 해제할 수 있습니다.',
    hecho: (n: number, tam: string) => `내려받을 모델 ${n}개 · ${tam}`,
    hechoNada: '모델을 이미 내려받았습니다',
    niveles: {
      ligero: {
        nombre: '가벼움',
        porQue: 'RAM 8 GB 컴퓨터용: 간단한 질문에 빠르게 답합니다.',
      },
      equilibrado: {
        nombre: '균형',
        porQue: 'RAM 16 GB 또는 8 GB 그래픽 카드용: 품질과 속도의 균형이 좋습니다.',
      },
      potente: {
        nombre: '강력함',
        porQue: 'RAM 32 GB 또는 16 GB 그래픽 카드용: 공간을 더 쓰는 대신 가장 좋은 답변을 줍니다.',
      },
    },
    nivelesGrupo: '단계',
    ocupa: (tam: string) => `${tam}를 차지합니다.`,
    yaTodo: '이미 내려받았습니다.',
    recomendado: '추천',
    noCabe: (ram: number, vram: number, tiene: string) =>
      `RAM ${ram} GB 또는 ${vram} GB 그래픽 카드가 필요합니다. 이 컴퓨터: ${tiene}.`,
    noCabeSinTarjeta: (ram: number, tiene: string) =>
      `RAM ${ram} GB가 필요합니다. 이 컴퓨터: ${tiene}.`,
    ramDe: (ram: string) => `RAM ${ram}`,
    ramYTarjeta: (ram: string, vram: string) => `RAM ${ram} 및 ${vram} 그래픽 카드`,
    memoriaDesconocida: '메모리를 읽지 못함',
    motivo: {
      vram: (nivel: string, vram: string) =>
        `그래픽 카드 메모리가 ${vram}이므로 “${nivel}” 단계를 추천합니다.`,
      ram: (nivel: string, ram: string) =>
        `컴퓨터의 RAM이 ${ram}이므로 “${nivel}” 단계를 추천합니다.`,
      insuficiente:
        '이 컴퓨터는 로컬 모델이 원활하게 답변하기에 메모리가 부족합니다. RAM이 최소 8 GB 필요합니다.',
      desconocido:
        '컴퓨터의 메모리를 읽지 못해 추천하는 단계가 없습니다. 모델을 직접 고를 수 있습니다.',
    },
    nube: 'Zen-Pas와 채팅을 클라우드 공급자와 함께 사용할 수 있습니다. 키만 있으면 됩니다.',
    irNube: 'AI › 클라우드 열기',
    modelos: '이 단계의 모델',
    usos: { chat: '대화', codigo: '프로그래밍', incrustaciones: '문서 검색' },
    idiomas: { multilingue: '여러 언어', ingles: '영어에 가장 적합' },
    alternativa: '다른 선택',
    yaDescargado: '이미 내려받음',
    noCabeModelo: (ram: number) => `RAM ${ram} GB가 필요합니다: 느리거나 불러오지 못합니다`,
    descarga: (tam: string, necesario: string) =>
      `내려받기: ${tam}. 필요한 여유 공간: ${necesario}.`,
    libre: (libre: string) => `모델 디스크의 여유 공간: ${libre}.`,
    libreDesconocido: '모델 디스크의 여유 공간을 읽지 못했습니다.',
    sinDisco: '공간이 부족합니다. 모델 선택을 해제하거나 디스크 공간을 확보하십시오.',
    sinChat: '대화용 모델을 하나 이상 선택하십시오.',
    sinNivel: '먼저 단계를 선택하십시오.',
    confirmar: '이 선택 사용',
    cambiar: '선택 변경',
    aMano: '모델 직접 고르기',
    externo:
      '응답하는 Ollama는 WolfCore Dev의 것이 아니며, 그 모델은 해당 프로그램이 관리합니다. 여기에서 내려받으려면 서비스에서 WolfCore Dev의 Ollama를 설치하고 시작하십시오.',
  },
  descargar: {
    titulo: '모델 내려받기',
    explicacion:
      'Ollama 공식 라이브러리에서 하나씩 내려받습니다. 그동안 애플리케이션을 계속 사용할 수 있습니다.',
    hecho: (n: number) => `모델 ${n}개 준비됨`,
    accion: (tam: string) => `${tam} 내려받기`,
    continuar: '내려받기 계속',
    cancelar: '내려받기 취소',
    estados: {
      cola: '대기 중',
      descargando: '내려받는 중',
      listo: '내려받음',
      cancelado: '취소됨',
      error: '내려받지 못함',
    },
    avance: (hecho: string, total: string) => `${hecho} / ${total}`,
    progresoDe: (modelo: string) => `${modelo} 내려받기`,
    fallo:
      '끝나지 않은 내려받기가 있습니다. 이미 내려받은 것은 그대로 유지됩니다. 다시 시도하면 멈춘 곳에서 이어집니다.',
  },
  asignar: {
    titulo: '모델 지정',
    explicacion:
      '애플리케이션의 각 부분이 사용할 모델을 선택하십시오. 나중에 각각의 모델 선택기에서 바꿀 수 있습니다.',
    zenpas: 'Zen-Pas (도우미)',
    chat: '채팅',
    incrustaciones: '문서 검색',
    ninguno: '없음',
    notaIncrustaciones: '문서 검색용으로 선택됩니다. 대화에는 사용할 수 없습니다.',
    accion: '이 모델 사용',
    sinModelo: 'Zen-Pas용 모델과 채팅용 모델을 각각 선택하십시오.',
    hecho: (zenpas: string, chat: string) => `Zen-Pas: ${zenpas} · 채팅: ${chat}`,
  },
  probar: {
    titulo: '시험하기',
    explicacion:
      '모델이 이 컴퓨터에서 답변하는지 확인하는 짧은 질문입니다. 처음에는 모델을 메모리에 불러오느라 더 오래 걸립니다.',
    pregunta: '한 문장으로 답하십시오: 웹 서버란 무엇입니까?',
    laPregunta: '질문',
    accion: '시험 실행',
    repetir: '시험 다시 하기',
    pensando: '모델이 답변하는 중…',
    respuesta: '답변',
    hecho: (modelo: string, segundos: string) => `${modelo}이(가) ${segundos}초 만에 답변했습니다`,
    fallo: '모델이 답변하지 않았습니다. Ollama가 아직 켜져 있는지 확인하고 다시 시도하십시오.',
  },
  auto: {
    opcion: '로컬 AI 준비하기',
    detalle: (modelo: string, tam: string) =>
      `마치면 Ollama를 설치하고 ${modelo}을(를) 내려받습니다(${tam}). Zen-Pas와 채팅은 인터넷으로 아무것도 보내지 않고 이 컴퓨터에서 답변합니다.`,
    detalleYa: (modelo: string) =>
      `${modelo}이(가) 이미 있습니다. 마치면 아무것도 내려받지 않고 Zen-Pas와 채팅에 지정합니다.`,
    cambiar: '지금 선택을 해제하거나, 나중에 AI › 로컬 모델에서 모델을 바꿀 수 있습니다.',
    titulo: '로컬 AI',
    fases: {
      instalar: 'Ollama 설치 중…',
      iniciar: 'Ollama 시작 중…',
      descargar: '모델 내려받는 중…',
      asignar: '모델 지정 중…',
    },
    lista: (modelo: string) =>
      `로컬 AI가 준비되었습니다. Zen-Pas와 채팅이 ${modelo}을(를) 사용합니다.`,
    cancelar: '취소',
    cancelada: '로컬 AI 준비가 취소되었습니다. 이미 내려받은 것은 그대로 유지됩니다.',
    reintentar: '다시 시도',
    despues: '나중에 AI › 로컬 모델에서도 할 수 있습니다.',
    sigue: '이 창을 닫아도 됩니다. 준비는 계속되며 진행 상황은 AI › 로컬 모델에서 볼 수 있습니다.',
  },
};
