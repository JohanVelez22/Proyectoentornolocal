import { r21Ko } from '../r21/ko';
import type { TextosQa022 } from './es';

/** Ronda de QA 0.2.2 (ko). Misma forma que `es.ts`. */
export const qa022Ko: TextosQa022 = {
  soltar: {
    enHerramienta: '놓으면 «{nombre}»에서 사용합니다',
    noAdmite: '«{nombre}»은(는) 끌어 놓은 파일을 받지 않습니다. 도구의 버튼으로 파일을 선택하세요.',
  },
  vozATexto: {
    cargando: '설치된 프로그램과 모델을 확인하는 중…',
    falloEstado: '설치된 항목을 확인하지 못했습니다.',
  },
  listaComas: {
    escaparSinComillas: '결과에 따옴표가 있을 때만 적용됩니다. 따옴표 목록에서 고르세요.',
  },
  palabrasClave: {
    editorPdf: '병합 합치기 분할 나누기 회전 서명 주석 강조 페이지',
    conversor: '변환 내보내기 병합 분할 회전 word excel 문서 스프레드시트',
    captura: '녹화 화면 동영상 캡처 스크린샷 자르기',
    cripto: '암호화 인코딩 디코딩 해시 식별자 토큰',
    infoArchivo: '체크섬 검증 크기 형식 속성 해시',
    contrasenas: '생성 비밀번호 암호 안전 강도 무작위',
    miRed: '네트워크 속도 기기 장치 연결 공유기',
    puertos: '포트 사용중 프로세스 종료 닫기 강제종료 수신',
    imagenes: '이미지 사진 크기조정 축소 압축 변환 아이콘 favicon 벡터화 보정',
    comprimir: '압축 묶기 줄이기 최적화',
    descomprimir: '압축해제 풀기 추출 열기 압축파일',
    vozATexto: '받아쓰기 전사 음성 오디오 녹음 자막',
    textoAVoz: '읽어주기 낭독 내레이션 말하기 음성',
    imagenATexto: '문자인식 텍스트 스캔 추출 읽기 사진 문서',
    buscar: '검색 찾기 바꾸기 텍스트 파일',
    diff: '비교 차이 변경 버전',
    qr: '코드 생성 링크 스캔 휴대폰',
    entorno: '환경변수 경로 설치된 버전',
    limpiezaDisco: '공간확보 삭제 임시파일 정크 캐시',
    usoDisco: '공간 사용량 큰 폴더',
    tiempo: '날짜 시간 타임스탬프 변환 시간대',
    agenda: '달력 일정 알림 약속 회의 할일',
    terminalRemota: '서버 연결 원격 콘솔',
    compartir: '공유 보내기 공개링크 전송 파일',
    editor: '편집 열기 파일 텍스트 코드',
    grabadorTerminal: r21Ko.terminal.claves,
    grabadorVoz: r21Ko.voz.claves,
  },
  servicios: {
    integrado: 'WolfCore Dev 내장',
    nadaEncendido: '실행 중인 서비스나 터널이 없습니다.',
  },
  fortaleza: {
    porQue: '이유',
    comoMejorar: '개선 방법',
    tiempo: '이 비밀번호가 담긴 데이터베이스가 유출될 경우 예상 해독 시간: {tiempo}.',
    menosDeUnSegundo: '1초 미만',
    siglos: '수백 년',
  },
  analizadorUrl: {
    dominioReal: '실제 도메인',
    avisoImitacion: '주의: 실제 도메인은 {dominio}이지만 {marca}을(를) 흉내 내는 것 같습니다.',
    motivos: {
      marcaEnSubdominio: '브랜드 이름이 앞에 있지만 다른 도메인의 하위 도메인입니다.',
      cifrasPorLetras: '글자 대신 숫자를 씁니다(l 대신 1, o 대신 0 등).',
      marcaEnOtroDominio: '도메인이 브랜드와 다른 단어를 섞었고 공식 도메인이 아닙니다.',
    },
    avisoTld:
      '도메인이 .{tld}(으)로 끝납니다. 속임수 링크에 자주 쓰이는 끝자리이니 진짜인지 확인하세요.',
  },
  descomprimir: {
    archivos: {
      one: '파일 {n}개',
      few: '파일 {n}개',
      many: '파일 {n}개',
      other: '파일 {n}개',
    },
    carpetas: {
      one: '폴더 {n}개',
      few: '폴더 {n}개',
      many: '폴더 {n}개',
      other: '폴더 {n}개',
    },
    resumen: '{archivos}, {carpetas}',
    cancelado: '취소했습니다. 이미 푼 내용은 {ruta}에 남아 있습니다({archivos}, {bytes}).',
    listo: '{ruta}에 압축을 풀었습니다: {archivos} ({bytes}).',
  },
  inicio: {
    ningunServicio: '설치된 서비스 없음 · 설치하기',
  },
  areaJuego: {
    cargarEjemplo: '예제 불러오기',
    elijaUno: '하나를 선택하세요…',
    instaleRuntime: '실행하려면 서비스 › 버전에서 {lenguaje}을(를) 설치하세요.',
  },
  websocket: {
    noConecta: '연결할 수 없습니다. 주소, 포트, 서버가 켜져 있는지 확인하세요(코드 {codigo}).',
    perdida:
      '정상적으로 닫히지 않고 연결이 끊어졌습니다. 서버가 아직 켜져 있는지 확인하세요(코드 {codigo}).',
  },
  cripto: {
    ayudaHash:
      '해시는 텍스트의 지문입니다. 같은 텍스트면 항상 같고, 해시로 원문을 되살릴 수 없습니다. 파일이나 값이 바뀌지 않았는지 확인할 때 씁니다.',
    ayudaBcrypt:
      'bcrypt는 비밀번호 저장용 해시입니다. 일부러 느리고 매번 다르게 나옵니다. 비용이 걸리는 시간을 정합니다(보통 10–12).',
    ayudaCodificar:
      'Base64와 URL 인코딩은 텍스트의 표기만 바꿀 뿐 보호하지 않습니다. 누구나 되돌릴 수 있습니다.',
    ayudaGenerar: '데이터베이스와 테스트용 고유 식별자(UUID)와 빠른 무작위 비밀번호.',
    ayudaJwt:
      'JWT는 많은 API가 쓰는 서명된 출입증입니다. 여기서는 내용만 읽고 서명은 확인하지 않습니다.',
    masContrasenas: '강도 측정이나 더 많은 옵션이 필요하신가요?',
    abrirContrasenas: '비밀번호 열기',
  },
  ocr: {
    sinImagen: '먼저 이미지를 선택하거나 붙여 넣거나 끌어다 놓으세요.',
    sinIdiomaElegido: '읽을 언어를 하나 이상 선택하세요.',
    masIdiomas: '다른 언어…',
  },
  idioma: {
    parcialDetalle: '약 {porcentaje} 번역됨. 빠진 부분은 영어로 표시됩니다.',
  },
  versiones: {
    finProximo: '지원 종료: {cuando}',
    noRecomendada: '이 시리즈는 곧 보안 패치가 중단됩니다. 새 프로젝트에는 권장하지 않습니다.',
  },
  agentes: {
    detalles: '자세히',
    programa: '프로그램',
    configuracion: '설정 파일',
  },
  diff: {
    marcadorOriginal: '여기에 원본 텍스트를 붙여 넣으세요…',
    marcadorModificado: '여기에 수정된 버전을 붙여 넣으세요…',
  },
  clienteHttp: {
    escribaUrl: '요청을 보내려면 URL을 입력하세요.',
  },
};
