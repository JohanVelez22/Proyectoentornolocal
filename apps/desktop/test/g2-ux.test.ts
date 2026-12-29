import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';

// Varias pruebas cargan los 16 diccionarios: con la máquina cargada superan los 5 s por omisión.
vi.setConfig({ testTimeout: 30_000 });

const fuente = (...t: string[]): string =>
  readFileSync(path.join(__dirname, '..', 'src', 'renderer', ...t), 'utf8');

describe('G2b: tema en la cabecera', () => {
  it('el selector de tema compacto vive en la cabecera, entre la campana y la pastilla de estado', () => {
    const marco = fuente('componentes', 'Marco.vue');
    expect(marco).toContain('<SelectorTema compacto />');
    expect(marco.indexOf('<CampanaAvisos')).toBeLessThan(
      marco.indexOf('<SelectorTema compacto />'),
    );
    expect(marco.indexOf('<SelectorTema compacto />')).toBeLessThan(
      marco.indexOf('class="pastilla"'),
    );
  });

  it('la Ayuda no se repite en la cabecera: queda en el pie de la barra lateral y en F1', () => {
    const marco = fuente('componentes', 'Marco.vue');
    const cabecera = marco.slice(
      marco.indexOf('<div class="cabecera-acciones">'),
      marco.indexOf('class="pastilla"'),
    );
    expect(cabecera).not.toMatch(/IconoAyuda|abrirAyuda|barra\.ayuda/);
    // En el pie del lateral, con texto.
    expect(marco).toContain(
      "const opcionesPie = computed<MenuOption[]>(() => [item('ajustes'), item('ayuda')]);",
    );
    // F1 sigue abriendo la ayuda de la pantalla.
    expect(marco).toMatch(/e\.key === 'F1'[\s\S]{0,200}abrirAyuda\(\)/);
  });
});

describe('G2d: buscador compacto y contraíble', () => {
  it('se contrae a la lupa, se recuerda y Ctrl+K sigue abriendo la paleta', () => {
    const marco = fuente('componentes', 'Marco.vue');
    expect(marco).toContain('buscadorContraido');
    expect(marco).toContain('textos.barra.contraerBuscador');
    expect(marco).toContain('textos.barra.expandirBuscador');
    expect(marco).toContain('solicitudes.paleta = true');
    expect(fuente('componentes', 'PaletaComandos.vue')).toMatch(/ctrlKey|metaKey/);
  });
  it('el buscador cabe en 340 px y no más en la cabecera', () => {
    expect(fuente('componentes', 'Marco.vue')).toContain('max-width: 340px');
  });
});

describe('G2c: volver al mismo paso', () => {
  it('el estado de la guía sobrevive a que se desmonte y vuelva', async () => {
    const { estadoGuia, olvidarEstadoGuias } =
      await import('../src/renderer/composables/estadoGuias');
    olvidarEstadoGuias();
    const a = estadoGuia('http', { modo: 'codigos', consulta: '' });
    a.modo = 'metodos';
    a.consulta = '404';
    const b = estadoGuia('http', { modo: 'codigos', consulta: '' });
    expect(b.modo).toBe('metodos');
    expect(b.consulta).toBe('404');
    olvidarEstadoGuias();
    expect(estadoGuia('http', { modo: 'codigos', consulta: '' }).consulta).toBe('');
  });
  it('las guías HTTP y Git usan ese estado y la barra de volver es visible; atrás/adelante no tapan el contenido', () => {
    expect(fuente('componentes', 'herramientas', 'GuiaHttp.vue')).toContain("estadoGuia('http'");
    expect(fuente('componentes', 'herramientas', 'GuiaGit.vue')).toContain("estadoGuia('git'");
    const v = fuente('vistas', 'Herramientas.vue');
    expect(v).toContain('class="barra-volver"');
    expect(v).toContain('desplazamientoVolver');
    const marco = fuente('componentes', 'Marco.vue');
    expect(marco.match(/colocacion="right"/g)?.length).toBe(2);
  });
});

describe('Ronda usuario: Contraseñas sin auditar bases', () => {
  it('solo quedan el generador y el medidor de fortaleza', () => {
    const v = fuente('componentes', 'herramientas', 'Contrasenas.vue');
    expect(v).not.toContain('auditar');
    expect(v).not.toContain('auditoriaClaves');
    expect(v).toContain('name="generar"');
    expect(v).toContain('name="fortaleza"');
    expect(v).toContain('generarContrasena(');
    expect(v).toContain('<MedidorClave');
  });
});

describe('G2h: agentes conectados', () => {
  it('conectado enseña «Conectado» y «Desconectar» (no «Conectar»); sin conectar sigue ofreciendo conectar', () => {
    const v = fuente('componentes', 'TarjetaAgente.vue');
    // Registrado sin el programa instalado se dice aparte (QA final, M7).
    expect(v.replace(/\s+/g, ' ')).toContain(
      'a.mcpRegistrado ? (a.instalado ? t.conectado : t.conectadoSinPrograma) : t.mcpSinRegistrar',
    );
    expect(v).toContain('v-if="ve(\'desconectar\')"');
    expect(v).toContain("emit('desconectar')");
    expect(v).toContain('v-else-if="ve(\'conectar\')"');
    expect(fuente('vistas', 'Agentes.vue')).toContain("accion: 'quitar'");
    expect(fuente('vistas', 'ConectarAsistentes.vue')).toContain(
      "route.query['accion'] === 'quitar'",
    );
  });
  it(
    'el botón de quitar de «Conectar asistentes» dice «Desconectar» en los 16 idiomas',
    { timeout: 30_000 },
    async () => {
      const { diccionarios } = await import('../src/renderer/i18n');
      for (const [id, d] of Object.entries(diccionarios)) {
        expect(d.asistentes.quitar, id).not.toBe('Quitar');
        expect(d.agentes.desconectar.length, id).toBeGreaterThan(1);
      }
    },
  );
});

describe('G2a: disco en la cabecera', () => {
  it('la tarjeta de espacio de Inicio ya no existe y el desplegable ofrece Limpiar, Salud y el resumen', () => {
    expect(fuente('componentes', 'PanelRendimiento.vue')).not.toContain('TarjetaDisco');
    const d = fuente('componentes', 'BotonDisco.vue');
    for (const k of [
      'data-limpiar',
      'data-salud',
      'CifraAnimada',
      'NProgress',
      'NCheckbox',
      'veredictoLimpieza',
    ]) {
      expect(d, k).toContain(k);
    }
    // Borrar lo confirma un diálogo nativo (fail-closed en el núcleo); la llamada lleva el `true`
    // explícito y los nombres del diálogo los pone main (por id), no el renderer.
    expect(d).toContain('limpiar(ids, true)');
  });
  it('los textos nuevos existen en los 16 idiomas', async () => {
    const { diccionarios } = await import('../src/renderer/i18n');
    for (const [id, d] of Object.entries(diccionarios)) {
      expect(typeof d.panelDisco.limpiarX('1 GB'), id).toBe('string');
      expect(d.panelDisco.nada.length, id).toBeGreaterThan(5);
    }
  });
});

describe('G2i: IA › Nube en lenguaje simple y plantillas', () => {
  it('la dirección del servicio y el modelo van en «Avanzado» (la dirección sigue visible si es obligatoria)', () => {
    const d = fuente('componentes', 'DialogoProveedorIa.vue');
    const avanzado = d.slice(d.indexOf('data-avanzado'), d.indexOf('</details>'));
    expect(avanzado).toContain('t.modelo');
    expect(avanzado).toContain('t.urlBase');
    expect(avanzado).toContain('v-if="tipo !== \'compatible\'"');
    expect(d.slice(0, d.indexOf('data-avanzado'))).toContain('v-if="tipo === \'compatible\'"');
  });
  it('los textos dicen lo de la dirección vacía y el modelo predeterminado en los 16 idiomas', async () => {
    const { diccionarios } = await import('../src/renderer/i18n');
    expect(diccionarios.es.ia.dialogo.urlBase).toBe(
      'Dirección del servicio (déjela vacía para usar la oficial)',
    );
    expect(diccionarios.es.ia.dialogo.modeloAyuda).toContain('predeterminado del proveedor');
    for (const [id, d] of Object.entries(diccionarios)) {
      expect(d.ia.dialogo.avanzado, id).toBeTruthy();
      expect(d.ia.dialogo.urlBase, id).not.toBe('URL base');
      expect(d.ia.plantillas.importarN(2), id).toContain('2');
      expect(d.errores.codigos['ia.plantillas_invalidas'], id).toBeTruthy();
    }
  });
  it('importar pide revisar primero y confirmar después; exportar guarda un archivo sin ids', () => {
    const d = fuente('componentes', 'DialogoImportarPlantillas.vue');
    expect(d.indexOf('plantillasVistaPrevia')).toBeLessThan(d.indexOf('plantillasImportar'));
    // D2b: se importa exactamente el texto revisado (del archivo o pegado), con los nombres.
    expect(d).toContain('plantillasImportar(revisado.value, true, [...nombres.value])');
    expect(fuente('vistas', 'Ia.vue')).toContain('plantillasExportarArchivo');
  });
});

describe('G2j: combos con estrategias y salud', () => {
  it('el diálogo ofrece estrategia y tiempo de espera; la lista mide la cadena y enseña la salud', () => {
    const d = fuente('componentes', 'DialogoCombo.vue');
    expect(d).toContain('data-estrategia');
    expect(d).toContain('data-plazo');
    expect(d).toContain('plazoSeg: plazoSeg.value!');
    const p = fuente('componentes', 'PestanaCombos.vue');
    expect(p).toContain('IndicadorSalud');
    expect(p).toContain('medirCadena');
    // Medir usa la lista de modelos (probarConexion), nunca un mensaje con datos del usuario.
    expect(fuente('stores', 'ia.ts')).toContain('await probarConexion(id)');
  });
  it('los textos nuevos existen en los 16 idiomas', async () => {
    const { diccionarios } = await import('../src/renderer/i18n');
    for (const [id, d] of Object.entries(diccionarios)) {
      const c = d.iaProyecto.combos;
      expect(c.form.estrategias.rapida, id).toBeTruthy();
      expect(c.salud.falla, id).toBeTruthy();
      expect(c.form.plazoAyuda, id).toContain('3');
    }
  });
});

describe('G2k: reglas editables y archivos reconocidos', () => {
  it('la pestaña reconoce los 7 archivos y permite editar con vista previa y confirmación', () => {
    const p = fuente('componentes', 'PestanaReglas.vue');
    for (const a of [
      'GEMINI.md',
      '.cursorrules',
      '.windsurfrules',
      '.github/copilot-instructions.md',
      'AGENTS.md',
      'CLAUDE.md',
    ]) {
      expect(p, a).toContain(`'${a}'`);
    }
    expect(p).toContain('reglasEstado');
    expect(p.indexOf('reglasEdicionVistaPrevia')).toBeLessThan(p.indexOf('reglasEdicionEscribir'));
    expect(p).toContain('baseHuella: base');
    expect(p).toContain('confirmado: true');
    // Escribir pasa por el aviso de confirmación (dialog.warning) y por la vista previa.
    expect(p).toContain('pedirGuardarEdicion');
  });
  it('los nuevos errores y textos existen en los 16 idiomas', async () => {
    const { diccionarios } = await import('../src/renderer/i18n');
    for (const [id, d] of Object.entries(diccionarios)) {
      expect(d.errores.codigos['ia.reglas_bloque_alterado'], id).toBeTruthy();
      expect(d.errores.codigos['ia.reglas_secreto'], id).toBeTruthy();
      expect(d.iaProyecto.reglas.estadoExiste('1.0 KB'), id).toContain('1.0');
    }
  });
  it('el IPC de escritura exige confirmado exacto y huellas de 64 hex', async () => {
    const { opcionesEdicionReglasIa } = await import('../src/main/validacion');
    const h = 'a'.repeat(64);
    expect(opcionesEdicionReglasIa({ huella: h, confirmado: true, baseHuella: h })).toEqual({
      huella: h,
      confirmado: true,
      baseHuella: h,
    });
    expect(() => opcionesEdicionReglasIa({ huella: h, confirmado: 'si' })).toThrow();
    expect(() => opcionesEdicionReglasIa({ huella: 'xx', confirmado: true })).toThrow();
    expect(() => opcionesEdicionReglasIa({ huella: h, confirmado: true, extra: 1 })).toThrow();
    expect(() => opcionesEdicionReglasIa(undefined)).toThrow();
  });
});

describe('G2g: túneles con su proyecto y guía manual', () => {
  it('cada túnel enseña su proyecto (nombre, dominio y carpeta) y lo compartido aparece con su ruta', () => {
    const v = fuente('vistas', 'Tuneles.vue');
    expect(v).toContain("class: 'carpeta'");
    expect(v).toContain('data-compartido');
    expect(v).toContain("api().on('compartir:estado'");
    expect(v).toContain('data-testid="tuneles-manuales"');
  });
  it('la guía manual trae cloudflared y ngrok para carpeta y FTP y avisa de TCP y de FTP en claro', async () => {
    const g = fuente('componentes', 'herramientas', 'GuiaTunelesManuales.vue');
    const ordenes = fuente('utilidades', 'tunelesOrdenes.ts');
    for (const c of ['cloudflared tunnel --url', 'ngrok http', 'http-server']) {
      expect(ordenes, c).toContain(c);
    }
    expect(g).toContain('ngrok tcp');
    expect(g).toContain('data-aviso-tcp');
    expect(g).toContain('data-aviso-claro');
    expect(fuente('componentes', 'herramientas', 'GuiaTuneles.vue')).toContain(
      'GuiaTunelesManuales',
    );
    const { diccionarios } = await import('../src/renderer/i18n');
    for (const [id, d] of Object.entries(diccionarios)) {
      const t = d.guias.tunelesManuales;
      // La honestidad sobre TCP va en todos los idiomas: se nombra TCP y trycloudflare.
      expect(t.ftpTcp, id).toContain('TCP');
      expect(t.ftpTcp, id).toContain('trycloudflare');
      expect(t.ftpClaro.length, id).toBeGreaterThan(20);
      expect(d.tuneles.compartido.dejar, id).toBeTruthy();
    }
  });
});

describe('G2e: Proyecto nuevo con plantillas por categoría y terminal', () => {
  it('el primer paso agrupa en Frontend, Backend y Estático con las 14 plantillas nuevas', async () => {
    const { TIPOS_PROYECTO } = await import('../src/renderer/utilidades/nuevoProyecto');
    const de = (c: string) => TIPOS_PROYECTO.filter((x) => x.categoria === c).map((x) => x.id);
    expect(de('frontend')).toEqual(['react', 'vue', 'svelte', 'angular', 'astro', 'next', 'nuxt']);
    expect(de('backend')).toEqual([
      'laravel',
      'codeigniter4',
      'codeigniter3',
      'symfony',
      'fastapi',
      'wordpress',
      'express',
      'nest',
      'django',
      'flask',
      'go',
      'rust',
      'dotnet',
      'rails',
      'php',
      'node',
    ]);
    expect(de('estatico')).toEqual(['estatico']);
    const v = fuente('componentes', 'PasoTipoProyecto.vue');
    expect(v).toContain('t.categorias[g.id]');
    expect(v).toContain('data-categoria');
  });
  it('las nuevas no piden PHP ni base; Django y Flask piden Python; todas dicen su runtime', async () => {
    const { TIPOS_PROYECTO, infoTipo } = await import('../src/renderer/utilidades/nuevoProyecto');
    for (const id of [
      'react',
      'next',
      'express',
      'go',
      'rust',
      'dotnet',
      'rails',
      'django',
      'flask',
    ] as const) {
      const i = infoTipo(id);
      expect(i.usaPhp, id).toBe(false);
      expect(i.usaBase, id).toBe(false);
      expect(i.runtime, id).toBeTruthy();
    }
    expect(infoTipo('django').usaPython).toBe(true);
    expect(infoTipo('go').usaPython).toBe(false);
    expect(TIPOS_PROYECTO.length).toBe(24);
  });
  it('sin el runtime instalado el asistente lo dice y no deja avanzar; la terminal se elige al final', () => {
    const a = fuente('componentes', 'AsistenteNuevoProyecto.vue');
    expect(a).toContain('data-falta-runtime');
    expect(a).toContain('textoFaltaRuntime');
    expect(a).toContain('data-terminal-final');
    expect(a).toContain('api().terminal.disponibles()');
    // La predeterminada de Ajustes es la que viene elegida.
    expect(a).toContain('x.id === r.porDefecto');
    expect(a).toContain('api().terminal.abrir(');
  });
  it('los textos nuevos existen en los 16 idiomas', async () => {
    const { diccionarios } = await import('../src/renderer/i18n');
    for (const [id, d] of Object.entries(diccionarios)) {
      const t = d.nuevoProyecto;
      expect(t.tipos.react.nombre, id).toBe('React');
      expect(t.tipos.rails.descripcion.length, id).toBeGreaterThan(10);
      expect(t.categorias.frontend, id).toBeTruthy();
      expect(t.faltaRuntime('Go'), id).toContain('Go');
      expect(t.terminal.abrir.length, id).toBeGreaterThan(5);
    }
  });
});
