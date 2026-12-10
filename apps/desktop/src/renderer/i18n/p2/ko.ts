import type { TextosP2 } from './es';

/** Ronda del 11 de diciembre, P2 (ko). Misma forma que `es.ts`. */
export const p2Ko: TextosP2 = {
  motivos: {
    sinCambios: '저장할 변경 사항이 없습니다.',
  },
  agentes: {
    quitarRegistro: '등록 제거',
    estados: {
      huerfano:
        '이전 설치에서 WolfCore Dev가 아직 설정에 등록되어 있습니다. 사용하려면 설치하거나 등록을 제거하세요.',
      instalable: 'WolfCore Dev의 Node로 npm을 사용해 설치합니다.',
      winget: 'Windows 공식 설치 프로그램인 winget으로 설치합니다.',
      manual: '직접 설치해야 합니다. 방법은 안내서에 있습니다.',
      sinConectar: 'WolfCore Dev 도구를 사용하도록 연결하세요.',
      conectado: '연결됨: WolfCore Dev 도구를 사용합니다.',
    },
  },
  gestor: {
    compatibles:
      'SQL 데이터베이스는 Adminer로 엽니다(MySQL, MariaDB, PostgreSQL). 서비스의 phpMyAdmin은 MySQL과 MariaDB만 엽니다.',
    sinGestor:
      'MongoDB는 웹 관리 도구로 열 수 없습니다. Adminer와 phpMyAdmin은 SQL 데이터베이스만 다룹니다. mongosh나 MongoDB Compass를 사용하세요.',
    instalarAdminer: 'Adminer 설치',
    instalarPhp: 'PHP 설치',
    encenderPhp: 'PHP 시작',
    encenderMotor: (m: string) => `${m} 시작`,
    motivos: {
      faltaPhp: 'Adminer는 PHP로 동작합니다. 여기서 데이터베이스를 열려면 PHP를 설치하세요.',
      noInstalado:
        '여기서 데이터베이스를 열려면 Adminer를 설치하세요. 파일 하나이며 설정이 필요 없습니다.',
      phpApagado: 'Adminer는 PHP로 동작합니다. 데이터베이스를 열려면 PHP를 시작하세요.',
    },
  },
  ftp: {
    redLocalSi: '켜짐: FTP 서버가 실행 중인 동안 네트워크의 다른 기기가 연결할 수 있습니다.',
    redLocalNo: '꺼짐: 이 컴퓨터만 연결할 수 있습니다(127.0.0.1).',
    porProyecto: '각 프로젝트의 접근은 프로젝트에서 켭니다.',
  },
  carga: {
    cargando: '불러오는 중…',
    tarde: '평소보다 오래 걸리고 있습니다. 기다리거나 취소할 수 있습니다.',
  },
  disco: {
    ocupados: (u: string, p: number) => `${u} 사용 중 (${p}%)`,
  },
};
