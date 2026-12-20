import type { MotorContenedores } from '@pel/core';

/** Imagen oficial de cada lenguaje; el resto, una consola mínima de Linux. */
const IMAGENES = {
  php: 'docker.io/library/php:8.4-cli-alpine',
  node: 'docker.io/library/node:lts-alpine',
  python: 'docker.io/library/python:3-alpine',
  otro: 'docker.io/library/alpine:3',
} as const;
const TIPO: Record<string, keyof typeof IMAGENES> = {
  laravel: 'php',
  codeigniter3: 'php',
  codeigniter4: 'php',
  wordpress: 'php',
  personalizado: 'php',
  fastapi: 'python',
  node: 'node',
};
export const imagenAislada = (tipo: string): string => IMAGENES[TIPO[tipo] ?? 'otro'];

/** Entre comillas simples de sh: nada del nombre de la carpeta se interpreta. */
const comillas = (v: string): string => `'${v.replaceAll("'", "'\\''")}'`;

/**
 * Consola desechable para mirar o probar un proyecto en Linux y macOS, donde no hay Windows Sandbox:
 * carpeta en solo lectura, sin red, sin privilegios, con memoria y procesos limitados, y se borra
 * al salir. Con Docker entra con el usuario de la persona (sin capacidades, el administrador del
 * contenedor no podría leer sus archivos); Podman ya lo hace solo.
 */
export function ordenAislada(motor: MotorContenedores, carpeta: string, tipo: string): string {
  // `--mount` separa con comas y `-v` con dos puntos: se usa el que la ruta permita.
  const montaje = carpeta.includes(',')
    ? `-v ${comillas(`${carpeta}:/proyecto:ro`)}`
    : `--mount ${comillas(`type=bind,src=${carpeta},dst=/proyecto,readonly`)}`;
  return [
    `${motor} run --rm -it --network none --cap-drop ALL`,
    '--security-opt no-new-privileges',
    motor === 'podman' ? '--security-opt label=disable' : '--user "$(id -u):$(id -g)"',
    '--memory 1g --pids-limit 256',
    montaje,
    `-w /proyecto ${imagenAislada(tipo)} sh`,
  ].join(' ');
}
