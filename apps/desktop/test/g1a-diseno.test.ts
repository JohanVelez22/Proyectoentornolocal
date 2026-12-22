import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { diccionarios } from '../src/renderer/i18n';

const fuente = (...r: string[]): string =>
  readFileSync(join(__dirname, '..', 'src', 'renderer', ...r), 'utf8');

describe('diseño y uso (G1a)', () => {
  it('T3: el marcador por defecto de Naive se anula y los campos llevan un ejemplo propio', () => {
    const app = fuente('App.vue');
    expect(app).toMatch(/Input:\s*\{\s*\.\.\.base\.Input,\s*placeholder:\s*''/);
    expect(app).toMatch(/InputNumber:\s*\{\s*\.\.\.base\.InputNumber,\s*placeholder:\s*''/);
    expect(app).toMatch(
      /Select:\s*\{\s*\.\.\.base\.Select,\s*placeholder:\s*textos\.acciones\.elegirOpcion/,
    );
    for (const f of [
      ['componentes', 'DialogoProveedorSmtp.vue'],
      ['componentes', 'DialogoProveedorIa.vue'],
      ['componentes', 'DialogoCombo.vue'],
    ]) {
      expect(fuente(...f), f.join('/')).toContain('conEj(');
    }
  });

  it('P1: «Liberar memoria» solo con el icono de RAM y tooltip también con Tab; «Liberar disco» al lado', () => {
    const memoria = fuente('componentes', 'BotonMemoria.vue');
    expect(memoria).toContain('<NTooltip trigger="manual"');
    // Ratón y teclado (Tab) con el mismo composable: un clic no lo deja fijo.
    expect(memoria).toContain('useAyudaBoton()');
    expect(memoria).toContain('v-on="eventosAyuda"');
    expect(memoria).toContain('textos.barra.memoriaAyuda');
    // Esc cierra el menú esté donde esté el foco y el foco vuelve al botón.
    expect(memoria).toContain("document.addEventListener('keydown', alTeclaEscape)");
    expect(memoria).toContain('t.subtitulos[n]');
    const disco = fuente('componentes', 'BotonDisco.vue');
    // G2a: el disco abre un desplegable como el de la memoria (ya no solo navega).
    expect(disco).toContain('<NPopover');
    expect(disco).toContain('<NTooltip trigger="manual"');
    expect(disco).toContain('IconoDisco');
    const marco = fuente('componentes', 'Marco.vue');
    expect(marco.indexOf('<BotonMemoria />')).toBeLessThan(marco.indexOf('<BotonDisco />'));
    expect(marco.indexOf('<BotonDisco />')).toBeLessThan(marco.indexOf('<CampanaAvisos'));
    for (const f of ['IconoRam.vue', 'IconoDisco.vue']) {
      const svg = fuente('componentes', 'iconos', f);
      expect(svg, f).toContain('stroke="currentColor"');
      expect(svg, f).toContain('aria-hidden="true"');
    }
  });

  it('P2: atrás y adelante junto al título, con Alt+←/→ y los botones del ratón, sobre el historial del router', () => {
    const marco = fuente('componentes', 'Marco.vue');
    expect(marco).toContain('textos.barra.atras');
    expect(marco).toContain('textos.barra.adelante');
    expect(marco).toContain('router.back()');
    expect(marco).toContain('router.forward()');
    expect(marco).toContain("window.addEventListener('mouseup', alBotonRaton)");
    expect(marco).toContain('estadoHistorial(window.history.state)');
    expect(marco.indexOf('navegacion-historial')).toBeLessThan(marco.indexOf('<h1>'));
    // Cambiar de pantalla cierra los diálogos abiertos (QA G9).
    expect(marco).toContain('dialog.destroyAll()');
  });

  it('S3/S4: la tarjeta de servicio no enseña el PID, junta los puertos con «y» y lee el error sin desplegar', () => {
    const v = fuente('componentes', 'TarjetaServicio.vue');
    expect(v).not.toContain('t.pid');
    expect(v).toContain('t.estadoConProceso(');
    expect(v).toContain("new Intl.ListFormat(localeIntl.value, { type: 'conjunction' })");
    expect(v).toContain('class="error-linea"');
    expect(diccionarios.es.servicios.estadoConProceso('Encendido', 4080)).toBe(
      'Encendido (proceso 4080)',
    );
  });

  it('T7: los callejones sin salida llevan un botón «Ir a…» al sitio donde se resuelven', () => {
    expect(fuente('vistas', 'Php.vue')).toContain(
      "name: 'servicios.versiones', params: { servicio: 'php' }",
    );
    expect(fuente('componentes', 'TarjetaHerramienta.vue')).toContain(
      'tx.acciones.irA(tx.versiones.pestana)',
    );
    expect(fuente('componentes', 'PestanaCombos.vue')).toContain("destinoIa('nube')");
    // Certificados se activa en su propia pantalla: el aviso de lo que falta trae el botón.
    expect(fuente('vistas', 'Certificados.vue')).toMatch(
      /data-testid="certificados-falta"[\s\S]*?data-testid="certificados-activar"[\s\S]*?<\/NAlert>/,
    );
    expect(fuente('vistas', 'Depuracion.vue')).toContain(
      "rutaConFoco('proyectos', `sitio:${s.id}`)",
    );
    expect(diccionarios.es.acciones.irA('Versiones')).toBe('Ir a Versiones');
    expect(diccionarios.es.php.sinPhp).toBe(
      'Todavía no hay PHP. Instálelo en la pestaña Versiones.',
    );
    expect(diccionarios.es.depuracion.elegirPhp('tienda.test')).toBe('Elegir PHP de tienda.test →');
    expect(diccionarios.es.doctor.confianza.sinCa).not.toMatch(/\bCA\b/);
  });

  it('A2: Claude Code no está «instalado» en una pantalla y «sin conectar» en otra: solo hay la configuración', () => {
    const v = fuente('vistas', 'ConectarAsistentes.vue');
    expect(v).toContain('a.soloConfiguracion');
    expect(v).toContain('t.soloConfiguracion');
    expect(diccionarios.es.asistentes.soloConfiguracion).toBe(
      'Configuración encontrada; programa no detectado',
    );
  });

  it('T1: las herramientas a las que se llega desde otra pantalla (o pestaña) ofrecen «Volver a…»', () => {
    const v = fuente('vistas', 'Herramientas.vue');
    expect(v).toContain('origenNavegacion');
    expect(v).toContain('volverAlOrigen(router)');
    expect(v).toContain('textos.barra.volverA(textos.nav[venia])');
    // Dentro de la misma herramienta (la guía HTTP lleva al cliente): vuelve a la pestaña.
    expect(v).toContain('volverPestana');
    expect(v).toContain('t.pestanas[volverPestana');
    expect(v).toContain('volverTarjeta');
  });

  it('QA G6/G3/G8: Esc cierra también el editor de código, GitHub dice «Comprobando…» y el Doctor cuenta los segundos', () => {
    expect(fuente('vistas', 'Herramientas.vue')).toContain(':close-on-esc="true"');
    // La conexión con GitHub vive en su propio componente desde P5.
    const agregar = fuente('componentes', 'ConexionGithub.vue');
    expect(agregar).toContain('const comprobando = computed(');
    expect(agregar).toContain('tg.comprobando');
    const doctor = fuente('vistas', 'Doctor.vue');
    expect(doctor).toContain('t.revisandoLento(segundosRevisando)');
    expect(diccionarios.es.doctor.revisandoLento(7)).toContain('7 s');
    expect(diccionarios.es.proyectos.github.comprobando).toBe(
      'Comprobando la conexión con GitHub…',
    );
  });

  it('G-3: la paleta busca también en el manual (con su encabezado) y lleva a Atrás y Adelante', () => {
    const p = fuente('componentes', 'PaletaComandos.vue');
    expect(p).toContain("await import('../utilidades/manual')");
    expect(p).toContain("grupo: 'manual'");
    expect(p).toContain("id: 'historial-atras'");
    expect(p).toContain("id: 'historial-adelante'");
  });

  it('M4: se reserva abajo el hueco de Lobo para que no tape el último botón', () => {
    expect(fuente('estilos.css')).toMatch(/--wc-hueco-lobo:\s*56px/);
    expect(fuente('componentes', 'Marco.vue')).toMatch(
      /\.contenido-interno\)\s*\{[^}]*calc\(var\(--wc-esp-8\) \+ var\(--wc-hueco-lobo\)\)/s,
    );
  });

  it('B1: cada base tiene «Abrir» y «Respaldar» con texto y lo demás en un menú «…» con nombre', () => {
    const v = fuente('vistas', 'BasesDeDatos.vue');
    const fila = v.slice(
      v.indexOf('<td class="acc">'),
      v.indexOf('</tr>', v.indexOf('<td class="acc">')),
    );
    // Solo dos botones con texto y el menú; ninguno de los ocho iconos sueltos de antes.
    expect(fila).toContain('textos.acciones.abrir');
    expect(fila).toContain('t.acciones.respaldar');
    expect(fila).toContain('<MenuDesplegable');
    for (const icono of ['<Archive', '<Grid', '<Camera', '<KeyOutline', '<TrashOutline'])
      expect(fila, icono).not.toContain(icono);
    for (const clave of ['restaurar', 'instantaneas', 'esquema', 'diagrama', 'conexion', 'borrar'])
      expect(v, clave).toContain(`key: '${clave}'`);
    expect(diccionarios.es.bd.restaurar).toBe('Restaurar en una base nueva…');
    expect(diccionarios.es.bd.acciones.restaurarAqui).toBe('Restaurar sobre esta base…');
  });

  it('P1: «Crear proyecto nuevo», «Usar carpeta o repositorio existente» e «Importar de otro programa» con su icono único', () => {
    const v = fuente('vistas', 'Proyectos.vue');
    expect(v).not.toContain('<Sparkles');
    expect(v).toContain('<FolderOpen />');
    expect(diccionarios.es.nuevoProyecto.boton).toBe('Crear proyecto nuevo');
    expect(diccionarios.es.proyectos.agregar).toBe('Usar carpeta o repositorio existente');
    expect(diccionarios.es.importar.boton).toBe('Importar de otro programa');
    expect(diccionarios.es.proyectos.vacio).toContain('Laravel, WordPress, sitio estático');
    expect(diccionarios.es.workspaces.titulo).toBe('Grupos de arranque');
    // La acción principal de Inicio va a la derecha de la descripción.
    // D2: con la cabecera común de todas las pantallas (estilos.css).
    expect(fuente('vistas', 'Inicio.vue')).toContain('class="wc-cabecera-vista"');
    expect(fuente('estilos.css')).toMatch(
      /\.wc-cabecera-vista\s*\{[^}]*justify-content:\s*space-between/s,
    );
  });
});
