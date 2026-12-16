import type { TextosP4Voz } from './es';

/** P4a (ko). Misma forma que `es.ts`. */
export const p4vozKo: TextosP4Voz = {
  lista: {
    titulo: '모든 음성',
    intro:
      '이 컴퓨터의 음성과, 공급자를 설정한 경우 클라우드 음성을 한 목록에 모았습니다. 공급자, 언어 또는 오디오가 생성되는 위치로 필터링하세요.',
    filtroProveedor: '공급자',
    filtroIdioma: '언어',
    filtroOrigen: '생성 위치',
    todosProveedores: '모든 공급자',
    todosIdiomas: '모든 언어',
    origenTodos: '이 컴퓨터와 클라우드',
    origenLocal: '이 컴퓨터에서만',
    origenNube: '클라우드에서만',
    proveedores: {
      local: '자연스러운 음성(Kokoro 및 Piper)',
      windows: 'Windows 음성',
      azure: 'Azure AI Speech',
      elevenlabs: 'ElevenLabs',
    },
    recomendada: '추천',
    recomendadaAyuda: '이 언어에서 가장 자연스러운 음성입니다.',
    variosIdiomas: '여러 언어',
    generos: { f: '여성', m: '남성' },
    enEquipo: '이 컴퓨터',
    enNube: '클라우드',
    enNubeAyuda: '읽는 텍스트가 이 컴퓨터를 떠나 공급자에게 전송됩니다.',
    escuchar: '듣기',
    detener: '중지',
    usar: '사용',
    enUso: '사용 중',
    falta: {
      programa: '음성 프로그램이 없습니다',
      descarga: '아직 다운로드되지 않음',
      configurar: '{proveedor}이(가) 설정되지 않음',
    },
    descargar: '다운로드',
    instalarPrograma: '프로그램 설치',
    configurar: '설정',
    vacia: '이 필터와 일치하는 음성이 없습니다.',
    mostrarMas: '{n}개 더 보기',
    actualizar: '새로 고침',
    errorNube: '{proveedor}의 음성을 가져오지 못했습니다: {motivo}',
    noSuena: '오디오를 재생하지 못했습니다.',
    sinVozLocal: {
      licencia:
        '{idioma} 로컬 음성이 없습니다. 기존 음성에는 상업적 사용을 허용하는 라이선스가 없습니다. Windows 음성이나 음성 공급자를 사용하세요.',
      motor:
        '{idioma} 로컬 음성이 없습니다. 음성 프로그램이 아직 이 언어를 잘 발음하지 못합니다. Windows 음성이나 음성 공급자를 사용하세요.',
      ninguna:
        '제공할 수 있는 {idioma} 로컬 음성이 아직 없습니다. Windows 음성이나 음성 공급자를 사용하세요.',
    },
    windowsNota:
      'Windows 음성은 이미 컴퓨터에 있어 아무것도 다운로드되지 않고 아무것도 밖으로 나가지 않습니다. 내레이터의 자연스러운 음성은 Windows가 다른 앱에 제공하지 않아 표시되지 않습니다.',
  },
  proveedores: {
    titulo: '음성 공급자',
    intro: '선택 사항입니다. 아무것도 설정하지 않으면 모두 이 컴퓨터의 음성으로 읽습니다.',
    azureAyuda: 'Azure AI Speech 리소스의 지역과 키를 사용하세요(예: eastus 지역).',
    elevenAyuda: 'ElevenLabs 계정의 API 키를 사용하세요.',
    region: '지역',
    clave: '키',
    claveNueva: '여기에 키를 붙여넣으세요',
    claveGuardada: '암호화되어 저장되었습니다. 바꾸려면 다른 키를 입력하세요.',
    aviso:
      '{proveedor} 음성을 사용하면 읽는 텍스트가 {destino}(으)로 전송됩니다. 경로와 키처럼 보이는 것은 전송되지 않습니다. 계정에 비용이 발생할 수 있습니다.',
    acepto: '텍스트가 이 컴퓨터를 떠난다는 것을 이해합니다',
    guardar: '저장',
    quitar: '제거',
    confirmarQuitar: '{proveedor}을(를) 제거하고 이 컴퓨터에서 키를 삭제할까요?',
    guardado: '{proveedor}이(가) 저장되었습니다.',
    quitado: '{proveedor}이(가) 키와 함께 제거되었습니다.',
    estado: {
      listo: '사용 준비 완료',
      sinRegion: '지역이 없습니다',
      sinClave: '키가 없습니다',
      sinAceptar: '알림에 동의하지 않았습니다',
      sinConfigurar: '설정되지 않음',
    },
    motivo: {
      region: '리소스의 지역을 입력하세요.',
      regionForma: '지역은 eastus처럼 소문자로 공백 없이 입력합니다.',
      clave: '키를 붙여넣으세요.',
      aviso: '알림 확인란을 선택하세요.',
    },
  },
  grupos: { windows: 'Windows 음성', azure: 'Azure AI Speech', elevenlabs: 'ElevenLabs' },
};
