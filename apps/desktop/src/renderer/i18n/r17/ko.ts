import type { TextosR17 } from './es';

export const r17Ko: TextosR17 = {
  zenpas: {
    ayuda:
      '저는 WolfCore Dev의 도우미 Zen-Pas입니다. 무엇이든 이야기하고 부탁하실 수 있습니다. “내일 5시에 Ana에게 전화하라고 알려 줘”, “10분 타이머 맞춰 줘”, “커피 사기 메모해 줘”처럼요. 제가 준비하면 버튼으로 확인해 주세요.',
    nota: '알림, 알람, 메모, 서비스를 준비합니다. 확인하기 전에는 아무것도 실행되지 않습니다.',
    listo: '준비되었습니다. 살펴보고 확인해 주세요:',
    grupo: 'Zen-Pas가 제안한 작업',
    tipos: {
      recordatorio: '알림',
      evento: '캘린더 일정',
      alarma: '알람',
      temporizador: '타이머',
      nota: '메모',
      herramienta: '도구 열기',
      servicio: '서비스',
    },
    hacer: {
      recordatorio: '알림 만들기',
      evento: '일정 만들기',
      alarma: '알람 만들기',
      temporizador: '타이머 시작',
      nota: '메모 저장',
      herramienta: '열기',
    },
    operaciones: {
      iniciar: '시작',
      detener: '중지',
      reiniciar: '다시 시작',
    },
    repite: {
      diaria: '매일',
      semanal: '매주',
      mensual: '매월',
    },
    proximaVez: '다음에 그 시각이 되면 한 번 울립니다',
    duracion: (minutos: number) => `${minutos}분`,
    haciendo: '잠시만요…',
    hecho: '완료',
    estaEn: '위치:',
    ver: '보기',
    descartar: '취소',
    descartada: '취소했습니다. 아무것도 하지 않았습니다.',
    paso: '이미 지난 시각입니다. 앞으로의 시각으로 다시 말씀해 주세요.',
    servicioAusente: '설치되지 않은 서비스입니다.',
    instalar: '설치할 항목 보기',
  },
  sandbox: {
    windowsTexto: '직접 켜려면 Windows 기능 창을 열고 다음 항목을 선택하세요:',
    guiaTitulo: '무엇을 선택할지, 단계별로',
    guiaMarque:
      '“Windows 샌드박스”(영어로 “Windows Sandbox”)를 찾아 선택하세요. 다른 항목은 필요 없습니다.',
    guiaSiGris: '확인란이 회색이면 먼저 컴퓨터의 BIOS 또는 UEFI에서 가상화를 켜야 합니다.',
  },
  ia: {
    configurarPasos: '단계별로 설정',
    ocultarPasos: '단계 숨기기',
    pasosOmni: 'OmniRoute 단계별 설정',
    segunLmStudio: 'LM Studio 정보입니다.',
    estimadoNombre: '모델 이름으로 추정했습니다.',
  },
  motores: {
    titulo: '컨테이너 엔진',
    descripcion: {
      docker:
        '가장 널리 쓰이고 문서도 가장 많습니다. Docker Desktop에는 Compose가 포함되어 있습니다.',
      podman: '자유롭고 가볍습니다. 계정도 상시 실행 서비스도 필요 없습니다.',
    },
    enUso: '현재 사용 중',
    usar: (motor: string) => `${motor} 사용`,
    instalar: (motor: string) => `${motor} 단계별 설치`,
    ponerEnMarcha: '실행하기',
  },
  inicio: {
    pasos: {
      servidor: '이 컴퓨터에서 페이지를 보여 주는 프로그램입니다.',
      stack: '프로젝트에서 쓰는 언어와 데이터베이스입니다.',
      https: '브라우저 자물쇠를 로컬에서도 사용합니다.',
      sitio: '모두 잘 되는지 확인할 나만의 페이지입니다.',
    },
    siguiente: '다음 단계',
    pendiente: '대기 중',
  },
  edicion: {
    titulo: 'Windows Home에서 Windows Pro로',
    actual: '현재 사용 중인 에디션',
    paraCasa: '가정용',
    paraTrabajar: '업무와 프로그래밍용',
    queGana: 'Windows Pro에 추가되는 기능',
    yaTiene: 'Windows Pro에서 이미 쓸 수 있는 기능',
    ventajas: {
      bitlocker: '디스크를 암호화합니다. 도난당해도 파일을 읽을 수 없습니다.',
      hyperv: 'Windows에 포함된 가상 머신입니다.',
      sandbox: '프로그램을 안전하게 시험하는 일회용 Windows입니다.',
      remoto: '다른 컴퓨터에서 이 컴퓨터에 접속합니다.',
    },
    pasoCambiar: '에디션 변경',
    pasoActivar: 'Windows Pro 정품 인증',
  },
  telegramAgenda: '알림, 메모, 알람: 만들기, 변경, 삭제',
};
