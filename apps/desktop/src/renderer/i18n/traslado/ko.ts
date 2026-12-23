import type { FormasPlural } from '../../utilidades/plurales';
import type { TextosTraslado } from './es';

/** Cambio de versión de una base de datos (ko). Misma forma que `es.ts`. */
export const trasladoKo: TextosTraslado = {
  tipos: {
    tabla: '테이블',
    vista: '뷰',
    vista_materializada: '구체화된 뷰',
    secuencia: '시퀀스',
    indice: '인덱스',
    funcion: '함수',
    procedimiento: '프로시저',
    disparador: '트리거',
    evento: '이벤트',
    tipo: '타입',
    restriccion: '제약 조건',
    esquema: '스키마',
    extension: '확장',
  },
  objeto: '{tipo} {nombre}',
  objetoEnTabla: '{tipo} {nombre}({tabla})',
  separador: ', ',
  yMas: {
    one: '{lista} 외 {n}개',
    few: '{lista} 외 {n}개',
    many: '{lista} 외 {n}개',
    other: '{lista} 외 {n}개',
  } satisfies FormasPlural,
  conBase: '{base}: {texto}',
  avisos: {
    'traslado.recreados': {
      uno: '덤프가 다음 개체를 올바르게 가져오지 못했습니다({lista}). {origen}을(를) 기준으로 {destino}에 다시 만들었습니다. 따로 하실 일은 없습니다.',
      varios:
        '덤프가 다음 개체를 올바르게 가져오지 못했습니다({lista}). {origen}을(를) 기준으로 {destino}에 다시 만들었습니다. 따로 하실 일은 없습니다.',
    },
    'traslado.objeto_no_trasladado':
      '{objeto}을(를) 옮기지 못했습니다. 변경하지 않은 {origen}에 그대로 있습니다. 복구하려면 그곳에서 {sql}을(를) 실행한 다음 그 결과를 {destino}의 이 데이터베이스에서 실행하십시오.',
    'traslado.usuario_no_copiado':
      '사용자 {usuario}을(를) {destino}(으)로 복사하지 못했습니다. 그곳에서 같은 암호로 만들고 권한을 부여하십시오: {sql}',
    'traslado.definidores_sin_cuenta': {
      uno: '{lista} 계정 이름으로 정의된 뷰, 루틴, 트리거 또는 이벤트가 있지만 이 계정은 {destino}에 없습니다. 사용할 때 실패합니다. 그곳에 계정을 만들거나 다른 DEFINER로 해당 개체를 다시 만드십시오.',
      varios:
        '{lista} 계정 이름으로 정의된 뷰, 루틴, 트리거 또는 이벤트가 있지만 이 계정은 {destino}에 없습니다. 사용할 때 실패합니다. 그곳에 계정을 만들거나 다른 DEFINER로 해당 개체를 다시 만드십시오.',
    },
    'traslado.pg_objetos_no_trasladados': {
      uno: '옮겨지지 않은 항목: {lista}. 변경하지 않은 {origen}에 그대로 있습니다. 복구하려면 그곳에서 데이터베이스를 백업하여 {destino}에 복원하거나, 빠진 항목을 직접 만드십시오.',
      varios:
        '옮겨지지 않은 항목: {lista}. 변경하지 않은 {origen}에 그대로 있습니다. 복구하려면 그곳에서 데이터베이스를 백업하여 {destino}에 복원하거나, 빠진 항목을 직접 만드십시오.',
    },
    'traslado.pg_dueno_no_copiado':
      '데이터베이스 소유자인 사용자 {usuario}을(를) {destino}(으)로 복사하지 못했습니다. 이 사용자를 쓰는 프로젝트는 접속할 수 없습니다. 그곳에서 같은 암호로 만들고 데이터베이스를 돌려주십시오: {sql} 그런 다음 데이터베이스 안에서: {sqlEnBase}',
    'traslado.pg_roles_sin_copiar': {
      uno: '이 데이터베이스는 사용자 {lista}도 사용했지만 {destino}에는 없습니다. 각 데이터베이스의 소유자만 복사됩니다. 다시 접속할 수 있게 하려면 그곳에서 해당 암호로 만들고({sql}) GRANT로 권한을 다시 부여하십시오.',
      varios:
        '이 데이터베이스는 사용자 {lista}도 사용했지만 {destino}에는 없습니다. 각 데이터베이스의 소유자만 복사됩니다. 다시 접속할 수 있게 하려면 그곳에서 해당 암호로 만들고({sql}) GRANT로 권한을 다시 부여하십시오.',
    },
    'traslado.sin_comprobar':
      '데이터베이스가 빠짐없이 도착했는지 확인하지 못했고 사용자를 {destino}(으)로 복사하지도 못했습니다. MySQL과 MariaDB에서는 루틴, 트리거, 이벤트도 복사되지 않았습니다. 변경하지 않은 {origen}에 그대로 있습니다. 테이블, 뷰, 루틴을 변경하지 않은 {origen}의 것과 비교하고, 프로젝트가 쓰는 사용자를 {destino}에 만드십시오.',
    'traslado.con_definer':
      'DEFINER가 지정된 뷰, 루틴 또는 트리거가 있으며 사용자는 {destino}(으)로 복사되지 않습니다. 그곳에 사용자를 만들거나 DEFINER를 변경하십시오.',
    'traslado.proyecto_en_origen':
      '프로젝트 {proyecto}은(는) 변경하지 않은 {origen}(포트 {puertoOrigen})에 여전히 연결되어 있습니다. {destino}을(를) 사용하게 하려면 해당 {archivo}에서 데이터베이스 포트를 {puertoDestino}(으)로 바꾸십시오. 데이터베이스 이름, 사용자, 암호는 그대로입니다.',
  },
  env: {
    titulo: '이전 인스턴스를 계속 사용하는 프로젝트',
    ayuda:
      '데이터베이스는 {destino}(으)로 올바르게 복사되었지만 설정은 아직 변경하지 않은 {origen}을(를) 가리킵니다. 여기에서 새 인스턴스를 가리키도록 바꿀 수 있습니다. 쓰기 전에 무엇이 바뀌는지 보여 드립니다.',
    detalle: '데이터베이스 {base} · 포트 {puertoOrigen} → {puertoDestino}',
    apuntar: '{destino}(으)로 연결',
    leyendo: '프로젝트의 .env를 읽는 중…',
    escribiendo: '.env를 쓰는 중…',
    archivo: '변경되는 파일:',
    linea: '{n}번째 줄',
    antes: '변경 전',
    despues: '변경 후',
    nota: '이 줄들만 바뀌며 파일의 나머지는 그대로 유지됩니다. 쓰기 전에 현재 .env의 사본을 WolfCore Dev 데이터 폴더에 저장합니다.',
    confirmar: '변경 내용 쓰기',
    hecho: {
      one: '{proyecto}이(가) 이제 {destino}을(를) 가리킵니다. .env에서 {n}줄을 변경했습니다.',
      few: '{proyecto}이(가) 이제 {destino}을(를) 가리킵니다. .env에서 {n}줄을 변경했습니다.',
      many: '{proyecto}이(가) 이제 {destino}을(를) 가리킵니다. .env에서 {n}줄을 변경했습니다.',
      other: '{proyecto}이(가) 이제 {destino}을(를) 가리킵니다. .env에서 {n}줄을 변경했습니다.',
    } satisfies FormasPlural,
    copiaGuardada: '이전 .env의 사본을 저장했습니다.',
    cacheLaravel:
      '이 프로젝트에는 Laravel 설정이 캐시되어 있습니다(bootstrap/cache/config.php). 프로젝트 폴더에서 이 명령을 실행하기 전에는 변경 내용이 적용되지 않습니다. WolfCore Dev가 대신 실행하지는 않습니다.',
    falloTitulo: '.env를 변경하지 못했습니다',
    falloQueHacer:
      '파일은 수정되지 않았습니다. 다시 시도하거나 프로젝트의 .env에서 포트를 직접 변경하십시오.',
    herramienta: '데이터베이스 버전 변경',
    manualTitulo: '이 항목은 직접 변경해야 합니다',
    manualPasos:
      '{destino}을(를) 사용하게 하려면 {archivo}을(를) 열고 데이터베이스 포트를 {puertoDestino}(으)로 설정하십시오(예: {ejemplo}). 데이터베이스 이름, 사용자, 암호는 그대로입니다.',
    motivos: {
      no_confiado:
        '프로젝트가 신뢰할 수 있는 것으로 표시되어 있지 않아 WolfCore Dev가 파일을 수정하지 않습니다. 여기에서 변경하려면 이 프로젝트를 신뢰하도록 설정하거나 직접 변경하십시오.',
      wp_config:
        '이 프로젝트는 연결 정보를 wp-config.php에 보관하며, WolfCore Dev는 이 파일을 수정하지 않습니다.',
      sin_env: '이 프로젝트에는 .env 파일이 없습니다.',
      env_local:
        '데이터베이스 서버가 .env보다 우선하는 .env.local에 지정되어 있습니다. WolfCore Dev는 그 파일을 수정하지 않습니다.',
      no_normal:
        '이 프로젝트의 .env는 링크이거나 프로젝트 폴더 밖에 있으며, WolfCore Dev는 링크를 통해 쓰지 않습니다.',
      no_legible: '.env가 너무 크거나 안전하게 편집할 수 없는 인코딩입니다.',
      sin_puerto:
        '.env에 데이터베이스 포트가 지정되어 있지 않아(데이터베이스 엔진의 기본값 사용) 변경할 줄이 없습니다.',
      valor_distinto:
        '.env에 지정된 포트가 {origen}의 포트({puertoOrigen})가 아닙니다. 이미 변경하셨을 수 있습니다.',
    },
  },
};
