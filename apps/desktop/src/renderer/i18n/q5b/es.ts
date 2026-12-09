/**
 * Textos de la ronda Q5b, en español (forma de referencia): «Agregar un servicio» en Servicios,
 * «Abrir phpMyAdmin» y las dos pestañas de IA › Local (Ollama y LM Studio). Cada idioma tiene su
 * archivo hermano con la misma forma; el diccionario de cada idioma lo incorpora en `q5b`.
 */
export const q5bEs = {
  agregar: {
    titulo: 'Agregar un servicio',
    descripcion: 'Aquí está lo que aún no tiene instalado. Elija una versión y pulse Instalar.',
    otraVersion: '¿Otra versión o cambiar la versión?',
    irVersiones: 'Ir a Versiones',
    todoInstalado: 'Ya tiene instalados todos los servicios disponibles.',
    paraQue: {
      nginx: 'Muestra sus sitios en el navegador. Es el servidor web recomendado.',
      php: 'Ejecuta los proyectos hechos en PHP, como Laravel o WordPress.',
      apache: 'Otro servidor web; útil si su proyecto usa archivos .htaccess.',
      mysql: 'Guarda los datos de sus proyectos; es la base de datos más usada con PHP.',
      mariadb: 'Alternativa libre a MySQL; sirve para casi todos los mismos proyectos.',
      postgresql: 'Base de datos avanzada, muy usada con Laravel, Django y Node.',
      redis: 'Memoria rápida para caché, sesiones y colas de trabajo.',
      mongodb: 'Base de datos de documentos, para proyectos que guardan datos tipo JSON.',
      mongosh: 'Terminal para consultar y administrar MongoDB.',
      mailpit: 'Recibe los correos de su proyecto sin enviarlos de verdad. Recomendado.',
      smtp4dev: 'Bandeja de pruebas para los correos de su proyecto, con ventana propia.',
      inbucket: 'Bandeja de pruebas para los correos de su proyecto, desde el navegador.',
      papercut: 'Bandeja de pruebas para los correos de su proyecto, para Windows.',
      ollama: 'Ejecuta modelos de IA en su equipo, sin internet ni cuenta.',
      meilisearch: 'Buscador rápido para su proyecto (por ejemplo, con Laravel Scout).',
      cloudflared:
        'Da a un proyecto una dirección pública temporal para enseñarlo a otras personas.',
      ngrok: 'Lo mismo con su cuenta de ngrok: dirección pública para probar o compartir.',
    },
  },
  pma: {
    abrir: 'Abrir phpMyAdmin',
    encenderMotor: 'Encienda MySQL o MariaDB para abrir phpMyAdmin.',
    sinProyectos: 'Ningún proyecto usa todavía una base de datos MySQL o MariaDB.',
  },
  iaLocal: {
    cualUso: '¿Cuál uso?',
    cualUsoOllama:
      'Ollama es lo más simple: trabaja en segundo plano y es lo recomendado para empezar.',
    cualUsoLmStudio:
      'LM Studio es una aplicación con su propia ventana y modelos GGUF de Hugging Face.',
    motores: 'Motor de IA local',
    estados: { encendido: 'Encendido', apagado: 'Apagado', noInstalado: 'Sin instalar' },
    irAOllama: 'Ir a IA › Local › Ollama',
    irALmStudio: 'Ir a IA › Local › LM Studio',
  },
};

export type TextosQ5b = typeof q5bEs;
