import type { TextosP11b } from './es';

/** P11b (pt). Misma forma que `es.ts`. */
export const p11bPt: TextosP11b = {
  servicios: {
    titulo: 'Serviços',
    ayuda: 'Programas que ficam em execução: servidor web, PHP, bancos de dados e e-mail.',
    enMarcha: (n: number, total: number) => `Em execução: ${n} de ${total}`,
    conError: (n: number) => `Com problemas: ${n}`,
    conErrorAyuda:
      'Cada cartão com problema diz o que está acontecendo e traz o botão para resolver ou tentar de novo.',
  },
  lenguajes: {
    titulo: 'Linguagens e ferramentas',
    ayuda:
      'Não são ligadas nem paradas: ficam prontas ao instalar e seus projetos as usam sozinhos.',
    contador: (n: number) => `Instaladas: ${n}`,
    vacioTitulo: 'Ainda não há linguagens instaladas',
    vacioTexto:
      'Se o seu projeto usa Node.js, Python, Go ou outra linguagem, instale-a em «Não instalados».',
    listo: 'Pronto para usar',
    versionActiva: 'Versão ativa',
    versionActivaAyuda: 'É a que os projetos novos usam.',
    instaladas: (n: number) => `Versões instaladas: ${n}`,
    cambiar: 'Mudar versão',
    errorCarga: 'Não foi possível ler quais linguagens e ferramentas estão instaladas.',
    enSistema: 'Instalado no sistema',
    versionSistema: 'Versão do sistema',
    versionDesconocida: 'versão desconhecida',
    ruta: 'Caminho',
    instalarGestionada: 'Instalar versão gerenciada',
    notaSistema:
      'O WolfCore Dev o detecta, mas não o instala nem o altera. Uma versão gerenciada convive com a do sistema.',
  },
  sinInstalar: {
    titulo: 'Não instalados',
    ayuda: 'O que você pode adicionar quando precisar. «Instalar» leva à escolha da versão.',
    contador: (n: number) => `Disponíveis: ${n}`,
    lenguajes: 'Linguagens e ferramentas',
    instalando: (porcentaje: number) => `Instalando… ${porcentaje}%`,
    fallo: 'A instalação não terminou.',
    dialogo: (nombre: string) => `Instalar ${nombre}`,
    paraQue: {
      node: 'Executa projetos de JavaScript: Vite, React, Vue, Next e suas ferramentas.',
      python: 'Executa projetos de Python, como Django, Flask ou FastAPI.',
      java: 'Executa projetos de Java, como Spring Boot. Maven e Gradle precisam dele.',
      dotnet: 'Executa e compila projetos de .NET, como ASP.NET Core.',
      go: 'Compila e executa projetos escritos em Go.',
      rust: 'Compila projetos de Rust com cargo e rustup.',
      bun: 'Alternativa rápida ao Node.js para executar e instalar pacotes de JavaScript.',
      deno: 'Executa JavaScript e TypeScript sem configuração prévia.',
      zig: 'Compila projetos de Zig; também serve como compilador de C.',
      kotlin: 'Compila projetos de Kotlin. Precisa de Java.',
      dart: 'Executa e compila projetos de Dart.',
      ruby: 'Executa projetos de Ruby, como Rails ou Jekyll.',
      maven: 'Constrói projetos de Java que trazem um arquivo pom.xml.',
      gradle: 'Constrói projetos de Java e Kotlin que usam Gradle.',
      composer:
        'Instala os pacotes de PHP de que seus projetos precisam (Laravel, Symfony…). Precisa de PHP.',
    },
  },
};
