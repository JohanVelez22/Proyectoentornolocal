import type { TextosR18 } from './es';

export const r18Ko: TextosR18 = {
  sinInstalar: {
    ayuda:
      '필요할 때 추가할 수 있는 항목입니다. «최신 버전 설치»는 여기에서 바로 내려받고 진행 상황을 보여 주며, «버전 선택»은 전체 목록으로 이동합니다.',
    ultima: '최신 버전 설치',
    elegir: '버전 선택',
    buscando: '최신 버전을 찾는 중…',
    hecha: (v: string): string => `버전 ${v} 설치가 완료되었습니다.`,
    sinHuella: '최근 버전에 안전한 해시가 없습니다. 목록에서 버전을 직접 선택하세요.',
  },
  remoto: {
    texto:
      '휴대전화로 알림을 받고 WolfCore Dev를 제어하세요. 여기에서 각 채널의 연결 여부를 한눈에 볼 수 있으며, 설정은 «원격 제어» 화면에 있습니다.',
    telegram: '채팅에서 알림을 받고 명령을 보냅니다. 무료입니다.',
    whatsapp: '회사의 Meta 계정으로 알림만 보냅니다.',
    waActivo: '알림 전송 중',
    waApagado: '설정됨, 알림 꺼짐',
    waSinConfigurar: '설정 안 됨',
    abrirWhatsapp: 'WhatsApp 열기',
  },
  edicion: {
    comparar: '에디션을 선택해 각각 무엇이 포함되는지 비교하세요.',
    incluyeHome: 'Windows Home에 포함된 기능',
    teniaHome: '이전에 Windows Home에서 쓰던 기능',
    si: '포함',
    parte: '일부만 포함',
    no: '미포함',
    home: {
      bitlocker: '기본 장치 암호화만 있으며 모든 컴퓨터에서 되지는 않습니다.',
      hyperv: 'Windows에 내장된 가상 머신이 없습니다.',
      sandbox: '테스트용 일회용 Windows가 없습니다.',
      remoto: '다른 컴퓨터에 접속할 수 있지만 이 컴퓨터로는 접속할 수 없습니다.',
    },
  },
  temas: {
    ultimo: '즐겨찾기는 하나 이상 있어야 합니다',
    ayuda: '최대 5개의 테마에 별표를 표시하세요. «시스템 따르기»와 함께 테마 버튼에 나타납니다.',
    conteo: (n: number, max: number): string => `즐겨찾기: ${n}/${max}`,
  },
  aislado: {
    nombre: '가상 머신',
    descripcion: '사용 중인 시스템에 위험 없이 별도의 시스템에서 시험해 보는 프로그램입니다.',
    intro:
      'Windows Sandbox는 Windows에만 있습니다. 이 컴퓨터에서는 가상 머신으로 같은 일을 할 수 있습니다. 별도의 시스템에서 프로그램을 시험한 뒤 삭제하면 됩니다.',
    recomendado: '추천',
    web: '공식 사이트',
    comando: '설치하려면 터미널에 이 명령을 붙여넣으세요.',
    programas: {
      cajas: 'Linux에서 가장 쉬운 방법입니다. 시스템을 내려받고 머신을 만들어 줍니다.',
      virtManager: 'QEMU와 KVM의 그래픽 관리자로, 머신을 더 세밀하게 제어합니다.',
      virtualbox: '무료이며 Linux, macOS, Windows에서 똑같이 작동합니다.',
      utm: '무료이고 간단합니다. QEMU와 Apple 가상화를 사용합니다.',
      parallels: '유료이며 macOS와 긴밀하게 통합됩니다.',
      vmware: '무료이며 내려받으려면 Broadcom 계정이 필요합니다.',
    },
  },
};
