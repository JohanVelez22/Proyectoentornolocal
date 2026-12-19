/** Textos de la ronda de avisos, reloj, chat y GitHub (17 de diciembre). */
import type { TextosR19 } from './es';

export const r19Ko: TextosR19 = {
  avisos: {
    filtrar: '알림 필터',
    todos: '전체',
    error: '오류',
    aviso: '경고',
    info: '정보',
    sinLeer: '읽지 않음',
    nada: '이 유형의 알림이 없습니다.',
  },
  tonos: {
    elegir: '벨소리 선택',
    fuerte: '큰 소리',
    probar: '들어보기',
    detener: '정지',
  },
  hora: {
    formato: '시간 형식',
    formatoAyuda: '프로그램 전체의 시간 표시 방식: 오후 5:00 또는 17:00.',
    automatico: '자동',
    doce: '12시간',
    veinticuatro: '24시간',
    horas: '시',
    minutos: '분',
  },
  cercanos: {
    titulo: '다가오는 일정',
    ver: '일정에서 보기',
    tarde: '나중에 알림',
    hora: '시간이 될 때까지 숨기기',
    insistir: '미리 계속 알리기',
    insistirAyuda:
      '이틀 전부터 프로그램을 열 때와 낮 동안 네 시간마다, 응답하거나 시간이 될 때까지 표시합니다.',
    evento: '이 일정 알리기',
    eventoAyuda: '이틀 전부터, 시간이 있으면 1시간 전과 10분 전에도 알립니다.',
  },
  bot: {
    reservado:
      '프로젝트를 보호하기 위해 그 정보는 알려 드릴 수 없습니다. WolfCore Dev의 사용법은 얼마든지 설명해 드리겠습니다.',
    esto: '저장해 두신 내용입니다:',
    nada: '지금은 저장된 내용이 없습니다.',
    mas: (n: number): string => `외 ${n}개`,
    abrir: '열기',
    apagada: '꺼짐',
    yaTieneAntes: '만들기 전에 확인해 보니 아주 비슷한 것이 이미 있습니다:',
    yaTiene: '이미 있습니다',
    deTodosModos: '그래도 만들기',
    yaEnMarcha: '이미 실행 중입니다.',
    yaDetenido: '이미 중지되어 있습니다.',
    alModelo: '그게 아니에요: 모델에 보내기',
  },
  chat: {
    guardarTodos: (n: number): string => `파일 ${n}개 모두 저장`,
    guardarTodosAyuda: '폴더를 선택하면 모두 제 이름으로 저장되며 기존 파일은 바뀌지 않습니다.',
    guardados: (n: number): string => `파일 ${n}개를 저장했습니다`,
    guardarRespuesta: '다른 이름으로 저장…',
    guardado: '저장됨',
    formatos: {
      docx: 'Word 문서',
      pdf: 'PDF',
      xlsx: 'Excel(표)',
      html: '웹 페이지(HTML)',
      md: 'Markdown',
    },
  },
  githubFicha: {
    nombre: 'GitHub',
    descripcion:
      '사이트를 열지 않고 저장소의 별, 신고된 문제, 댓글, 변경 사항, 브랜치, 다운로드 수를 확인합니다.',
  },
  github: {
    conectar:
      '계정을 연결하면 저장소 현황을 볼 수 있습니다. 조회만 하며, 확인 없이는 아무것도 게시되지 않습니다.',
    buscar: '저장소 검색',
    seguir: '팔로우',
    seguirAyuda: '원하는 저장소를 팔로우하세요: 소유자/이름을 입력하거나 주소를 붙여 넣으세요.',
    dejar: '팔로우 취소',
    siguiendo: '팔로우 중',
    perdido: (repo: string): string =>
      `GitHub에서 ${repo}을(를) 찾을 수 없습니다. 이름 변경, 비공개 전환 또는 삭제되었을 수 있습니다.`,
    vacio: '아직 저장소가 없습니다. 프로젝트에서 게시하거나 하나를 팔로우하세요.',
    volver: '모든 저장소',
    privado: '비공개',
    publico: '공개',
    abrir: 'GitHub에서 열기',
    consultado: (cuando: string): string => `확인: ${cuando}`,
    cifras: {
      estrellas: '별',
      descargas: '다운로드',
      problemas: '열린 문제',
      propuestas: '열린 제안',
      copias: '포크',
      observadores: '지켜보는 사람',
      visitas: '방문(14일)',
    },
    visitantes: (n: number): string => `서로 다른 방문자 ${n}명`,
    pestanas: {
      conversaciones: '문제와 제안',
      cambios: '변경 사항',
      ramas: '브랜치',
      versiones: '릴리스',
      estrellas: '최근 별',
    },
    filtro: {
      titulo: '표시할 내용',
      abiertos: '열림',
      cerrados: '닫힘',
      todos: '전체',
    },
    tipo: {
      problema: '문제',
      propuesta: '제안',
    },
    estado: {
      abierto: '열림',
      cerrado: '닫힘',
      fusionado: '병합됨',
    },
    sinConversaciones: '아무것도 없습니다. 아직 신고된 내용이 없습니다.',
    sinVersiones: '이 저장소에는 게시된 릴리스가 없습니다.',
    sinEstrellas: '아직 별을 준 사람이 없거나 GitHub에서 누구인지 표시하지 않습니다.',
    principal: '기본',
    previa: '사전 릴리스',
    descargas: (n: string): string => `다운로드 ${n}회`,
    comentarios: (n: number): string => `댓글 ${n}개`,
    anteriores: (n: number): string => `이전 댓글이 ${n}개 있습니다. GitHub에서 확인하세요.`,
    sinTexto: '설명 없음.',
    responder: '답글',
    publicar: '답글 게시',
    confirmar: (repo: string, usuario: string): string =>
      `${repo}에 회원님의 계정(${usuario})으로 게시되며, 저장소를 볼 수 있는 모든 사람이 볼 수 있습니다.`,
    publicada: '답글을 게시했습니다',
    bloqueada: '이 대화는 댓글이 잠겨 있습니다.',
    verTodo: '별, 브랜치, 릴리스 보기',
    deOtros: '다른 사람이 GitHub에 쓴 내용은 그대로 표시되며 자동으로 열리는 것은 없습니다.',
    archivos: '파일',
  },
  ia: {
    pensar: '더 깊이 생각하기',
    pensarSi:
      '더 깊이 생각하기가 켜져 있습니다. 모델이 추론한 뒤 답하므로 더 오래 걸립니다. 바로 답하게 하려면 클릭하세요.',
    pensarNo: '모델이 바로 답합니다(가장 빠름). 어려운 질문을 더 깊이 생각하게 하려면 클릭하세요.',
    masModelos: '더 많은 모델',
    claveGratis: '무료 키 사용…',
    respaldo: (p: string): string => `${p}이(가) 답하지 못해 이 컴퓨터의 모델이 답했습니다.`,
    suscripcion: (donde: string): string =>
      `이미 Claude, ChatGPT, Gemini를 구독 중이신가요? 해당 구독은 ${donde}의 공식 프로그램에서 사용합니다. 채팅과 도우미는 API 키(무료도 있음) 또는 이 컴퓨터의 모델을 사용합니다.`,
    supertonic: (i: string): string =>
      `음성 4개, 지원 언어: ${i}. Kokoro의 절반도 안 되는 크기에 더 빠릅니다.`,
    geminiGratis:
      'Google AI Studio 키로 매우 자연스러운 음성을 무료로 사용할 수 있으며 일일 한도가 있습니다. 무료 등급에서는 Google이 제품 개선에 텍스트를 사용할 수 있습니다.',
    lecturaIntro:
      '기본적으로 답변은 이 컴퓨터에서 읽습니다. Google Gemini(본인 키로 무료), OpenAI 또는 다른 호환 제공업체의 음성을 원하면 여기에서 고르세요. Telegram 봇은 계속 이 컴퓨터의 음성으로 답합니다.',
    lecturaSinProveedor:
      '음성을 제공하는 제공업체가 없습니다. Google Gemini(AI Studio 키로 무료), OpenAI 또는 /audio/speech를 지원하는 호환 제공업체를 추가하세요.',
    lecturaAgregar:
      'Google Gemini에는 무료 음성이 있고 OpenAI도 음성(gpt-4o-mini-tts)을 제공합니다. «제공업체 추가»에서 둘 중 하나를 고르세요.',
  },
  raiz: {
    etiqueta: '브라우저에서 열리는 폴더',
    misma: '프로젝트 폴더',
    ayuda: '자동으로 인식됩니다. 페이지가 비어 있거나 404가 나올 때만 바꾸세요.',
    subio: (carpeta: string): string =>
      `프로젝트의 공개 폴더를 선택했습니다. 프로젝트 전체 폴더를 사용합니다: ${carpeta}`,
    bajo: (carpeta: string): string =>
      `프로젝트가 선택한 폴더 안에 있습니다. 사용할 폴더: ${carpeta}`,
  },
  permiso: {
    titulo: '도메인 권한',
    dado: 'Windows가 더 이상 묻지 않음',
    falta: 'Windows가 매번 물음',
    dar: '다시 묻지 않기',
    quitar: '다시 묻기',
    ayuda:
      '도메인을 추가하면 Windows가 권한을 요청합니다. 한 번만 수락하면 이후 사이트는 창 없이 만들어집니다. .test 같은 로컬 도메인에만 적용됩니다.',
    hecho: '완료: 이후 사이트는 Windows 창 없이 만들어집니다.',
    retirado: '도메인을 추가할 때 Windows가 다시 권한을 요청합니다.',
    fallo: '권한이 부여되지 않았습니다. 괜찮습니다. 필요할 때 Windows가 묻습니다.',
  },
  abre: {
    menu: '열리는지 확인',
    titulo: (sitio: string): string => `${sitio}이(가) 열리나요?`,
    codigo: (codigo: number): string => `브라우저에 오류 ${codigo}이(가) 표시됩니다.`,
    causas: {
      carpeta: '선택한 폴더에 시작 페이지가 없습니다. 프로젝트 폴더나 공개 폴더를 선택하세요.',
      sitio_desconocido:
        '웹 서버가 아직 이 사이트를 모릅니다. 편집으로 열고 저장하면 다시 등록됩니다.',
      host_rechazado:
        '프로젝트가 이 도메인을 허용하지 않습니다. 설정의 허용 호스트에 .test를 추가하세요(Django는 settings.py의 ALLOWED_HOSTS).',
      proceso: '프로젝트 서버가 꺼져 있거나 아직 시작 중입니다. 켠 뒤 다시 확인하세요.',
      php: 'PHP가 응답하지 않습니다. 서비스에서 다시 시작하세요.',
      dependencias: '프로젝트 의존성이 없습니다. 준비를 다시 실행해 설치하세요.',
      clave_app: '애플리케이션 키(APP_KEY)가 없습니다. 준비를 다시 실행해 생성하세요.',
      base_apagada:
        '데이터베이스가 꺼져 있거나 다른 포트를 사용합니다. 서비스에서 켜고 .env의 DB_PORT를 확인하세요.',
      base_falta:
        '.env의 데이터베이스가 없습니다. 준비를 다시 실행하면 새로 만들거나 백업을 복원합니다.',
      base_clave:
        '데이터베이스가 사용자나 비밀번호를 거부합니다. .env의 DB_USERNAME과 DB_PASSWORD를 확인하세요.',
      base_tablas:
        '데이터베이스에 테이블이 없습니다. 준비를 다시 실행하면 테이블을 만들거나 백업을 복원합니다.',
      base_controlador: 'PHP에 이 데이터베이스용 확장이 없습니다. 서비스의 PHP 설정에서 켜세요.',
      compilar: '빌드된 스타일과 스크립트가 없습니다. 준비를 다시 실행해 빌드하세요.',
      sin_portada:
        '프로젝트는 작동하지만 기본 주소에 페이지가 없습니다. /admin이나 /api 같은 다른 주소를 시도하세요.',
      tarda:
        '프로젝트 응답이 너무 오래 걸립니다. 처음에는 정상일 수 있습니다. 1분 기다린 뒤 다시 확인하세요.',
      error_proyecto:
        '서버는 작동하지만 프로젝트 코드에 오류가 있습니다. 정확한 이유는 로그에 있습니다.',
    },
    acciones: {
      editar: '사이트 편집',
      preparar: '준비 다시 실행',
      env: '.env 열기',
      registros: '로그 보기',
      servicios: '서비스로 이동',
    },
  },
  doctor: {
    buscarCausa: 'Doctor로 원인 찾기',
  },
  red: {
    sinConexion:
      '서버에 연결할 수 없습니다. 인터넷 연결을 확인하고 다시 시도하세요. 연결에 문제가 없다면 잠시 기다려 주세요. 서비스가 중단되었거나 백신, VPN 또는 프록시가 차단하고 있을 수 있습니다.',
  },
  revision: {
    titulo: (dominio: string): string => `${dominio} 점검`,
    menu: '내 프로젝트 점검',
    etiqueta: '점검',
    sinHacer: '아직 점검하지 않음',
    intro:
      'WolfCore가 방문자처럼 프로젝트를 둘러보고 무엇이 잘못되었는지, 어떻게 고치는지 알려 줍니다. 알려진 문제는 허락을 받고 고칩니다. 점검할 때는 양식을 보내거나 삭제하지 않습니다.',
    limite: '결제, 계산, 양식은 점검하지 않습니다. 게시하기 전에 직접 시험해 보세요.',
    paginas: '점검할 페이지',
    hasta: (n: number): string => `최대 ${n}`,
    externos: '다른 사이트 링크도 점검',
    externosAyuda: '해당 사이트에 페이지가 있는지 확인합니다. 인터넷이 필요합니다.',
    sesion: '점검 전에 로그인',
    sesionAyuda:
      '프로젝트 창이 열리면 로그인하세요. 비공개 페이지도 함께 점검합니다. 세션은 끝나면 지워집니다.',
    empezar: '지금 점검',
    otraVez: '다시 점검',
    detener: '중지',
    continuar: '로그인했습니다. 계속',
    ventanaSesion: '로그인한 뒤 이 창을 닫으면 점검이 시작됩니다',
    esperandoSesion: '열린 창에서 로그인하세요. 창을 닫으면 점검이 시작됩니다.',
    mirando: (ruta: string): string => `${ruta} 확인 중`,
    comprobando: '링크와 파일 확인 중…',
    bien: '모두 정상입니다. 고칠 것이 없습니다.',
    nivel: {
      grave: '고쳐야 함',
      aviso: '살펴볼 것',
      sugerencia: '개선할 것',
    },
    vistas: (n: number): string => `점검한 페이지: ${n}`,
    ultima: (fecha: string): string => `마지막 점검: ${fecha}`,
    resueltos: (n: number): string => `지난번 이후 해결: ${n}`,
    pendientes: (n: number): string =>
      `한도로 방문하지 않은 페이지: ${n}. 페이지 수를 늘리면 포함됩니다.`,
    omitidos: (n: number): string => `삭제, 전송, 로그아웃 가능성이 있어 열지 않은 링크: ${n}`,
    pidenSesion: (n: number): string =>
      `로그인이 필요한 페이지: ${n}. ‘점검 전에 로그인’을 선택하면 포함됩니다.`,
    cancelada: '점검을 중지했습니다. 일부 결과입니다.',
    verPaginas: '점검한 페이지 보기',
    mas: (n: number): string => `외 ${n}개`,
    copiar: '보고서 복사',
    copiado: '보고서를 복사했습니다',
    abrir: '페이지 열기',
    sinProblemas: '문제 없음',
    tipo: {
      no_abre: '페이지가 열리지 않음',
      error_servidor: '페이지 내부 오류',
      error_visible: '페이지에 오류가 보임',
      archivo_expuesto: '비공개 파일이 웹에 노출됨',
      enlace_roto: '끊어진 링크',
      pagina_vacia: '페이지가 비어 있음',
      recurso_falta: '페이지에 필요한 파일이 없음',
      imagen_rota: '보이지 않는 이미지',
      error_js: 'JavaScript 오류',
      lenta: '로딩이 너무 느림',
      movil_desborda: '휴대폰에서 화면을 벗어남',
      movil_sin_ajuste: '휴대폰에 맞지 않음',
      contenido_mixto: '보안 페이지에 안전하지 않은 콘텐츠',
      certificado: '브라우저가 자물쇠를 신뢰하지 않음',
      externo_roto: '없어진 다른 사이트 링크',
      pesada: '너무 무거운 파일',
      sin_titulo: '제목 없는 페이지',
      imagen_sin_texto: '설명 없는 이미지',
      sin_nombre: '이름 없는 입력란 또는 버튼',
      sin_idioma: '언어가 지정되지 않음',
    },
    ayuda: {
      no_abre:
        '프로젝트가 제대로 응답하지 않았습니다. 서비스에서 실행 중인지 확인하거나 Doctor가 원인을 찾게 하세요.',
      error_servidor:
        '프로젝트 코드가 오류로 멈춰 방문자가 페이지를 볼 수 없습니다. 로그의 첫 줄에 원인이 있습니다. 대개 데이터베이스나 .env 값 문제입니다.',
      error_visible:
        '페이지는 열리지만 코드 오류 메시지가 보입니다. 문제가 있는 파일과 줄이 적혀 있으니 그곳을 고치세요.',
      archivo_expuesto:
        '그 주소를 열면 누구나 내부 데이터와 키까지 볼 수 있습니다. 공개 폴더(Laravel은 public)만 제공하고 고칠 때까지 게시하지 마세요.',
      enlace_roto:
        '누르면 ‘찾을 수 없음’이 나옵니다. 그 페이지의 주소를 고치거나 없는 페이지를 만드세요.',
      pagina_vacia:
        '응답은 했지만 아무것도 보이지 않습니다. 대개 JavaScript 오류나 빌드 누락입니다. npm run build를 실행하거나 개발 프로세스를 켜세요.',
      recurso_falta:
        '없으면 페이지 스타일이 깨지거나 작동하지 않을 수 있습니다. 파일 이름을 확인하고, Vite를 쓰면 npm run build를 실행하세요.',
      imagen_rota:
        '파일이 있는지, 대소문자까지 이름이 맞는지 확인하세요. Laravel에서 사용자가 올린 이미지라면 php artisan storage:link를 실행하세요.',
      error_js:
        '겉으로는 보이지 않지만 버튼, 메뉴, 목록이 반응하지 않을 수 있습니다. 메시지에 원인이 나와 있습니다.',
      lenta:
        '다시 시도해도 3초가 넘었습니다. 대개 페이지를 나누지 않은 긴 목록, 많은 DB 조회, 무거운 이미지가 원인입니다.',
      movil_desborda:
        '옆으로 밀어야 읽을 수 있습니다. 세부 정보의 요소에 최대 너비 100%를 주거나, 표라면 스크롤되는 상자에 넣으세요.',
      movil_sin_ajuste:
        '휴대폰에서 아주 작게 보입니다. <head> 안에 추가하세요: <meta name="viewport" content="width=device-width, initial-scale=1">',
      contenido_mixto:
        '브라우저가 차단할 수 있습니다. 주소의 http://를 https://로 바꾸고, Laravel이면 APP_URL도 확인하세요.',
      certificado:
        '프로젝트를 열면 ‘안전하지 않음’이 나옵니다. HTTPS에서 WolfCore의 로컬 인증서를 설치하세요.',
      externo_roto: '대상 페이지가 없습니다. 주소를 바꾸거나 링크를 제거하세요.',
      pesada:
        '느린 연결에서는 오래 걸립니다. 이미지라면 도구 › 이미지에서 줄이거나 WebP로 바꾸세요.',
      sin_titulo: '탭과 Google에 표시되는 이름입니다. <head> 안의 <title>에 넣으세요.',
      imagen_sin_texto:
        '시각 장애인과 Google은 내용을 알 수 없습니다. alt="보이는 내용"을, 장식이면 alt=""를 넣으세요.',
      sin_nombre:
        '무엇을 묻거나 하는지 알 수 없습니다. 입력란에는 <label>을, 아이콘만 있는 버튼에는 aria-label="하는 일"을 넣으세요.',
      sin_idioma:
        '브라우저가 잘못된 번역을 권할 수 있습니다. 맨 앞에 언어를 적으세요: <html lang="ko">',
    },
    reales:
      '이 프로젝트는 실제 데이터를 사용합니다. 점검은 페이지만 열지만, 열 때 데이터가 바뀌는 경우에 대비해 먼저 DB를 백업하세요.',
    arreglo: {
      encender_base: '데이터베이스 켜기',
      dependencias: '누락된 것 설치',
      clave_app: '프로젝트 키 만들기',
      base: '데이터베이스 만들기',
      tablas: '누락된 테이블 만들기',
      compilar: '스타일 빌드',
      imagenes: '업로드한 이미지 연결',
    },
    arreglarTodo: (n: number): string => `가능한 것 고치기 (${n})`,
    arreglar: '고치기',
    confirmar: (nombre: string): string => `${nombre}을(를) 고칠까요?`,
    seHara: '프로젝트에서 다음 작업을 합니다. 코드는 바꾸지 않습니다.',
    conCopia: '먼저 데이터베이스 사본을 저장합니다. 실패하면 아무것도 바꾸지 않습니다.',
    arreglando: '고치는 중… 몇 분 걸릴 수 있습니다.',
    hecho: '고쳤습니다. 확인을 위해 다시 점검합니다.',
    sinArreglar: '고치기를 마치지 못했습니다.',
    copiaEn: (ruta: string): string => `데이터베이스 사본: ${ruta}`,
    preguntarTodo: '전부 Zen-Pas에게 묻기',
    pregunta: (nombre: string): string =>
      `프로젝트 ${nombre}을(를) 점검한 결과입니다. 무엇부터 어떻게 고치면 되나요? 단계별로 알려 주세요.`,
    doctorTitulo: '고칠 것이 있는 프로젝트',
    verYArreglar: '보고 고치기',
    aplicado: '고쳤습니다.',
  },
  temas: {
    propios: '내 테마',
    crear: '테마 만들기',
    editar: (nombre: string): string => `“${nombre}” 편집`,
    tituloNuevo: '새 테마',
    tituloEditar: '테마 편집',
    ayuda: '색을 바꾸면 결과가 바로 보입니다. 저장하기 전에는 아무것도 적용되지 않습니다.',
    nombre: '테마 이름',
    nombreInicial: '나만의 테마',
    nombreFalta: '테마 이름을 입력하세요.',
    partir: '기준으로 삼을 테마 색',
    fondo: '배경',
    degradado: '그라데이션 배경',
    fondo2: '배경의 두 번째 색',
    tarjeta: '카드와 메뉴',
    acento: '기본 색',
    texto: '글자',
    vista: '이렇게 보입니다',
    modoClaro: '밝은 테마',
    modoOscuro: '어두운 테마',
    legible: '이 색이면 모두 잘 읽힙니다.',
    ajustado: (colores: string): string => `잘 읽히도록 표시할 때 조금 조정합니다: ${colores}.`,
    guardar: '저장하고 사용',
    borrar: '테마 삭제',
    borrarAviso: (nombre: string): string =>
      `“${nombre}” 테마를 삭제할까요? 복구할 수 없습니다. 사용 중이면 WolfCore 테마로 돌아갑니다.`,
    lleno: (max: number): string =>
      `이 종류의 테마가 이미 ${max}개 있습니다. 저장하려면 하나를 삭제하세요.`,
    creado: '직접 만듦',
    acentoAqui: '이 테마는 자체 기본 색을 사용합니다. 테마를 편집해 바꿀 수 있습니다.',
  },
};
