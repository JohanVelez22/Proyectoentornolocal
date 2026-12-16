/**
 * Textos de P11b (es, forma de referencia): la pantalla Servicios en tres grupos (servicios,
 * lenguajes y herramientas instalados, y lo que falta por instalar), con contadores y estados
 * vacíos. Cada idioma tiene su archivo hermano con la misma forma; el diccionario lo incorpora
 * en `p11b`.
 */
export const p11bEs = {
  servicios: {
    titulo: 'Servicios',
    ayuda: 'Programas que quedan en marcha: servidor web, PHP, bases de datos y correo.',
    enMarcha: (n: number, total: number) => `En marcha: ${n} de ${total}`,
    conError: (n: number) => `Con problemas: ${n}`,
    conErrorAyuda:
      'Cada tarjeta con problema dice qué pasa y trae el botón para resolverlo o reintentar.',
  },
  lenguajes: {
    titulo: 'Lenguajes y herramientas',
    ayuda:
      'No se encienden ni se detienen: quedan listos al instalarlos y sus proyectos los usan solos.',
    contador: (n: number) => `Instalados: ${n}`,
    vacioTitulo: 'Todavía no hay lenguajes instalados',
    vacioTexto:
      'Si su proyecto usa Node.js, Python, Go u otro lenguaje, instálelo desde «Sin instalar».',
    listo: 'Listo para usar',
    versionActiva: 'Versión activa',
    versionActivaAyuda: 'Es la que usan los proyectos nuevos.',
    instaladas: (n: number) => `Versiones instaladas: ${n}`,
    cambiar: 'Cambiar versión',
    errorCarga: 'No se pudo leer qué lenguajes y herramientas hay instalados.',
    enSistema: 'Instalado en el sistema',
    versionSistema: 'Versión del sistema',
    versionDesconocida: 'versión desconocida',
    ruta: 'Ruta',
    instalarGestionada: 'Instalar versión gestionada',
    notaSistema:
      'WolfCore Dev lo detecta, pero no lo instala ni lo cambia. Una versión gestionada convive con la del sistema.',
  },
  sinInstalar: {
    titulo: 'Sin instalar',
    ayuda: 'Lo que puede añadir cuando lo necesite. «Instalar» le lleva a elegir la versión.',
    contador: (n: number) => `Disponibles: ${n}`,
    lenguajes: 'Lenguajes y herramientas',
    instalando: (porcentaje: number) => `Instalando… ${porcentaje} %`,
    fallo: 'La instalación no terminó.',
    dialogo: (nombre: string) => `Instalar ${nombre}`,
    paraQue: {
      node: 'Ejecuta proyectos de JavaScript: Vite, React, Vue, Next y sus herramientas.',
      python: 'Ejecuta proyectos de Python, como Django, Flask o FastAPI.',
      java: 'Ejecuta proyectos de Java, como Spring Boot. Maven y Gradle lo necesitan.',
      dotnet: 'Ejecuta y compila proyectos de .NET, como ASP.NET Core.',
      go: 'Compila y ejecuta proyectos escritos en Go.',
      rust: 'Compila proyectos de Rust con cargo y rustup.',
      bun: 'Alternativa rápida a Node.js para ejecutar e instalar paquetes de JavaScript.',
      deno: 'Ejecuta JavaScript y TypeScript sin configuración previa.',
      zig: 'Compila proyectos de Zig; también sirve como compilador de C.',
      kotlin: 'Compila proyectos de Kotlin. Necesita Java.',
      dart: 'Ejecuta y compila proyectos de Dart.',
      ruby: 'Ejecuta proyectos de Ruby, como Rails o Jekyll.',
      maven: 'Construye proyectos de Java que traen un archivo pom.xml.',
      gradle: 'Construye proyectos de Java y Kotlin que usan Gradle.',
      composer:
        'Instala los paquetes de PHP que necesitan sus proyectos (Laravel, Symfony…). Necesita PHP.',
    },
  },
};

export type TextosP11b = typeof p11bEs;
