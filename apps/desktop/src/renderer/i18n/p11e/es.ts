/**
 * Textos de la ronda de diseño del 15 dic (es, forma de referencia): el estado «bien hecho» en
 * esmeralda, los errores con ayuda y la descripción del Área de juego con sus siete lenguajes.
 * Cada idioma tiene su archivo hermano con la misma forma; el diccionario lo incorpora en `p11e`.
 * Las marcas `{x}` se rellenan con `rellenar`.
 */
export const p11eEs = {
  hecho: {
    configurado: 'Configurado',
    listo: 'Listo',
    guardado: 'Guardado',
    conectado: 'Conectado',
    pendiente: 'Pendiente',
    sinConfigurar: 'Sin configurar',
  },
  ayuda: {
    nota: 'No se envía nada: Zen-Pas se abre con la pregunta escrita para que usted la revise.',
    ocultado: 'Se ocultaron las claves y su nombre de usuario.',
    queHacer: 'Qué puede hacer',
  },
  juego: {
    descripcion:
      'Practique y pruebe PHP, JavaScript, Python, SQL, Go, Java y Bash con lo instalado en este equipo.',
  },
  inicio: {
    avisos: 'Avisos del equipo ({n})',
    avance: '{n} de {m} pasos listos',
    todoListo: 'Todo listo: {n} de {m} pasos',
    iaInvitacion: 'IA local (opcional): Zen-Pas puede responder desde su equipo, sin internet.',
  },
  servicios: {
    nadaPendiente: 'Nada pendiente de encender',
  },
  errores: {
    'herramientas.juego_archivo':
      'Ese archivo no se puede abrir ni guardar aquí (debe ser texto .php, .js, .py, .sql, .go, .java o .sh de hasta 256 KiB).',
  },
};
