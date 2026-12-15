import type { TextosP11b } from './es';

/** P11b (ko). Misma forma que `es.ts`. */
export const p11bKo: TextosP11b = {
  servicios: {
    titulo: '서비스',
    ayuda: '계속 실행되는 프로그램: 웹 서버, PHP, 데이터베이스, 메일.',
    enMarcha: (n: number, total: number) => `실행 중: ${total}개 중 ${n}개`,
    conError: (n: number) => `문제 있음: ${n}`,
    conErrorAyuda:
      '문제가 있는 카드마다 무슨 일인지 알려 주고 해결하거나 다시 시도하는 버튼이 있습니다.',
  },
  lenguajes: {
    titulo: '언어 및 도구',
    ayuda: '켜거나 끌 필요가 없습니다. 설치하면 바로 준비되고 프로젝트가 알아서 사용합니다.',
    contador: (n: number) => `설치됨: ${n}`,
    vacioTitulo: '아직 설치된 언어가 없습니다',
    vacioTexto:
      '프로젝트가 Node.js, Python, Go 또는 다른 언어를 사용한다면 «설치되지 않음»에서 설치하세요.',
    listo: '사용 준비 완료',
    versionActiva: '활성 버전',
    versionActivaAyuda: '새 프로젝트가 사용하는 버전입니다.',
    instaladas: (n: number) => `설치된 버전: ${n}`,
    cambiar: '버전 변경',
    errorCarga: '어떤 언어와 도구가 설치되어 있는지 읽을 수 없습니다.',
    enSistema: '시스템에 설치됨',
    versionSistema: '시스템 버전',
    versionDesconocida: '버전을 알 수 없음',
    ruta: '경로',
    instalarGestionada: '관리형 버전 설치',
    notaSistema:
      'WolfCore Dev는 감지만 하며 설치하거나 변경하지 않습니다. 관리형 버전은 시스템 버전과 함께 사용됩니다.',
  },
  sinInstalar: {
    titulo: '설치되지 않음',
    ayuda: '필요할 때 추가할 수 있는 항목입니다. «설치»를 누르면 버전 선택으로 이동합니다.',
    contador: (n: number) => `사용 가능: ${n}`,
    lenguajes: '언어 및 도구',
    instalando: (porcentaje: number) => `설치 중… ${porcentaje}%`,
    fallo: '설치가 완료되지 않았습니다.',
    dialogo: (nombre: string) => `${nombre} 설치`,
    paraQue: {
      node: 'JavaScript 프로젝트를 실행합니다: Vite, React, Vue, Next와 관련 도구.',
      python: 'Django, Flask, FastAPI 같은 Python 프로젝트를 실행합니다.',
      java: 'Spring Boot 같은 Java 프로젝트를 실행합니다. Maven과 Gradle에 필요합니다.',
      dotnet: 'ASP.NET Core 같은 .NET 프로젝트를 실행하고 빌드합니다.',
      go: 'Go로 작성된 프로젝트를 빌드하고 실행합니다.',
      rust: 'cargo와 rustup으로 Rust 프로젝트를 빌드합니다.',
      bun: 'JavaScript 패키지를 실행하고 설치하는 Node.js의 빠른 대안입니다.',
      deno: '설정 없이 JavaScript와 TypeScript를 실행합니다.',
      zig: 'Zig 프로젝트를 빌드합니다. C 컴파일러로도 쓸 수 있습니다.',
      kotlin: 'Kotlin 프로젝트를 빌드합니다. Java가 필요합니다.',
      dart: 'Dart 프로젝트를 실행하고 빌드합니다.',
      ruby: 'Rails나 Jekyll 같은 Ruby 프로젝트를 실행합니다.',
      maven: 'pom.xml 파일이 있는 Java 프로젝트를 빌드합니다.',
      gradle: 'Gradle을 사용하는 Java 및 Kotlin 프로젝트를 빌드합니다.',
      composer: '프로젝트에 필요한 PHP 패키지(Laravel, Symfony 등)를 설치합니다. PHP가 필요합니다.',
    },
  },
};
