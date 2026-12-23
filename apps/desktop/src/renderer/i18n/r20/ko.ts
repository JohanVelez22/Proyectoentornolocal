import type { TextosR20 } from './es';

export const r20Ko: TextosR20 = {
  pin: {
    recTitulo: '복구 코드',
    recTexto:
      '종이나 비밀번호 관리자 등 이 컴퓨터가 아닌 곳에 보관하세요. 한 번만 표시되며, 현재 PIN을 잊었을 때 새 PIN을 만들 수 있습니다.',
    recGuardado: '보관했습니다',
    recHay: '저장된 복구 코드가 있습니다.',
    recFalta: '아직 복구 코드가 없습니다.',
    recCrear: '새 코드 만들기',
    recCrearTexto: '이전 코드는 더 이상 쓸 수 없습니다. 현재 PIN을 입력하세요.',
    olvidoAyuda:
      '이 컴퓨터에서만, 본인임을 증명해야 재설정할 수 있습니다. 채팅에 알림이 전송됩니다.',
    como: '본인임을 증명하는 방법',
    porCodigo: '복구 코드',
    porCorreo: '이메일 코드',
    porEspera: '24시간 기다리기',
    esperaTexto:
      '코드도 이메일도 없다면 24시간 대기를 요청하세요. 채팅에 알림이 가며, 다른 사람이 요청한 것이라면 /cancelar_espera 로 취소할 수 있습니다. 대기가 끝나면 새 PIN을 만들 수 있고 원격 작업은 꺼집니다.',
    esperaPedir: '대기 시작',
    esperaCancelar: '대기 취소',
    esperaHasta: '{fecha}부터 새 PIN을 만들 수 있습니다.',
    esperaLista: '대기가 끝났습니다. 이제 새 PIN을 만들 수 있습니다.',
    correoPin: '이메일을 연결하려면 현재 PIN을 입력하세요.',
    correoCuales:
      '코드는 Outlook이나 Hotmail을 포함한 모든 주소로 받을 수 있습니다. 보내기에는 앱 비밀번호를 쓰는 Gmail이 적합합니다. Microsoft는 Outlook과 Hotmail에서 비밀번호로 보내는 것을 더 이상 허용하지 않습니다.',
    quitarCorreoTexto: 'PIN을 잊으면 복구 코드를 쓰거나 24시간을 기다려야만 재설정할 수 있습니다.',
    sinProveedorGuia:
      '코드를 보내려면 이메일을 보낼 계정이 필요합니다. 가장 쉬운 방법은 Gmail로, 1분이면 설정됩니다. 코드는 Outlook이나 Hotmail을 포함해 어느 주소로든 받을 수 있습니다.',
    configurarGmail: 'Gmail로 설정',
  },
  gmail: {
    titulo: 'Gmail로 보내는 방법',
    paso1: '아직 안 했다면 Google 계정의 2단계 인증을 켜세요.',
    paso2: '앱 비밀번호(16자)를 만드세요. 계정 비밀번호가 아니며 언제든 삭제할 수 있습니다.',
    paso3:
      '아래 사용자에 Gmail 주소를 입력하고 그 앱 비밀번호를 붙여 넣으세요. 보낸 사람은 자동으로 채워집니다.',
    boton: '앱 비밀번호 만들기',
  },
  comandos: {
    proyectos: '프로젝트와 실행 여부',
    cancelar_espera: 'PIN 재설정을 위한 24시간 대기를 중단합니다',
    git: '브랜치, 커밋하지 않은 변경 사항, 최근 커밋',
    captura: '이 컴퓨터 화면 사진',
    tunel: '프로젝트의 공개 링크 열기 또는 닫기',
    compartidas: '이 명령과 권한, PIN은 WhatsApp에도 적용됩니다.',
  },
  wa: {
    resumen:
      'WhatsApp으로 알림을 받고 컴퓨터와 대화하세요. 방법은 두 가지입니다. QR 코드로 연결하는 WAHA와 Meta 공식 방법입니다.',
    titulo: 'WhatsApp으로 대화하기',
    texto:
      'Telegram과 같은 것을 요청할 수 있습니다. 서비스 상태, 프로젝트, 화면 캡처, 공개 링크, Git 변경 사항, Zen-Pas에게 질문하기까지 음성 메시지로도 됩니다. PIN과 권한은 동일합니다.',
    permisos: '권한 및 PIN',
    via: '연결 방법',
    viaWaha: 'QR 코드(WAHA)',
    viaMeta: 'Meta 공식',
    wahaTexto:
      '무료이며 Meta 계정이 필요 없습니다. 오픈 소스인 WAHA가 이 컴퓨터의 Docker 또는 Podman 컨테이너에서 실행되며 WhatsApp Web처럼 연결됩니다.',
    wahaRiesgo:
      "WAHA는 Meta의 공식 방법이 아닙니다. WhatsApp이 번호를 정지할 수 있습니다. 앱의 보호 조치로 위험은 낮습니다. 사용자 번호에만 답하고, 먼저 보내거나 다른 사람에게 보내지 않으며, 대량 메시지를 보내지 않고, 사람과 같은 속도로 답합니다(읽음 표시, '입력 중…' 표시, 답장 간격 두기). 가장 안전한 방법은 두 번째 번호를 연결하는 것입니다.",
    metaTexto:
      '내 번호에 위험이 없습니다. 아래 알림 도우미의 1단계와 2단계, 그리고 App Secret이 필요합니다. Meta는 마지막 메시지 후 24시간 안에만 답장을 허용합니다.',
    telefono: '내 WhatsApp 번호',
    telefonoAyuda: '국가 번호를 포함하세요(예: 57 300 123 4567). 앱은 이 번호에만 응답합니다.',
    motor: '컨테이너',
    tunel: '공개 링크',
    encender: '켜기',
    apagar: '끄기',
    encenderTitulo: 'WhatsApp 대화를 켤까요?',
    encenderBaja: 'WAHA를 내려받아(약 {mb}MB, 처음 한 번만) 이 컴퓨터에서 시작합니다.',
    encenderWaha: '이 컴퓨터에서 WAHA를 시작합니다.',
    encenderMeta: 'Meta가 서명한 메시지만 받는 공개 링크를 엽니다.',
    fases: {
      apagado: '꺼짐',
      descargando: 'WAHA 내려받는 중…',
      arrancando: '시작하는 중…',
      qr: '코드 스캔을 기다리는 중',
      telefono: '휴대전화에서 연결을 확인하세요',
      conectado: '연결됨',
      tunel: '링크 여는 중…',
      registrando: 'Meta에 주소를 보내는 중…',
      error: '연결할 수 없음',
    },
    qrTexto:
      '휴대전화에서 WhatsApp › 연결된 기기 › 기기 연결을 열고 이 코드를 스캔하세요. 몇 초마다 바뀝니다.',
    qrAlt: 'WhatsApp 연결용 QR 코드',
    otroQr: '다른 코드 만들기',
    vinculadoOtro: '연결됨: +{numero}. 내 WhatsApp에서 이 번호로 /ayuda 를 보내세요.',
    vinculadoPropio: '내 번호가 연결되었습니다. 나와의 채팅에 /ayuda 를 보내세요.',
    listoMeta: 'Meta 계정의 번호로 /ayuda 를 보내세요.',
    secreto: 'Meta App Secret',
    secretoAyuda:
      'Meta 앱에서: 설정 › 기본 설정 › App Secret(앱 시크릿 코드). 각 메시지가 Meta에서 온 것인지 확인하는 데 씁니다. 암호화하여 저장합니다.',
    secretoHay: 'App Secret을 저장했습니다.',
    webhookTexto:
      '처음 한 번만: Meta에서 WhatsApp › 구성을 열고 이 두 값을 붙여 넣은 뒤 ‘확인 및 저장’을 누르고 ‘messages’ 필드를 켜세요.',
    url: '콜백 URL',
    verificacion: '인증 토큰',
    webhookBien: 'Meta가 메시지를 전달하고 있습니다.',
    avisos: '앱 알림도 이 채팅으로 보내기',
    desvincular: '연결 해제',
    desvincularTitulo: 'WhatsApp 연결을 해제할까요?',
    desvincularTexto: '세션을 닫고 이 대화에 관해 저장된 내용을 이 컴퓨터에서 삭제합니다.',
  },
  salir: {
    detalle: '켜 두면 앱을 닫아도 프로젝트가 계속 작동합니다.',
  },
  aislado: {
    titulo: '격리된 환경',
    texto:
      '일회용 컨테이너에서 콘솔을 엽니다. 프로젝트 폴더는 읽기 전용이고 네트워크가 없으며 나가면 삭제됩니다. 이 명령을 터미널에 붙여 넣으세요.',
    nota: '시스템 커널을 공유하므로 가상 머신보다 격리가 약합니다. 믿기 어려운 프로그램에는 도구 › 가상 머신을 사용하세요.',
    requiere: 'Docker 또는 Podman이 필요합니다.',
  },
  codigos: {
    'telegram.prueba_requerida':
      '새 PIN을 만들려면 복구 코드, 이메일 코드 또는 24시간 대기 완료가 필요합니다.',
    'telegram.recuperacion_incorrecta':
      '복구 코드가 올바르지 않습니다. 글자와 숫자를 하나씩 확인하세요.',
    'whatsapp.waha_fallo':
      'WAHA가 응답하지 않거나 연결할 수 없습니다. Docker 또는 Podman이 실행 중인지 확인하고 ‘켜기’를 누르세요.',
    'whatsapp.waha_puerto': 'WAHA에 쓸 빈 포트가 없습니다. 프로그램을 닫고 다시 시도하세요.',
    'whatsapp.secreto_invalido': 'App Secret이 올바르지 않습니다. 숫자와 a~f 글자로 된 32자입니다.',
    'whatsapp.webhook_rechazado':
      'Meta가 주소를 받아들이지 않았습니다. App Secret과 토큰 권한을 확인하고 다시 켜세요.',
  },
};
