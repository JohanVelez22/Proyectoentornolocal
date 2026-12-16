import type { TextosP3 } from './es';

/** Asistentes paso a paso, P3 (ko). Misma forma que `es.ts`. */
export const p3Ko: TextosP3 = {
  asistente: {
    pasoDe: (n: number, total: number) => `${total}단계 중 ${n}단계`,
    numero: (n: number) => `${n}단계: `,
    hechosDe: (n: number, total: number) => `${total}단계 중 ${n}단계 완료`,
    completo: '모두 준비되었습니다',
    comprobar: '다시 확인',
    progreso: '안내 진행 상황',
    opcional: '선택 사항',
    estados: {
      pendiente: '대기 중',
      ahora: '지금 할 단계입니다',
      'en-curso': '진행 중',
      hecho: '완료',
      error: '문제가 있습니다',
      reinicio: '다시 시작 필요',
    },
    motivoBloqueado: (n: number, titulo: string) => `먼저 ${n}단계를 완료하세요: ${titulo}.`,
    necesitaReinicio:
      '이 단계를 마치려면 컴퓨터를 다시 시작하세요. 돌아오면 이 안내는 멈춘 곳에서 이어집니다.',
    anuncio: (n: number, titulo: string, estado: string) => `${n}단계, ${titulo}: ${estado}.`,
    siguiente: (n: number, titulo: string) => `이제 ${n}단계입니다: ${titulo}.`,
  },
  wsl: {
    titulo: 'WSL 설치 안내',
    activar: {
      titulo: 'Windows에서 WSL 켜기',
      explicacion:
        'WSL은 Windows를 벗어나지 않고 Linux를 사용할 수 있게 해 주는 Windows 기능입니다. 한 번만 켜면 되며, Windows가 관리자 권한을 요청합니다.',
      hecho: 'Windows에서 WSL이 켜져 있습니다.',
      requisitos: '컴퓨터에서 확인한 내용',
    },
    reiniciar: {
      titulo: '컴퓨터 다시 시작',
      explicacion:
        'Windows는 다시 시작할 때 WSL 켜기를 마칩니다. 컴퓨터는 절대 저절로 다시 시작되지 않습니다. 언제 할지는 직접 정하십시오.',
      hecho: '다시 시작할 필요가 없습니다. WSL이 이미 응답합니다.',
    },
    distro: {
      titulo: 'Linux 배포판 설치',
      explicacion:
        '배포판은 앞으로 사용할 Linux입니다. 무엇을 골라야 할지 모르겠다면 Ubuntu가 가장 일반적입니다.',
      hecho: (distro: string) => `설치됨: ${distro}.`,
      accion: '배포판 설치…',
      elija: '목록에서 배포판을 선택하세요.',
    },
    usuario: {
      titulo: 'Linux 사용자 만들기',
      explicacion:
        '처음 열면 Linux가 새 사용자 이름과 암호를 요청합니다. Windows의 것과 같을 필요는 없습니다.',
      hecho: (distro: string) => `${distro}에는 이미 사용자가 있습니다.`,
      abrir: (distro: string) => `${distro}을(를) 열어 사용자 만들기`,
      pasos:
        '터미널이 열립니다. 사용자 이름을 소문자로 입력하고 Enter 키를 누른 다음 암호를 두 번 입력하세요. 입력하는 동안 암호는 보이지 않으며, 이는 정상입니다. 그런 다음 여기로 돌아와 “다시 확인”을 누르세요.',
      desconocido:
        '사용자가 이미 있는지 확인할 수 없습니다. 터미널을 열었을 때 사용자를 만들라고 하지 않으면 이 단계는 이미 완료된 것입니다.',
    },
    comprobar: {
      titulo: '작동하는지 확인',
      explicacion: 'Linux 터미널을 열어 응답하는지 확인하세요. 여기에서 언제든지 열 수 있습니다.',
    },
  },
  sandbox: {
    titulo: 'Windows Sandbox 안내',
    requisitos: {
      titulo: '컴퓨터 확인',
      explicacion:
        'Windows Sandbox에는 Windows Pro, Enterprise 또는 Education과 켜져 있는 프로세서 가상화가 필요합니다.',
      hecho: '이 컴퓨터는 Windows Sandbox를 사용할 수 있습니다.',
      hechoProducto: (producto: string) => `${producto}에서 Windows Sandbox를 사용할 수 있습니다.`,
    },
    activar: {
      titulo: '기능 켜기',
      explicacion:
        '사용 중인 Windows에 포함되어 있지만 꺼져 있습니다. 한 번만 켜면 되며, Windows가 관리자 권한을 요청합니다.',
      hecho: '기능이 켜져 있습니다.',
      noActivable:
        '사용 중인 Windows 에디션에 Windows Sandbox가 포함되어 있는지 확인할 수 없어 여기에서는 켜기를 제공하지 않습니다. “Windows 기능”에서 “Windows 샌드박스”를 선택해 직접 켤 수 있습니다.',
    },
    reiniciar: {
      titulo: '컴퓨터 다시 시작',
      explicacion:
        'Windows는 다시 시작할 때 Windows Sandbox 설치를 마칩니다. 컴퓨터는 절대 저절로 다시 시작되지 않습니다. 언제 할지는 직접 정하십시오.',
      hecho: '다시 시작할 필요가 없습니다.',
    },
    abrir: {
      titulo: 'Windows Sandbox 열기',
      explicacion:
        '빈 Windows 또는 내 폴더가 포함된 Windows를 선택해 여세요. 닫으면 안에서 일어난 모든 것이 지워집니다.',
      hecho: 'Windows Sandbox를 열 준비가 되었습니다.',
    },
  },
  ohMyPosh: {
    titulo: '터미널 꾸미기 안내',
    politica: {
      titulo: 'PowerShell이 프로필을 불러오도록 허용',
      explicacion:
        '프로필은 PowerShell이 열릴 때 읽는 파일이며, 테마가 여기에서 켜집니다. Windows는 이 파일을 읽지 않도록 설정되어 있으므로, 내 사용자에 대해서만 한 번 허용해야 합니다.',
      hecho: '이제 PowerShell이 프로필을 불러올 수 있습니다.',
      desconocido:
        '이 설정을 읽을 수 없습니다. 다른 단계를 계속 진행하고, 마지막에 테마가 보이지 않으면 여기로 돌아오세요.',
    },
    programa: {
      titulo: 'Oh My Posh 설치',
      explicacion:
        '터미널 줄을 색과 아이콘으로 그려 주는 프로그램입니다. 공식 페이지에서 내려받아 사용 전에 검증합니다.',
    },
    fuente: {
      titulo: '아이콘이 있는 글꼴 설치',
      explicacion:
        '테마 아이콘에는 “Nerd Font” 종류의 글꼴이 필요합니다. 없으면 아이콘 대신 네모가 보입니다.',
    },
    perfil: {
      titulo: '테마를 골라 적용',
      explicacion:
        '테마를 고르고, 프로필에 기록될 정확한 변경 내용을 미리 확인하세요. 되돌리고 싶을 때를 대비해 사본이 저장됩니다.',
      hecho: (tema: string) => `프로필에 적용된 테마: ${tema}.`,
    },
    resultado: {
      titulo: '결과 보기',
      explicacion: '새 터미널을 열어 테마를 확인하세요. 여기에서 색과 글꼴도 조정할 수 있습니다.',
      hecho: '모두 적용되었습니다. 새 터미널을 열어 확인하세요.',
    },
  },
  contenedores: {
    titulo: '컨테이너 시작 안내',
    abrirGuia: '설치 안내',
    cerrarGuia: '안내 숨기기',
    motor: {
      titulo: '엔진 선택',
      explicacion: '엔진은 컨테이너를 만들고 실행하는 프로그램입니다. 하나만 있으면 됩니다.',
      podmanTexto:
        '무료 오픈 소스이며 기업에서도 무료입니다. 가볍고, 항상 실행되는 프로그램을 남기지 않습니다.',
      dockerTexto:
        '가장 널리 알려져 있으며 자체 제어 창이 있습니다. 개인 사용은 무료이고, 대기업은 유료 라이선스가 필요합니다.',
      recomendado: '권장',
      yaInstalado: '이미 설치됨',
      recomendacionPodman: 'Docker Desktop이 없다면 Podman을 권장합니다.',
      recomendacionDocker:
        '이미 Docker Desktop이 있습니다. 그대로 계속 사용하는 것이 가장 간단합니다.',
      hecho: (motor: string) => `선택한 엔진: ${motor}.`,
      elegir: (motor: string) => `${motor} 사용`,
    },
    instalar: {
      titulo: (motor: string) => `${motor} 설치`,
      tituloSinMotor: '엔진 설치',
      explicacion:
        'Windows 공식 설치 프로그램인 winget으로 설치합니다. winget은 실행하기 전에 다운로드의 SHA-256 지문을 확인합니다. Windows가 관리자 권한을 요청합니다.',
      hecho: (motor: string) => `${motor}이(가) 설치되어 있습니다.`,
      hechoVersion: (motor: string, version: string) =>
        `${motor} ${version}이(가) 설치되어 있습니다.`,
      accion: (motor: string) => `${motor} 설치`,
      despues:
        '끝나면 “다시 확인”을 누르세요. 그래도 나타나지 않으면 WolfCore Dev를 닫았다가 다시 여세요.',
      paginaOficial: '공식 페이지 열기',
    },
    maquina: {
      titulo: '첫 번째 머신 만들기',
      tituloDocker: 'Docker Desktop 시작',
      explicacion:
        'Windows에서 컨테이너는 Linux 프로그램입니다. Podman은 이를 “머신” 안에서 실행합니다. 머신은 컴퓨터 안에서 동작하는 작은 Linux입니다. 한 번만 만들며 약 1GB를 내려받습니다.',
      explicacionDocker:
        '시작 메뉴에서 Docker Desktop을 열고 실행 중이라고 표시될 때까지 기다리세요. 처음에는 약관 동의를 요청합니다. 그런 다음 “다시 확인”을 누르세요.',
      hecho: 'Podman 머신이 켜져 있습니다.',
      hechoDocker: 'Docker Desktop이 실행 중입니다.',
    },
    prueba: {
      titulo: '컨테이너로 시험해 보기',
      explicacion:
        '아주 작은 테스트 컨테이너를 내려받습니다. 인사말을 출력하고 스스로 삭제됩니다. 응답하면 모두 정상입니다.',
      accion: '테스트 컨테이너 실행',
      repetir: '테스트 다시 하기',
      confirmarTitulo: '테스트 컨테이너를 실행할까요?',
      confirmar: (imagen: string) =>
        `공식 이미지 “${imagen}”을(를) 내려받아 한 번 실행합니다. 컨테이너는 끝나면 스스로 삭제되고, 이미지는 컴퓨터에 남지만 용량은 매우 작습니다.`,
      hecho: '테스트 컨테이너가 응답했습니다. 모두 정상입니다.',
      salida: '컨테이너가 출력한 내용:',
      fallo: '테스트 컨테이너를 실행할 수 없습니다. 인터넷 연결을 확인하고 다시 시도하세요.',
      comando: '직접 실행하고 싶을 때 쓸 수 있는 동일한 명령:',
    },
  },
};
