/** Textos de «Optimizar Windows» (R29) en coreano. */
import type { TextosR29 } from './es';

export const r29Ko: TextosR29 = {
  optimizar: {
    irLimpiezaDisco: '디스크 공간 확보',
    titulo: 'Windows 최적화',
    intro:
      '개발용 컴퓨터를 위해 Windows를 더 가볍고 개인 정보를 더 잘 보호하도록 만드는, 되돌릴 수 있는 설정입니다. 무엇이든 적용하기 전에 이전 상태를 저장하고 미리 보기를 보여 드리며, “실행 취소”로 복원할 수 있습니다.',
    noWindows: '이 도구는 Windows 전용입니다.',

    guiaTitulo: '작동 방식과 건드리지 않는 항목',
    guia1:
      '원하는 설정을 선택하고 “적용”을 누르십시오. WolfCore Dev는 먼저 이전 상태를 저장한 다음, 변경될 모든 항목을 나열한 확인 창을 표시합니다.',
    guia2:
      '개인 정보 및 모양 설정에는 관리자 권한이 필요하지 않습니다. 서비스 및 전원 설정에는 필요하며, 관리자 확인 한 번으로 모두 함께 적용됩니다.',
    guia3:
      '“실행 취소”는 마지막으로 적용하기 직전의 상태를 그대로 복원합니다(원래 값과 형식으로 되돌리고, 없던 항목은 삭제합니다).',
    guia4:
      '모양 및 개인 정보 변경 사항은 탐색기를 다시 시작하거나 로그아웃하면 완전히 반영됩니다. “탐색기 다시 시작” 버튼은 언제든지 사용할 수 있습니다.',
    guia5:
      '보안은 절대 건드리지 않습니다. Defender, Firewall, 사용자 계정 컨트롤(UAC), Windows Update, SmartScreen, 코어 격리, BitLocker, “hosts” 파일은 변경되지 않습니다.',

    cargando: '현재 상태를 읽는 중…',
    catPrivacidad: '개인 정보',
    catVisual: '시각 성능',
    catServicios: '불필요한 서비스',
    catEnergia: '전원',
    catRendimiento: '성능',
    catComodidad: '편의성',

    sinAdmin: '관리자 불필요',
    necesitaAdmin: '관리자 필요',
    yaAplicado: '이미 적용됨',
    noDisponible: '이 컴퓨터에서는 사용할 수 없음',

    seleccionarTodo: '모두 선택',
    seleccionarMinimo: '최소 항목만',
    limpiar: '선택 해제',
    aplicar: '선택 항목 적용',
    deshacer: '마지막 변경 실행 취소',
    reiniciarExplorador: '탐색기 다시 시작',

    reversibleNota:
      '모든 항목은 되돌릴 수 있습니다. 이전 상태가 저장되며 “실행 취소”로 복원됩니다. 확인 없이는 아무것도 적용되지 않습니다.',
    reinicioNota: '일부 모양 변경 사항은 탐색기를 다시 시작하거나 로그아웃하면 완전히 반영됩니다.',
    nadaSeleccionado: '설정을 하나 이상 선택하십시오.',
    aplicadoOk: '설정을 적용했습니다.',
    deshechoOk: '이전 상태를 복원했습니다.',
    exploradorOk: '탐색기를 다시 시작했습니다.',
    cancelado: '취소되었습니다. 아무것도 변경되지 않았습니다.',
    denegado: '확인되지 않아 아무것도 변경되지 않았습니다.',
    aislado: '차단됨: 테스트 데이터 폴더이므로 실제로 변경된 것은 없습니다.',
    error: '작업을 완료할 수 없습니다.',
    ignorados:
      '저장된 일부 항목이 올바르지 않아 그대로 두었습니다(목록에 없는 항목은 변경하지 않았습니다).',

    minimoEtiqueta: '「최소한만」에 포함됨',
    deshacerTitulo: '되돌리기: 다음 항목이 복원됩니다',
    deshacerNada: '아직 되돌릴 항목이 없습니다.',
    // Nombre, detalle y riesgo de cada ajuste (por ID).
    ajPublicidadNombre: '광고 ID',
    ajPublicidadDetalle: '앱이 광고를 맞춤 설정하는 데 사용하는 식별자를 끕니다.',
    ajPublicidadRiesgo: '위험 없음. 광고의 맞춤 정도가 낮아집니다.',
    ajExperienciasNombre: '맞춤형 환경',
    ajExperienciasDetalle:
      '팁과 광고를 맞춤 설정하는 데 진단 데이터를 사용하지 않도록 끕니다. 업데이트에는 영향이 없습니다.',
    ajExperienciasRiesgo: '위험 없음.',
    ajRegistroAppsNombre: '앱 실행 추적',
    ajRegistroAppsDetalle: '시작 메뉴에서 추천하기 위해 열어 본 앱을 기록하는 것을 중지합니다.',
    ajRegistroAppsRiesgo: '위험 없음. 시작 메뉴에서 최근 앱을 더 이상 추천하지 않습니다.',
    ajContenidoNombre: '추천 콘텐츠 및 앱',
    ajContenidoDetalle: '시작 메뉴와 설정에서 추천 콘텐츠와 홍보 앱을 제거합니다.',
    ajContenidoRiesgo: '위험 없음.',
    ajTransparenciaNombre: '투명 효과',
    ajTransparenciaDetalle: '투명 효과를 제거하여 화면 합성 부담을 줄입니다.',
    ajTransparenciaRiesgo: '모양에만 영향을 줍니다.',
    ajAnimacionesNombre: '애니메이션',
    ajAnimacionesDetalle: '창 최소화/최대화 애니메이션과 작업 표시줄 애니메이션을 제거합니다.',
    ajAnimacionesRiesgo: '모양에만 영향을 줍니다. 인터페이스가 더 빠르게 느껴집니다.',
    ajXboxNombre: 'Xbox 서비스',
    ajXboxDetalle: '개발 환경에서 백그라운드로 필요하지 않은 Xbox 서비스를 “수동”으로 설정합니다.',
    ajXboxRiesgo: '위험 없음. Xbox나 Game Bar를 사용하면 필요할 때 시작됩니다.',
    ajMapasNombre: '지도 다운로드',
    ajMapasDetalle: '오프라인 지도 다운로드 서비스를 “수동”으로 설정합니다.',
    ajMapasRiesgo: '오프라인 지도를 사용하지 않으면 위험이 없습니다.',
    ajTelemetriaNombre: '텔레메트리(DiagTrack)',
    ajTelemetriaDetalle:
      'Windows 텔레메트리 서비스(Connected User Experiences)를 «수동»으로 설정합니다.',
    ajTelemetriaRiesgo:
      '위험 없음; Windows가 요구하는 최소 텔레메트리는 유지되며 완전히 끄지 않습니다.',
    ajFaxNombre: '팩스 서비스',
    ajFaxDetalle: '개발 환경에서 쓰지 않는 팩스 서비스를 «수동»으로 설정합니다.',
    ajFaxRiesgo: '이 PC에서 팩스를 보내지 않는다면 위험이 없습니다.',
    ajSysmainNombre: 'SysMain(Superfetch)',
    ajSysmainDetalle:
      'SysMain을 «수동»으로 설정합니다. Windows 디스크가 SSD일 때만 표시됩니다(선읽기 효과가 거의 없음).',
    ajSysmainRiesgo: 'SSD에서는 위험 없음; 기계식 디스크에서는 표시되지 않습니다.',
    ajUltimoAccesoNombre: 'NTFS 마지막 액세스 기록',
    ajUltimoAccesoDetalle:
      'NTFS의 «마지막 액세스» 기록을 끕니다. 파일을 읽을 때마다 날짜를 쓰지 않게 됩니다.',
    ajUltimoAccesoRiesgo:
      '일반 사용에는 위험 없음; 그 날짜에 의존하는 백업 도구는 영향을 받을 수 있습니다.',
    ajPolTelemetriaNombre: 'Windows 원격 측정 최소화',
    ajPolTelemetriaDetalle:
      '진단 데이터 정책을 «필수»(기본 수준, Windows 11 Pro의 최소)로 설정합니다. 끄지는 않습니다: 수준 0은 Enterprise 에디션 전용이며 업데이트 제공에 영향을 줍니다.',
    ajPolTelemetriaRiesgo:
      '보안 위험 없음; 업데이트를 끄지 않습니다. 정책이므로 설정에 «일부 설정은 조직에서 관리합니다»가 표시됩니다.',
    ajCopilotNombre: 'Windows Copilot 제거',
    ajCopilotDetalle:
      '시스템 전체에서 Windows Copilot(내장 AI 도우미)를 끄는 정책을 적용합니다. 최신 빌드(24H2/25H2)에서는 효과가 제한적이며 Copilot 앱은 별도로 제거합니다.',
    ajCopilotRiesgo: '위험 없음; Copilot 버튼과 창만 제거합니다. «실행 취소»로 되돌릴 수 있습니다.',
    ajRecallNombre: 'Recall 분석 끄기',
    ajRecallDetalle:
      'DisableAIDataAnalysis를 적용합니다. Windows가 Recall용 스냅샷 분석을 중단합니다. 구성 요소는 제거하지 않습니다.',
    ajRecallRiesgo: '위험 없음; 활동을 기록하는 AI 기능이 수집을 멈춥니다. 되돌릴 수 있습니다.',
    ajBusquedaWebNombre: '시작 메뉴 웹 검색 끄기',
    ajBusquedaWebDetalle: '시작 메뉴 검색 상자에서 웹 및 Bing 제안을 제거하는 정책을 적용합니다.',
    ajBusquedaWebRiesgo:
      '위험 없음; 로컬 검색은 그대로이고 웹 조회만 멈춥니다. 되돌릴 수 있습니다.',
    ajWidgetsNombre: '위젯 및 뉴스 끄기',
    ajWidgetsDetalle:
      'AllowNewsAndInterests=0을 적용합니다. 작업 표시줄에서 위젯 보드와 «뉴스 및 관심사»를 숨깁니다.',
    ajWidgetsRiesgo: '위험 없음; 해당 보드만 제거합니다. «실행 취소»로 되돌릴 수 있습니다.',
    ajEdgeTelemetriaNombre: 'Edge 원격 측정 최소화',
    ajEdgeTelemetriaDetalle:
      'Edge 정책을 적용합니다. 메트릭 보고, 진단 기반 개인 설정, 추천을 끕니다.',
    ajEdgeTelemetriaRiesgo:
      '위험 없음; SmartScreen이나 브라우저 보안은 건드리지 않습니다. 되돌릴 수 있습니다.',
    ajArranqueRapidoNombre: '빠른 시작 끄기',
    ajArranqueRapidoDetalle:
      'HiberbootEnabled를 0으로 설정합니다. 커널을 최대 절전하지 않고 완전히 종료합니다. 부팅이 조금 느려지지만 더 깔끔하며, 최대 절전은 건드리지 않습니다.',
    ajArranqueRapidoRiesgo:
      '위험 없음; 불완전한 종료와 업데이트 후 문제를 자주 해결합니다. «실행 취소»로 되돌릴 수 있습니다.',
    ajHibernacionNombre: '최대 절전 끄기',
    ajHibernacionDetalle:
      '«powercfg /hibernate off»를 실행합니다. hiberfil.sys(수 GB)를 비우고 최대 절전 옵션을 제거합니다. 이로써 빠른 시작도 꺼집니다.',
    ajHibernacionRiesgo:
      '노트북에서는 최대 절전이 없으면 하이브리드 절전이 불가능합니다. 절전 중 배터리가 소모되면 저장하지 않은 작업이 사라집니다. «실행 취소»로 되돌릴 수 있습니다.',
    ajEnergiaNombre: '“고성능” 전원 관리 옵션',
    ajEnergiaDetalle: '“고성능” 전원 관리 옵션을 켜서 빌드와 서비스의 속도 저하를 방지합니다.',
    ajEnergiaRiesgo: '노트북에서는 배터리를 더 많이 사용합니다. 이전 옵션으로 되돌릴 수 있습니다.',
    ajAppsFondoNombre: '백그라운드 앱',
    ajAppsFondoDetalle:
      'Store 앱이 계정의 백그라운드에서 실행되지 않도록 합니다(Windows 11에서는 앱별로 관리되어 효과가 제한적입니다).',
    ajAppsFondoRiesgo: '위험 없음; 각 앱은 열면 정상 작동합니다.',
    ajAnunciosBloqueoNombre: '잠금 화면 광고',
    ajAnunciosBloqueoDetalle: '잠금 화면에서 Windows 추천의 정보, 팁, 광고를 제거합니다.',
    ajAnunciosBloqueoRiesgo: '위험 없음; 홍보가 더 이상 표시되지 않습니다.',
    ajGrabacionNombre: '백그라운드 녹화(Game Bar)',
    ajGrabacionDetalle: 'CPU와 디스크를 사용하는 Game Bar(Xbox DVR) 백그라운드 녹화를 끕니다.',
    ajGrabacionRiesgo: '위험 없음; 수동 녹화는 계속 가능합니다.',
    ajExtensionesNombre: '파일 확장명 표시',
    ajExtensionesDetalle: '파일 탐색기에서 모든 파일의 확장명(.exe, .txt…)을 표시합니다.',
    ajExtensionesRiesgo: '위험 없음; 파일 식별과 속임수 방지에 도움이 됩니다.',
    crearPuntoEtiqueta: '적용하기 전에 복원 지점 만들기',
    crearPuntoNota:
      'Windows가 권한을 두 번 요청합니다. 한 번은 복원 지점용, 한 번은 변경 사항 적용용입니다.',
    bateriaNota:
      '배터리를 아끼기 위해 “고성능”을 선택하지 않았습니다. 컴퓨터가 전원에 연결되어 있으면 선택하세요.',
    puntoRecienteTitulo: '최근 복원 지점이 이미 있습니다',
    puntoRecienteMsg:
      'Windows가 지난 24시간 안에 이미 복원 지점을 만들었으며 이렇게 빨리 새로 만들지 않습니다. 최근 지점을 사용하여 변경 사항을 적용할 수 있습니다.',
    puntoUsarlo: '그것을 사용하여 적용',
    puntoApagadaTitulo: '시스템 보호가 꺼져 있습니다',
    puntoApagadaMsg:
      '시스템 보호가 꺼져 있어 복원 지점을 만들 수 없습니다. Windows에서 직접 켜거나 복원 지점 없이 변경 사항을 적용할 수 있습니다.',
    puntoFalloTitulo: '복원 지점을 만들지 못했습니다',
    puntoFalloMsg:
      'Windows가 복원 지점을 만들지 못했습니다. 나중에 다시 시도하거나 복원 지점 없이 변경 사항을 적용할 수 있습니다.',
    aplicarSinPunto: '복원 지점 없이 적용',
  },
  inicio: {
    titulo: '시작 프로그램',
    intro:
      '사용자 계정에서 Windows와 함께 시작되는 프로그램입니다. 사용 안 함으로 설정해도 제거하거나 삭제하지 않습니다. Windows가 시작하지 않을 뿐이며, ‘실행 취소’로 원래대로 되돌립니다.',
    guiaTitulo: '작동 방식과 건드리지 않는 것',
    guia1:
      '전체 컴퓨터가 아니라 사용자 계정의 시작 프로그램이 표시됩니다. 각 스위치로 사용 안 함 또는 다시 사용으로 설정하세요.',
    guia2: '관리자 권한이 필요 없습니다. 사용자 본인 계정의 시작 상태만 변경합니다.',
    guia3:
      '프로그램이나 바로 가기를 삭제하지 않습니다. Windows가 시작할지 여부만 표시하며, 작업 관리자와 동일합니다.',
    guia4: '‘실행 취소’는 마지막 변경 직전의 상태를 정확히 복원합니다.',
    guia5:
      '보안 항목(백신, Windows 보안)은 사용 안 함으로 설정할 수 없습니다. 장치 드라이버(오디오, 키, 터치패드)는 경고와 함께 표시됩니다.',
    cargando: '시작 프로그램을 읽는 중…',
    vacio: '사용자 계정에 시작 프로그램이 없습니다.',
    ubicRun: '계정(레지스트리)',
    ubicRun32: '계정(레지스트리, 32비트)',
    ubicCarpeta: '시작 폴더',
    estadoHabilitado: '사용',
    estadoDeshabilitado: '사용 안 함',
    etiquetaSeguridad: '보안',
    etiquetaControlador: '드라이버',
    avisoSeguridad: '보안 항목: 사용 안 함으로 설정할 수 없습니다.',
    avisoOem:
      '장치 드라이버입니다. 사용 안 함으로 설정하면 오디오, 키 또는 터치패드에 영향을 줄 수 있습니다.',
    necesitaAdmin: '관리자 필요',
    deshabilitar: '사용 안 함',
    habilitar: '사용',
    deshacer: '실행 취소',
    recargar: '새로 고침',
    deshacerTitulo: '마지막 변경 실행 취소',
    deshacerMensaje: '이 항목들의 이전 시작 상태를 복원합니다:',
    deshacerNada: '실행 취소할 변경이 없습니다.',
    hechoOk: '변경 사항을 적용했습니다.',
    deshechoOk: '이전 상태를 복원했습니다.',
    omitidosNota: '더 이상 없거나 이미 해당 상태이거나 보안 항목인 항목은 건너뛰었습니다.',
    aislado: '격리 환경에서는 시작 프로그램이 읽기 전용입니다.',
    error: '작업을 완료할 수 없습니다.',
  },
  fichaInicio: {
    nombre: '시작 프로그램',
    descripcion:
      '사용자 계정에서 Windows와 함께 시작되는 항목을 되돌릴 수 있게 사용 안 함으로 설정합니다.',
  },
  apps: {
    titulo: 'Windows 앱',
    intro:
      '사용하지 않는 Microsoft Store 앱(예: Copilot)을 내 계정에서 제거합니다. 사용자 계정에만 적용되며 관리자 권한이 필요 없습니다. 주의: 실행 취소가 없습니다. 복원하려면 Microsoft Store에서 다시 설치하세요.',
    guiaTitulo: '작동 방식과 건드리지 않는 것',
    guia1: '제거할 앱을 선택하고 「제거」를 누르세요. 처음에는 모두 선택 해제되어 있습니다.',
    guia2: '내 사용자 계정에만 적용되며(전체 PC가 아님) 관리자 권한이 필요 없습니다.',
    guia3:
      '알려진 Microsoft Store 앱만 제공합니다. 스토어 자체, 브라우저, 시스템 구성 요소, Windows가 제거 불가로 표시한 항목은 포함되지 않습니다.',
    guia4:
      '자동 실행 취소가 없습니다. 앱을 되돌리려면 Microsoft Store에서 다시 설치하세요(알려진 경우 링크 제공).',
    guia5: '내 계정의 복사본만 제거합니다. 다른 계정, 시스템, 보안은 건드리지 않습니다.',
    cargando: '설치된 앱을 읽는 중…',
    vacio: '목록의 앱이 내 계정에 설치되어 있지 않습니다.',
    desinstalar: '제거',
    recargar: '새로 고침',
    reinstalar: 'Microsoft Store에서 다시 설치',
    buscarTienda: 'Microsoft Store에서 찾기',
    hechoOk: '앱을 제거했습니다.',
    fallidasNota: '일부는 제거하지 못했습니다.',
    aislado: '격리 환경에서는 앱이 읽기 전용입니다.',
    error: '작업을 완료할 수 없습니다.',
    ningunaSel: '앱을 하나 이상 선택하세요.',
  },
  fichaApps: {
    nombre: 'Windows 앱',
    descripcion: '사용하지 않는 Store 앱(예: Copilot)을 계정에서 제거합니다.',
  },
  servidoresDns: {
    titulo: 'DNS 서버',
    intro:
      '컴퓨터의 DNS 서버를 잘 알려진 것(Cloudflare, Google, Quad9)으로 바꾸거나 자동으로 둡니다. 제공자와 적용할 네트워크 연결을 고르세요. 「실행 취소」로 되돌릴 수 있습니다.',
    guiaTitulo: '작동 방식과 건드리지 않는 것',
    guia1: 'DNS 제공자를 고르고 사용할 네트워크 연결을 체크한 뒤 「적용」을 누르세요.',
    guia2:
      'DNS는 인터넷의 주소록과 같아서 이름(example.com)을 주소로 바꿉니다. 바꾸면 탐색이 더 빨라지거나 더 사생활이 보호될 수 있습니다.',
    guia3:
      '잘 알려진 제공자와 그 고정 주소만 제공합니다. 주소를 직접 입력하지 않습니다. 실제로 활성화된 연결만 표시하며 VPN이나 가상 어댑터는 나오지 않습니다.',
    guia4:
      '「자동(DHCP)」은 공유기가 주는 DNS로 되돌립니다. 「실행 취소」는 마지막 변경 직전 상태를 그대로 복원합니다.',
    guia5:
      '변경은 Windows 창에서 관리자 권한을 요청합니다. 되돌릴 수 있도록 이전 상태를 먼저 저장합니다.',
    cargando: '네트워크 연결을 읽는 중…',
    vacio: '활성화된 물리 네트워크 연결이 없습니다.',
    proveedor: 'DNS 제공자',
    interfaces: '네트워크 연결',
    actual: '현재:',
    personalizado: '사용자 지정',
    aplicar: '적용',
    deshacer: '실행 취소',
    recargar: '새로 고침',
    hechoOk: 'DNS 서버를 변경했습니다.',
    deshechoOk: 'DNS를 이전 상태로 되돌렸습니다.',
    aislado: '격리 환경에서는 DNS 서버가 읽기 전용입니다.',
    fallo: '변경을 완료하지 못했습니다.',
    sinProveedor: 'DNS 제공자를 고르세요.',
    ningunaSel: '네트워크 연결을 하나 이상 체크하세요.',
    accesoAConsulta: '도메인의 DNS 조회',
    accesoDesdeConsulta: '컴퓨터의 DNS 서버 변경',
  },
  ficha: {
    nombre: 'Windows 최적화',
    descripcion: '“실행 취소”를 지원하는, 되돌릴 수 있는 개인 정보·성능·서비스 설정입니다.',
  },
  fichaServidoresDns: {
    nombre: 'DNS 서버',
    descripcion: '컴퓨터 DNS를 Cloudflare, Google, Quad9로 바꾸거나 자동으로 둡니다.',
  },
};
