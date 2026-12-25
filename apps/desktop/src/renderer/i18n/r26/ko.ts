/* Textos de «Recorridos» (R26): pruebas funcionales que se reproducen contra el sitio local. */
import type { TextosR26 } from './es';

export const r26Ko: TextosR26 = {
  recorridos: {
    noMientrasCorre: '실행 중에는 삭제할 수 없습니다.',
    paraguas: {
      titulo: '프로젝트 점검',
      funcionamiento: '작동',
      seguridad: '보안',
    },
    titulo: '여정',
    intro:
      '사람이 하듯 로컬 사이트를 따라가는 테스트입니다. 각 단계마다 스크린샷을 남기며, 무언가 실패하면 어느 단계에서 어떻게 고칠지 알려 드립니다.',
    aviso:
      '프로젝트의 로컬 사이트에 대해서만 실행됩니다. 테스트 자격 증명은 별도로 암호화되어 저장되며, 여정 파일 안에는 절대 저장되지 않습니다.',
    sinRecorridos: '이 프로젝트에는 아직 여정이 없습니다.',
    sinRecorridosNota:
      '하나 만들거나 AI에 설명해 주세요. .wolfcore/recorridos 안에 읽기 쉬운 .md 파일로 저장되어 프로젝트와 함께 버전 관리를 할 수 있습니다.',
    paso: '단계',
    pasos: '단계',
    noSePudoLeer: '이 여정을 읽을 수 없습니다',
    correr: '실행',
    correrTodos: '모두 실행',
    nuevo: '새 여정',
    generarIa: 'AI로 생성',
    probarIa: 'AI로 테스트',
    ia: {
      describe: '테스트할 흐름을 일상 언어로 설명하세요',
      marcador:
        '예: /login으로 이동해 이메일과 비밀번호를 입력하고 «로그인»을 눌러 «대시보드»가 나타나는지 확인.',
      generar: '흐름 생성',
      generado: '흐름을 생성했습니다. 검토하고 실행해 보세요.',
      errorGenerar: '흐름을 생성하지 못했습니다. 더 자세히 설명해 보세요.',
      probar: '지금 테스트',
      probado: '둘러보기를 테스트하고 저장했습니다. 확인하세요.',
      errorProbar: '테스트를 완료할 수 없습니다. 더 자세히 설명해 보세요.',
      avisoNubePaginas: '로컬 페이지의 내용이 {proveedor}(으)로 전송됩니다. 계속할까요?',
    },
    informeAgente: '"AI로 테스트"가 생성',
    credenciales: {
      titulo: '프로젝트 테스트 자격 증명',
      descripcion:
        '"AI로 테스트"가 로그인할 수 있도록 합니다. 기기에 암호화되어 저장되며, AI는 이름으로만 참조하고 값은 절대 보지 않습니다.',
      campo: '이름 (예: 사용자, 비밀번호)',
      valor: '값',
      vacias: '아직 테스트 자격 증명이 없습니다.',
    },
    detener: '중지',
    borrar: '삭제',
    confirmarBorrar: '여정 「{nombre}」을(를) 삭제할까요? 해당 테스트 자격 증명도 함께 삭제됩니다.',
    corriendo: '「{nombre}」 재생 중…',
    pasoActual: '{n}단계',
    exito: '모든 단계를 통과했습니다.',
    falloEn: '{n}단계에서 실패했습니다.',
    rechazado: '실행할 수 없습니다: {motivo}',
    comoArreglar: '해결 방법',
    descripcionPaso: {
      ir: '{ruta}(으)로 이동',
      pulsar: '「{objetivo}」 클릭',
      escribir: '「{campo}」에 입력',
      escribirSecreto: '「{campo}」에 테스트 자격 증명 입력',
      verTexto: '「{texto}」이(가) 나타나는지 확인',
      verEstado: '응답 코드 {codigo} 확인',
      esperar: '{ms} ms 대기',
    },
    evidenciaTitulo: '스크린샷',
    borrarCapturas: '스크린샷 삭제',
    capturasBorradas: '스크린샷을 삭제했습니다.',
    copiarInforme: '보고서 복사',
    informeCopiado: '보고서를 복사했습니다.',
    nombreNuevo: '새 여정',
    nuevoCreado: '여정을 만들었습니다. .wolfcore/recorridos에서 편집하여 단계를 추가하세요.',
    iaProximamente: '여정을 위한 AI 도움말이 바로 이 버전에서 제공됩니다.',
  },
};
