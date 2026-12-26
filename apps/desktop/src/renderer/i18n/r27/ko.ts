import type { TextosR27 } from './es';

export const r27Ko: TextosR27 = {
  solucionar: {
    solucionar: '해결하기',
    todo: (n: number): string => `모두 해결 (${n})`,
    env: '변수 열기 (.env)',
    encargo: (x: string): string =>
      `프로젝트 ${x} 코드의 다음 문제를 고쳐 주세요. 필요한 부분만 바꾸고 무엇을 바꿨는지 알려 주세요:`,
    encargoRecorrido: (x: string): string =>
      `사이트에서 흐름 ‘${x}’이(가) 실패합니다. 작동하도록 프로젝트 코드를 고쳐 주세요:`,
    queHara: '정확한 파일로 ‘AI로 편집’을 엽니다. 저장하기 전에 모든 변경을 볼 수 있습니다.',
    claveLocal:
      '이 파일에는 키가 적혀 있어 인터넷으로 보내지 않습니다. 이 컴퓨터의 모델을 고르고 보내기를 누르세요.',
    envNota:
      '.env를 .gitignore에 추가합니다. .env가 이미 저장소에 올라갔다면 ‘git rm --cached .env’로 빼고 키를 바꾸세요.',
    historial: '여기에서 한 수정',
    historialNota: '다시 검사해 더 이상 나타나지 않는지 확인하세요.',
    verCambios: '변경 보기',
    pendiente: (n: number): string => `결정할 항목 ${n}개`,
    aplicado: '적용됨',
    resuelto: '확인됨: 더 이상 나타나지 않음',
    sigue: '적용했지만 아직 나타남',
    sinCambios: '변경 없음',
    volver: '다시 검사',
    vieneDe: (x: string): string => `수정 중: ${x}`,
    enCurso: '이 프로젝트에서 이미 변경이 진행 중입니다. 끝나면 보내기를 누르세요.',
  },
  permiso: {
    titulo: 'WolfCore Dev에 권한이 필요합니다',
    motivos: {
      hosts: '프로젝트 도메인을 이 컴퓨터의 hosts 파일에 기록하여 이름으로 열 수 있게 합니다.',
      cortafuegos: 'WolfCore Dev 프로그램으로 들어오는 연결을 허용하던 방화벽 규칙을 변경합니다.',
      servicio: '시스템 서비스를 중지합니다.',
      proceso: '시스템이 보호하는 프로세스를 종료합니다.',
      memoria: '시스템이 대기 상태로 보관하는 메모리를 비웁니다.',
      variables: '컴퓨터 전체의 환경 변수를 변경합니다.',
      sistema: '시스템 구성 요소를 설치하거나 켭니다.',
      general: '방금 요청하신 시스템 변경을 수행합니다.',
    },
    windows:
      '“허용”을 누르면 확인을 위해 Windows 보안 창이 열립니다. 표시되는 “Windows PowerShell”은 WolfCore Dev가 콘솔을 열지 않고 변경할 때 사용하는 Windows 도구입니다. “예”를 누르세요.',
    unix: '“허용”을 누르면 시스템이 자체 창을 열어 암호를 묻습니다. WolfCore Dev는 암호를 절대 볼 수 없습니다.',
    permitir: '허용',
  },
  comprobado: { resuelto: '확인됨: 해결되었습니다', sigue: '확인됨: 변화가 없습니다' },
  editorIa: {
    ia: 'AI',
    mostrar: 'AI 패널 표시',
    ocultar: 'AI 패널 숨기기',
    cambios: 'AI 변경 사항',
    abrir: '편집기에서 열기',
    sinGuardar: (x: string): string =>
      `${x}에 저장하지 않은 변경 사항이 있습니다. AI는 저장된 내용을 읽으므로 먼저 저장한 뒤 물어보세요.`,
    pista:
      'AI가 열린 파일을 봅니다. 몇 줄을 선택하고 Ctrl+L을 누르면 그 부분만 물어볼 수 있습니다.',
  },
  conexion: {
    mejoraClasica:
      '기존 방식(Lanczos)으로 확대합니다. 내 컴퓨터에서 선명하게 처리하며 없는 디테일을 만들어 내지 않습니다.',
    tipo: '무엇에 연결하시나요?',
    ssh: 'Linux 또는 VPS(SSH)',
    rdp: 'Windows(데스크톱)',
    buscar: '서버 검색…',
    sinResultados: '일치하는 서버가 없습니다.',
    grupo: '그룹(선택 사항)',
    grupoEjemplo: '고객, 운영…',
    guardarYRecordar: '이 서버를 저장하고 비밀번호 기억(암호화)',
    pantalla: '화면',
    pantallas: {
      completa: '전체 화면',
      monitores: '모든 모니터',
      ventana: (x: string): string => `${x} 창`,
    },
    administrar: '서버의 관리 세션으로 들어가기',
    rdpAyuda:
      '시스템의 원격 데스크톱이 별도 창에서 열리고 클립보드를 공유합니다. 서버에서 원격 데스크톱이 켜져 있어야 합니다.',
    abierto: {
      puesta: '원격 데스크톱을 열었습니다. 입력한 사용자와 비밀번호로 로그인합니다.',
      sistema:
        '원격 데스크톱을 열었습니다. Windows가 이 서버용으로 이미 저장된 비밀번호를 사용합니다. 바꾸려면 Windows 자격 증명 관리자를 여세요.',
      pedira: '원격 데스크톱을 열었습니다. 나타난 창에 비밀번호를 입력하세요.',
    },
    faltan: '서버와 사용자를 입력하세요.',
    archivos: {
      boton: '파일',
      titulo: '서버 파일',
      carpeta: '서버 폴더',
      arriba: '상위 폴더',
      recargar: '다시 읽기',
      nueva: '새 폴더',
      subir: '파일 업로드',
      bajar: '다운로드',
      renombrar: '이름 바꾸기',
      nombre: '이름',
      vacia: '이 폴더는 비어 있습니다.',
      leyendo: '폴더를 읽는 중…',
      recortada: (x: number): string => `파일이 더 있습니다. 처음 ${x}개만 표시합니다.`,
      subidos: (x: number): string => `업로드한 파일: ${x}`,
      existe: (x: string): string => `“${x}”이(가) 이미 서버에 있습니다. 바꿀까요?`,
      reemplazar: '바꾸기',
      omitir: '건너뛰기',
      borrarTitulo: (x: string): string => `서버에서 “${x}” 삭제`,
      borrarTexto: '서버에서 삭제되며 되돌릴 수 없습니다. 폴더는 비어 있을 때만 삭제됩니다.',
      dosPaneles: {
        paneles: '두 패널',
        esteEquipo: '이 컴퓨터',
        servidor: '서버',
        alServidor: '서버로 복사',
        aqui: '여기로 복사',
        copiados: '복사됨',
        elige: '복사할 파일을 선택하세요.',
        unidades: '드라이브',
        aPapelera: '휴지통으로 이동하며, 거기서 복원할 수 있습니다.',
      },
    },
  },
  google: {
    agendaVacia: '일정에 아직 보낼 이벤트가 없습니다.',
  },
};
