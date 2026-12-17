/** En qué se puede guardar una respuesta del Chat. Excel, solo si trae una tabla. */
export const FORMATOS_RESPUESTA_CHAT = ['docx', 'pdf', 'xlsx', 'html', 'md'] as const;
export type FormatoRespuestaChat = (typeof FORMATOS_RESPUESTA_CHAT)[number];
