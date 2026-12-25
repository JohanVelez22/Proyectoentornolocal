import type { TextosInstalaciones } from './es';

export const instalacionesKo: TextosInstalaciones = {
  codigos: {
    'herramientas.instalacion_cancelada':
      '관리자 권한이 취소되었습니다. 아무것도 설치되지 않았습니다.',
    'ia.lmstudio_sin_cli':
      'LM Studio의 lms 도구를 찾을 수 없습니다. LM Studio를 한 번 연 뒤 다시 시도하세요.',
    'ia.catalogo_sin_red':
      '온라인 카탈로그를 읽지 못했습니다. 앱에 이미 있는 카탈로그를 계속 사용합니다.',
    'ia.catalogo_invalido':
      '온라인 카탈로그의 응답이 올바르지 않거나 너무 커서 폐기했습니다. 앱에 이미 있는 카탈로그를 계속 사용합니다.',
    'ia.lmstudio_descarga_fallo': 'LM Studio가 모델을 다운로드하지 못했습니다(코드 {codigo}).',
    'ia.explorador_nombre': '모델 이름이 올바르지 않습니다.',
    'ia.servidor_imagen':
      '로컬 이미지 서버에 연결할 수 없습니다. ComfyUI 또는 Stable Diffusion WebUI가 실행 중인지 확인하고 다시 시도하세요.',
    'ia.respuesta_grande':
      '제공자가 반환한 이미지가 너무 큽니다. 더 작은 크기나 다른 제공자를 사용해 보세요.',
    'ia.imagen_no_generada': '제공자가 이미지를 반환하지 않았습니다.',
    'ia.sin_modelo_imagen':
      '이 제공자에는 이미지를 생성하는 모델이 없습니다. 다른 제공자를 선택하거나 이미지를 지원하는 모델을 설치하세요.',
    'ia.lmstudio_servidor_fallo': 'LM Studio 서버를 시작할 수 없습니다(코드 {codigo}).',
    'ia.lmstudio_sin_app': '이 컴퓨터에서 LM Studio를 찾을 수 없습니다.',
  },
  ui: {
    winget: {
      instalar: '설치',
      actualizar: '업데이트',
      seEjecutara: 'WolfCore Dev가 정확히 이 명령을 실행합니다:',
      confirmar: '예, 설치합니다',
      ejecutando: (s: number) =>
        `설치 중… (${s}초). 몇 분 걸릴 수 있습니다. WolfCore Dev를 닫지 마세요.`,
      hecho: '설치가 끝났습니다.',
      yaEstaba: '이미 설치되어 있고 최신 상태입니다.',
      fallo: '설치가 제대로 끝나지 않았습니다. 자세한 내용은 알림을 확인하세요.',
      verSalida: '설치 프로그램 출력 보기',
      sinWinget: '이 컴퓨터에는 winget(앱 설치 관리자)이 없습니다. Microsoft Store에서 설치하세요.',
      instalado: '설치됨',
      noInstalado: '설치 안 됨',
      paginaOficial: '공식 페이지',
    },
    progreso: {
      fases: {
        preparando: '준비 중…',
        descargando: '다운로드 중…',
        verificando: '다운로드 확인 중…',
        instalando: '설치 중…',
      },
      bytes: (hecho: string, total: string) => `${hecho} / ${total}`,
      porcentaje: (n: number) => `${n} %`,
      segundos: (s: number) => `${s} s`,
      etiqueta: '설치 진행 상황',
      aviso: '몇 분 걸릴 수 있습니다. WolfCore Dev를 닫지 마세요.',
      desinstalar: {
        fases: {
          deteniendo: '중지하는 중…',
          quitando: '파일을 제거하는 중…',
          limpiando: '정리하는 중…',
        },
        etiqueta: '제거 진행 상황',
        aviso: '잠시 걸릴 수 있습니다. WolfCore Dev를 닫지 마세요.',
      },
    },
    pwsh: {
      titulo: 'PowerShell 7',
      intro:
        '최신 버전의 PowerShell입니다. Windows에는 Windows PowerShell 5.1이 들어 있으며, 이 페이지의 일부 요소(CompletionPredictor 등)는 PowerShell 7이 필요합니다.',
      instalada: (v: string) => `설치됨: ${v}`,
      instaladaSinVersion: '설치됨',
      noInstalada: '설치 안 됨',
      ultima: (v: string) => `최신 릴리스: ${v}`,
      sinUltima: '최신 버전을 확인할 수 없습니다(오프라인).',
      desactualizada: '더 새로운 버전이 있습니다',
      alDia: '최신',
      instalar: 'PowerShell 7 설치',
      actualizar: 'PowerShell 7 업데이트',
      viaWinget:
        'winget으로 현재 사용자에게만, 관리자 권한 없이 설치합니다. 다음 명령이 실행됩니다:',
      viaMsi:
        '이 컴퓨터에는 winget이 없습니다. PowerShell 공식 MSI 설치 프로그램을 사용합니다. 단계는 다음과 같습니다:',
      pasoDescargar: 'github.com/PowerShell/PowerShell 릴리스에서 공식 MSI를 내려받기.',
      pasoHuella:
        '같은 릴리스의 hashes.sha256 파일로 SHA-256을 확인하기. 해시가 없으면 설치하지 않습니다.',
      pasoMsiexec:
        '관리자 권한으로 msiexec /package <MSI> /quiet /norestart 실행하기(Windows가 한 번 묻습니다).',
      hecho: '완료되었습니다. PowerShell 7을 쓰려면 새 터미널을 여세요.',
      hechoMsi: (v: string) =>
        `PowerShell ${v}이(가) 설치되었습니다. 사용하려면 새 터미널을 여세요.`,
    },
    pasos: {
      titulo: '부족한 것 모두 설치',
      ayuda:
        '명령을 확인하세요. 확인하면 WolfCore Dev가 관리자 권한 없이 하나씩 실행하고 각각의 진행 상황을 보여 줍니다.',
      boton: (n: number) => `부족한 것 설치(${n})`,
      nada: '여기서 설치할 수 있는 부족한 항목이 없습니다.',
      confirmar: '예, 명령을 실행합니다',
      progreso: (i: number, n: number) => `${n}단계 중 ${i}단계`,
      estado: {
        pendiente: '대기 중',
        enCurso: '진행 중…',
        ok: '완료',
        fallo: '실패',
      },
      terminado: (ok: number, n: number) => `완료: ${n}개 중 ${ok}개 설치됨.`,
    },
    filtro: {
      otroSistema: (sistema: string) =>
        `이 컴퓨터는 ${sistema}이(가) 아닙니다. WolfCore Dev는 열려 있는 시스템에만 설치합니다. ${sistema} 컴퓨터에서는 위 안내의 명령을 사용하세요.`,
      linuxSinWsl: '이 컴퓨터에서 Linux에 설치하려면 WSL 배포판이 필요합니다. WSL 도구로 만드세요.',
    },
    lmStudio: {
      instalarAyuda:
        'LM Studio가 설치되어 있지 않습니다. winget(ElementLabs.LMStudio)으로 현재 사용자에게만 설치합니다:',
      sinCli:
        'LM Studio가 설치되어 있지만 아직 lms 도구를 만들지 않았습니다. 여기에서 열면 WolfCore Dev가 알아서 확인합니다.',
      iniciar: '서버 시작',
      iniciarAyuda:
        'LM Studio 서버를 127.0.0.1:1234에서만 시작합니다(다른 컴퓨터에서는 보이지 않음). 실행할 명령:',
      iniciando: (s: number) => `서버 시작 중… (${s}초)`,
      iniciado: 'LM Studio 서버가 127.0.0.1:1234에서 시작되었습니다.',
      abrir: 'LM Studio 열기',
      abriendo: 'LM Studio를 여는 중…',
      esperandoCli: (s: number) => `LM Studio가 준비를 마치기를 기다리는 중… (${s}초)`,
      noAparecio:
        'LM Studio가 아직 lms 도구를 만들지 않았습니다. 로딩이 끝날 때까지 기다린 후 «다시 확인»을 누르세요.',
      abrirFallo: 'LM Studio를 열 수 없습니다.',
      listo: '완료: lms 도구를 이제 사용할 수 있습니다.',
    },
    agentes: {
      grupoCli: '콘솔(CLI)',
      grupoCliAyuda:
        '터미널에서 사용합니다. npm 패키지는 WolfCore Dev의 Node로, Antigravity CLI는 winget으로 설치합니다.',
      grupoGui: '인터페이스(GUI)',
      grupoGuiAyuda: '데스크톱 앱입니다. 해시가 검증되는 공식 패키지에서 winget으로 설치합니다.',
      sinHermes:
        'Hermes Agent는 winget에 데스크톱 앱이 없고, 설치 프로그램은 해시가 공개되지 않은 스크립트입니다. WolfCore Dev는 이를 실행하지 않습니다. 공식 안내를 따르세요.',
    },
    locales: {
      puerto: '포트',
      guardarPuerto: '포트 저장',
      puertoGuardado: (p: number) => `포트 ${p}을(를) 저장했습니다. 다음에 시작할 때 사용됩니다.`,
      autoIniciar: 'WolfCore Dev 시작 시 켜기',
      ayuda:
        '항상 127.0.0.1에서만(다른 컴퓨터에서는 보이지 않음). 포트는 1024~65535이며 비어 있어야 합니다.',
    },
    omni: {
      instalar: 'OmniRoute 설치',
      instalarAyuda:
        'WolfCore Dev의 Node로 전용 폴더에 설치합니다(전역 npm은 건드리지 않음). 그다음 자동으로 확인합니다.',
      instalado: '확인됨: OmniRoute가 설치되어 있습니다. 이제 시작할 수 있습니다.',
    },
  },
};
