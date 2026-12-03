import type { TextosPiezasTerminal } from './es';

export const piezasTerminalKo: TextosPiezasTerminal = {
  lista: {
    nombre: '터미널 유틸리티',
    descripcion:
      'fzf, zoxide, bat, ripgrep, eza, delta 등과 셸 통합, 그리고 직접 실행해 볼 수 있는 재미있는 효과를 제공합니다.',
  },
  codigos: {
    'herramientas.pieza_no_disponible':
      '이 항목은 이 시스템이나 해당 관리자에서 제공되지 않습니다.',
    'herramientas.pieza_gestor_ausente':
      '이 컴퓨터에서 {gestor}을(를) 찾을 수 없습니다. 설치하거나 다른 관리자를 선택하십시오.',
    'herramientas.pieza_requiere_terminal':
      '권한(sudo)이 필요합니다. 명령이 입력된 터미널을 열어 직접 실행하십시오.',
    'herramientas.pieza_instalacion_fallo': '설치가 정상적으로 완료되지 않았습니다(코드 {codigo}).',
    'herramientas.pieza_no_instalada': '먼저 설치해야 실행해 볼 수 있습니다.',
    'herramientas.pieza_ocupado': '이미 설치가 진행 중입니다. 완료될 때까지 기다리십시오.',
  },
  ui: {
    introPersonalizar:
      'PowerShell, Zsh, Bash용 자동 완성, 목록 표시 아이콘, 기록 기능입니다. 각 항목은 공식 관리자로 설치되며, 미리 보기와 백업을 거쳐 구성 파일의 표시된 블록으로 활성화됩니다.',
    introUtilidades:
      '매우 유용한 명령줄 도구와 몇 가지 재미있는 효과입니다. 무결성을 검증하는 공식 관리자로 설치되며, 권한이 필요한 작업은 사용자가 터미널에서 직접 실행합니다.',
    titulo: '자동 완성, 아이콘 및 기록',
    destino: '위치',
    esteEquipo: '이 컴퓨터',
    wslDe: (distro: string) => `WSL: ${distro}`,
    sinWsl:
      'Windows에서는 Zsh, Bash 및 효과가 WSL 안에서 작동합니다. 여기에서 사용하려면 WSL 도구로 배포판을 설치하십시오.',
    usuarioWsl: (usuario: string) => `배포판 사용자: ${usuario}`,
    cargando: '설치된 항목을 확인하는 중…',
    seccionInstalar: '설치',
    seccionConfigurar: '셸에서 활성화',
    seccionUtilidades: '유틸리티',
    seccionIntegracion: '셸 통합(선택 사항)',
    seccionEfectos: '재미있는 효과',
    funcionaEn: '지원 환경:',
    soloWslChip: 'Windows(WSL 전용)',
    avisoSoloWsl:
      'Windows에서는 WSL 안에서만 작동합니다. 설치하려면 ‘위치’에서 배포판을 선택하십시오.',
    noDisponible: '이 시스템에서는 사용할 수 없습니다.',
    instalado: (version: string) => `설치됨(버전 ${version})`,
    instaladoSinVersion: '설치됨',
    noInstalado: '설치되지 않음',
    instalarCon: (gestor: string) => `${gestor}(으)로 설치`,
    sinGestor: '여기에 설치할 수 있는 공식 관리자가 없습니다. 프로젝트 페이지를 참조하십시오.',
    paginaOficial: '공식 페이지',
    probar: '실행해 보기',
    probarAyuda: '별도의 터미널에서 열립니다. 종료하려면 q 또는 Ctrl+C를 누르십시오.',
    probando: '효과가 실행되는 터미널을 열었습니다.',
    comandoApp: '관리자 권한 없이 정확히 다음 명령이 실행됩니다:',
    comandoTerminal:
      '권한(sudo)이 필요합니다. 이 명령이 입력된 터미널이 열리면 그곳에서 직접 실행하십시오.',
    comandoCopiar: '복사하여 터미널에서 직접 실행하십시오(앱은 실행하지 않습니다).',
    acuerdosWinget: (nombre: string, id: string) =>
      `${nombre}(${id}) 및 winget 원본의 사용권 계약에 동의하게 됩니다.`,
    comandoExacto: '실행될 정확한 명령:',
    instalarAhora: '설치',
    instalando: '설치 중…',
    abrirTerminal: '명령이 입력된 터미널 열기',
    terminalAbierta: '명령이 입력된 터미널을 열었습니다. 완료되면 다시 확인하십시오.',
    instaladoOk: '설치가 완료되었습니다. 사용하려면 새 터미널을 여십시오.',
    comprobar: '다시 확인',
    archivo: '파일',
    activo: '활성화됨',
    vistaPrevia: '미리 보기',
    quitar: '제거',
    aplicarPoner: '활성화',
    aplicarQuitar: '블록 제거',
    sinCambios: '변경 사항 없음: 파일이 이미 이 상태입니다.',
    aplicado: '파일을 업데이트했습니다. 확인하려면 새 터미널을 여십시오.',
    copia: (ruta: string) => `이전 파일의 백업: ${ruta}`,
    modoNoRestaurado: 'WSL 안에서 파일 권한을 복원하지 못했습니다. ls -l로 확인하십시오.',
    usa: (nombres: string) => `필요: ${nombres}`,
    nota: 'WolfCore Dev는 ‘# >>> WolfCore Dev’ 표시 사이에 블록 하나만 작성하며 나머지는 그대로 둡니다. 블록을 제거하면 파일이 원래대로 돌아갑니다.',
  },
  piezas: {
    psreadline: '입력하는 동안 기록 기반 예측, Tab 메뉴 및 검색을 제공합니다.',
    terminalIcons: 'PowerShell에서 폴더 목록을 표시할 때 파일 형식별 아이콘과 색상을 보여 줍니다.',
    psfzf: 'fzf를 PowerShell과 연결합니다. Ctrl+R로 기록을, Ctrl+T로 파일을 검색합니다.',
    poshGit: '프롬프트에 Git 상태를 표시하고 git 명령을 Tab으로 완성합니다.',
    completionPredictor:
      'PowerShell 자체 자동 완성에서 나온 예측을 PSReadLine 목록에 표시합니다(PowerShell 7.2 이상).',
    zsh: '고급 자동 완성을 갖춘 최신 셸이며 Oh My Zsh의 기반입니다.',
    ohmyzsh: '테마와 플러그인을 제공하는 Zsh 구성 프레임워크입니다.',
    zshAutosuggestions: '기록을 바탕으로 명령을 회색으로 제안합니다. → 키로 수락합니다.',
    zshSyntaxHighlighting: '입력하는 명령에 색을 입히고 오류를 표시합니다.',
    bashCompletion: 'Bash에서 수백 개 프로그램의 Tab 자동 완성을 제공합니다.',
    lsd: '아이콘과 색상을 지원하는 ls입니다(eza의 대안).',
    fzf: '파일, 기록 및 모든 목록을 위한 퍼지 검색 도구입니다.',
    zoxide: '더 똑똑한 cd입니다. z 프로젝트로 가장 자주 쓰는 폴더로 이동합니다.',
    bat: '구문 강조와 줄 번호를 지원하는 cat입니다.',
    ripgrep: '폴더 안의 텍스트를 매우 빠르게 검색합니다(rg).',
    fd: '이름으로 파일을 찾습니다. find보다 간단하고 빠릅니다.',
    eza: '아이콘, 색상, Git 상태를 표시하는 최신 ls입니다.',
    delta: '색상과 강조로 읽기 쉬운 Git 차이 비교입니다.',
    lazygit: '키보드로 조작하는 터미널용 Git 인터페이스입니다.',
    tealdeer: 'tldr: 각 명령의 짧고 실용적인 예시입니다.',
    fastfetch: '운영 체제 로고와 함께 시스템 요약을 보여 줍니다.',
    btop: 'CPU, 메모리, 디스크, 네트워크, 프로세스 모니터입니다(Windows에서는 btop4win).',
    atuin: 'SQLite 기반 전체 텍스트 검색 기록입니다. 여기서는 로컬 전용이며 동기화하지 않습니다.',
    pipes: '화면 위로 뻗어 나가는 컬러 파이프입니다.',
    cbonsai: '터미널 안에서 자라는 분재입니다.',
    asciiquarium: 'ASCII로 된 움직이는 수족관입니다.',
    ttyClock: '터미널에 표시되는 큰 디지털 시계입니다.',
    cmatrix: '매트릭스의 초록색 비입니다.',
    lavat: '움직이는 라바 램프입니다.',
  },
  integraciones: {
    'ps-autocompletado':
      '입력하는 동안 목록 형태의 예측과 Tab 메뉴를 제공합니다(PSReadLine 2.2 이상).',
    'ps-historial':
      '중복 없이 즉시 저장되는 기록입니다. 화살표 키로 이미 입력한 내용을 기준으로 검색합니다.',
    'ps-iconos': 'PowerShell을 시작할 때 Terminal-Icons를 불러옵니다.',
    'ps-git':
      'PowerShell을 열 때 posh-git을 불러옵니다(Oh My Posh를 쓰면 그 프롬프트가 우선입니다).',
    'ps-predictor': 'CompletionPredictor를 불러오고 플러그인 예측을 켭니다(PowerShell 7 전용).',
    autocompletado:
      'Zsh: 완성 메뉴와 zsh-autosuggestions. Bash: bash-completion과 대소문자를 구분하지 않는 Tab.',
    resaltado: 'zsh-syntax-highlighting을 불러옵니다(파일 끝에 추가됨).',
    historial:
      '터미널 간에 공유되고 중복이 없는 큰 기록입니다. 화살표 키로 이미 입력한 내용을 기준으로 검색합니다.',
    'iconos-ls': 'eza를 사용해 ls, ll, lt에 아이콘을 표시합니다(eza가 없으면 lsd).',
    fzf: 'Ctrl+R은 기록을, Ctrl+T는 파일을 검색합니다.',
    zoxide: '폴더 사이를 이동하는 z 명령을 활성화합니다.',
    bat: 'cat 대신 bat을 사용합니다(Debian과 Ubuntu에서는 이름이 batcat).',
    delta: 'Git이 차이 비교를 표시할 때 delta를 사용합니다(.gitconfig에 설정).',
    atuin:
      'atuin을 사용하는 Ctrl+R, 로컬 전용: 계정을 만들지 않는 한 아무것도 동기화하지 않습니다.',
  },
};
