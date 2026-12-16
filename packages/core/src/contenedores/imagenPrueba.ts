/**
 * Imagen del contenedor de prueba de cada motor (P3, asistente de Contenedores): la oficial de
 * «hola mundo», con el registro escrito entero para que no dependa de la configuración de búsqueda
 * del equipo. Módulo puro: también lo usa la ventana para enseñar la orden equivalente.
 */
export const IMAGEN_PRUEBA = {
  docker: 'docker.io/library/hello-world:latest',
  podman: 'quay.io/podman/hello:latest',
} as const satisfies Record<'docker' | 'podman', string>;
