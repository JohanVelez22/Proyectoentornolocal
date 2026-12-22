import type { TextosP11d } from './es';

/** P11 (ko). Misma forma que `es.ts`. */
export const p11dKo: TextosP11d = {
  git: {
    pestana: '새 소식',
    boton: (n: number): string => `새 소식 (${n})`,
    botonAyuda: '원격의 새 커밋과, GitHub 연결 시 새 이슈·풀 리퀘스트·댓글을 보여 줍니다.',
    descripcion:
      '이 프로젝트 원격의 새 소식입니다. «변경 사항 가져오기»를 누르기 전에는 폴더가 바뀌지 않습니다.',
    commitsTitulo: (rama: string): string => `${rama}의 새 커밋`,
    commitsNinguno: '원격에 새 커밋이 없습니다.',
    sinRevisar:
      '이 프로젝트의 원격을 아직 확인하지 않았습니다. «새로 고침»을 눌러 지금 확인하세요.',
    sinRemoto: '이 브랜치는 원격 브랜치를 추적하지 않습니다. 가져올 것이 없습니다.',
    errorRemoto:
      '원격을 확인할 수 없습니다. 연결 상태와 Git이 저장소에 접근할 수 있는지(터미널에서 «git fetch»를 실행해 보세요) 확인한 뒤 «새로 고침»을 누르세요.',
    yMas: (n: number): string => `…외 ${n}개.`,
    traer: '변경 사항 가져오기',
    consultado: (fecha: string): string => `확인: ${fecha}`,
    actualizar: '새로 고침',
    githubTitulo: 'GitHub에서',
    githubNinguna: '새 이슈, 풀 리퀘스트, 댓글이 없습니다.',
    githubSinSesion:
      'GitHub 계정을 연결하면 이 저장소의 새 이슈, 풀 리퀘스트, 댓글을 여기에서 볼 수 있습니다.',
    githubError:
      'GitHub를 확인할 수 없습니다. 연결 상태와 계정이 이 저장소에 접근할 수 있는지 확인한 뒤 «새로 고침»을 누르세요.',
    githubLimite:
      'GitHub가 다시 확인하기 전에 기다리라고 요청했습니다. 마지막으로 확인한 내용을 표시합니다. 나중에 다시 시도하세요.',
    githubNota: '읽기 전용: «읽음으로 표시»는 GitHub가 아니라 이 컴퓨터에 저장됩니다.',
    tipoIssue: '이슈',
    tipoPr: '풀 리퀘스트',
    tipoComentario: '댓글',
    abrir: '열기',
    marcarLeido: '읽음으로 표시',
    marcarTodo: '모두 읽음으로 표시',
    nuevo: '새 항목',
    errorAccion: '작업을 완료할 수 없습니다',
    ajustesIndice: '기록, Git, 이메일',
  },
  remoto: {
    secciones: {
      etiqueta: 'WhatsApp 섹션',
      compartido:
        '이 설정은 Telegram과 WhatsApp이 함께 사용합니다. 여기서 바꾸면 둘 다에 적용됩니다.',
      borrarEventosTitulo: 'WhatsApp 이벤트를 삭제할까요?',
      borrarEventosTexto:
        '이 컴퓨터의 이벤트 목록이 삭제됩니다. WhatsApp에서는 아무것도 바뀌지 않습니다.',
      errorBorrar: '삭제할 수 없습니다',
    },
    canalEtiqueta: '원격 제어 채널',
    telegramResumen:
      '무료입니다. Telegram 계정과 @BotFather로 만든 봇(약 2분)이 필요합니다. 알림을 받고 채팅에서 명령을 내릴 수 있습니다.',
    necesitaTitulo: '필요한 것',
    necesita1: 'Meta 개발자 계정과 WhatsApp 제품이 추가된 앱. 만드는 것은 무료입니다.',
    necesita2:
      '비즈니스 번호. Meta가 무료 테스트 번호를 제공하지만, 승인한 번호(최대 5개)에만 보낼 수 있습니다. 계속 사용하려면 WhatsApp 앱에서 쓰지 않는 본인 번호를 등록하세요.',
    necesita3: '영구 액세스 토큰과 Meta가 승인한 메시지 템플릿.',
    cuestaTitulo: '비용',
    cuesta1:
      'Meta는 받는 번호의 국가에 따라 전달된 메시지마다 요금을 부과합니다. 알림을 켜기 전에 현재 요금을 확인하세요.',
    cuesta2:
      'WolfCore Dev는 요금을 받지 않고 중개자도 쓰지 않습니다. 메시지는 사용자의 컴퓨터에서 Meta로 바로 전송됩니다. 과다 지출을 막기 위해 알림은 시간당 최대 10건만 보냅니다.',
    verTarifas: 'Meta 요금 보기',
    asistenteTitulo: 'WhatsApp 알림 설정',
    p1Titulo: 'Meta에서 앱을 만들고 식별자 복사하기',
    p1Texto:
      'Meta for Developers에서 앱을 만들고 WhatsApp 제품을 추가하세요. «API 설정»에서 전화번호 ID와 WhatsApp Business 계정 ID를 볼 수 있습니다. 여기에 복사하세요(숫자만, 전화번호가 아닙니다).',
    abrirMeta: 'Meta for Developers 열기',
    idNumero: '전화번호 ID',
    idCuenta: 'WhatsApp Business 계정 ID',
    p2Titulo: '액세스 토큰 붙여넣기',
    p2Texto:
      '대시보드의 임시 토큰은 몇 시간 뒤 만료됩니다. 계속 알림을 보내려면 비즈니스 설정에서 시스템 사용자를 만들고 whatsapp_business_messaging 및 whatsapp_business_management 권한으로 영구 토큰을 생성하세요.',
    token: '액세스 토큰',
    tokenGuardado: (final: string): string =>
      `토큰이 저장되었습니다(끝자리 ${final}). 이 컴퓨터에 암호화되어 저장됩니다.`,
    guardarComprobar: '저장 및 확인',
    numeroVerificado: (telefono: string, nombre: string): string =>
      `Meta가 인식했습니다: ${telefono} · ${nombre}`,
    borrarToken: '토큰 삭제',
    borrarTokenTexto: '이 컴퓨터에서 WhatsApp 토큰을 삭제할까요? WhatsApp 알림이 꺼집니다.',
    p3Titulo: 'WhatsApp 번호 입력',
    p3Texto:
      '알림을 받을 번호이며 국가 번호를 포함합니다(예: 57 300 123 4567). Meta의 테스트 번호를 쓰는 경우 먼저 API 대시보드의 수신자 목록에 본인 번호를 추가하세요.',
    destino: '알림을 받는 번호',
    p4Titulo: '테스트 메시지 보내기',
    p4Texto:
      'Meta가 계정마다 만드는 «hello_world» 템플릿을 보냅니다. 도착하면 토큰, 식별자, 번호가 올바른 것입니다.',
    probar: '테스트 메시지 보내기',
    probarTitulo: '테스트 메시지를 보낼까요?',
    probarTexto: (numero: string): string =>
      `${numero}(으)로 실제 WhatsApp 메시지를 보냅니다. Meta 요금이 부과될 수 있습니다.`,
    enviado: '메시지를 보냈습니다. WhatsApp을 확인하세요.',
    p5Titulo: '알림 템플릿 만들기',
    p5Texto:
      'Meta는 승인된 템플릿으로만 알림을 허용합니다(자유 메시지는 해당 번호로 메시지를 보낸 뒤 24시간 동안만 가능). WhatsApp 관리자 › 메시지 템플릿에서 «유틸리티» 카테고리로 이 템플릿을 만드세요. 검토는 보통 몇 분, 길어도 하루입니다.',
    plantillaNombre: '템플릿 이름',
    plantillaIdioma: '언어 코드(es, ko, en_US…)',
    plantillaCuerpoTitulo: '템플릿 본문(그대로 복사)',
    plantillaCuerpo: 'WolfCore Dev 알림: {{1}}. 세부 정보: {{2}}. 사용자의 컴퓨터에서 보냈습니다.',
    plantillaEjemplos: '변수 예시: {{1}} «서비스 중지됨», {{2}} «Nginx가 중지되었습니다».',
    comprobarPlantilla: '템플릿 저장 및 확인',
    probarPlantilla: '이 템플릿으로 테스트',
    estadoAprobada: 'Meta가 승인했습니다.',
    estadoPendiente: '검토 중입니다. 몇 분 뒤 다시 확인하세요.',
    estadoRechazada:
      'Meta가 거부했거나 일시 중지했습니다. WhatsApp 관리자에서 사유를 확인하고 수정한 뒤 다시 확인하세요.',
    estadoOtroIdioma:
      '템플릿은 있지만 언어 코드가 다릅니다. 만들 때 선택한 코드를 여기에 입력하세요.',
    estadoNoExiste:
      '이 계정에 해당 이름의 템플릿이 없습니다. 정확한 이름으로 만든 뒤 다시 확인하세요.',
    ejemploTitulo: '테스트 메시지',
    ejemploCuerpo: '이 메시지가 보이면 WhatsApp 알림이 작동합니다',
    p6Titulo: '알림을 켜고 종류 선택',
    p6Texto:
      '선택한 알림은 템플릿으로 전송됩니다. 같은 출처는 분당 1건, 전체는 시간당 10건까지입니다.',
    activar: 'WhatsApp으로 알림 보내기',
    ultimoBien: (fecha: string): string => `마지막 전송: ${fecha}. Meta가 수락했습니다.`,
    ultimoMal: (fecha: string, motivo: string): string => `마지막 전송: ${fecha}. 실패: ${motivo}`,
    omitidos: (n: number): string => `빈도 제한으로 알림 ${n}건을 보내지 않았습니다.`,
    desvincular: 'WhatsApp 제거',
    desvincularTexto:
      '이 컴퓨터에서 토큰과 모든 WhatsApp 설정을 삭제할까요? Meta 쪽은 바뀌지 않습니다.',
  },
  ia: {
    avisoGratis:
      '무료 등급에는 자주 바뀌는 한도가 있으며, 일부 제공업체는 보낸 내용을 모델 개선에 사용합니다. 무료 등급으로 키, 개인 데이터, 비공개 코드를 보내지 마세요. 항상 본인의 키를 사용하세요. 다른 사람의 키를 나눠 주는 서비스는 신뢰할 수 없으며 여기서는 제공하지 않습니다.',
    entrena: '무료 등급은 보낸 내용을 모델 개선에 사용할 수 있습니다.',
    freeTexto:
      '사용자의 컴퓨터에 설치하는 오픈 소스 프로그램(FreeLLMAPI)으로, 여러 제공업체의 무료 등급을 하나의 주소로 모읍니다. 본인의 키를 추가해 사용하며 다른 사람의 키는 쓰지 않습니다. 키에는 프로그램이 보여 주는 통합 키를 붙여넣으세요.',
    freeAviso:
      '개인 테스트용입니다. 각 제공업체의 한도와 데이터 사용 조건은 그대로 적용됩니다. 응답하려면 사용자의 컴퓨터에서 실행 중이어야 합니다.',
    freeRepositorio: '저장소와 설치 방법 보기',
    enSuEquipo: '사용자의 컴퓨터에서',
  },
  codigos: {
    'whatsapp.argumento_invalido': '값이 올바르지 않습니다: {campo}. 확인한 뒤 다시 시도하세요.',
    'whatsapp.token_invalido':
      '이 텍스트는 Meta 액세스 토큰이 아닌 것 같습니다. 앱 대시보드에서 공백 없이 전체를 복사하세요.',
    'whatsapp.token_rechazado':
      'Meta가 토큰을 거부했습니다. 만료되었거나 취소되었습니다. 새 토큰(가급적 시스템 사용자의 영구 토큰)을 생성해 2단계에 붙여넣으세요.',
    'whatsapp.sin_permiso':
      '토큰에 이 번호에 대한 권한이 없습니다. whatsapp_business_messaging 및 whatsapp_business_management 권한을 부여하고 WhatsApp 계정을 시스템 사용자에게 할당하세요.',
    'whatsapp.destino_no_permitido':
      'Meta가 해당 번호로의 전송을 허용하지 않습니다. 테스트 번호를 쓰는 경우 먼저 API 대시보드의 수신자 목록에 추가하세요.',
    'whatsapp.plantilla':
      'Meta가 템플릿을 받아들이지 않습니다. 해당 이름과 언어로 존재하지 않거나, 승인되지 않았거나, 변수가 일치하지 않습니다. 5단계에서 확인하세요.',
    'whatsapp.limite': 'Meta가 당분간 전송을 제한했습니다. 몇 분 기다린 뒤 다시 시도하세요.',
    'whatsapp.no_entregable':
      '메시지를 전달하지 못했습니다. 번호에 WhatsApp이 있고 국가 번호가 포함되어 있는지 확인하세요.',
    'whatsapp.pago':
      'Meta가 WhatsApp Business 계정에 유효한 결제 수단을 요구합니다. 비즈니스 설정에서 추가하세요.',
    'whatsapp.dato_rechazado':
      'Meta가 일부 값을 거부했습니다. 1단계의 식별자와 수신 번호를 확인하세요.',
    'whatsapp.fallo': 'Meta가 오류로 응답했습니다(코드 {estado}). 나중에 다시 시도하세요.',
    'whatsapp.sin_red': 'Meta에 연결하지 못했습니다. 인터넷 연결을 확인한 뒤 다시 시도하세요.',
    'whatsapp.sin_confirmar': '계속하기 전에 대화 상자에서 작업을 확인하세요.',
    'whatsapp.incompleto':
      '설정이 완료되지 않았습니다. 마법사의 이전 단계(식별자, 토큰, 수신 번호)를 완료하세요.',
  },
};
