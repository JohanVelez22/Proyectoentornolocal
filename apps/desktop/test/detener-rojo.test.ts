import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Los botones que detienen un servicio, un proceso o un contenedor se ven en rojo (type="error"),
 * sin relleno (ghost, o quaternary si es de solo icono), según docs/convencion-botones.md, igual que «Dejar de compartir» o
 * «Cancelar» de las pruebas: el usuario distingue de un vistazo la acción que apaga algo.
 */
const R = join(__dirname, '..', 'src', 'renderer');
const leer = (r: string): string => readFileSync(join(R, r), 'utf8');

/** El bloque `<NButton …>` (solo la etiqueta de apertura) que precede a `marca`. */
function aperturaAntes(src: string, marca: string): string {
  const i = src.indexOf(marca);
  expect(i, `no se encontró ${marca}`).toBeGreaterThan(0);
  const inicio = src.lastIndexOf('<NButton', i);
  return src.slice(inicio, src.indexOf('>', src.indexOf('@click', inicio)) + 1);
}

describe('Botón Detener en rojo en Servicios, Procesos y Contenedores', () => {
  it('Procesos: el Detener de la tabla es quaternary y rojo', () => {
    const b = aperturaAntes(leer('componentes/TablaProcesos.vue'), ':aria-label="t.detener"');
    expect(b).toContain('quaternary');
    expect(b).toContain('type="error"');
  });

  it('Servicios: «Detener todo» es ghost y rojo; «Iniciar todo» sigue en primario', () => {
    const src = leer('vistas/Servicios.vue');
    const detener = aperturaAntes(src, '@click="detenerTodo"');
    expect(detener).toContain('ghost');
    expect(detener).toContain('type="error"');
    expect(aperturaAntes(src, '@click="iniciarTodo"')).toContain('type="primary"');
  });

  it('Tarjeta de servicio: rojo encendido o arrancando; apagado, su color de encender', () => {
    const b = aperturaAntes(leer('componentes/TarjetaServicio.vue'), '@click="cambiar"');
    // P2: la tabla de estados decide; «detener» (encendido o arrancando) es rojo sin relleno.
    expect(b).toContain(`:type="vistaServicio.principal === 'detener' ? 'error' : 'primary'"`);
    // Encender y Apagar, los dos en contorno, como el resto de la tarjeta (17 dic).
    expect(b).toMatch(/\sghost\s/);
  });

  it('Contenedores: solo el botón Detener de la fila es rojo', () => {
    const b = aperturaAntes(leer('componentes/FilaContenedor.vue'), "emit('accion', b.clave)");
    expect(b).toContain('quaternary');
    expect(b).toContain(`:type="b.clave === 'detener' ? 'error' : 'default'"`);
  });

  it('Apagar la máquina de Podman y detener el inspector HTTP también van en rojo', () => {
    expect(
      aperturaAntes(leer('componentes/contenedores/PanelMaquinaPodman.vue'), "pedir = 'apagar'"),
    ).toContain('type="error"');
    expect(
      aperturaAntes(leer('componentes/herramientas/InspectorHttp.vue'), '@click="detener"'),
    ).toContain('type="error"');
  });
});
