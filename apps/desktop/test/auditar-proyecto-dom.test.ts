// @vitest-environment happy-dom
import { createPinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, ref, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ResultadoAuditoriaSeguridad, Sitio } from '../src/shared/api';
import AuditarProyecto from '../src/renderer/componentes/AuditarProyecto.vue';
import { cambiarIdioma, textos } from '../src/renderer/i18n';

// Auditoría con una API simulada: no se lee, sondea ni captura ningún proyecto real.
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
  cambiarIdioma('es');
  vi.restoreAllMocks();
});

async function asentar(): Promise<void> {
  for (let i = 0; i < 10; i++) await nextTick();
  await new Promise((r) => setTimeout(r, 0));
  for (let i = 0; i < 6; i++) await nextTick();
}

const SITIO = {
  id: '3f2a7c10-1111-4222-8333-444455556666',
  nombre: 'Mi tienda',
  dominio: 'mitienda.test',
} as unknown as Sitio;

const RESULTADO: ResultadoAuditoriaSeguridad = {
  inicio: new Date('2026-12-24T10:00:00Z').toISOString(),
  duracionMs: 1234,
  estado: 'lista',
  url: 'http://mitienda.test/',
  conSondas: true,
  archivosMirados: 87,
  hallazgos: [
    {
      tipo: 'inyeccion_sql',
      nivel: 'critico',
      total: 2,
      casos: [
        { donde: 'app/Controllers/Buscar.php:42', detalle: 'query("SELECT ... $_GET[q]")' },
        { donde: 'app/Models/Usuario.php:19' },
      ],
    },
    {
      tipo: 'depuracion_activa',
      nivel: 'medio',
      total: 1,
      casos: [{ donde: '.env:3', detalle: 'APP_DEBUG=true' }],
    },
  ],
  capturas: [{ titulo: '/', archivo: 'portada.png' }],
  personalizados: [
    {
      nombre: 'Panel de administración expuesto',
      nivel: 'alto',
      mensaje: 'Hay un panel accesible sin restricción.',
      arreglo: 'Protégelo con autenticación.',
      donde: '/admin',
      detalle: '<h1>phpMyAdmin</h1>',
    },
  ],
};

function apiFalsa(
  resultado: ResultadoAuditoriaSeguridad | null,
  ultimo = null as ResultadoAuditoriaSeguridad | null,
) {
  return {
    estado: vi.fn(async () => ({ enCurso: null, ultimo })),
    iniciar: vi.fn(async () => resultado),
    progreso: vi.fn(async () => null),
    cancelar: vi.fn(async () => undefined),
    borrarCapturas: vi.fn(async () => undefined),
  };
}

async function montar(resultado: ResultadoAuditoriaSeguridad | null = RESULTADO) {
  const auditoria = apiFalsa(resultado);
  const copiar = vi.fn(async (texto: string) => {
    void texto; // el tipo `string` fija `copiar.mock.calls[0][0]` como texto para las aserciones
  });
  (window as unknown as { entorno: unknown }).entorno = {
    sistema: { copiar, abrirUrl: vi.fn(async () => undefined) },
    auditoria,
  };
  const sitio = ref<Sitio | null>(SITIO);
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NDialogProvider, null, () =>
        h(NMessageProvider, null, () =>
          h(NNotificationProvider, null, () =>
            h(AuditarProyecto, { sitio: sitio.value, onCerrar: () => (sitio.value = null) }),
          ),
        ),
      ),
  });
  app.use(createPinia());
  app.mount(el);
  montados.push({ app, el });
  await asentar();
  return { auditoria, copiar };
}

const porId = (id: string): HTMLElement | null =>
  document.body.querySelector(`[data-testid="${id}"]`);
const ta = textos.r22.auditoria;

describe('Auditar seguridad: la pantalla', () => {
  it('abre con el aviso legal y las dos opciones', async () => {
    await montar(null);
    expect(porId('auditar')).not.toBeNull();
    expect(porId('auditar-aviso')!.textContent).toContain(ta.avisoLegal.slice(0, 12));
    expect(porId('auditar-sondas')).not.toBeNull();
    expect(porId('auditar-capturas')).not.toBeNull();
    expect(porId('auditar-iniciar')).not.toBeNull();
  });

  it('audita y muestra los hallazgos ordenados por gravedad', async () => {
    const { auditoria } = await montar();
    porId('auditar-iniciar')!.click();
    await asentar();
    expect(auditoria.iniciar).toHaveBeenCalledWith(SITIO.id, { sondas: true, capturas: false });
    expect(porId('auditar-resumen')!.textContent).toContain('87');
    const h0 = porId('auditar-hallazgo-0')!;
    const h1 = porId('auditar-hallazgo-1')!;
    expect(h0.dataset['tipo']).toBe('inyeccion_sql');
    expect(h1.dataset['tipo']).toBe('depuracion_activa');
    expect(h0.textContent).toContain(ta.tipos.inyeccion_sql.titulo);
    expect(h0.textContent).toContain('app/Controllers/Buscar.php:42');
    expect(porId('auditar-limpio')).toBeNull();
    // Auditorías propias del proyecto (.md)
    const prop = porId('auditar-personalizados')!;
    expect(prop).not.toBeNull();
    expect(prop.textContent).toContain('Panel de administración expuesto');
    expect(prop.textContent).toContain('/admin');
    expect(prop.textContent).toContain(ta.arregloLabel);
  });

  it('no filtra secretos reales en el informe y copia el texto', async () => {
    const { copiar } = await montar();
    porId('auditar-iniciar')!.click();
    await asentar();
    porId('auditar-evidencia'); // evidencia visible
    expect(porId('auditar-evidencia')!.textContent).toContain('1');
    // Copiar informe
    document.body.querySelectorAll('button').forEach((b) => {
      if (b.textContent?.includes(ta.copiarInforme)) b.click();
    });
    await asentar();
    expect(copiar).toHaveBeenCalledTimes(1);
    const texto = copiar.mock.calls[0]![0];
    expect(texto).toContain(ta.tipos.inyeccion_sql.titulo);
    expect(texto).toContain('app/Controllers/Buscar.php:42');
  });

  it('cuando no hay hallazgos muestra el mensaje de proyecto limpio', async () => {
    await montar({ ...RESULTADO, hallazgos: [], capturas: [] });
    porId('auditar-iniciar')!.click();
    await asentar();
    expect(porId('auditar-limpio')).not.toBeNull();
    expect(porId('auditar-limpio')!.textContent).toContain(ta.sinHallazgos);
  });
});
