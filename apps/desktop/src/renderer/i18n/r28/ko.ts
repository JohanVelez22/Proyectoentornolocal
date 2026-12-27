import type { TextosR28 } from './es';

export const r28Ko: TextosR28 = {
  wireguard: {
    titulo: 'WireGuard(VPN)',
    intro:
      'WireGuard 터널을 만들거나 가져와 Windows 서비스로 켭니다. 서버나 사설 네트워크에 암호화하여 연결할 때 사용합니다.',
    privadaNunca:
      '개인 키는 사용자의 컴퓨터에서 생성되며 절대 외부로 나가지 않습니다. 표시되지도, 이 화면으로 전송되지도 않습니다.',
    guiaTitulo: '여기서 WireGuard가 작동하는 방식',
    guia1:
      'WireGuard는 최신 VPN입니다. 암호화된 터널을 통해 사용자의 컴퓨터를 다른 끝점(서버나 네트워크)에 연결합니다.',
    guia2:
      '터널을 만들면 WolfCore Dev가 사용자의 컴퓨터에서 키 쌍을 생성합니다. 개인 키는 보호되어 저장되고 표시되지 않습니다. 공개 키를 복사해 서버에 전달하세요.',
    guia3:
      '`.conf`를 가져오면 정리된 복사본이 저장됩니다. 파일에 시스템 명령(PostUp/PreUp/PostDown/PreDown)이 있으면 보여 주지만, 안전을 위해 실행하지 않습니다.',
    guia4:
      '터널을 켜면 Windows 서비스로 설치되며 관리자 권한이 필요합니다. 먼저 이름과 대상(Endpoint)을 확인합니다.',
    guia5:
      'WireGuard 프로그램이 컴퓨터에 설치되어 있어야 합니다(공식 사이트에서). WolfCore Dev는 사용하기 전에 서명을 확인합니다.',
    necesitaInstalar: '터널을 켜려면 컴퓨터에 WireGuard 프로그램이 설치되어 있어야 합니다.',
    enlaceDescarga: 'WireGuard 다운로드(공식 사이트)',
    instalarVerificado: 'WireGuard 설치(검증됨)',
    instaladoOk: 'WireGuard를 설치했습니다.',
    errorInstalar: 'WireGuard를 설치하지 못했습니다.',
    yaInstalado: 'WireGuard가 이미 이 컴퓨터에 설치되어 있습니다.',
    instalarNota:
      'WolfCore Dev는 고정된 공식 버전(1.1.1)을 내려받아 해시와 서명을 확인한 뒤 관리자 권한 한 번으로 설치합니다.',

    tusTuneles: '내 터널',
    sinTuneles: '아직 터널이 없습니다. 하나 만들거나 `.conf` 파일을 가져오세요.',
    estadoActivo: '켜짐',
    estadoInactivo: '꺼짐',
    estadoAusente: '설치 안 됨',
    activar: '켜기',
    desactivar: '끄기',
    verDetalle: '자세히 보기',

    crearTitulo: '터널 만들기',
    importarTitulo: '.conf 가져오기',

    nombre: '터널 이름',
    nombreEjemplo: '집, 사무실…',
    nombreAyuda: '문자, 숫자와 「-」「_」「.」(최대 32자). Windows 서비스 이름이 됩니다.',
    direcciones: '주소(Address)',
    direccionesAyuda: 'VPN 안에서의 IP(예: 10.0.0.2/32). 여러 개는 쉼표로 구분하세요.',
    dns: 'DNS(선택)',
    dnsAyuda: 'VPN의 DNS 서버(예: 1.1.1.1). 여러 개는 쉼표로 구분하세요.',
    listenPort: '수신 포트(선택)',
    peerTitulo: '피어(Peer)',
    clavePublicaPeer: '서버의 공개 키',
    endpoint: 'Endpoint(호스트:포트)',
    endpointAyuda: '서버의 공개 주소(예: vpn.example.com:51820).',
    allowedIPs: '허용 IP(AllowedIPs)',
    allowedIpsAyuda: '어떤 트래픽이 VPN으로 가는지. 0.0.0.0/0, ::/0 은 모두 보냅니다.',
    presharedKey: '사전 공유 키(선택)',
    crear: '터널 만들기',
    creado: '터널을 만들었습니다. 연결을 완료하려면 이 공개 키를 서버에 전달하세요:',
    copiarPublica: '공개 키 복사',
    privadaGuardada:
      '개인 키는 사용자의 컴퓨터에 보호되어 저장되었습니다. 언제든 표시되지 않습니다.',
    listo: '완료',

    pegar: '`.conf` 파일의 내용을 여기에 붙여넣으세요',
    revisar: '검토',
    revisionTitulo: '다음 항목을 가져옵니다:',
    comandosAviso:
      '파일에 시스템 명령(PostUp/PreUp/PostDown/PreDown)이 있습니다. 안전을 위해 실행되지 않습니다:',
    importarGuardar: '가져와서 저장',
    importado: '터널을 가져왔습니다.',

    detalleTitulo: '터널 세부 정보',
    clavePublica: '공개 키',
    clavePrivada: '개인 키(숨김)',

    borrarConfirma:
      '저장된 터널이 삭제됩니다. 이미 켜진 터널을 끄지는 않습니다. 필요하면 먼저 끄세요.',

    activarTitulo: '터널 켜기',
    activarTexto: (nombre: string, endpoint: string): string =>
      `「${nombre}」을(를) 켜고 ${endpoint}에 연결합니다. Windows가 관리자 권한을 요청합니다.`,
    activarSinEndpoint: (nombre: string): string =>
      `「${nombre}」을(를) 켭니다. Windows가 관리자 권한을 요청합니다.`,
    activarOk: '켜기',
    activado: '터널을 켰습니다.',
    desactivado: '터널을 껐습니다.',
    errorActivar: '터널을 켤 수 없습니다.',
    errorDesactivar: '터널을 끌 수 없습니다.',
    noCopiado: '복사할 수 없습니다.',
  },
  codigos: {
    'archivos.ruta_invalida': 'That path is not valid.',
    'archivos.nombre_invalido':
      'That name is not valid: do not use folder separators or special characters.',
    'archivos.no_existe': 'That is no longer here: read the folder again.',
    'archivos.no_carpeta': 'That is not a folder.',
    'archivos.sin_permiso': 'You do not have permission for that.',
    'archivos.disco_lleno': 'There is no space left on the disk.',
    'archivos.fallo': 'The file operation could not be completed.',
    'archivos.ya_existe': 'There is already something named «{nombre}».',
    'archivos.sin_confirmar': 'The deletion needs to be confirmed.',
    'archivos.no_borrado': 'It could not be sent to the Recycle Bin.',
    'red.ruta_invalida': 'That network path is not valid.',
    'red.nombre_invalido': 'That name is not valid.',
    'red.sin_acceso':
      'Windows does not have access to that share yet. Use «Connect with Windows» to sign in.',
    'red.no_encontrado': 'That network share was not found.',
    'red.no_carpeta': 'That is not a folder.',
    'red.fallo': 'The network share could not be read.',
    'red.ya_existe': 'There is already something named «{nombre}».',
    'red.no_agregado': 'That network share isn’t on the list. Add it first.',
    'wireguard.ya_existe': 'There is already a tunnel named «{nombre}».',
    'wireguard.sin_confirmacion': 'The action needs to be confirmed.',
    'wireguard.no_borrado': 'The tunnel could not be sent to the Recycle Bin.',
    'wireguard.arch_no_soportada': '이 컴퓨터의 아키텍처에 맞는 설치 프로그램이 없습니다.',
    'wireguard.descarga_fallida': 'WireGuard 설치 프로그램을 내려받지 못했습니다.',
    'wireguard.instalador_sha':
      '내려받은 설치 프로그램이 고정된 해시와 일치하지 않아 설치하지 않았습니다.',
    'wireguard.instalador_firma': '설치 프로그램의 서명이 유효하지 않아 설치하지 않았습니다.',
    'optimizar.ajuste_desconocido': '해당 최적화 설정을 인식할 수 없습니다.',
  },
  ficha: {
    nombre: 'WireGuard(VPN)',
    descripcion: 'WireGuard 터널을 만들거나 가져와 Windows 서비스로 켭니다.',
  },
};
