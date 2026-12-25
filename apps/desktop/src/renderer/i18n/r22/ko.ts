/* Textos de «Auditar seguridad» (R20). Generado; editar con cuidado. */
import type { TextosR22 } from './es';

export const r22Ko: TextosR22 = {
  auditoria: {
    titulo: '보안 점검',
    intro:
      '이 로컬 프로젝트에서 알려진 보안 문제를 점검합니다. 읽기만 합니다. 아무것도 실행하지 않고 데이터베이스도 건드리지 않으며, 이 컴퓨터를 벗어나지 않습니다.',
    avisoLegal:
      '이 컴퓨터의, 본인 프로젝트에만 사용하세요. 보장이 아니라 도움입니다. 각 항목을 확인하세요.',
    elegir: '프로젝트 선택',
    sinProyectos: '아직 프로젝트가 없습니다.',
    opcionSondas: '실행 중인 사이트도 점검',
    opcionSondasAyuda:
      '로컬 사이트에 페이지를 요청해(읽기 전용) 노출된 민감한 파일, 헤더, 쿠키, 그리고 「<>」나 따옴표가 든 입력에 어떻게 응답하는지 확인합니다. 프로젝트가 켜져 있어야 합니다.',
    opcionCapturas: '증거 스크린샷 저장',
    opcionCapturasAyuda:
      '보고서를 위해 사이트 첫 화면 이미지를 저장합니다. 나중에 삭제할 수 있습니다.',
    auditar: '점검',
    auditando: '점검 중…',
    cancelar: '취소',
    faseCodigo: '코드 점검 중…',
    faseSondas: '사이트 점검 중…',
    faseCapturas: '스크린샷 저장 중…',
    sinHallazgos: '알려진 문제를 찾지 못했습니다.',
    sinHallazgosNota: '안전하다는 보장은 아닙니다. 가장 흔한 문제를 다룹니다.',
    estadoSinProyecto: '프로젝트를 읽을 수 없습니다.',
    estadoNoAbre: '사이트가 응답하지 않아 코드만 점검했습니다.',
    archivosMirados: '개 파일 점검',
    conSondas: '실행 중인 사이트를 점검했습니다.',
    donde: '위치',
    evidencia: '본 내용',
    comoArreglar: '해결 방법',
    casos: '건',
    caso: '건',
    copiarInforme: '보고서 복사',
    guardarInforme: '보고서 저장',
    informeCopiado: '보고서를 복사했습니다.',
    evidenciaTitulo: '증거',
    personalizadosTitulo: '프로젝트 자체 감사',
    arregloLabel: '해결 방법',
    borrarCapturas: '스크린샷 삭제',
    capturasBorradas: '스크린샷을 삭제했습니다.',
    resumenTitulo: '결과',
    ultima: '마지막 점검',
    verInforme: '보고서 보기',
    noLocalAviso: '사이트는 로컬일 때만 점검합니다(localhost 또는 .test/.localhost 도메인).',
    niveles: {
      critico: '심각',
      alto: '높음',
      medio: '보통',
      bajo: '낮음',
    },
    tipos: {
      inyeccion_sql: {
        titulo: 'SQL 주입',
        texto:
          '외부에서 온 데이터를 붙여 쿼리를 만듭니다. 누군가 데이터베이스를 읽거나 지울 수 있습니다. 매개변수(? 또는 :name)를 쓰는 준비된 구문을 사용하고, 문자열을 붙이지 마세요.',
      },
      inyeccion_comandos: {
        titulo: '명령 주입',
        texto:
          '외부 데이터로 시스템에서 무언가를 실행합니다. 당신의 기기에서 명령이 실행될 수 있습니다. 사용자 데이터로 시스템을 호출하지 마세요. 불가피하면 엄격히 검증하고 이스케이프하세요.',
      },
      secreto_en_codigo: {
        titulo: '코드 속 비밀값',
        texto:
          '키, 토큰 또는 비밀번호가 코드에 적혀 있습니다. 코드를 보는 사람은 가질 수 있습니다. .env나 비밀 저장소로 옮기고, 이미 유출됐다면 교체하세요.',
      },
      env_versionado: {
        titulo: '.env가 저장소에',
        texto:
          '.env가 .gitignore에 없습니다. 비밀값이 저장소에 올라갈 수 있습니다. .gitignore에 추가하고 이미 올라간 키는 교체하세요.',
      },
      depuracion_activa: {
        titulo: '디버그 켜짐',
        texto:
          '디버그 모드는 누구에게나 오류, 경로, 내부 데이터를 보여줍니다. 운영 환경에서는 끄세요(APP_DEBUG=false, DEBUG=False, display_errors=Off).',
      },
      xss_salida: {
        titulo: '이스케이프 없는 출력(XSS)',
        texto:
          '외부 데이터를 이스케이프 없이 페이지에 출력합니다. 스크립트가 주입될 수 있습니다. 출력은 항상 이스케이프하세요(htmlspecialchars, 자동 이스케이프 템플릿. 사용자 데이터에 v-html이나 innerHTML은 피하세요).',
      },
      clave_insegura: {
        titulo: '앱 키가 안전하지 않음',
        texto:
          '애플리케이션 키가 비어 있거나 예시 값입니다. 자신만의 무작위 키를 생성하세요(예: php artisan key:generate).',
      },
      credencial_debil: {
        titulo: '약한 자격 증명',
        texto:
          '비어 있거나 매우 흔한 비밀번호(root, admin…)가 있습니다. 강하고 고유한 비밀번호를 설정하세요.',
      },
      cors_abierto: {
        titulo: 'CORS가 모두에게 열림',
        texto:
          '어떤 출처에서든 접근을 허용합니다(Access-Control-Allow-Origin: *). 정말 필요한 출처로 제한하세요.',
      },
      archivo_expuesto: {
        titulo: '민감한 파일 노출',
        texto:
          '비공개 파일을 웹에서 내려받을 수 있습니다(.env, .git, .sql 백업…). 서버에서 차단하거나 공개 폴더 밖으로 옮기세요.',
      },
      xss_reflejado: {
        titulo: '반사형 XSS',
        texto:
          '사이트가 「<>」 표시를 이스케이프 없이 돌려줬습니다. 주소로 주입되는 스크립트에 취약합니다. 출력을 이스케이프하세요.',
      },
      sql_error: {
        titulo: 'SQL 오류 노출',
        texto:
          '매개변수에 따옴표를 더하자 사이트가 데이터베이스 오류를 돌려줬습니다. SQL 주입 가능성이 있습니다. 준비된 구문을 쓰고 오류를 표시하지 마세요.',
      },
      sin_cabeceras: {
        titulo: '보안 헤더 누락',
        texto:
          '브라우저를 보호하는 헤더를 보내지 않습니다(X-Content-Type-Options, X-Frame-Options 또는 CSP, Referrer-Policy…). 서버에서 추가하세요.',
      },
      cookie_insegura: {
        titulo: '안전하지 않은 쿠키',
        texto:
          '쿠키에 HttpOnly, Secure 또는 SameSite가 없어 탈취나 악용이 쉬워집니다. 이 속성들을 추가하세요.',
      },
      listado_directorios: {
        titulo: '디렉터리 목록 열림',
        texto: '서버가 폴더 내용을 보여줍니다(Index of /). 디렉터리 목록을 끄세요.',
      },
      revela_version: {
        titulo: '서버 버전 노출',
        texto:
          '서버가 정확한 버전을 알립니다(Server, X-Powered-By). 공격자가 알려진 결함을 찾기 쉽습니다. 숨기세요.',
      },
    },
  },
};
