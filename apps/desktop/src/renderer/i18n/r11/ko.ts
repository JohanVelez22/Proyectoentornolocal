import type { TextosR11 } from './es';

/** Ronda del 11 de diciembre (ko). Misma forma que `es.ts`. */
export const r11Ko: TextosR11 = {
  pdf: {
    pistaEditar:
      '두 번 클릭하거나 Enter를 누르거나, 이미 선택된 경우 한 번 클릭하여 텍스트를 편집합니다',
    editarTexto: '텍스트 편집',
    editarTextoAyuda: '선택한 텍스트나 메모에 입력합니다(두 번 클릭이나 Enter로도 가능합니다)',
    cambiadoTitulo: 'PDF가 편집기 밖에서 변경되었습니다',
    cambiadoTexto: (nombre: string) =>
      `여기에서 연 뒤에 다른 프로그램이 ${nombre} 파일을 변경하거나 옮기거나 삭제했습니다. 아직 아무것도 저장되지 않았습니다. 지금 바꾸면 그 변경 내용이 사라집니다.`,
    cambiadoOpciones:
      '가장 안전한 방법은 작업 내용을 사본으로 저장하는 것입니다. “다시 불러오기”는 지금 디스크에 있는 내용을 가져오고 여기에서 편집한 내용을 버립니다. “그래도 바꾸기”는 지금 디스크에 있는 내용의 사본을 먼저 저장합니다.',
    cambiadoCopia: '사본으로 저장…',
    cambiadoRecargar: '다시 불러오기',
    cambiadoReemplazar: '그래도 바꾸기',
  },
  redes: {
    tipos: { wifi: 'Wi-Fi', ethernet: '유선', otro: '다른 네트워크' },
    recomendada: '권장',
    sinSalida: '인터넷 연결 없음',
    elegir: '이 컴퓨터는 여러 네트워크에 연결되어 있습니다. 휴대폰도 연결된 네트워크를 선택하세요.',
    consejo:
      '휴대폰은 이 컴퓨터와 같은 Wi-Fi 네트워크에 연결되어 있어야 합니다(모바일 데이터나 게스트 네트워크는 안 됩니다). VPN 주소는 표시하지 않습니다. 휴대폰에서 접속할 수 없기 때문입니다.',
  },
  disco: {
    progreso: (hechas: number, total: number) => `${total}개 범주 중 ${hechas}개 확인함`,
    encontrado: (x: string) => `지금까지 찾은 항목: ${x}`,
    detenerYVer: '중지하고 찾은 항목 보기',
    incompleto:
      '검색이 완료되지 않았습니다. 지금까지 찾은 항목을 표시합니다. “추가 정리 옵션”에서는 모든 항목을 확인합니다.',
  },
  sandbox: {
    intro:
      'Windows Sandbox는 컴퓨터 안에서 실행되는 일회용 Windows입니다. 설치 프로그램, 스크립트 또는 의심스러운 파일을 시험해 보세요. 닫으면 내부에서 일어난 모든 일이 삭제됩니다.',
    comprobar: '다시 확인',
    comprobando: 'Windows Sandbox를 확인하는 중…',
    estados: {
      disponible: '사용할 준비 완료',
      'no-activada': '활성화되지 않음',
      'reinicio-pendiente': '다시 시작 필요',
      'virtualizacion-apagada': '가상화 꺼짐',
      'edicion-home': 'Windows Home에는 포함되지 않음',
      'no-windows': 'Windows에서만 사용 가능',
    },
    motivos: {
      'no-windows': 'Windows Sandbox는 Windows에서만 사용할 수 있습니다.',
      'edicion-home':
        'Windows Sandbox는 Windows Pro, Enterprise, Education에서만 제공됩니다. 사용 중인 컴퓨터는 Windows Home이므로 여기에서 활성화할 수 없습니다.',
      'no-activada':
        'Windows Sandbox는 사용 중인 Windows에 포함되어 있지만 기능이 활성화되어 있지 않습니다. 도구 › Windows Sandbox에서 활성화할 수 있습니다.',
      'reinicio-pendiente':
        'Windows Sandbox가 이미 활성화되었습니다. 사용하려면 컴퓨터를 다시 시작해야 합니다.',
      'virtualizacion-apagada':
        'BIOS/UEFI에서 프로세서 가상화가 꺼져 있으며, Windows Sandbox에는 가상화가 필요합니다.',
    },
    irActivar: '도구에서 활성화',
    homeTitulo: 'Windows Home에는 Windows Sandbox가 포함되어 있지 않습니다',
    homeTexto:
      'Microsoft는 Windows Pro, Enterprise, Education에만 포함합니다. Home에서는 활성화할 것이 없으며, 사용하려면 Windows Pro로 전환해야 합니다.',
    verHomeAPro: '“Home에서 Pro로” 보기',
    activarTitulo: 'Windows Sandbox 활성화',
    activarIntro:
      '사용 중인 Windows에 포함되어 있지만 꺼져 있습니다. WolfCore Dev는 Windows 공식 도구인 DISM으로 활성화합니다. Windows가 관리자 권한을 한 번 요청하며, 이후 다시 시작해야 합니다.',
    activar: 'Windows Sandbox 활성화',
    activando: '기능을 활성화하는 중입니다(몇 분 걸릴 수 있습니다)…',
    dlgTitulo: 'Windows Sandbox를 활성화하시겠습니까?',
    dlgOrden: '관리자 권한으로 다음 명령을 실행합니다:',
    dlgEfecto:
      '“Windows 샌드박스” 기능만 활성화하며 다른 것은 변경하지 않습니다. 사용하려면 컴퓨터를 다시 시작해야 하며, 다시 시작은 자동으로 이루어지지 않습니다.',
    dlgEntiendo: 'Windows가 관리자 권한을 요청한다는 것을 이해했습니다',
    dlgBoton: '활성화',
    resActivado: 'Windows Sandbox가 활성화되었습니다. 사용을 시작하려면 컴퓨터를 다시 시작하세요.',
    resCancelado: '관리자 권한 요청이 취소되었습니다. 변경된 것은 없습니다.',
    resTiempo: '관리자 권한 요청에 제때 응답하지 않았습니다. 변경된 것은 없습니다.',
    resFallo:
      'Windows가 기능을 활성화하지 못했습니다. 아래 단계에서 무슨 일이 있었는지 확인하세요.',
    reinicioTitulo: '컴퓨터 다시 시작',
    reinicioTexto:
      'Windows Sandbox 설치는 다시 시작할 때 완료됩니다. 먼저 작업을 저장하세요. 이후 여기로 돌아오면 자동으로 감지됩니다.',
    reiniciarAhora: '지금 다시 시작…',
    masTarde: '나중에 다시 시작',
    recordatorio: '다시 시작한 후 이 도구로 돌아오세요. Windows Sandbox를 사용할 수 있습니다.',
    programado: '컴퓨터가 1분 후에 다시 시작됩니다.',
    horaReinicio: '다시 시작 시각:',
    cancelarReinicio: '다시 시작 취소',
    reinicioCancelado: '다시 시작이 취소되었습니다.',
    dlgReinicioTitulo: '지금 컴퓨터를 다시 시작하시겠습니까?',
    dlgReinicioTexto:
      '컴퓨터가 60초 후에 다시 시작됩니다. 작업을 저장하세요. 다시 시작되기 전에는 여기에서 취소할 수 있습니다.',
    dlgReinicioBoton: '60초 후 다시 시작',
    virtTexto:
      '컴퓨터의 BIOS/UEFI에서 가상화(보통 Intel VT-x, AMD-V 또는 SVM이라고 합니다)를 활성화한 후 다시 확인하세요.',
    usarTitulo: '무엇을 여시겠습니까?',
    vacio: '빈 Windows',
    vacioAyuda: '사용자의 폴더 없이, 처음부터 내려받아 시험해 볼 때 사용합니다.',
    conCarpeta: '사용자의 폴더와 함께',
    conCarpetaAyuda: '폴더가 Sandbox 안에 표시되며, 기본값은 읽기 전용입니다.',
    elegirCarpeta: '폴더 선택…',
    cambiarCarpeta: '변경…',
    escritura: 'Sandbox가 폴더를 수정하도록 허용',
    avisoEscritura:
      '쓰기를 허용하면 내부에서 실행한 것이 컴퓨터에 있는 해당 폴더의 파일을 변경하거나 삭제할 수 있습니다. 필요한 경우가 아니라면 읽기 전용으로 두세요.',
    dondeEsta:
      '내부에서는 폴더가 바탕 화면에 “Carpeta”라는 이름(Sandbox 안의 폴더 이름)으로 표시됩니다.',
    abrir: 'Windows Sandbox 열기',
    faltaCarpeta: '먼저 폴더를 선택하세요.',
    confirmarVacio: '사용자의 폴더 없이 일회용 Windows가 열립니다.',
    confirmarCarpeta: (carpeta: string) =>
      `“${carpeta}” 폴더를 읽기 전용으로 하여 일회용 Windows가 열립니다.`,
    confirmarCarpetaEscritura: (carpeta: string) =>
      `“${carpeta}” 폴더를 쓰기 가능하게 하여 일회용 Windows가 열립니다. 내부에서 실행한 것이 폴더를 변경할 수 있습니다.`,
  },
  chat: {
    irAlFinal: '맨 끝으로 이동',
    irAlFinalNuevos: (n: number) => `맨 끝으로 이동: 새 메시지 ${n}개`,
  },
};
