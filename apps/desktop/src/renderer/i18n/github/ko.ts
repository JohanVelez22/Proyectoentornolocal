/** Textos del repositorio y de GitHub (P5) en coreano; misma forma que es.ts. */
export const githubKo = {
  codigos: {
    'git.destino_invalido':
      '확인 이후 원격 저장소가 변경되었습니다. 변경 사항을 가져오기 전에 다시 확인해 주세요.',
    'git.sin_seguir_pisados':
      '업데이트로 덮어써질 추적되지 않는 파일이 있습니다. 변경 사항을 가져오기 전에 이동하거나 삭제해 주세요. 아무것도 변경하지 않았습니다.',
    'git.subir_fallo': '푸시하지 못했습니다: {detalle}',
    'agente.ruta': '프로젝트 안에서 쓸 수 없는 경로입니다: {ruta}',
    'agente.secreto': '“{ruta}”에는 키가 있어 AI가 읽거나 바꾸지 않습니다.',
    'agente.grande': '“{ruta}”은(는) 너무 커서 AI로 편집할 수 없습니다.',
    'agente.binario': '“{ruta}”은(는) UTF-8 텍스트 파일이 아니어서 그대로 둡니다.',
    'agente.no_existe': '프로젝트에서 “{ruta}”을(를) 찾을 수 없습니다.',
    'agente.no_se_pudo_escribir':
      '“{ruta}”에 쓸 수 없습니다. 다른 프로그램에서 열려 있지 않은지, 권한이 있는지 확인하세요.',
    'agente.sesion_no_existe': '그 대화는 더 이상 없습니다. 새로 시작하세요.',
    'agente.cambio_fuera':
      '“{ruta}”이(가) 다른 곳에서 변경되어 덮어쓰지 않았습니다. 다시 요청하세요.',
    'agente.peticion_vacia': '무엇을 바꿀지 적어 주세요.',
    'agente.ocupado':
      '이 프로젝트에서 이미 변경 작업이 진행 중입니다. 끝날 때까지 기다리거나 중지하세요.',
    'agente.proyecto_grande':
      '프로젝트가 너무 커서 복사할 수 없습니다. 구독 대신 AI 모델을 사용하세요.',
    'agente.asistente_cuota':
      '{agente}에서 구독 사용량이 소진되었다고 합니다. 갱신을 기다리거나 다른 것을 선택하세요.',
    'agente.asistente_sesion':
      '{agente}에 로그인이 필요합니다. AI › 에이전트에서 한 번 열어 로그인한 뒤 돌아오세요.',
    'agente.asistente_fallo':
      '{agente}이(가) 끝내지 못했습니다. AI › 에이전트에서 제대로 열리는지 확인하고 다시 시도하세요.',
    'git.ruta_sin_cambios': '이 파일에는 더 이상 변경 사항이 없습니다. 목록을 새로 고쳐 주세요.',
    'git.deshacer_sin_confirmar': '변경 사항을 되돌리기 전에 확인하세요.',
    'git.deshacer_sin_commits': '아직 돌아갈 커밋이 없습니다. 먼저 커밋을 저장하세요.',
    'git.deshacer_fallo': '변경 사항을 되돌리지 못했습니다: {detalle}',
    'git.nada_que_recuperar': '복원할 되돌린 내용이 없습니다.',
    'git.recuperar_fallo': '되돌린 내용을 복원하지 못했습니다(사본은 그대로 있습니다): {detalle}',
    'github.repo_invalido':
      '저장소를 소유자/이름 형식으로 입력하거나 github.com 주소를 붙여 넣으세요.',
    'github.limite': 'GitHub에서 잠시 기다려 달라고 합니다. 몇 분 후에 다시 시도하세요.',
    'github.repo_no_encontrado':
      'GitHub에서 해당 저장소를 찾을 수 없습니다. 이름이나 계정의 접근 권한을 확인하세요.',
    'github.sin_permiso': '이 저장소에서는 회원님의 계정으로 그 작업을 할 수 없습니다.',
    'github.sin_respuesta': 'GitHub가 응답하지 않습니다. 인터넷 연결을 확인하고 다시 시도하세요.',
    'github.demasiados_repos':
      '이미 최대치인 저장소 {maximo}개를 팔로우하고 있습니다. 먼저 하나를 취소하세요.',
    'github.respuesta_invalida': '게시하기 전에 답글을 작성하세요(최대 20,000자).',
    'github.confirmar_respuesta': 'GitHub에 답글을 게시할지 확인하세요.',
    'github.gh_no_instalado': 'GitHub CLI(gh)가 설치되어 있지 않습니다. 먼저 설치해 주세요.',
    'github.sesion_en_curso': 'GitHub 로그인이 이미 진행 중입니다.',
    'github.sesion_fallo': 'GitHub 로그인을 완료하지 못했습니다. 다시 시도해 주세요.',
    'github.sesion_caducada': '승인하기 전에 코드가 만료되었습니다. 새 코드를 요청해 주세요.',
    'github.sin_sesion': '먼저 GitHub에 로그인해 주세요.',
    'github.cerrar_sesion_fallo': 'GitHub에서 로그아웃하지 못했습니다.',
    'github.url_no_permitida': 'https://github.com 주소만 열 수 있습니다.',
    'github.hilo_invalido': 'GitHub 알림이 올바르지 않습니다.',
    'github.marcar_fallo': 'GitHub에서 읽음으로 표시하지 못했습니다.',
    'github.nombre_invalido': '저장소 이름에는 영문자, 숫자, “.”, “-”, “_”만 사용할 수 있습니다.',
    'github.ya_tiene_remoto': '프로젝트에 이미 원격 저장소가 있습니다. 게시할 필요가 없습니다.',
    'github.dentro_de_otro_repo':
      '폴더가 다른 git 저장소 안에 있습니다. 상위 폴더에서 게시해 주세요.',
    'github.remoto_no_vacio':
      '저장소 {nombre}이(가) 이미 있고 비어 있지 않습니다. 아무것도 업로드하지 않았습니다. 다른 이름을 선택해 주세요.',
    'github.publicar_bloqueado':
      '민감한 파일 또는 데이터 {cantidad}개를 발견했습니다. 아무것도 업로드하지 않았습니다.',
    'github.demasiados_archivos':
      '파일이 {maximo}개를 넘습니다. .gitignore를 확인해 주세요(node_modules 또는 vendor가 빠져 있지 않은가요?).',
    'github.sin_archivos': '업로드할 파일을 하나 이상 선택해 주세요.',
    'github.archivo_no_permitido':
      '선택한 파일 중 하나를 더 이상 업로드할 수 없습니다. 다시 확인해 주세요.',
    'github.sin_identidad':
      'git이 커밋에 서명하는 사람을 알지 못합니다. git에 이름과 이메일을 설정해 주세요(user.name 및 user.email).',
    'github.confirmar_publico':
      '코드를 공개로 게시하기 전에, 누구나 코드를 볼 수 있다는 점을 확인해 주세요.',
    'github.publicar_fallo':
      'GitHub에 게시하지 못했습니다. 연결을 확인한 후 다시 시도해 주세요. 강제로 처리한 것은 없습니다.',
    'github.publicar_en_curso': '게시가 이미 진행 중입니다.',
  },
  tipoAviso: 'GitHub 활동(PR, 댓글, issue 및 리뷰)',
  ui: {
    conexion: {
      iniciarSesion: 'GitHub에 로그인',
      cerrarSesion: '로그아웃',
      conectadoComo: (usuario: string) => `@${usuario} 계정으로 로그인됨`,
      preparando: '로그인을 준비하는 중…',
      codigoTitulo: 'GitHub에서 이 코드를 입력해 주세요',
      copiarYAbrir: '코드를 복사하고 GitHub 열기',
      codigoCopiado: '코드를 복사했습니다. GitHub 페이지에 붙여넣어 주세요.',
      codigoAyuda:
        'github.com/login/device가 열립니다. 원하는 방법(비밀번호, Google, 패스키 또는 2단계 인증)으로 로그인한 후 코드를 붙여넣어 주세요. 이 창은 자동으로 업데이트됩니다.',
      vence: (hora: string) => `코드는 ${hora}에 만료됩니다.`,
      esperando: 'GitHub에서 승인하기를 기다리는 중…',
      permisos: (lista: string) =>
        `GitHub CLI가 요청하는 권한: ${lista}. token은 시스템 자격 증명 저장소에 보관되며 WolfCore Dev는 이를 절대 보지 않습니다.`,
      cancelado: '로그인이 취소되었습니다.',
      conectado: (usuario: string) => `완료: @${usuario} 계정으로 로그인되었습니다.`,
      cerrarTitulo: 'GitHub에서 로그아웃하시겠습니까?',
      cerrarTexto:
        'GitHub CLI가 이 컴퓨터에서의 세션을 잊게 됩니다. 언제든지 다시 로그인할 수 있습니다.',
      sesionCerrada: 'GitHub에서 로그아웃했습니다.',
      alternativaToken:
        'GitHub CLI를 사용하지 않으려면 token을 저장할 수 있습니다(암호화되어 저장됩니다).',
    },
    repositorio: {
      boton: '저장소 보기',
      titulo: (nombre: string) => `${nombre} 저장소`,
      pestanaGrafo: '브랜치 및 기록',
      pestanaCambios: '변경 사항',
      actualizar: '새로 고침',
      cargando: '저장소를 읽는 중…',
      sinCommits: '이 저장소에는 아직 커밋이 없습니다.',
      truncado: (n: number) => `최근 커밋 ${n}개를 표시합니다.`,
      diagrama: '브랜치 다이어그램',
      leyenda: {
        head: 'HEAD(현재 위치)',
        local: '로컬 브랜치',
        remota: '원격 브랜치',
        etiqueta: '태그',
        fusion: '병합',
      },
      ramasTitulo: '로컬 브랜치',
      sigueA: (upstream: string) => `${upstream} 추적 중`,
      sinUpstream: '원격 브랜치 없음',
      porSubir: (n: number) => `푸시할 커밋 ${n}개`,
      porTraer: (n: number) => `가져올 커밋 ${n}개`,
      desaparecida: '원격 브랜치가 더 이상 없습니다',
      actual: '현재',
      ramasRemotasTitulo: '원격에만 있는 브랜치',
      soloRemota: '원격에만',
      commitDe: (autor: string, fecha: string) => `${autor} · ${fecha}`,
      sinCambios: '변경 사항이 없습니다. 모두 저장되어 있습니다.',
      zonas: {
        conflicto: '충돌 중',
        preparado: '커밋 대기(스테이징됨)',
        sinPreparar: '스테이징되지 않음',
        sinSeguir: '추적되지 않음(새 파일)',
      },
      estados: {
        A: '추가됨',
        M: '수정됨',
        D: '삭제됨',
        R: '이름 변경됨',
        C: '복사됨',
        T: '유형 변경됨',
        '?': '새 파일',
        U: '충돌 중',
      },
      cambiosTruncados: (n: number) => `처음 ${n}개 파일을 표시합니다.`,
      elegirArchivo: '파일을 선택하면 해당 파일의 변경 사항을 볼 수 있습니다.',
      binario: '바이너리 파일: 표시할 수 없습니다.',
      sensible: '자격 증명이 포함된 파일: 보안을 위해 내용을 표시하지 않습니다.',
      diffTruncado: '변경 내용이 매우 깁니다. 앞부분만 표시합니다.',
      renombradoDesde: (origen: string) => `이전: ${origen}`,
    },
    actualizar: {
      titulo: '저장소에서 업데이트',
      comprobando: '원격 저장소를 확인하는 중…',
      alDia: (upstream: string) => `이미 최신 상태입니다. ${upstream}에 새 변경 사항이 없습니다.`,
      avance: (n: number, upstream: string) =>
        `${upstream}에 새 커밋이 ${n}개 있습니다. 파일은 건드리지 않고 빨리 감기(fast-forward)로 가져옵니다.`,
      yMas: (n: number) => `외 ${n}개`,
      divergida: (adelante: number, atras: number) =>
        `현재 브랜치와 원격 브랜치의 커밋이 서로 다릅니다(내 커밋 ${adelante}개, 원격 커밋 ${atras}개). 병합하지 않으면 진행할 수 없습니다. git으로 해결해 주세요. 아무것도 변경하지 않았습니다.`,
      cambiosLocales: (n: number) =>
        `저장되지 않은 변경 사항이 있는 파일이 ${n}개 있습니다. 변경 사항을 가져오기 전에 저장(커밋)하거나 취소해 주세요. 아무것도 변경하지 않았습니다.`,
      sinUpstream:
        '이 브랜치는 어떤 원격 브랜치도 추적하지 않으므로 변경 사항을 가져올 곳이 없습니다.',
      sinRama: '저장소가 브랜치 없이 단독 커밋에 있습니다. 가져올 것이 없습니다.',
      traer: (n: number) => `커밋 ${n}개 가져오기`,
      nota: '강제로 처리하는 일은 없습니다. 충돌이 없을 때만 진행합니다.',
    },
    publicar: {
      sugerencia: '이 프로젝트는 아직 GitHub에 없습니다.',
      boton: 'GitHub에 게시',
      titulo: 'GitHub에 게시',
      intro:
        '이 프로젝트로 GitHub 저장소를 만듭니다. 업로드하기 전에 비밀번호, 키 및 기타 민감한 데이터가 없는지 확인합니다.',
      conectarPrimero: '게시하려면 먼저 GitHub 계정을 연결해 주세요.',
      nombre: '저장소 이름',
      nombreAyuda: '영문자, 숫자, “.”, “-”, “_”.',
      visibilidad: '공개 범위',
      privado: '비공개(권장)',
      privadoAyuda: '본인과 초대한 사람만 볼 수 있습니다.',
      publico: '공개',
      publicoAyuda: '인터넷의 누구나 코드를 볼 수 있습니다.',
      publicoTitulo: '코드를 공개로 게시하시겠습니까?',
      publicoTexto:
        '인터넷의 누구나 업로드한 모든 코드를 보고, 내려받고, 복사할 수 있습니다. 비공개 데이터가 없는지 확인해 주세요. 정말 공개하시겠습니까?',
      publicoSi: '예, 공개합니다',
      publicoNo: '비공개 유지',
      revisando: '프로젝트를 확인하는 중…',
      revisar: '다시 확인',
      archivosTitulo: '업로드할 파일',
      elegidos: (n: number, total: number) => `${total}개 중 ${n}개 선택됨`,
      elegirTodo: '모두 선택',
      quitarTodo: '모두 해제',
      conHistorial:
        '프로젝트에 이미 기록이 있습니다. 커밋이 그대로 업로드됩니다. 기록에서 파일을 제거하려면 게시하기 전에 git으로 처리해 주세요.',
      hallazgosTitulo: '민감한 데이터를 발견했습니다. 게시할 수 없습니다',
      hallazgosTexto: '이 파일들의 선택을 해제하거나 프로젝트에서 삭제한 후 다시 확인해 주세요:',
      hallazgosHistorial:
        '이 파일들은 git 기록에 있었습니다. 지금은 없더라도 업로드됩니다. 게시하기 전에 기록에서 정리해 주세요.',
      omitidosTitulo: '안전을 위해 선택하지 않았습니다',
      omitidosTexto:
        '이 파일들에는 민감한 데이터가 있는 것으로 보여 업로드되지 않습니다. 선택하기 전에 내용을 확인하세요.',
      motivos: {
        archivo_sensible: '자격 증명 또는 키가 포함된 파일',
        clave_privada: '개인 키',
        token: 'token 또는 키로 추정됨',
        volcado_sql: '데이터베이스 덤프',
        respaldo: '백업',
        historial: 'git 기록에 있었음',
      },
      detectores: {
        privada: '개인 키',
        github: 'GitHub token',
        aws: 'AWS 키',
        slack: 'Slack token',
        stripe: 'Stripe 키',
        anthropic: 'Anthropic 키',
        openai: 'OpenAI 키',
        google: 'Google 키',
        gitlab: 'GitLab token',
        npm: 'npm token',
        huggingface: 'Hugging Face token',
        telegram: 'Telegram token',
        asignacion: '비밀 값',
        url: '주소에 포함된 사용자 이름과 비밀번호',
      } as Record<string, string>,
      linea: (n: number) => `${n}행`,
      gitignoreTitulo: '제안된 .gitignore',
      gitignoreAyuda:
        '프로젝트에 .gitignore가 없습니다. 아래는 제안된 내용이며 편집할 수 있습니다. 비밀 정보, 키, 종속성(node_modules, vendor) 및 백업은 항상 제외됩니다.',
      bloqueos: {
        tiene_remoto: '이 프로젝트에는 이미 원격 저장소가 있습니다.',
        dentro_de_otro_repo: '폴더가 다른 git 저장소 안에 있습니다. 상위 폴더에서 게시해 주세요.',
        cambios_locales: '저장되지 않은 변경 사항이 있습니다. 게시하기 전에 커밋해 주세요.',
        demasiados: (maximo: number) =>
          `파일이 ${maximo}개를 넘습니다. .gitignore를 확인해 주세요(node_modules 또는 vendor가 빠져 있지 않은가요?).`,
      },
      siguiente: '다음',
      volver: '뒤로',
      confirmarTitulo: '게시 확인',
      resumenRepo: (nombre: string, visibilidad: string) => `저장소: ${nombre}(${visibilidad})`,
      resumenArchivos: (n: number) => `파일 ${n}개가 업로드됩니다:`,
      resumenPush: (rama: string) =>
        `${rama} 브랜치를 일반 push로 업로드합니다. 강제로 처리하는 일은 없습니다.`,
      visibilidades: { privado: '비공개', publico: '공개' },
      publicarAhora: '지금 게시',
      pasos: {
        revisar: '파일을 확인하는 중…',
        preparar: '첫 커밋을 준비하는 중…',
        crear: 'GitHub에 저장소를 만드는 중…',
        subir: '파일을 업로드하는 중…',
      },
      hecho: 'GitHub에 게시되었습니다',
      hechoTexto: (url: string) => `프로젝트가 ${url}에 게시되었습니다.`,
      abrir: 'GitHub에서 열기',
    },
    avisos: {
      titulo: 'GitHub 알림',
      texto:
        'pull request, 댓글, issue 및 리뷰의 새 소식을 알림 센터에 표시합니다. 읽기 전용이며, GitHub CLI 세션으로 몇 분마다 GitHub를 확인합니다. 기본적으로 꺼져 있습니다.',
      activar: 'GitHub 알림 받기',
      ultima: (hora: string) => `마지막 확인: ${hora}.`,
      cada: (n: number) => `${n}분마다 확인합니다.`,
      sinSesion: '알림을 받으려면 GitHub에 로그인해 주세요(프로젝트 › 프로젝트 추가 › GitHub).',
      fallo: 'GitHub를 확인하지 못했습니다. 나중에 다시 시도합니다.',
      abrir: 'GitHub에서 열기',
      marcarLeido: 'GitHub에서 읽음으로 표시',
      marcado: 'GitHub에서 읽음으로 표시했습니다.',
    },
  },
};
