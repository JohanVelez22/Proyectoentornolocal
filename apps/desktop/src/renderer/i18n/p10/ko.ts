import type { TextosP10 } from './es';

/** P10 (ko). Misma forma que `es.ts`. */
export const p10Ko: TextosP10 = {
  dominio: {
    etiqueta: '도메인 확장자',
    etiquetas: {
      reservado: '권장, 인터넷에 절대 존재하지 않음',
      loopback: '항상 이 컴퓨터에서 열림',
      mdns: '로컬 네트워크(느릴 수 있음)',
      hsts: 'HTTPS 전용, 실제 도메인을 가림',
      publico: '실제 도메인, 인터넷 사이트를 가림',
    },
    avisos: {
      loopback:
        '브라우저는 .localhost를 항상 이 컴퓨터로 보냅니다. hosts 파일이 실패해도 작동합니다.',
      mdns: 'Windows와 macOS는 .local을 먼저 네트워크에 묻습니다(mDNS/Bonjour). 첫 로드가 몇 초 걸리거나 같은 이름의 다른 장치와 충돌할 수 있습니다. 느리다면 .test를 사용하세요.',
      hsts: (dominio: string) =>
        `브라우저는 이 확장자를 HTTPS로만 엽니다(HSTS 사전 로드 목록). 또한 인터넷에 존재합니다. 사이트가 있는 동안 ${dominio}은(는) 이 컴퓨터에서 로컬 사본을 엽니다.`,
      publico: (dominio: string) =>
        `인터넷의 실제 도메인입니다. 이 사이트가 있는 동안 ${dominio}은(는) 이 컴퓨터에서 실제 사이트 대신 로컬 사본을 엽니다. 원하는 경우에만 사용하세요.`,
      https:
        'HTTPS를 위해 WolfCore Dev는 이 정확한 도메인(확장자 전체가 아님)을 인증 기관에 추가합니다. Windows가 한 번 확인을 요청합니다.',
    },
    confirmarPublico: (dominio: string) =>
      `${dominio}이(가) 존재하는 동안 이 컴퓨터에서 실제 사이트를 가린다는 것을 이해합니다.`,
    ampliarTitulo: (dominio: string) => `${dominio}의 HTTPS 준비가 남아 있습니다`,
    ampliarTexto:
      '보안을 위해 WolfCore Dev 인증 기관은 .test, .localhost와 사용자가 하나씩 승인한 도메인에만 서명합니다. 그동안 사이트는 HTTP로 작동합니다. 누르면 이 도메인을 포함한 새 인증 기관이 만들어지고, Windows가 확인을 요청하며, 인증서가 다시 발급되고 이전 기관은 제거됩니다.',
    ampliar: '이 도메인의 HTTPS 준비',
    caAmpliada: (dominio: string) => `${dominio}의 HTTPS가 준비되었습니다.`,
    problemas: {
      vacio: '사이트 도메인을 입력하세요.',
      largo: '도메인이 너무 깁니다(최대 253자).',
      etiqueta:
        '문자, 숫자, 하이픈, 점만 사용하세요(악센트나 공백 없이). 점 사이의 각 부분은 1~63자이며 하이픈으로 시작하거나 끝날 수 없습니다.',
      sinSufijo: (dominio: string) => `확장자가 없습니다. 예: ${dominio}.test`,
      sufijoNumerico: '확장자는 숫자로만 이루어질 수 없습니다.',
      reservado: (dominio: string) =>
        `${dominio}은(는) 이 컴퓨터가 직접 사용합니다. 다른 이름을 선택하세요.`,
      confirmarPublico: (dominio: string) =>
        `${dominio}은(는) 인터넷에 존재합니다. 사용하려면 확장자 아래의 확인란을 선택하세요.`,
    },
    ajustes: {
      titulo: '새 사이트의 확장자',
      ayuda:
        '프로젝트를 만들거나 가져올 때 제안되는 확장자입니다. 각 사이트는 편집할 때 다른 확장자를 쓸 수 있습니다. 공개 확장자(.com, .dev…)는 사이트별로 확인 후에만 선택합니다.',
      guardado: (sufijo: string) => `새 사이트는 .${sufijo}을(를) 사용합니다.`,
    },
  },
};
