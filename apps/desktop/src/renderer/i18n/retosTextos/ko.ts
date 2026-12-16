import type { TextosRetos } from './tipos';

/** Explicaciones y preguntas de los retos en este idioma, traducidas del inglés. */
export const retosKo: TextosRetos = {
  'js-typeof-null': {
    explicacion:
      'typeof null은 "object"를 반환합니다. 호환성을 위해 그대로 남겨 둔 JavaScript의 오래된 버그입니다.',
  },
  'js-suma-texto': {
    explicacion:
      '+의 피연산자 중 하나가 문자열이면 +는 문자열을 이어 붙입니다. 1이 "1"이 되어 결과는 "12"입니다.',
  },
  'js-length': {
    explicacion: 'length는 요소의 개수인 3입니다. 인덱스는 0부터 2까지입니다.',
  },
  'js-join': {
    explicacion:
      'join은 지정한 구분자로 요소들을 하나의 문자열로 만듭니다. split은 반대로 동작합니다(문자열에 사용).',
  },
  'js-const': {
    explicacion:
      'const는 다시 할당할 수 없습니다. 2번째 줄에서 TypeError가 발생합니다. 값이 바뀌어야 한다면 let을 사용하세요.',
  },
  'js-coma-flotante': {
    explicacion:
      '숫자는 이진 부동 소수점입니다. 0.1 + 0.2는 0.30000000000000004이므로 0.3과 같지 않습니다.',
  },
  'js-sort': {
    explicacion:
      '함수 없이 sort()를 쓰면 문자열로 비교합니다. "10"이 "2"보다 앞에 옵니다. 숫자는 sort((a, b) => a - b)를 사용하세요.',
  },
  'js-bloque': {
    explicacion:
      'let은 블록 스코프입니다. 중괄호 안의 x는 다른 변수입니다. 바깥의 x는 여전히 5입니다.',
  },
  'js-filter': {
    explicacion:
      'filter는 조건을 통과한 요소들로 이루어진 새 배열을 반환합니다. map은 모든 요소를 변환하고, find는 첫 번째 요소만 반환합니다.',
  },
  'js-undefined-prop': {
    explicacion:
      'usuario.direccion은 undefined이고, undefined에서 .calle을 읽으면 TypeError가 발생합니다. usuario.direccion?.calle로 이를 피할 수 있습니다.',
  },
  'js-multiplica-texto': {
    explicacion: '+와 달리 * 연산자는 항상 숫자로 변환합니다. "5" * "2"는 10입니다.',
  },
  'js-typeof-nan': {
    explicacion:
      'NaN(«not a number»)은 이상하게도 number 타입의 값입니다. 확인하려면 Number.isNaN()을 사용하세요.',
  },
  'js-var-timeout': {
    explicacion:
      'var는 반복마다 변수를 새로 만들지 않습니다. setTimeout이 실행될 때는 반복이 이미 끝나 i가 3입니다. let을 쓰면 0 1 2가 출력됩니다.',
  },
  'js-microtarea': {
    explicacion:
      '이미 이행된 프로미스의 then은 현재 코드가 끝난 뒤 마이크로태스크로 실행됩니다. 먼저 a와 c, 그다음 b입니다.',
  },
  'js-spread': {
    explicacion:
      '전개 구문(...)은 original의 속성을 복사합니다. 뒤에 쓴 edad가 앞의 값을 덮어씁니다.',
  },
  'js-await': {
    explicacion:
      'async 함수는 프로미스를 반환합니다. 4번째 줄에 await가 빠졌습니다(const valor = await cargar();). 없으면 «[object Promise]1»이 출력됩니다.',
  },
  'py-len': {
    explicacion: 'len은 문자의 수를 셉니다. h, o, l, a로 4입니다.',
  },
  'py-division-entera': {
    explicacion:
      '//는 정수 나눗셈(내림)입니다. 7 // 2는 3입니다. 일반 나눗셈 7 / 2는 3.5가 됩니다.',
  },
  'py-repetir': {
    explicacion: '문자열에 정수를 곱하면 반복됩니다. "ab"가 세 번 반복됩니다.',
  },
  'py-append': {
    explicacion:
      'append는 리스트의 끝에 추가합니다. Python 리스트에는 push가 없고, add는 집합용이며, insert는 위치도 필요합니다.',
  },
  'py-dos-puntos': {
    explicacion: 'if 끝(2번째 줄)에 콜론이 빠졌습니다: if edad >= 18:',
  },
  'py-indice-negativo': {
    explicacion: '음수 인덱스는 끝에서부터 셉니다. -1은 마지막 요소입니다.',
  },
  'py-bool-vacio': {
    explicacion: 'Python에서 빈 문자열은 거짓(falsy)입니다. 0, None, [], {}도 마찬가지입니다.',
  },
  'py-potencia': {
    explicacion: '**는 거듭제곱입니다. Python에서 ^는 비트 단위 XOR이며 거듭제곱이 아닙니다.',
  },
  'py-str-int': {
    explicacion:
      '문자열과 정수는 더할 수 없습니다(4번째 줄에서 TypeError). f"Total: {total}" 또는 str(total)을 사용하세요.',
  },
  'py-flotante': {
    explicacion:
      '대부분의 언어와 마찬가지로 0.1 + 0.2는 0.30000000000000004입니다. 소수를 비교하려면 math.isclose()를 사용하세요.',
  },
  'py-comprension-if': {
    explicacion: 'i % 2는 홀수일 때 1(참)입니다. 0부터 4까지에서는 1과 3이 남습니다.',
  },
  'py-sorted': {
    explicacion:
      'sorted()는 새 리스트를 반환하고 원본은 건드리지 않습니다. numeros.sort()는 원본을 바꿉니다(그리고 None을 반환합니다).',
  },
  'py-defecto-mutable': {
    explicacion:
      '기본값 []는 함수를 정의할 때 한 번만 만들어져 호출 간에 공유됩니다. lista=None을 쓰고 함수 안에서 리스트를 만드세요.',
  },
  'py-referencia': {
    explicacion:
      'b = a는 리스트를 복사하지 않습니다. 두 이름이 같은 리스트를 가리킵니다. 복사하려면 a.copy() 또는 list(a)를 사용하세요.',
  },
  'py-items': {
    explicacion:
      'items()는 (키, 값) 쌍을 만들고, 이 쌍이 nombre와 edad로 언패킹됩니다. entries는 Python에 없습니다.',
  },
  'py-global': {
    explicacion:
      '함수 안에서 contador에 값을 할당하면 지역 변수가 되므로, 3번째 줄이 값이 생기기 전에 읽게 됩니다(UnboundLocalError). global contador가 필요합니다.',
  },
  'php-strlen': {
    explicacion: 'strlen은 문자열의 길이인 4를 반환합니다.',
  },
  'php-suma-texto': {
    explicacion:
      'PHP에서 +는 항상 덧셈입니다. 숫자 문자열 "5"는 5로 변환됩니다. 문자열은 점(.)으로 이어 붙입니다.',
  },
  'php-interpolacion': {
    explicacion:
      '큰따옴표 안에서는 PHP가 변수를 치환합니다. 작은따옴표를 쓰면 «Hola $nombre»가 그대로 출력됩니다.',
  },
  'php-count': {
    explicacion:
      'count()는 배열의 요소 수를 셉니다. strlen은 문자열용이며, length와 size는 PHP 함수가 아닙니다.',
  },
  'php-punto-y-coma': {
    explicacion:
      '2번째 줄 끝에 세미콜론이 빠졌습니다. PHP는 3번째 줄에서 문제를 발견하므로 그 줄(«unexpected token echo»)을 알려 줍니다.',
  },
  'php-division': {
    explicacion:
      '/는 나누어떨어지지 않으면 실수를 반환합니다. 2.5입니다. 정수 나눗셈에는 intdiv(10, 4)를 사용하세요.',
  },
  'php-comparacion-8': {
    explicacion:
      'PHP 8부터 숫자를 숫자가 아닌 문자열과 비교하면 문자열로 비교합니다. "0"은 "a"가 아닙니다. PHP 7에서는 true였습니다.',
  },
  'php-precedencia-punto': {
    explicacion:
      'PHP 8부터 +와 -가 점보다 우선순위가 높습니다. 3 + 2를 먼저 계산한 뒤 이어 붙입니다. PHP 7에서는 타입 오류였습니다.',
  },
  'php-array-filter': {
    explicacion:
      '===는 값과 타입을 비교합니다. 짝수는 나머지가 0입니다. =가 하나면 할당이 되어 여기서는 구문 오류입니다.',
  },
  'php-argumentos': {
    explicacion:
      'doble()에는 인자가 하나 필요한데 5번째 줄에서 인자 없이 호출했습니다. ArgumentCountError가 발생합니다.',
  },
  'php-repeat': {
    explicacion:
      'str_repeat는 «ab»를 두 번 반복하고, strtoupper는 «c»를 대문자로 바꿉니다. 점이 둘을 이어 붙입니다.',
  },
  'php-referencia-foreach': {
    explicacion:
      '첫 번째 foreach 뒤에도 $v는 여전히 $a[2]에 대한 참조입니다. 두 번째 foreach는 각 값을 $a[2]에 씁니다. 1, 그다음 2, 마지막으로 자기 자신(2)입니다. 참조로 돌린 foreach 뒤에는 unset($v)를 하세요.',
  },
  'php-intdiv': {
    explicacion:
      'intdiv(7, 2)는 3이고, %는 점보다 우선순위가 높아 7 % 3은 1입니다. 결과는 «3 1»입니다.',
  },
  'php-null-coalescing': {
    explicacion:
      '??는 왼쪽 값이 설정되어 있고 null이 아니면 그 값을, 아니면 오른쪽 값을 반환합니다.',
  },
  'php-promocion': {
    explicacion:
      '생성자 프로퍼티 승격(PHP 8)은 접근 제한자만 써도 $x를 선언하고 할당합니다: public int $x.',
  },
  'php-privada': {
    explicacion:
      '프로퍼티가 private이므로 클래스 밖에서는 읽을 수 없습니다(6번째 줄, «Cannot access private property»). getNombre() 메서드를 추가하거나 public으로 바꾸세요.',
  },
  'sql-count': {
    explicacion: 'COUNT(*)는 NULL이 있는 행도 포함해 모든 행을 셉니다. 4입니다.',
  },
  'sql-where': {
    explicacion: 'WHERE는 Cali에 해당하는 행만 남깁니다. Luis입니다.',
  },
  'sql-count-distinct': {
    explicacion: 'DISTINCT는 중복을 제거합니다. Bogotá, Cali, Medellín으로 3입니다.',
  },
  'sql-completa-where': {
    explicacion:
      'WHERE는 행을 걸러냅니다. HAVING은 그룹을 걸러냅니다(GROUP BY 다음). IF와 WHEN은 여기에 쓰지 않습니다.',
  },
  'sql-order-by': {
    explicacion: 'BY가 빠졌습니다. ORDER BY nombre라고 써야 합니다(4번째 줄).',
  },
  'sql-count-columna': {
    explicacion: 'COUNT(column)은 NULL을 건너뜁니다. Juan은 나이가 없으므로 3입니다.',
  },
  'sql-group-by': {
    explicacion:
      'GROUP BY는 도시마다 하나의 그룹을 만듭니다. Bogotá는 고객이 2명이라 내림차순 정렬에서 가장 앞에 옵니다.',
  },
  'sql-igual-null': {
    explicacion:
      '그 무엇도 NULL과 같지 않습니다(NULL끼리도 마찬가지). 비교 결과는 알 수 없음이 되어 행이 하나도 나오지 않습니다. WHERE edad IS NULL이라고 써야 합니다.',
  },
  'sql-avg': {
    explicacion:
      'AVG는 NULL을 무시합니다. (30 + 25 + 41) / 3 = 32입니다. 일부 엔진은 32.0으로 표시합니다.',
  },
  'sql-having': {
    explicacion: 'GROUP BY 다음에 집계 함수(COUNT)의 결과로 걸러내려면 HAVING을 사용합니다.',
  },
  'sql-coalesce': {
    explicacion:
      'COALESCE는 NULL이 아닌 첫 번째 값을 반환합니다. Juan의 나이는 NULL이므로 0이 됩니다.',
  },
  'sql-join-suma': {
    explicacion:
      'JOIN은 각 주문을 해당 고객과 짝지어 줍니다. Ana는 주문이 두 건(100 + 50)이고 합계가 가장 큽니다.',
  },
  'sql-left-join': {
    explicacion:
      'LEFT JOIN은 모든 고객을 유지합니다. Ana는 두 번(주문 두 건), Luis, Eva, Juan은 각각 한 번씩 나타나 5행입니다.',
  },
  'sql-in-subconsulta': {
    explicacion:
      '서브쿼리가 여러 행(1, 1, 3)을 반환하므로 IN이 필요합니다. =를 쓰면 대부분의 엔진은 값이 하나여야 하므로 오류를 냅니다.',
  },
  'sql-agregado-where': {
    explicacion:
      '집계 함수는 WHERE에서 사용할 수 없습니다(3번째 줄). 서브쿼리를 사용하세요: WHERE edad > (SELECT AVG(edad) FROM clientes).',
  },
  'sql-group-by-columna': {
    explicacion:
      'nombre는 GROUP BY에도 없고 집계 함수 안에도 없습니다(1번째 줄). PostgreSQL과 MySQL(기본값인 ONLY_FULL_GROUP_BY 사용 시)은 이를 거부합니다. SQLite는 허용하지만 고르는 이름은 임의입니다.',
  },
  'git-init': {
    explicacion: 'git init은 빈 저장소가 들어 있는 .git 폴더를 만듭니다.',
    pregunta: '현재 폴더에 새 저장소를 만드는 명령은 무엇인가요?',
  },
  'git-status': {
    explicacion:
      'git status는 스테이징되지 않은 변경, 스테이징된 변경, 새 파일 등 현재 상태를 요약해 보여 줍니다.',
    pregunta:
      '어떤 파일이 바뀌었고 어떤 파일이 커밋을 위해 스테이징되었는지 보여 주는 명령은 무엇인가요?',
  },
  'git-commit-m': {
    explicacion: '-m(또는 --message)은 편집기를 열지 않고 메시지를 지정합니다.',
    pregunta: '같은 줄에 메시지를 넣어 커밋하세요:',
  },
  'git-push': {
    explicacion: 'git push는 내 커밋을 원격으로 보냅니다. pull과 fetch는 반대로 내려받습니다.',
    pregunta: '내 커밋을 원격 브랜치에 올리는 명령은 무엇인가요?',
  },
  'git-switch-c': {
    explicacion:
      'git switch -c는 브랜치를 만들고 그 브랜치로 전환합니다. checkout을 쓸 때는 git checkout -b였습니다.',
    pregunta: '브랜치를 만들고 한 번에 전환하세요:',
  },
  'git-fetch': {
    explicacion: 'fetch는 내려받기만 합니다. pull은 fetch + merge(또는 rebase)입니다.',
    pregunta: '원격의 변경 사항을 내 브랜치에 합치지 않고 내려받는 명령은 무엇인가요?',
  },
  'git-restore': {
    explicacion:
      'git restore file은 파일을 스테이징된 버전이나 마지막 커밋 상태로 되돌립니다. reset --hard는 모든 작업을 버립니다.',
    pregunta: 'app.js에서 스테이징되지 않은 변경을 버리세요:',
  },
  'git-restore-staged': {
    explicacion:
      '--staged는 파일을 스테이징에서만 내립니다. 변경 내용은 작업 폴더에 그대로 남습니다.',
    pregunta: '변경 내용을 잃지 않고 app.js를 스테이징에서 내리세요:',
  },
  'git-stash': {
    explicacion: 'git stash는 변경을 따로 보관하고, git stash pop은 다시 꺼냅니다.',
    pregunta: '작업 중인 변경을 잠시 보관해 두고 브랜치를 바꾼 뒤 나중에 되찾으세요:',
  },
  'git-log-oneline': {
    explicacion:
      '--oneline은 각 커밋의 짧은 id와 제목을 보여 줍니다. -1은 마지막 커밋만 보여 줍니다.',
    pregunta: '커밋당 한 줄로 히스토리를 보세요:',
  },
  'git-reset-soft': {
    explicacion:
      '--soft는 브랜치를 커밋 하나 뒤로 옮기고 변경 사항은 스테이징된 상태로 둡니다. --hard는 변경을 삭제하고, revert는 또 다른 커밋을 만듭니다.',
    pregunta: '아직 게시하지 않은 마지막 커밋을 취소하되 변경 사항은 스테이징된 상태로 유지하세요:',
  },
  'git-revert': {
    explicacion:
      'revert는 반대 내용의 새 커밋을 만듭니다. 공유된 히스토리는 그대로이므로 아무도 작업을 잃지 않습니다.',
    pregunta: '이미 게시된 커밋을 히스토리를 다시 쓰지 않고 취소하세요:',
  },
  'git-resuelto': {
    explicacion:
      'git add는 해결된 버전을 스테이징합니다. 그다음 git commit(또는 git merge --continue)으로 merge를 마칩니다.',
    pregunta: 'merge 중 충돌이 난 파일을 수정한 뒤, 무엇이 그 파일을 해결됨으로 표시하나요?',
  },
  'git-amend': {
    explicacion: '--amend는 마지막 커밋을 교체합니다. 이미 공유한 커밋에는 사용하지 마세요.',
    pregunta: '아직 게시하지 않은 마지막 커밋의 메시지를 바꾸세요:',
  },
  'git-cherry-pick': {
    explicacion: 'cherry-pick은 해당 커밋의 변경 사항을 현재 브랜치에 새 커밋으로 적용합니다.',
    pregunta: '다른 브랜치의 커밋 하나만 현재 브랜치로 가져오세요:',
  },
  'git-diff-staged': {
    explicacion:
      '그냥 git diff는 작업 폴더와 스테이징된 변경을 비교합니다. --staged(또는 --cached)는 스테이징된 변경과 마지막 커밋을 비교합니다.',
    pregunta: '스테이징된 변경과 마지막 커밋 사이에서 무엇이 바뀌었는지 확인하세요:',
  },
};
