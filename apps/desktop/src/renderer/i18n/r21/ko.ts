import type { TextosR21 } from './es';

export const r21Ko: TextosR21 = {
  terminal: {
    lista: {
      nombre: '터미널 녹화',
      descripcion: '이 컴퓨터의 콘솔에서 하는 작업을 녹화해 저장하고 asciinema 링크로 공유하세요.',
    },
    claves: '녹화 기록 콘솔 튜토리얼 시연 링크 공유 동영상',
    pestanas: { grabar: '녹화', mias: '내 녹화', reproductor: '플레이어', cuenta: '계정' },
    consola: '콘솔',
    titulo: '제목(선택 사항)',
    tituloEjemplo: 'Laravel 설치 단계별 안내',
    donde: '여는 위치',
    lugares: { inicio: '내 폴더', proyecto: '프로젝트', otra: '다른 폴더' },
    elegirCarpeta: '폴더 선택…',
    faltaConsola: '콘솔을 선택하세요.',
    faltaProyecto: '프로젝트를 선택하세요.',
    faltaCarpeta: '폴더를 선택하세요.',
    faltaNombre: '이름을 입력하세요.',
    aviso:
      '출력된 키를 포함해 콘솔에 나타나는 모든 내용이 녹화됩니다. 녹화는 이 컴퓨터에 남으며 “asciinema에 업로드”를 눌러야만 게시됩니다.',
    empezar: '열고 녹화',
    abriendo: '콘솔을 여는 중…',
    grabandoAyuda:
      '명령을 입력하세요. “중지하고 저장”을 누르거나 exit를 입력하면 녹화가 자동으로 저장됩니다.',
    detener: '중지하고 저장',
    guardando: '녹화를 저장하는 중…',
    guardada: '녹화를 저장했습니다',
    vacia: '저장된 내용이 없습니다. 콘솔에 텍스트가 표시되지 않았습니다.',
    reintentar: '다시 시도',
    otra: '새로 녹화',
    importar: '.cast 가져오기',
    abrirCarpeta: '폴더 열기',
    sinGrabaciones: '아직 녹화가 없습니다. “녹화”에서 만든 항목이 여기에 표시됩니다.',
    origenes: { local: '이 컴퓨터', remota: '서버', importada: '가져옴' },
    exportar: '사본 저장',
    renombrar: '이름 바꾸기',
    borrar: '삭제',
    borrarTitulo: '이 녹화를 삭제할까요?',
    borrarTexto: (n) =>
      `“${n}”이(가) 이 컴퓨터에서 삭제됩니다. asciinema에 업로드했다면 그곳에는 계속 게시됩니다.`,
    pegarTexto: (n) => `${n}줄을 붙여넣습니다. 줄바꿈마다 이 컴퓨터에서 명령이 실행될 수 있습니다.`,
    guardarEnMias: '내 녹화에 저장',
    cuentaTexto:
      '계정 없이도 녹화하고 저장할 수 있습니다. 만료되지 않는 링크를 게시하고 asciinema에서 관리하려면 계정을 연결하세요.',
    cuentaPasos: [
      '“내 계정과 연결”을 누르면 브라우저에서 asciinema가 열립니다.',
      '이메일로 로그인하세요. 비밀번호 없이 링크를 보내 줍니다.',
      '여기로 돌아오세요. 이 컴퓨터에서 업로드하는 항목이 계정에 저장됩니다.',
    ],
    cuentaNota:
      'WolfCore Dev는 이메일이나 세션을 볼 수 없으며, 이 컴퓨터의 식별자만 암호화해 보관합니다. 연결을 해제하려면 asciinema 계정 설정에서 제거하세요.',
  },
  voz: {
    lista: {
      nombre: '음성 녹음기',
      descripcion:
        '목소리를 녹음하거나 오디오를 열어 자르고, 잡음을 없애고, 이퀄라이저를 조절해 저장하세요. 모두 이 컴퓨터에서 처리됩니다.',
    },
    claves: '녹음 목소리 음성 오디오 마이크 이퀄라이저 자르기 잡음 메모 팟캐스트 내레이션',
    nombreInicial: '내 녹음',
    grabar: '녹음',
    detener: '중지',
    pausar: '일시 중지',
    seguir: '계속',
    abrir: '오디오 열기',
    microfono: '마이크',
    microfonoSistema: '시스템 기본',
    limpiarAlGrabar: '녹음할 때 울림과 잡음 줄이기',
    nivel: '마이크 음량',
    ayuda: '최대 20분. 오디오 파일을 여기에 끌어다 놓을 수도 있습니다.',
    grabandoAyuda: '막대가 초록색일 때 말하세요. 빨간색이 되면 마이크에서 조금 떨어지세요.',
    sinPermiso:
      '시스템이 마이크 사용을 허용하지 않습니다. 컴퓨터의 개인 정보 설정에서 켜고 다시 시도하세요.',
    sinMicrofono: '마이크를 찾을 수 없습니다. 연결한 뒤 다시 시도하세요.',
    falloMicrofono: '마이크를 열 수 없습니다. 다른 프로그램이 사용 중인지 확인하세요.',
    falloAudio: '이 파일은 열 수 있는 오디오가 아닙니다.',
    archivoGrande: '파일이 200MB를 넘습니다.',
    abriendo: '오디오를 여는 중…',
    limpiando: '잡음을 없애는 중…',
    sinRuido: '없앨 배경 잡음을 찾지 못했습니다.',
    onda: '오디오 파형',
    seleccion: '선택한 부분',
    elegido: (a, b) => `${a}부터 ${b}까지 선택됨`,
    comoElegir: '파형 위를 끌어서 일부를 선택하세요.',
    sinSeleccion: '먼저 파형의 일부를 선택하세요.',
    mientrasGraba: '먼저 녹음을 중지하세요.',
    escuchar: '듣기',
    parar: '중지',
    recortar: '이 부분만 남기기',
    quitar: '이 부분 빼기',
    silenciar: '무음 처리',
    fundidoEntrada: '페이드 인',
    fundidoSalida: '페이드 아웃',
    quitarRuido: '배경 잡음 없애기',
    normalizar: '음량 맞추기',
    deshacer: '실행 취소',
    rehacer: '다시 실행',
    nadaQueDeshacer: '취소할 변경 사항이 없습니다.',
    nadaQueRehacer: '다시 실행할 변경 사항이 없습니다.',
    descartar: '버리기',
    descartarTitulo: '이 오디오를 버릴까요?',
    descartarTexto: '저장하지 않은 내용은 사라집니다.',
    ecualizador: '이퀄라이저',
    ecualizadorAyuda: '들으면서 조절하세요. 들리는 그대로 저장됩니다.',
    preajuste: '스타일',
    propio: '사용자 지정',
    preajustes: {
      natural: '자연스럽게',
      clara: '또렷한 목소리',
      podcast: '팟캐스트',
      radio: '라디오',
      calida: '따뜻하게',
      telefono: '전화',
    },
    bandas: ['저음', '두께', '중음', '존재감', '밝기', '공기감'],
    cortarGraves: '쿵 소리와 웅웅거림 없애기',
    nivelar: '고른 목소리',
    volumen: '음량',
    nombre: '파일 이름',
    formato: '형식',
    formatoWav: 'WAV: 손실이 없어 계속 편집하기 좋습니다. 1분에 약 6MB입니다.',
    formatoOgg: 'OGG(Opus): 약 8분의 1 크기로 채팅으로 보내기 좋습니다.',
    guardar: '저장…',
    guardado: (ruta) => `${ruta}에 저장했습니다`,
  },
  acciones: {
    pinTitulo: 'PIN 입력',
    pinTexto: '원격 작업을 켜려면 여기에서도 PIN이 필요합니다.',
    pinCampo: 'PIN',
    activar: '켜기',
  },
  nube: {
    asistente: {
      nubeComo: '올리는 방법',
      nubeDirecta: '바로 올리기',
      nubeDirectaAyuda:
        'WolfCore Dev가 내 계정으로 각 백업을 클라우드에 바로 올립니다. 다른 설치는 필요 없습니다.',
      nubeApp: '앱으로',
      nubeAppAyuda: 'WolfCore Dev가 서비스 앱이 클라우드와 동기화하는 폴더에 각 백업을 둡니다.',
      nubeAppEncontrada: (s: string): string => `${s} 앱을 찾았습니다`,
      nubeAppFalta: (s: string): string =>
        `이 컴퓨터에서 ${s} 앱을 찾지 못했습니다. 공식 페이지에서 내려받아 로그인한 뒤 다시 찾거나 폴더를 선택하세요.`,
      nubeAppDescargar: (s: string): string => `${s} 내려받기`,
      nubeAppBuscar: '다시 찾기',
      nubeAppElegir: '폴더 선택…',
      nube: '클라우드에 올리기',
      nubeOpcionAyuda:
        'Google Drive, OneDrive, Dropbox, MEGA, pCloud 또는 Box: 계정으로 바로 올리거나 데스크톱 앱을 통해.',
      nubeServicio: '서비스',
      nubeCarpeta: '클라우드 폴더',
      nubePrograma:
        '클라우드에 바로 올리려면 무료 오픈 소스 프로그램 rclone(약 30MB)이 필요합니다. 공식 페이지에서 내려받고 사용 전에 지문을 확인합니다.',
      nubeProgramaAlterado:
        'rclone 프로그램이 내려받은 뒤 바뀌어 사용하지 않습니다. 다시 내려받으세요.',
      nubeInstalar: 'rclone 내려받기',
      nubeReinstalar: '다시 내려받기',
      nubeCuentaLista: (s: string): string => `${s} 계정 연결됨`,
      nubeDesconectar: '연결 해제',
      nubeCorreo: '계정 이메일',
      nubeClave: '비밀번호',
      nubeAyudaClave:
        '저장하기 전에 확인하고 시스템이 암호화해 보관합니다. 2단계 인증을 쓰는 MEGA 계정은 이 방법으로 연결할 수 없습니다.',
      nubeAyudaNavegador: (s: string): string =>
        `브라우저에서 ${s}이(가) 열리면 로그인하고 권한을 허용하세요. WolfCore Dev는 비밀번호를 보지 않으며, 세션은 이 컴퓨터에 암호화되어 보관됩니다.`,
      nubeConectar: (s: string): string => `${s} 연결`,
      nubeCancelar: '취소',
      nubeEsperando: '브라우저에서 로그인을 마치세요. 끝나면 이 창이 저절로 이어집니다.',
      nubeFaltaClave: '이메일과 비밀번호를 입력하세요.',
      nubeConectada: (s: string): string => `${s} 연결됨.`,
      nubeNota:
        'MediaFire와 TeleDrive는 사용할 수 없습니다. rclone이 지원하는 연결 방식이 없습니다.',
      ningunaDetectada:
        '이 컴퓨터에서 OneDrive, Google Drive, Dropbox를 찾지 못했습니다. “내 계정의 클라우드”, 다른 폴더 또는 S3 저장소를 선택하세요.',
    },
    descripcion:
      '프로젝트, WolfCore Dev 데이터베이스, 설정을 동기화 폴더, 내 클라우드(Google Drive, OneDrive, Dropbox, MEGA, pCloud, Box) 또는 S3 호환 저장소에 백업합니다. .env, 키, node_modules는 절대 넣지 않습니다.',
  },
  portapapeles: {
    lista: {
      nombre: '클립보드',
      descripcion:
        '복사한 내용(텍스트와 이미지)의 기록. 단축키로 다시 붙여 넣을 수 있으며 Windows, Linux, macOS에서 동작합니다.',
    },
    nombre: '클립보드',
    cerrar: '닫기',
    contador: (n: number): string => `${n} / 15`,
    inactivo: '기록이 꺼져 있습니다. 도구 › 클립보드에서 켜세요.',
    vacio: '아직 없습니다. 텍스트나 이미지를 복사하면 여기에 나타납니다.',
    imagen: (a: number, b: number): string => `이미지 ${a} × ${b}`,
    eliminar: '삭제',
    arrastrar: '끌어서 순서 변경 (작은 창에서는 Alt+↑ / Alt+↓도 가능)',
    pie: (p: string): string => `화살표와 Enter로 선택: 복사되며 ${p}로 붙여 넣습니다.`,
    activar: '복사한 것 보관',
    activarAyuda: (n: number, a: string): string =>
      `어떤 프로그램에서든 최근 복사한 텍스트와 이미지 ${n}개를 보관합니다. ${a}로 열고 하나를 골라 다시 붙여 넣으세요.`,
    atajoOcupado: (a: string): string =>
      `${a}는 다른 프로그램이 이미 사용 중입니다: 여기 버튼으로 기록을 여세요.`,
    noPersistente: '시스템 암호화를 쓸 수 없어 WolfCore Dev를 닫으면 기록이 지워집니다.',
    privacidad:
      '이 컴퓨터에 암호화되어 저장되며 밖으로 나가지 않습니다. 암호 관리자가 숨김으로 표시한 것은 저장하지 않습니다.',
    abrirVentana: '작은 창 열기',
    copiar: '복사',
    copiado: (p: string): string => `복사했습니다. ${p}로 붙여 넣으세요.`,
    vaciar: '모두 비우기',
    vaciarTitulo: '기록을 비울까요?',
    vaciarTexto: '저장된 기록이 모두 지워집니다. 지금 복사된 내용은 클립보드에 남습니다.',
    caracteres: (n: number): string => `${n}자`,
  },
  certificadosVista: {
    descripcion: '프로젝트의 https:// 자물쇠: 무엇이고, 왜 필요하며, 어디서 신뢰하는지.',
    queEsTitulo: '무엇인가요?',
    queEs:
      'HTTPS를 켜면 WolfCore Dev가 이 컴퓨터에 자체 인증 기관을 만들고 각 프로젝트의 인증서(예: shop.test)에 서명합니다. 브라우저가 이 기관을 신뢰할 때만 자물쇠가 보입니다.',
    porQueTitulo: '왜 필요한가요?',
    porQue:
      '신뢰하지 않으면 “연결이 비공개로 설정되어 있지 않습니다”가 뜨고 HTTPS가 필요한 기능(구글 로그인, 보안 쿠키, 카메라, 알림, 테스트 결제)이 작동하지 않습니다.',
    seguroTitulo: '안전한가요?',
    seguro:
      '네. 기관은 이 컴퓨터에만 있고 개인 키는 밖으로 나가지 않으며 로컬 도메인만 서명합니다. 설정에서 언제든 제거할 수 있습니다.',
    dondeTitulo: '어디서 신뢰하나요?',
    donde:
      '만들 때 시스템(그리고 Chrome과 Edge)이 신뢰합니다. Firefox, Node.js, Python은 자체 목록을 쓰므로 프로젝트에서 사용할 때만 여기서 켜세요.',
    falta:
      '자물쇠가 아직 작동하지 않습니다. 시스템이 WolfCore Dev 기관을 신뢰해야 합니다. 켜면 시스템이 확인을 요청합니다.',
    activar: '인증서 켜기',
    listo: '기관이 만들어졌고 시스템이 신뢰합니다.',
    revisar: '닥터로 확인',
  },
  letsEncrypt: {
    titulo: '내 도메인용 인증서 (Let’s Encrypt)',
    descripcion:
      '인터넷 도메인이 있다면 여기서 Let’s Encrypt의 실제 와일드카드 인증서 *.yourdomain을 받으세요. 모든 브라우저에서 유효하며 수동 방식입니다(DNS 공급자의 키를 제공하지 않음).',
    queEs:
      '위의 로컬 기관은 이 컴퓨터의 .test 도메인용입니다. 실제 인터넷 도메인에는 Let’s Encrypt 같은 공개 기관의 인증서가 필요합니다.',
    comodinNota:
      '와일드카드 *.yourdomain(및 yourdomain 자체)을 요청하므로 인증서 하나로 모든 하위 도메인을 포괄합니다.',
    pruebas: '테스트 환경 (처음에는 권장)',
    pruebasNota:
      'Let’s Encrypt 테스트 환경은 제한이 없지만 브라우저가 그 인증서를 신뢰하지 않습니다. 연습용으로 쓰고 최종 인증서에는 끄세요.',
    dominio: '당신의 도메인',
    pedir: '인증서 요청',
    aceptoTerminos: 'Let’s Encrypt 약관에 동의합니다',
    verTerminos: '약관 읽기',
    paso1: '1단계: 이 레코드를 도메인의 DNS에 만듭니다',
    paso1Nota:
      '도메인을 관리하는 패널을 열고 표시된 TXT 레코드를 만드세요. 전파에 몇 분이 걸릴 수 있습니다.',
    nombre: '이름',
    valor: '값',
    paso2: '2단계: 확인하고 발급',
    paso2Nota: '레코드가 DNS에 만들어지면 Let’s Encrypt가 확인하고 인증서를 발급하도록 클릭하세요.',
    emitir: '확인하고 발급',
    emitido: '인증서를 발급하고 이 컴퓨터에 저장했습니다.',
    guardados: '저장된 인증서',
    sinGuardados: '아직 Let’s Encrypt 인증서가 없습니다.',
    caducado: '만료됨',
    renovarPronto: '곧 갱신',
    vencePronto: (dias: number) => `${dias}일 후 만료 — 지금 갱신`,
    borrarConfirma:
      '이 인증서의 저장된 사본을 삭제할까요? 도메인이나 Let’s Encrypt에는 영향이 없으며 이 컴퓨터의 사본만 제거합니다.',
    claveNota: '인증서의 개인 키는 이 컴퓨터에 저장되며 밖으로 나가지 않습니다.',
    guiaTitulo: '작동 방식',
    guia1:
      '자신의 인터넷 도메인(예: mydomain.com)과 그 DNS를 관리하는 패널에 대한 접근이 필요합니다.',
    guia2:
      'WolfCore Dev가 Let’s Encrypt에 인증서를 요청하고, 당신이 DNS에 만드는 «_acme-challenge» TXT 레코드를 보여줍니다. 이렇게 Let’s Encrypt는 도메인이 당신 것인지 확인합니다.',
    guia3:
      '확인 후 모든 브라우저에서 유효한 와일드카드 인증서 *.yourdomain을 발급하고 만료 전에 갱신하도록 알립니다.',
    caducaEn: (dias: number) => `${dias}일 후 만료`,
  },
  doctorAyuda: {
    antivirusAbrir: '제외 항목 열기',
    antivirusNota:
      'WolfCore Dev에는 자체 백신이 없고 필요하지도 않습니다. 컴퓨터의 백신(Windows에서는 Microsoft Defender)을 말합니다. WolfCore Dev 폴더를 제외하면 PHP와 데이터베이스가 더 빨리 시작됩니다.',
    antivirusPasos: '열린 창에서 “제외 추가” › “폴더”를 누르고 다음을 선택하세요:',
    antivirusCarpeta: '폴더 복사',
    recomprobar: '다시 확인',
  },
  reglasEditor: {
    suyas: '직접 수정함',
    titulo: '파일 내용',
    ayuda:
      'AI가 이 프로젝트에 대해 알아야 할 내용을 적으세요. 저장할 때 변경 사항이 표시되고 이전 파일의 사본이 남습니다.',
    ejemplo: '파일이 아직 없습니다. “프로젝트 정보 추가”를 누르거나 규칙을 작성하세요.',
    avisoSuyas:
      'WolfCore Dev의 규칙을 변경했습니다. 저장하면 직접 관리하는 규칙이 되며 WolfCore Dev가 더 이상 업데이트하지 않습니다.',
    ficha: '프로젝트 정보 추가',
    descartar: '변경 취소',
    releer: '다시 읽기',
  },
  habilidades: {
    pestana: '스킬',
    intro:
      '질문에 따라 AI가 따르는 안내입니다. 체계적으로 답하고 지어내지 않게 합니다. 채팅에서 사용됩니다.',
    nueva: '새 스킬',
    importar: 'SKILL.md 가져오기',
    descubrir: 'GitHub에서 찾기',
    siempre: '항상 사용',
    incluida: '기본 제공',
    nombre: '이름',
    cuando: '사용할 때',
    instrucciones: '지침',
    copiar: '복사해서 편집',
    borrarTitulo: '이 스킬을 삭제할까요?',
    importada: '저장하기 전에 내용을 확인하세요. AI가 그대로 따릅니다.',
    contexto: '공유 컨텍스트',
    contextoAyuda:
      'AI가 항상 알았으면 하는 내용입니다. 채팅과 Zen-Pas가 읽습니다. 클라우드 모델에서는 해당 제공업체로 전송됩니다. 키를 적지 마세요.',
    contextoEjemplo: 'Laravel과 MySQL로 작업합니다. 예시가 있는 짧은 답변을 선호합니다.',
    guardado: '저장했습니다.',
    conectar: 'MCP 도구',
    conectarAyuda: 'Claude Code, Codex, Cursor 등을 WolfCore Dev의 프로젝트와 서비스에 연결하세요.',
    conectarBoton: '연결 보기',
    editarTitulo: '스킬 편집',
    incluidas: {
      'wc-sin-inventar': { nombre: '지어내지 않기', descripcion: '모든 답변에.' },
      'wc-programar': {
        nombre: '프로그래밍',
        descripcion: '코드, 스크립트, 웹페이지 작성 또는 변경.',
      },
      'wc-depurar': { nombre: '오류 찾기', descripcion: '오류 메시지와 작동하지 않는 것.' },
      'wc-sql': { nombre: '데이터베이스', descripcion: 'SQL 쿼리, 테이블, 데이터 설계.' },
      'wc-redactar': { nombre: '글쓰기와 교정', descripcion: '이메일, 편지, 보고서, 글 수정.' },
      'wc-explicar': { nombre: '쉽게 설명하기', descripcion: '주제를 처음부터 이해하기.' },
    },
  },
  extensiones: {
    plugins: '플러그인',
    pluginsAyuda:
      '스킬과 훅을 Claude Code 형식으로 묶은 것입니다. 설치하기 전에 내용을 모두 볼 수 있습니다.',
    pluginsVacio: '아직 플러그인이 없습니다.',
    deCarpeta: '폴더 열기',
    deGithub: 'GitHub에서',
    repoAyuda: '살펴볼 사본을 내려받습니다. 결정하기 전에는 아무것도 설치하거나 실행하지 않습니다.',
    elegirUno: '이 저장소에는 플러그인이 여러 개 있습니다. 하나를 고르세요.',
    verContenido: '내용 보기',
    trae: (h: number, g: number): string => `스킬: ${h} · 훅: ${g}`,
    noSirve: '지원 안 함',
    mcp: (x: string): string =>
      `MCP 서버(${x})를 선언합니다. 여기가 아니라 Claude Code 같은 에이전트에서 사용합니다.`,
    instalado: '플러그인을 설치했습니다.',
    instaladoHooks: '플러그인을 설치했습니다. 훅이 허락을 기다리고 있습니다.',
    alterado: '파일 변경됨: 중지',
    quitarPlugin: '이 플러그인을 제거할까요?',
    quitarHook: '이 훅을 제거할까요?',
    hooks: '훅',
    hooksAyuda:
      '채팅이나 AI 편집의 특정 시점에 저절로 실행되는 프로그램입니다. 각각 허락이 필요하며 이 컴퓨터에서 사용자와 같은 일을 할 수 있습니다. 이해하는 것만 승인하세요.',
    hooksVacio: '아직 훅이 없습니다.',
    encender: '훅 허용',
    nuevo: '훅 추가',
    archivo: '.js, .php 또는 .py 파일을 고르세요',
    cambioNota: '훅이 파일을 바꾸면 그 변경은 AI 편집에서 되돌릴 수 없습니다.',
    revisar: '검토하고 승인',
    retirar: '허락 취소',
    aprobar: '승인',
    aprobarTitulo: '실행될 내용',
    aprobarNota: '승인하기 전에 읽어 보세요. 나중에 파일이 바뀌면 실행을 멈추고 다시 묻습니다.',
    ultimaBien: '지난번에는 정상적으로 끝났습니다',
    ultimaMal: (s: string): string => `지난번에는 실패했습니다: ${s}`,
    cuando: {
      pregunta: '채팅에서 질문을 보내기 전',
      respuesta: '채팅 답변이 끝났을 때',
      cambio: 'AI 편집의 변경을 수락했을 때',
    },
    permiso: {
      pendiente: '허락 없음',
      aprobado: '승인됨',
      cambio: '변경됨: 검토 필요',
      falta: '찾을 수 없음',
    },
  },
  revisionArreglo: {
    conIa: 'AI로 수정',
    guia: 'WolfCore Dev는 알려진 문제(서비스, 종속성, 데이터베이스)를 한 번의 클릭으로 고칩니다. 코드 문제는 AI가 제안하며, 모든 변경을 보여 주고 결정은 직접 합니다.',
  },
  pruebasProyecto: {
    que: '프로젝트의 테스트(코드가 잘 작동하는지 확인하는 파일과 명령)를 찾아 대신 실행합니다.',
    archivosTxt: (n: number): string => `테스트 파일 ${n}개`,
    vacioTitulo: '이 프로젝트에는 아직 테스트가 없습니다',
    vacio:
      '테스트는 무언가가 작동하는지 확인하는 작은 파일입니다. 테스트가 있으면 변경으로 무엇이 망가졌는지 바로 알 수 있습니다.',
    faltaComposer: 'PHP 종속성(Composer)이 없습니다. 테스트를 실행하려면 설치하세요.',
    faltaNode: 'Node 종속성이 없습니다. 테스트를 실행하려면 설치하세요.',
    instalar: '종속성 설치',
    memoria:
      '데이터는 안전합니다. 테스트는 메모리의 임시 데이터베이스를 쓰며 프로젝트의 것은 쓰지 않습니다.',
    bloqueada:
      '실행할 수 없습니다. 실제 데이터베이스를 사용해 비워 버릴 수 있습니다. 구성 캐시를 지우거나(php artisan config:clear) phpunit.xml에 다른 데이터베이스를 지정하세요.',
    crear: '예제 테스트 만들기',
    creada: (x: string): string => `테스트를 만들었습니다: ${x}. 이제 실행할 수 있습니다.`,
    crearIa: 'AI로 테스트 만들기',
    encargoCrear:
      '이 프로젝트가 이미 쓰는 도구로 가장 중요한 부분의 자동 테스트를 만들어 주세요. 기존 코드는 바꾸지 말고, 테스트 데이터를 쓰고, 실제 데이터베이스는 건드리지 마세요.',
    fallaron: '실패한 테스트',
    corregirIa: 'AI로 수정',
    encargoCorregir:
      '테스트를 지우거나 약화하지 말고 다음 테스트가 통과하도록 프로젝트를 고쳐 주세요:',
    verMas: (n: number): string => `외 ${n}개`,
  },
  buscadorServicios: {
    buscar: '서비스 또는 언어 검색',
    nada: (x: string): string => `“${x}”와 일치하는 항목이 없습니다.`,
  },
  gitTarjeta: {
    guardarSubir: '저장하고 푸시',
    guardarSubirAyuda: '변경 내용을 보고 커밋으로 저장한 뒤 저장소로 보냅니다',
    alDia: '저장소와 같은 상태',
    comprobado: (x: string): string => `확인: ${x}`,
    traerAyuda: '저장소에 들어온 내용을 확인하고 이 폴더로 가져옵니다',
    unir: {
      abrir: '둘을 합치기…',
      titulo: '내 변경 사항을 저장소와 합치기',
      mirando: '합칠 수 있는지 확인하는 중…',
      limpia: (a: number, b: number): string =>
        `자동으로 합쳐집니다: 여기 ${a}개, 저장소 ${b}개. 어느 쪽도 잃지 않습니다.`,
      sinGuardar:
        '이 컴퓨터에 저장하지 않은 변경 사항이 있습니다. 먼저 커밋으로 저장한 뒤 다시 합치세요.',
      choques: (n: number): string =>
        `양쪽이 파일 ${n}개에서 같은 줄을 바꾸었습니다. 각 파일에서 남길 쪽을 고르세요.`,
      todoMio: '모두 내 것',
      todoSuyo: '모두 저장소 것',
      mio: '내 것',
      suyo: '저장소 것',
      nota: '충돌하는 곳만 정하면 됩니다. 양쪽의 나머지 변경 사항은 유지됩니다. 실패하면 모두 원래대로 돌아갑니다.',
      faltan: (n: number): string => `남은 선택: ${n}`,
      boton: '합치기',
      hecho: '변경 사항을 합쳤습니다. 이제 저장소에 올릴 수 있습니다.',
    },
    ramas: {
      cambiar: '전환',
      nueva: '브랜치 만들기',
      ejemplo: '새 브랜치 이름(예: payment-fix)',
    },
    falsas: {
      boton: '실제 키가 아닙니다…',
      titulo: '정말 키가 아닌가요?',
      texto: (r: string): string =>
        `계속하기 전에 다음 파일을 확인하세요: ${r}. 실제 키가 있으면 저장소를 보는 누구나 사용할 수 있습니다.`,
      si: '확인함, 포함',
    },
  },
  desechable: {
    nombre: '일회용 머신',
    intro:
      '창 안에서 실행되는 완전한 Linux입니다. 설치 프로그램, 스크립트, 의심스러운 파일을 시험해 보고 닫으면 안에서 일어난 일이 모두 지워집니다.',
    pasos: {
      equipo: {
        titulo: '컴퓨터 확인',
        explicacion: '머신은 프로세서의 가상화를 사용하며 메모리가 6GB 이상 필요합니다.',
        hecho: '이 컴퓨터는 조건을 충족합니다.',
      },
      programa: {
        titulo: 'QEMU 설치',
        explicacion: '머신을 실행하는 자유 소프트웨어입니다. 한 번만 설치하면 됩니다.',
        hecho: 'QEMU가 설치되어 있습니다.',
      },
      imagen: {
        titulo: '시스템 선택',
        explicacion: '공식 사이트에서 한 번 내려받고 누군가 변경하지 않았는지 확인합니다.',
      },
      abrir: { titulo: '열기', explicacion: '안에서 내 폴더를 볼지, 네트워크를 쓸지 선택하세요.' },
    },
    sinKvm:
      '이 시스템은 Linux 가상화인 KVM을 제공하지 않습니다. 커널을 업데이트하거나 BIOS/UEFI에서 켠 뒤 다시 확인하세요.',
    sinPermiso:
      '현재 사용자에게 아직 가상화 사용 권한이 없습니다. 이 명령을 터미널에 붙여 넣고 로그아웃한 뒤 다시 로그인하세요:',
    sinOrden: '배포판의 소프트웨어 관리자에서 QEMU를 설치한 뒤 다시 확인하세요.',
    noArm: '이 컴퓨터의 프로세서용 이미지를 제공하지 않습니다.',
    verificar: '공식 이미지인지 확인하는 중…',
    seguir: '다운로드 계속',
    descargada: '다운로드됨',
    borrar: '이 이미지를 삭제할까요? 공간이 확보되며 나중에 다시 내려받을 수 있습니다.',
    vacia: '내 폴더 없이',
    carpetaAyuda:
      '안에서 읽기 전용 USB 드라이브로 보입니다. node_modules, vendor, .git을 뺀 사본이며 최대 450MB입니다.',
    redAyuda:
      '네트워크를 켜면 이 컴퓨터가 제공하는 내용을 안에서 http://10.0.2.2 로 볼 수 있습니다.',
    abierta: '머신이 다른 창에 열려 있습니다. 닫으면 지워집니다.',
    mostrar: '파일 표시',
    otros: '다른 가상 머신 프로그램',
    proyecto: '일회용 머신에서 열기',
    incorporada: 'PHP에 포함됨',
    memoria: (gb: number): string => `이 컴퓨터의 메모리는 ${gb}GB이며 6GB가 필요합니다.`,
    descargar: (tam: string): string => `다운로드(${tam})`,
    sistemas: {
      fedora: 'GNOME 데스크톱, 최신 소프트웨어.',
      ubuntu: '가장 널리 알려진 배포판의 장기 지원 버전.',
      debian: '안정적이고 간결하며 GNOME 데스크톱 포함.',
      arch: '콘솔 전용: Linux에 익숙한 분을 위한 것입니다.',
    },
    utm: {
      titulo: 'UTM으로 사용하기',
      pasos: [
        '여기서 이미지를 내려받고 “파일 표시”를 누르세요.',
        'UTM에서 “새 가상 머신 만들기”, “가상화”, “Linux”를 선택하세요.',
        '“부팅 ISO 이미지”에서 내려받은 파일을 고르고 메모리를 4GB로 설정하세요.',
        '아무것도 저장하지 않으려면 “변경 사항을 저장하지 않고 실행”으로 여세요.',
      ],
    },
  },
  unix: {
    terminalAbierta:
      '명령이 입력된 터미널이 열렸습니다. 거기에 암호를 입력하고, 끝나면 «{boton}»을 누르세요.',
    sinPaquete:
      '이 시스템에는 여기서 설치할 수 있는 패키지가 없습니다. 공식 페이지에서 내려받으세요:',
    noDisponibles: '{sistema}용 공식 버전 없음: {nombres}.',
    pgIncluido:
      'PostgreSQL에 포함되어 있습니다. 사용 중인 버전에 없으면 서비스 › 버전에서 더 새로운 버전을 설치하세요.',
    hosts: '터미널을 열고 이 명령을 붙여 넣은 뒤 Enter를 누르세요. 암호를 요청합니다.',
    terminalSistema: '시스템 기본값',
    terminalAyuda: '프로젝트의 «터미널»이 여는 터미널로, 각 프로젝트의 PHP와 변수를 사용합니다.',
    cortafuegos:
      'WolfCore Dev는 방화벽을 변경하지 않습니다. 방화벽이 연결을 막으면 터미널에서 이 명령을 실행하세요. 이 포트만 엽니다.',
    cli: '터미널에서 WolfCore Dev를 다룹니다: wolf status, wolf use php@8.4, wolf share, wolf logs. 앱이 열려 있을 때만 작동합니다.',
    fuenteTerm:
      '터미널 글꼴은 저절로 바뀌지 않습니다. 여기서는 VS Code 설정의 키 하나만 바꿔 적용합니다. 사용하는 터미널에서는 환경설정에서 선택하세요.',
    descomprimir:
      'ZIP, 7z, RAR, tar.gz (tgz), tar.bz2, tar.xz를 엽니다. Linux에서 7z와 RAR을 열려면 bsdtar가 필요합니다. 패키지 이름은 Debian과 Ubuntu에서 libarchive-tools, Fedora에서 bsdtar, Arch에서 libarchive입니다.',
    ruby: 'Ruby는 자체 폴더에 설치되며 PATH를 건드리지 않습니다. 네이티브 확장이 있는 gem에는 시스템의 빌드 도구가 필요합니다.',
    podmanSin:
      'Podman은 가벼운 가상 머신 안에서 컨테이너를 실행합니다. 이 컴퓨터에는 아직 가상 머신이 없어 Podman이 응답하지 않습니다.',
    podmanCrear: 'Podman 머신의 공식 이미지(약 1GB)를 내려받아 한 번만 만듭니다.',
    gestor: '시스템의 패키지 관리자로 설치합니다. 먼저 정확한 명령을 보여 드립니다.',
    hermes:
      'Hermes Agent에는 데스크톱 앱이 없고 설치 프로그램은 해시가 공개되지 않은 스크립트이므로 WolfCore Dev가 실행하지 않습니다. 공식 안내를 따르세요.',
    posh: 'Oh My Posh는 Bash와 Zsh에 색상과 Git 정보가 있는 프롬프트를 보여 줍니다. WolfCore Dev는 해시를 확인해 내려받고, 시작 파일에 표시된 블록만 기록하며 미리보기와 사본을 제공합니다.',
    poshPerfil: '셸 시작 파일',
    poshFuente:
      '직접 하려면 터미널에서 이 명령을 실행하거나 nerdfonts.com에서 글꼴을 내려받으세요. 그런 다음 터미널 환경설정에서 선택하세요.',
    poshLista: 'Bash와 Zsh용 Nerd Font 글꼴과 Oh My Posh 테마.',
  },
  codigos: {
    'desechable.no_cumple':
      '머신을 열기 전에 필요한 단계가 남아 있습니다. 도구 › 일회용 머신에서 다시 확인하세요.',
    'desechable.ocupada': '그 머신은 열려 있거나 내려받는 중입니다. 닫거나 끝날 때까지 기다리세요.',
    'desechable.sin_espacio':
      '이미지를 저장할 공간이 부족합니다. {necesarios}GB가 필요하고 {libres}GB가 남았습니다.',
    'desechable.carpeta_grande':
      '폴더가 머신이 허용하는 최대 크기 {maximo}MB를 넘습니다. 더 작은 폴더를 선택하세요.',
    'desechable.no_abrio': '머신을 열 수 없습니다. {detalle}',
    'extensiones.no_valido': '사용할 수 있는 플러그인이 아닙니다. 스킬, 훅, MCP 서버가 없습니다.',
    'extensiones.con_enlaces':
      '플러그인에 폴더 밖을 가리킬 수 있는 링크({ruta})가 있어 열지 않았습니다.',
    'extensiones.muy_grande': '플러그인이 너무 큽니다(최대 파일 {archivos}개, {megas}MB).',
    'extensiones.sin_confirmar': '계속하기 전에 확인해야 합니다.',
    'extensiones.cambio': '내용이 바뀌었습니다. 승인하기 전에 다시 검토하세요.',
    'extensiones.bloqueado': '훅 ‘{nombre}’이(가) 질문을 막았습니다. {detalle}',
    'git.unir_fallo': '합치지 못했습니다. 프로젝트는 그대로입니다. {detalle}',
    'git.sin_identidad':
      '먼저 커밋 서명자를 정하세요. ‘저장소 보기 › 변경 사항’에 이름과 이메일을 입력하세요.',
    'git.rama_invalida':
      '사용할 수 없는 브랜치 이름입니다. 영문, 숫자, 하이픈 또는 /를 사용하세요.',
    'git.rama_existe': '같은 이름의 브랜치가 이미 있습니다.',
    'git.rama_fallo': '브랜치를 전환하지 못했습니다. {detalle}',
    'pruebas.base_real': '테스트가 실제 데이터베이스를 사용해 비울 수 있어 실행하지 않았습니다.',
    'copias.nube_sin_programa':
      '클라우드에 올리는 프로그램 rclone이 없습니다. 백업 › 설정 › 내 계정의 클라우드에서 내려받으세요.',
    'copias.nube_sin_cuenta': '먼저 백업 › 설정에서 클라우드 계정을 연결하세요.',
    'copias.nube_sesion':
      '클라우드가 세션을 거부했습니다(만료, 권한 취소 또는 잘못된 비밀번호). 계정을 다시 연결하세요.',
    'copias.nube_sin_espacio':
      '클라우드에 백업을 저장할 공간이 없습니다. 공간을 비우거나 보관할 백업 수를 줄이세요.',
    'copias.nube_red': '클라우드에 연결할 수 없습니다. 인터넷 연결을 확인하고 다시 시도하세요.',
    'copias.nube_fallo': '클라우드가 오류를 반환했습니다. 몇 분 뒤 다시 시도하세요.',
    'copias.nube_sin_respuesta':
      '5분 안에 브라우저 로그인을 완료하지 않았습니다. 연결을 다시 누르고 열리는 페이지에서 권한을 허용하세요.',
    'ia.bloqueada':
      '공급자의 콘텐츠 필터가 응답을 차단했습니다. 요청을 다르게 쓰거나 다른 모델을 사용하세요.',
    'escritorio.sin_cliente':
      '이 컴퓨터에 원격 데스크톱 프로그램이 없습니다. Linux에서는 FreeRDP나 Remmina를, Mac에서는 App Store에서 “Windows App”을 설치한 뒤 다시 연결을 누르세요.',
    'escritorio.no_abrio':
      '원격 데스크톱이 바로 닫혔습니다. 사용자와 비밀번호, 그리고 그 사용자가 원격 데스크톱으로 로그인할 수 있는지 확인하세요.',
    'sftp.nombre_invalido': '서버에서 쓸 수 없는 이름입니다. 슬래시를 쓰거나 비워 두지 마세요.',
    'sftp.cancelado': '전송을 취소했습니다.',
    'sftp.no_existe': '서버에 더 이상 없습니다. 폴더를 다시 읽으세요.',
    'sftp.sin_permiso':
      '서버에서 이 작업을 할 권한이 없습니다. 개인 폴더에서 해 보거나 다른 사용자로 연결하세요.',
    'sftp.disco_lleno': '디스크 공간이 없습니다. 공간을 확보한 뒤 다시 시도하세요.',
    'sftp.fallo': '서버가 작업을 마치지 못했습니다. 폴더를 다시 읽고 다시 시도하세요.',
    'sftp.solo_archivos': '개별 파일만 주고받을 수 있습니다. 폴더 전체를 옮기려면 압축하세요.',
    'sftp.ya_existe': '서버에 “{nombre}”이(가) 이미 있습니다. 다른 이름을 고르세요.',
    'sftp.no_reemplazable': '“{nombre}”은(는) 서버의 폴더라서 파일로 바꿀 수 없습니다.',
    'sftp.carpeta_no_vacia': '폴더가 비어 있지 않습니다. 먼저 안의 내용을 삭제하세요.',
    'sftp.no_disponible':
      '이 서버는 SSH로 파일을 볼 수 없습니다(SFTP 꺼짐). 터미널은 계속 작동합니다.',
    'sftp.ocupado': '이미 전송 중입니다. 끝날 때까지 기다리거나 취소하세요.',
    'proyectos.destino_no_elegido': '프로젝트 폴더 또는 “폴더 선택”으로 고른 폴더 안에 복제하세요.',
    'copias.nube_cancelada': '로그인을 취소했습니다.',
    'copias.nube_carpeta':
      '클라우드 폴더 이름이 올바르지 않습니다. 문자, 숫자, 공백, 마침표, 하이픈, 괄호를 사용하세요.',
    'cast.no_existe': '그 녹화는 더 이상 폴더에 없습니다.',
    'cast.no_guardada':
      '녹화를 저장할 수 없습니다. 여유 공간과 데이터 폴더의 권한을 확인한 뒤 “다시 시도”를 누르세요.',
    'telegram.cambio_no_guardado':
      '변경 사항을 디스크에 저장하지 못해 모두 이전 상태로 유지됩니다. 데이터 폴더의 공간과 권한을 확인한 뒤 다시 시도하세요.',
    'telegram.espera_sin_aviso':
      '24시간 대기에는 알림을 받을 대상이 필요합니다. 먼저 Telegram이나 WhatsApp 채팅을 연결하거나 복구 코드 또는 이메일 코드를 사용하세요.',
  },
};
