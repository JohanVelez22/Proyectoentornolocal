import type { TextosP11a } from './es';

/** P11a (ko). Misma forma que `es.ts`. */
export const p11aKo: TextosP11a = {
  buscar: {
    abrirUbicacion: '위치 열기',
    mas: '추가 작업',
    copiarRuta: '경로 복사',
    rutaCopiada: '경로를 복사했습니다',
    abrirTerminal: '여기서 터미널 열기',
    comprimir: '압축…',
    descomprimir: '압축 풀기…',
    atajos:
      '↑ ↓ 이동, Enter는 파일을 편집기에서 열거나 폴더를 탐색기에 표시, Esc는 취소하거나 텍스트로 돌아갑니다.',
    filtrosActivos:
      '필터가 켜져 있습니다(대상 파일 또는 추가 제외). 찾는 항목이 제외되고 있을 수 있습니다.',
    buscarSinFiltros: '필터 없이 검색',
  },
  comprimir: {
    titulo: '파일 및 폴더 압축',
    ayuda:
      '압축 파일은 항상 새 파일로 만들어집니다. 기존 파일을 덮어쓰지 않으며 링크를 따라가지 않습니다.',
    pasos: {
      origen: '압축할 항목',
      opciones: '옵션',
      crear: '만들기',
    },
    zona: '여기에 파일이나 폴더를 놓으세요',
    faltaOrigen: '파일이나 폴더를 하나 이상 추가하세요.',
    formato: '형식',
    noDisponible: '이 컴퓨터에서 사용할 수 없음',
    nivel: '압축 수준',
    niveles: {
      sin: '압축 안 함(저장만)',
      rapido: '빠름',
      normal: '보통',
      maximo: '최대(더 느림)',
    },
    contrasena: '암호(선택 사항)',
    repetir: '암호 다시 입력',
    noCoinciden: '암호가 일치하지 않습니다.',
    contrasenaAyuda:
      'AES-256 암호화. 암호는 어디에도 저장되지 않습니다. 잊어버리면 내용을 복구할 수 없습니다. 파일 이름은 그대로 보입니다.',
    contrasenaSoloZip: '암호는 ZIP에서만 사용할 수 있습니다.',
    partes: '분할',
    sinDividir: '분할 안 함',
    personalizado: '다른 크기…',
    tamParte: '각 부분의 크기(MB)',
    partesAyuda:
      '.001, .002… 파일이 만들어집니다. 열려면 압축 풀기에서 그중 하나를 선택하세요. 자동으로 합쳐집니다.',
    excluir: '제외(선택 사항)',
    excluirAyuda: '이름이나 패턴을 쉼표로 구분합니다. 예: node_modules, *.log',
    atras: '뒤로',
    siguiente: '다음',
    crear: '압축…',
    comprimiendo: '압축 중…',
    cancelar: '취소',
    resumenElementos: '항목',
    resumenContrasena: '암호',
    si: '예(AES-256)',
    no: '아니요',
    progreso: '파일 {hechos}/{total} · {bytes}/{totalBytes}',
    dividiendo: '분할 중…',
    listo: '압축 파일을 만들었습니다: {archivo}',
    listoPartes: '{n}개 부분으로 만들었습니다. 첫 번째: {archivo}',
    excluidos: '패턴으로 제외됨: {n}개.',
    cancelado: '취소했습니다. 파일을 만들지 않았습니다.',
    abrirCarpeta: '폴더 열기',
    otro: '다른 항목 압축',
  },
  ayuda: {
    errorTitulo: '완료하지 못했습니다',
    pedir: 'Zen-Pas에 도움 요청',
    pregunta:
      'WolfCore Dev에서 “{herramienta}”을(를) 사용하다가 다음 오류가 났습니다: “{error}”. 무슨 뜻이고 어떻게 해결하나요?',
  },
  descomprimir: {
    ayuda:
      '압축 파일을 선택하거나 여기에 놓으세요. 풀기 전에 내용을 보고, 꺼낼 항목을 표시하고, 손상되지 않았는지 테스트할 수 있습니다. 대상 폴더 밖에는 아무것도 쓰지 않습니다.',
    formatos:
      'ZIP(암호 포함), 7z, RAR, tar, tar.gz, tar.bz2, tar.xz, tar.zst와 분할 압축 파일(.001, .002…)을 엽니다. 암호가 걸린 7z와 RAR는 여기서 열 수 없습니다.',
    pasos: {
      archivo: '압축 파일',
      contenido: '내용 및 옵션',
      extraer: '압축 풀기',
    },
    cifradas: '암호로 보호된 항목이 있습니다. 풀거나 테스트하려면 암호를 입력하세요.',
    contrasena: '암호',
    faltaContrasena: '압축 파일의 암호를 입력하세요.',
    conCandado: '암호 있음',
    soloMarcado: '표시한 항목만 풀기',
    marcados: '표시됨: {n}',
    marcarTodo: '모두 표시',
    desmarcarTodo: '표시 해제',
    faltaSeleccion: '항목을 하나 이상 표시하세요.',
    colMarca: '풀기',
    probar: '테스트',
    probando: '테스트 중…',
    pruebaOk: '오류 없음: {archivos} 확인함({bytes}).',
    pruebaMal: '압축 파일이 손상되었습니다. 오류가 있는 항목: {n}개.',
    pruebaCancelada: '테스트를 취소했습니다.',
    conflictos: '파일이 이미 있는 경우',
    politica: {
      preguntar: '덮어쓰기 전에 확인',
      sobrescribir: '덮어쓰기',
      renombrar: '둘 다 유지(새 파일 이름 바꾸기)',
      omitir: '이미 있는 항목 건너뛰기',
    },
    renombrados: '덮어쓰지 않도록 이름을 바꿈: {n}개.',
    saltados: '이미 있어서 건너뜀: {n}개.',
    abrirCarpeta: '폴더 열기',
    nombresTar:
      '7z, RAR, tar에서는 이 목록에 악센트 문자 등이 깨져 보일 수 있습니다. 풀면 이름이 올바르게 나옵니다.',
  },
  origen: {
    sinMarca:
      '이 파일에는 인터넷에서 내려받았다는 표시가 있었지만 대상 폴더가 그 표시를 지원하지 않습니다(FAT, exFAT 또는 네트워크 드라이브에서 발생). 파일 {n}개에 표시가 남지 않았으며 Windows가 열 때 경고하지 않습니다. 열거나 실행하기 전에 확인하십시오.',
  },
  errores: {
    'herramientas.descomprimir_contrasena': '암호가 올바르지 않습니다.',
    'herramientas.descomprimir_falta_contrasena':
      '압축 파일이 암호로 보호되어 있습니다. 계속하려면 암호를 입력하세요.',
    'herramientas.descomprimir_partes': '압축 파일의 일부가 없습니다: {nombre}.',
    'herramientas.descomprimir_seleccion': '풀 항목이 표시되지 않았습니다.',
    'herramientas.comprimir_formato': '이 컴퓨터에서는 {formato} 압축 파일을 만들 수 없습니다.',
    'herramientas.comprimir_sin_confirmar': '압축이 확인되지 않았습니다.',
    'herramientas.comprimir_invalido': '압축 옵션 중 올바르지 않은 것이 있습니다.',
    'herramientas.comprimir_contrasena_formato': '암호는 ZIP에서만 지원됩니다.',
    'herramientas.comprimir_partes':
      '부분이 {maximo}개를 넘게 됩니다. 더 큰 부분 크기를 선택하세요.',
    'herramientas.comprimir_fallo': '압축 파일을 만들 수 없습니다: {detalle}',
    'herramientas.comprimir_ocupado': '이미 압축이 진행 중입니다.',
  },
};
