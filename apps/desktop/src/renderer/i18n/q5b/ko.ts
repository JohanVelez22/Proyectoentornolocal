import type { TextosQ5b } from './es';

/** Ronda Q5b (ko): Agregar un servicio, phpMyAdmin e IA › Local. Misma forma que `es.ts`. */
export const q5bKo: TextosQ5b = {
  agregar: {
    titulo: '서비스 추가',
    descripcion: '아직 설치하지 않은 서비스입니다. 버전을 고르고 설치를 누르세요.',
    otraVersion: '다른 버전이 필요하거나 버전을 바꾸시나요?',
    irVersiones: '버전으로 이동',
    todoInstalado: '사용할 수 있는 서비스를 모두 설치했습니다.',
    paraQue: {
      nginx: '사이트를 브라우저에 보여 줍니다. 권장 웹 서버입니다.',
      php: 'Laravel이나 WordPress처럼 PHP로 만든 프로젝트를 실행합니다.',
      apache: '또 다른 웹 서버로, 프로젝트가 .htaccess 파일을 쓸 때 유용합니다.',
      mysql: '프로젝트의 데이터를 저장합니다. PHP에서 가장 많이 쓰는 데이터베이스입니다.',
      mariadb: 'MySQL의 무료 대안으로, 거의 같은 프로젝트에 쓸 수 있습니다.',
      postgresql: 'Laravel, Django, Node에서 많이 쓰는 고급 데이터베이스입니다.',
      redis: '캐시, 세션, 작업 대기열을 위한 빠른 메모리입니다.',
      mongodb: 'JSON 같은 데이터를 저장하는 프로젝트를 위한 문서형 데이터베이스입니다.',
      mongosh: 'MongoDB를 조회하고 관리하는 터미널입니다.',
      mailpit: '프로젝트의 메일을 실제로 보내지 않고 받아 줍니다. 권장합니다.',
      smtp4dev: '프로젝트 메일용 테스트 받은편지함으로, 별도 창이 있습니다.',
      inbucket: '프로젝트 메일용 테스트 받은편지함으로, 브라우저에서 사용합니다.',
      papercut: '프로젝트 메일용 테스트 받은편지함으로, Windows용입니다.',
      ollama: '인터넷이나 계정 없이 내 컴퓨터에서 AI 모델을 실행합니다.',
      meilisearch: '프로젝트를 위한 빠른 검색 엔진입니다(예: Laravel Scout).',
      cloudflared: '프로젝트에 임시 공개 주소를 만들어 다른 사람에게 보여 줄 수 있습니다.',
      ngrok: 'ngrok 계정으로 같은 기능을 씁니다. 테스트나 공유용 공개 주소입니다.',
    },
  },
  pma: {
    abrir: 'phpMyAdmin 열기',
    encenderMotor: 'phpMyAdmin을 열려면 MySQL 또는 MariaDB를 켜세요.',
    sinProyectos: 'MySQL 또는 MariaDB 데이터베이스를 쓰는 프로젝트가 아직 없습니다.',
  },
  iaLocal: {
    cualUso: '무엇을 쓸까요?',
    cualUsoOllama: 'Ollama가 가장 간단합니다. 백그라운드에서 실행되며 처음 시작할 때 권장합니다.',
    cualUsoLmStudio: 'LM Studio는 자체 창이 있는 앱이며 Hugging Face의 GGUF 모델을 사용합니다.',
    motores: '로컬 AI 엔진',
    estados: { encendido: '켜짐', apagado: '꺼짐', noInstalado: '설치 안 됨' },
    irAOllama: 'AI › 로컬 › Ollama로 이동',
    irALmStudio: 'AI › 로컬 › LM Studio로 이동',
  },
};
