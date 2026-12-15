import type { TextosP7 } from './es';

/** P7 (ko). Misma forma que `es.ts`. */
export const p7Ko: TextosP7 = {
  codigos: {
    'herramientas.juego_solucion_bloqueada':
      '해답은 {intentos}번 시도한 뒤에 표시됩니다. 먼저 힌트를 요청하실 수 있습니다.',
    'herramientas.juego_sin_confirmar':
      '진행 상황을 삭제하기 전에 확인하십시오. 이 작업은 되돌릴 수 없습니다.',
  },
  ui: {
    modos: {
      editor: '자유 편집기',
      guiados: '안내형 도전 과제',
      repaso: '빠른 복습',
    },
    editor: {
      sqlAyuda:
        'SQL은 메모리의 임시 SQLite 데이터베이스에서 실행되며 실제 데이터베이스는 절대 건드리지 않습니다. 테이블이 필요하면 «표준 입력»에서 만드십시오.',
      goAyuda: 'Go는 실행 전에 컴파일됩니다. 처음에는 시간이 더 걸릴 수 있습니다.',
      compilacion: '프로그램이 컴파일되지 않았습니다. 컴파일러 출력은 다음과 같습니다:',
      instalar: '설치',
      faltaSql: 'SQL은 Python에 포함된 SQLite를 사용합니다. 사용하려면 Python을 설치하십시오.',
      faltaBash:
        'Bash는 WolfCore Dev에서 설치하지 않습니다. Windows용 Git(git-scm.com)에 포함되어 있습니다. 설치한 뒤 이 도구를 다시 여십시오.',
    },
    intro:
      '입력을 읽고 답을 출력하는 프로그램을 작성하십시오. 이 컴퓨터에서 과제의 각 테스트로 실행되며 출력이 기대 결과와 비교됩니다.',
    marcador: {
      aria: '내 진행 상황',
      puntos: '점수',
      racha: '연속 일수',
      mejor: '최고: {n}',
      retos: '해결한 과제',
      de: '{a} / {b}',
      insignias: '배지',
      faltan: '{rango}까지 {n}점 남음',
      rangoMaximo: '최고 등급에 도달했습니다',
    },
    rangos: ['수습', '실습자', '숙련', '고급', '마스터'],
    sonido: '과제를 해결하면 소리 재생',
    reiniciar: {
      boton: '진행 상황 삭제',
      titulo: '모든 진행 상황을 삭제하시겠습니까?',
      texto: '점수, 연속 기록, 배지, 해결한 과제가 삭제됩니다. 이 작업은 되돌릴 수 없습니다.',
      confirmar: '진행 상황 삭제',
      cancelar: '취소',
      hecho: '진행 상황을 삭제했습니다.',
      motivo: '아직 삭제할 진행 상황이 없습니다.',
    },
    mapa: {
      lenguajes: '언어',
      aria: '{lenguaje} 과제',
      niveles: {
        n1: '기초',
        n2: '중급',
        n3: '고급',
      },
      estados: {
        superado: '해결함',
        abierto: '도전 가능',
        bloqueado: '잠김',
      },
      nodo: '과제 {n}: {titulo}. {estado}',
      sinInstalar: '설치되지 않음',
    },
    reto: {
      cabecera: '과제 {n} · {nivel}',
      puntos: '{n}점',
      enIngles: '이 문제 설명은 아직 사용 중인 언어로 번역되지 않았습니다. 영어로 표시됩니다.',
      ejemplos: '예시',
      datos: '예시 데이터',
      entrada: '입력',
      esperado: '기대 출력',
      obtenido: '내 출력',
      sinSalida: '(없음)',
      editorAria: '과제 코드',
      comprobar: '검사',
      comprobando: '검사 중…',
      detener: '중지',
      restablecer: '코드 초기화',
      pista: '힌트 요청 ({n} / {total})',
      sinPistas: '이 과제의 힌트를 모두 보셨습니다.',
      pistaTitulo: '힌트 {n}',
      pistaCoste: '힌트 하나마다 과제 점수의 20%가 줄어듭니다.',
      verSolucion: '해답 보기',
      solucion: '해답',
      solucionMotivo: '{n}번 시도한 뒤에 사용할 수 있습니다.',
      solucionCoste: '해결하기 전에 해답을 보면 이 과제는 점수의 10%만 줍니다.',
      usarSolucion: '편집기로 복사',
      vacio: '검사하기 전에 코드를 작성하십시오.',
      instaleMotivo: '이 과제를 검사하려면 {lenguaje}을(를) 설치하십시오.',
      atajo: 'Ctrl+Enter로 검사',
      siguiente: '다음 과제',
      bloqueado: '이 과제를 열려면 이전 과제 중 하나를 해결하십시오.',
    },
    resultado: {
      resumen: '테스트 {b}개 중 {a}개 통과',
      superado: '과제 해결',
      ganados: '+{n}점',
      yaSuperado: '이미 해결한 과제입니다. 점수가 다시 더해지지 않습니다.',
      compilacion: '프로그램이 컴파일되지 않았습니다',
      detenido: '검사를 중지했습니다. 시도 횟수에 포함되지 않습니다.',
      prueba: '테스트 {n}',
      oculta: '숨김',
      estados: {
        pasa: '정답',
        falla: '출력이 다름',
        error: '오류로 종료됨',
        plazo: '시간 초과',
        detenido: '중지됨',
        sin_ejecutar: '실행되지 않음',
      },
      error: '오류',
      ocultaAyuda:
        '숨겨진 테스트는 데이터를 보여 주지 않습니다. 문제 설명의 경계 사례를 다시 확인하십시오.',
      nuevaInsignia: '새 배지: {nombre}',
      subeRango: '새 등급: {nombre}',
    },
    insignias: {
      titulo: '배지',
      obtenida: '획득함',
      pendiente: '미획득',
      lista: {
        primerReto: {
          nombre: '첫걸음',
          como: '첫 과제를 해결하십시오.',
        },
        sinPistas: {
          nombre: '도움 없이',
          como: '힌트 없이 과제 5개를 해결하십시오.',
        },
        alPrimero: {
          nombre: '한 번에',
          como: '첫 시도에 과제 3개를 해결하십시오.',
        },
        dificil: {
          nombre: '큰 도전',
          como: '해답을 보지 않고 고급 과제를 해결하십시오.',
        },
        poliglota: {
          nombre: '폴리글랏',
          como: '서로 다른 3개 언어로 과제를 해결하십시오.',
        },
        lenguajeCompleto: {
          nombre: '지도 완성',
          como: '한 언어의 과제를 모두 해결하십시오.',
        },
        racha3: {
          nombre: '꾸준함',
          como: '3일 연속으로 과제를 해결하십시오.',
        },
        racha7: {
          nombre: '일주일',
          como: '7일 연속으로 과제를 해결하십시오.',
        },
        puntos100: {
          nombre: '100점',
          como: '100점에 도달하십시오.',
        },
        puntos300: {
          nombre: '300점',
          como: '300점에 도달하십시오.',
        },
      },
    },
    cargando: '과제를 불러오는 중…',
  },
};
