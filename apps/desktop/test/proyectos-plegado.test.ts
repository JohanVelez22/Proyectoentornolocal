import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  abiertaActual,
  ALTO_TARJETA_PLEGADA,
  alSalirDeProyectos,
  alternarAbierta,
  alternarTarjeta,
  marcarUsada,
  CLAVE_ABIERTA,
  guardarAbierta,
  leerAbierta,
} from '../src/renderer/utilidades/proyectosPlegado';

// F7 (idea 5, I14 de la auditoría): tarjeta plegada de 72 px con detalle desplegable, fila
// «Compartir» y una sola acción principal. Solo estilo y disposición: el comportamiento de cada
// sección no cambia.
const RENDERER = path.join(__dirname, '..', 'src', 'renderer');
const fuente = (...p: string[]): string => readFileSync(path.join(RENDERER, ...p), 'utf8');

function almacenFalso(inicial: Record<string, string> = {}) {
  const datos = { ...inicial };
  return {
    datos,
    getItem: (k: string) => datos[k] ?? null,
    setItem: (k: string, v: string) => void (datos[k] = v),
    removeItem: (k: string) => void delete datos[k],
  };
}

describe('qué tarjeta está abierta', () => {
  it('alternar: abre la pedida, cierra la misma y cambia de una a otra', () => {
    expect(alternarAbierta(null, 'a')).toBe('a');
    expect(alternarAbierta('a', 'a')).toBeNull();
    expect(alternarAbierta('a', 'b')).toBe('b');
  });

  it('se recuerda la abierta entre sesiones', () => {
    const al = almacenFalso();
    guardarAbierta(al, 'sitio-1');
    expect(al.datos[CLAVE_ABIERTA]).toBe('sitio-1');
    expect(leerAbierta(al)).toBe('sitio-1');
    guardarAbierta(al, null);
    expect(leerAbierta(al)).toBeNull();
  });

  it('un almacén roto, ausente o con basura no rompe nada', () => {
    expect(leerAbierta(undefined)).toBeNull();
    expect(leerAbierta(almacenFalso({ [CLAVE_ABIERTA]: '../../x\n<script>' }))).toBeNull();
    expect(leerAbierta(almacenFalso({ [CLAVE_ABIERTA]: 'a'.repeat(200) }))).toBeNull();
    const roto = {
      getItem: () => {
        throw new Error('sin acceso');
      },
      setItem: () => {
        throw new Error('sin acceso');
      },
      removeItem: () => {
        throw new Error('sin acceso');
      },
    };
    expect(leerAbierta(roto)).toBeNull();
    expect(() => guardarAbierta(roto, 'x')).not.toThrow();
  });
});

describe('tarjeta de proyecto plegada', () => {
  const tarjeta = fuente('componentes', 'TarjetaProyecto.vue');

  it('el alto plegado es de 72 px y el estilo lo usa', () => {
    expect(ALTO_TARJETA_PLEGADA).toBe(72);
    expect(tarjeta).toContain('min-height: var(--wc-alto-tarjeta-plegada)');
    // Con content-box el padding se sumaría al alto (96 px medidos): la fila mide 72 px en total.
    expect(tarjeta).toContain('.principal {\n  box-sizing: border-box;');
    expect(fuente('estilos.css')).toContain('--wc-alto-tarjeta-plegada: 72px');
  });

  it('un botón «Detalles» con aria-expanded y aria-controls despliega el detalle', () => {
    expect(tarjeta).toContain(':aria-expanded="abierta"');
    expect(tarjeta).toContain(':aria-controls="idDetalle"');
    expect(tarjeta).toContain('tarjetaProyecto.detalles');
    // El detalle solo existe (y solo carga sus datos) con la tarjeta abierta.
    expect(tarjeta).toMatch(/<div v-if="abierta"[^>]*:id="idDetalle"/);
  });

  it('en la cabecera van en fila Abrir, Carpeta, Base de datos, Editor y Terminal (17-dic)', () => {
    const principal = tarjeta.slice(
      tarjeta.indexOf('class="acciones"'),
      tarjeta.indexOf('<div v-if="abierta"'),
    );
    expect(principal).toContain('abrirSitio');
    expect(principal).toContain('abrirCarpeta');
    expect(principal).toContain('abrirTerminal');
    expect(principal).toContain('abrirBaseDatos');
    expect(principal).toContain('abrirEditor');
    const detalle = tarjeta.slice(tarjeta.indexOf('<div v-if="abierta"'));
    expect(detalle).not.toContain('abrirBaseDatos()');
    expect(detalle).not.toContain('abrirEditor()');
  });

  it('Túnel, Red local y FTP van juntos en una fila «Compartir»', () => {
    const fila = tarjeta.slice(
      tarjeta.indexOf('class="compartir"'),
      tarjeta.indexOf('</section>', tarjeta.indexOf('class="compartir"')),
    );
    expect(fila).toContain('<InterruptorTunel');
    expect(fila).toContain('<InterruptorLan');
    expect(fila).toContain('<SeccionFtpSitio');
    expect(fila).toContain('tarjetaProyecto.compartir');
  });

  it('cada botón de icono tiene nombre accesible y ayuda (BotonIcono ya la exige)', () => {
    expect(fuente('componentes', 'BotonIcono.vue')).toMatch(/aria-label|etiqueta/);
  });
});

describe('Proyectos: una sola acción principal', () => {
  const vista = fuente('vistas', 'Proyectos.vue');
  it('«Nuevo proyecto» es la principal por su color, en contorno como Agregar e Importar', () => {
    const barra = vista.slice(vista.indexOf('acciones-barra"'), vista.indexOf('<AvisoHosts'));
    const nuevo = barra.slice(
      barra.indexOf('creandoProyecto = true') - 200,
      barra.indexOf('creandoProyecto = true') + 20,
    );
    expect(nuevo).toContain('type="primary"');
    // Todos en contorno (17 dic): se distinguen por el color de su acción.
    const botones = barra.match(/<NButton[^>]*>/g) ?? [];
    expect(botones.filter((b) => !/\bghost\b/.test(b))).toHaveLength(0);
    const agregar = barra.slice(
      barra.indexOf('@click="nuevo"') - 120,
      barra.indexOf('@click="nuevo"'),
    );
    expect(agregar).toContain('ghost');
  });
});

describe('tarjeta abierta al volver a Proyectos (23-dic)', () => {
  it('abierta y sin usar: al salir se pliega', () => {
    alternarTarjeta('demo');
    expect(abiertaActual.value).toBe('demo');
    alSalirDeProyectos();
    expect(abiertaActual.value).toBeNull();
  });

  it('abierta y usada (p. ej. para ir a su base): sigue abierta, y la siguiente visita empieza de cero', () => {
    alternarTarjeta('demo');
    marcarUsada('demo');
    alSalirDeProyectos();
    expect(abiertaActual.value).toBe('demo');
    // Vuelve, no hace nada y se va otra vez: ahora sí se pliega.
    alSalirDeProyectos();
    expect(abiertaActual.value).toBeNull();
  });

  it('usar otra tarjeta (plegada) no cuenta para la abierta', () => {
    alternarTarjeta('demo');
    marcarUsada('otra');
    alSalirDeProyectos();
    expect(abiertaActual.value).toBeNull();
  });

  it('la tarjeta lo marca con cualquier control salvo «Detalles», y la vista avisa al salir', () => {
    const tarjeta = readFileSync(
      path.join(__dirname, '..', 'src', 'renderer', 'componentes', 'TarjetaProyecto.vue'),
      'utf8',
    );
    expect(tarjeta).toContain('@click.capture="usoTarjeta"');
    expect(tarjeta).toContain("el.closest('.detalles')");
    const vista = readFileSync(
      path.join(__dirname, '..', 'src', 'renderer', 'vistas', 'Proyectos.vue'),
      'utf8',
    );
    expect(vista).toContain('onBeforeUnmount(alSalirDeProyectos)');
  });
});
