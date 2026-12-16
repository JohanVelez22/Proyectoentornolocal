// @vitest-environment happy-dom
import { createPinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App, type Component } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { PlanEnvTraslado, ProyectoEnOrigen } from '../src/shared/api';
import DialogoActualizar from '../src/renderer/componentes/DialogoActualizar.vue';
import EnvTrasladoProyecto from '../src/renderer/componentes/EnvTrasladoProyecto.vue';
import { cambiarIdioma } from '../src/renderer/i18n';
import { useVersiones } from '../src/renderer/stores/versiones';

/**
 * Tras un cambio de versión, cada proyecto que sigue en la instancia anterior tiene su fila:
 * primero se ve qué cambia, y solo al confirmar se escribe. Los avisos salen en el idioma activo.
 */
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.innerHTML = '';
  cambiarIdioma('es');
});

const HUELLA = 'a'.repeat(64);
const PROYECTO: ProyectoEnOrigen = {
  sitioId: 'tienda',
  nombre: 'Tienda',
  base: 'tienda',
  origen: 'mysql@8.0' as never,
  puertoOrigen: 3306,
  destino: 'mysql@8.4' as never,
  puertoDestino: 3307,
  archivo: '.env',
};
const PLAN: PlanEnvTraslado = {
  sitioId: 'tienda',
  proyecto: 'Tienda',
  archivo: 'C:\\proyectos\\tienda\\.env',
  base: 'tienda',
  origen: 'mysql@8.0',
  puertoOrigen: 3306,
  destino: 'mysql@8.4',
  puertoDestino: 3307,
  motivo: null,
  cambios: [
    { linea: 12, variable: 'DB_PORT', antes: '3306', despues: '3307' },
    {
      linea: 20,
      variable: 'DATABASE_URL',
      antes: 'mysql://tienda:••••••@127.0.0.1:3306/tienda',
      despues: 'mysql://tienda:••••••@127.0.0.1:3307/tienda',
    },
  ],
  huella: HUELLA,
  cacheLaravel: true,
};

function servicios(plan: PlanEnvTraslado = PLAN) {
  return {
    planEnvTraslado: vi.fn(async () => plan),
    aplicarEnvTraslado: vi.fn(async () => ({
      archivo: plan.archivo,
      cambios: plan.cambios,
      respaldo: true,
      cacheLaravel: plan.cacheLaravel,
    })),
    nuevaRama: vi.fn(),
    respaldosDatos: vi.fn(async () => []),
  };
}

async function esperar(): Promise<void> {
  for (let i = 0; i < 8; i++) await nextTick();
  await new Promise((r) => setTimeout(r, 0));
  await nextTick();
}

async function montar(componente: Component, props: Record<string, unknown>, s = servicios()) {
  (window as unknown as { entorno: unknown }).entorno = {
    servicios: s,
    catalogo: { versiones: vi.fn(async () => ({ ramas: [], instancias: [] })) },
    sistema: { copiar: vi.fn(async () => undefined) },
    on: () => () => undefined,
  };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const pinia = createPinia();
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(componente, props))),
      ),
  });
  app.use(pinia);
  app.mount(el);
  montados.push({ app, el });
  await esperar();
  return { s, pinia };
}

const porId = (id: string): HTMLElement | null =>
  document.body.querySelector<HTMLElement>(`[data-testid="${id}"]`);

describe('EnvTrasladoProyecto: apuntar un proyecto a la instancia nueva', () => {
  it('al abrir no lee ni escribe nada: solo ofrece «Apuntar a…» con la base y los puertos', async () => {
    const { s } = await montar(EnvTrasladoProyecto, { proyecto: PROYECTO });
    expect(s.planEnvTraslado).not.toHaveBeenCalled();
    expect(s.aplicarEnvTraslado).not.toHaveBeenCalled();
    const fila = porId('env-traslado-tienda')!;
    expect(fila.textContent).toContain('Tienda');
    expect(fila.textContent).toContain('3306');
    expect(fila.textContent).toContain('3307');
    expect(porId('env-traslado-apuntar')!.textContent).toContain('Apuntar a mysql@8.4');
    expect(porId('env-traslado-escribir')).toBeNull();
  });

  it('«Apuntar a…» enseña el archivo y cada línea con su valor anterior y el nuevo, sin escribir todavía', async () => {
    const { s } = await montar(EnvTrasladoProyecto, { proyecto: PROYECTO });
    porId('env-traslado-apuntar')!.click();
    await esperar();
    expect(s.planEnvTraslado).toHaveBeenCalledWith('tienda', 'mysql@8.0', 'mysql@8.4');
    expect(s.aplicarEnvTraslado).not.toHaveBeenCalled();
    const previa = porId('env-traslado-previa')!;
    expect(previa.textContent).toContain('C:\\proyectos\\tienda\\.env');
    expect(previa.textContent).toContain('Línea 12');
    expect(previa.textContent).toContain('DB_PORT');
    const antes = [...document.body.querySelectorAll('[data-testid="env-traslado-antes"]')];
    const despues = [...document.body.querySelectorAll('[data-testid="env-traslado-despues"]')];
    expect(antes.map((e) => e.textContent)).toEqual(PLAN.cambios.map((c) => c.antes));
    expect(despues.map((e) => e.textContent)).toEqual(PLAN.cambios.map((c) => c.despues));
    // Un solo botón relleno en la fila: el que escribe.
    const fila = porId('env-traslado-tienda')!;
    expect(fila.querySelectorAll('.n-button--primary-type')).toHaveLength(1);
    expect(porId('env-traslado-apuntar')).toBeNull();
  });

  it('solo «Escribir el cambio» escribe, con confirmado: true y la huella de la vista previa; después se ve hecho y el aviso de la caché de Laravel', async () => {
    const { s } = await montar(EnvTrasladoProyecto, { proyecto: PROYECTO });
    porId('env-traslado-apuntar')!.click();
    await esperar();
    porId('env-traslado-escribir')!.click();
    await esperar();
    expect(s.aplicarEnvTraslado).toHaveBeenCalledTimes(1);
    expect(s.aplicarEnvTraslado).toHaveBeenCalledWith('tienda', 'mysql@8.0', 'mysql@8.4', {
      confirmado: true,
      huella: HUELLA,
    });
    const hecho = porId('env-traslado-hecho')!;
    expect(hecho.querySelector('[data-estado-hecho="si"]')).not.toBeNull();
    expect(hecho.textContent).toContain('Tienda ya apunta a mysql@8.4');
    expect(hecho.textContent).toContain('2 líneas');
    expect(hecho.textContent).toContain('copia del .env anterior');
    expect(porId('env-traslado-cache')!.textContent).toContain('php artisan config:clear');
    expect(porId('env-traslado-previa')).toBeNull();
    expect(porId('env-traslado-apuntar')).toBeNull();
  });

  it('cancelar la vista previa no escribe y deja la fila como al principio', async () => {
    const { s } = await montar(EnvTrasladoProyecto, { proyecto: PROYECTO });
    porId('env-traslado-apuntar')!.click();
    await esperar();
    const cancelar = [...porId('env-traslado-previa')!.querySelectorAll('button')].find(
      (b) => !b.matches('[data-testid="env-traslado-escribir"]'),
    )!;
    cancelar.click();
    await esperar();
    expect(s.aplicarEnvTraslado).not.toHaveBeenCalled();
    expect(porId('env-traslado-previa')).toBeNull();
    expect(porId('env-traslado-apuntar')).not.toBeNull();
  });

  it('sin caché de Laravel no se habla de config:clear', async () => {
    await montar(
      EnvTrasladoProyecto,
      { proyecto: PROYECTO },
      servicios({ ...PLAN, cacheLaravel: false }),
    );
    porId('env-traslado-apuntar')!.click();
    await esperar();
    porId('env-traslado-escribir')!.click();
    await esperar();
    expect(porId('env-traslado-hecho')).not.toBeNull();
    expect(porId('env-traslado-cache')).toBeNull();
    expect(document.body.textContent).not.toContain('config:clear');
  });

  it.each(['no_confiado', 'sin_env', 'wp_config', 'valor_distinto'] as const)(
    'si no se puede cambiar solo (%s) la fila sigue ahí, dice por qué y qué hacer a mano, y no ofrece escribir',
    async (motivo) => {
      const { s } = await montar(
        EnvTrasladoProyecto,
        { proyecto: PROYECTO },
        servicios({ ...PLAN, motivo, cambios: [], huella: null }),
      );
      porId('env-traslado-apuntar')!.click();
      await esperar();
      const manual = porId('env-traslado-manual')!;
      expect(manual.textContent).toContain('a mano');
      expect(manual.textContent).toContain('3307');
      expect(manual.textContent).toContain(motivo === 'wp_config' ? 'wp-config.php' : 'DB_PORT=');
      if (motivo === 'no_confiado') expect(manual.textContent).toContain('de confianza');
      expect(porId('env-traslado-escribir')).toBeNull();
      expect(porId('env-traslado-tienda')).not.toBeNull();
      expect(s.aplicarEnvTraslado).not.toHaveBeenCalled();
    },
  );

  it('un proyecto sin confianza se puede confiar ahí mismo, y entonces muestra los cambios', async () => {
    const sin: PlanEnvTraslado = { ...PLAN, motivo: 'no_confiado', cambios: [], huella: null };
    const s = servicios();
    s.planEnvTraslado.mockResolvedValueOnce(sin);
    await montar(EnvTrasladoProyecto, { proyecto: PROYECTO }, s);
    const confiar = vi.fn(async () => true);
    (window as unknown as { entorno: Record<string, unknown> }).entorno['proyectos'] = { confiar };
    porId('env-traslado-apuntar')!.click();
    await esperar();
    porId('confiar-proyecto')!.click();
    await esperar();
    expect(confiar).not.toHaveBeenCalled();
    porId('confiar-aceptar')!.click();
    await esperar();
    expect(confiar).toHaveBeenCalledWith('tienda');
    expect(porId('env-traslado-manual')).toBeNull();
    expect(porId('env-traslado-previa')).not.toBeNull();
    expect(s.aplicarEnvTraslado).not.toHaveBeenCalled();
  });

  it('si el .env cambió mientras tanto, el fallo se muestra con salida y hay que volver a ver los cambios', async () => {
    const s = servicios();
    s.aplicarEnvTraslado.mockRejectedValueOnce(
      Object.assign(new Error('El .env cambió'), { codigo: 'bd.env_cambio', parametros: {} }),
    );
    await montar(EnvTrasladoProyecto, { proyecto: PROYECTO }, s);
    porId('env-traslado-apuntar')!.click();
    await esperar();
    porId('env-traslado-escribir')!.click();
    await esperar();
    const error = porId('error-con-ayuda')!;
    expect(error.textContent).toContain('No se pudo cambiar el .env');
    expect(error.textContent).toContain('El archivo no se modificó');
    expect(porId('pedir-ayuda-zenpas')).not.toBeNull();
    expect(porId('env-traslado-hecho')).toBeNull();
    // La vista previa vieja ya no sirve para confirmar.
    expect(porId('env-traslado-escribir')).toBeNull();
    porId('error-reintentar')!.click();
    await esperar();
    expect(s.planEnvTraslado).toHaveBeenCalledTimes(2);
    expect(porId('env-traslado-previa')).not.toBeNull();
    expect(porId('error-con-ayuda')).toBeNull();
  });

  it('en otro idioma la fila entera sale en ese idioma', async () => {
    cambiarIdioma('de');
    await montar(EnvTrasladoProyecto, { proyecto: PROYECTO });
    expect(porId('env-traslado-apuntar')!.textContent).toContain('Auf mysql@8.4 umstellen');
    porId('env-traslado-apuntar')!.click();
    await esperar();
    expect(porId('env-traslado-previa')!.textContent).toContain('Zeile 12');
    expect(porId('env-traslado-escribir')!.textContent).toContain('Änderung schreiben');
  });
});

describe('DialogoActualizar: el resultado del cambio de versión en el idioma de la interfaz', () => {
  const RESULTADO = {
    id: 'mysql@8.4',
    restauradas: ['tienda'],
    fallidas: [],
    advertencias: [
      'tienda: El usuario ana no se pudo copiar a mysql@8.4. Créelo allí…',
      'tienda: mysqldump: [Warning] aviso de la herramienta',
      'El proyecto Tienda sigue conectado a mysql@8.0 (puerto 3306)…',
    ],
    avisos: [
      {
        codigo: 'traslado.usuario_no_copiado',
        texto: 'El usuario ana no se pudo copiar a mysql@8.4. Créelo allí…',
        base: 'tienda',
        usuario: 'ana',
        destino: 'mysql@8.4',
        sql: "CREATE USER 'ana'@'localhost' IDENTIFIED BY '…';",
      },
      {
        codigo: 'traslado.herramienta',
        texto: 'mysqldump: [Warning] aviso de la herramienta',
        base: 'tienda',
        detalle: 'mysqldump: [Warning] aviso de la herramienta',
      },
      {
        codigo: 'traslado.proyecto_en_origen',
        texto: 'El proyecto Tienda sigue conectado a mysql@8.0 (puerto 3306)…',
        base: 'tienda',
        proyecto: 'Tienda',
        origen: 'mysql@8.0',
        puertoOrigen: 3306,
        destino: 'mysql@8.4',
        puertoDestino: 3307,
        archivo: '.env',
      },
    ],
    proyectos: [PROYECTO],
  };
  const DIALOGO = {
    tipo: 'nuevaRama',
    servicio: 'mysql',
    nueva: '8.4.14',
    sinHuella: false,
    origenes: ['mysql@8.0'],
  };

  async function crear(resultado: unknown) {
    const s = servicios();
    s.nuevaRama.mockResolvedValue(resultado);
    const { pinia } = await montar(
      DialogoActualizar,
      { show: true, dialogo: DIALOGO, nombre: 'MySQL', 'onUpdate:show': () => undefined },
      s,
    );
    const v = useVersiones(pinia);
    v.dialogo = DIALOGO as never;
    const crearBoton = [...document.body.querySelectorAll('button')].find((b) =>
      b.matches('.n-button--primary-type'),
    )!;
    crearBoton.click();
    await esperar();
    return s;
  }

  it('en inglés: los avisos propios salen en inglés, el de la herramienta y el SQL tal cual, y cada proyecto tiene su fila en vez de repetir su aviso', async () => {
    cambiarIdioma('en');
    await crear(RESULTADO);
    const avisos = [...porId('rama-avisos')!.querySelectorAll('li')].map((li) => li.textContent);
    expect(avisos).toHaveLength(2);
    expect(avisos[0]).toContain('tienda: The user ana could not be copied to mysql@8.4');
    expect(avisos[0]).toContain("CREATE USER 'ana'@'localhost' IDENTIFIED BY '…';");
    expect(avisos[0]).not.toContain('Créelo');
    expect(avisos[1]).toBe('tienda: mysqldump: [Warning] aviso de la herramienta');
    const proyectos = porId('rama-proyectos')!;
    expect(proyectos.textContent).toContain('Projects still on the previous instance');
    expect(porId('env-traslado-apuntar')!.textContent).toContain('Point to mysql@8.4');
  });

  it('copiar se lleva todos los avisos traducidos, también el de cada proyecto', async () => {
    cambiarIdioma('en');
    await crear(RESULTADO);
    porId('rama-copiar-avisos')!.click();
    await esperar();
    const copiar = (
      window as unknown as { entorno: { sistema: { copiar: ReturnType<typeof vi.fn> } } }
    ).entorno.sistema.copiar;
    const texto = String(copiar.mock.calls[0]![0]);
    expect(texto.split('\n')).toHaveLength(3);
    expect(texto).toContain('The project Tienda is still connected to mysql@8.0 (port 3306)');
    expect(texto).not.toContain('sigue conectado');
  });

  it('sin proyectos afectados no hay sección de proyectos', async () => {
    await crear({ ...RESULTADO, avisos: RESULTADO.avisos.slice(0, 2), proyectos: [] });
    expect(porId('rama-proyectos')).toBeNull();
    expect(porId('rama-avisos')!.querySelectorAll('li')).toHaveLength(2);
  });

  it('un resultado sin avisos como dato (núcleo anterior) sigue mostrando sus textos', async () => {
    await crear({ id: 'mysql@8.4', restauradas: [], fallidas: [], advertencias: ['Aviso viejo'] });
    expect(porId('rama-avisos')!.textContent).toContain('Aviso viejo');
    expect(porId('rama-proyectos')).toBeNull();
  });
});
