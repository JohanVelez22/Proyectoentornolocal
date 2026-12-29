import { describe, it, expect } from 'vitest';
import { scriptReiniciarExplorador } from '../src/plataforma/optimizarRegistroWin';
import type { PasoElevado } from '../src/plataforma/pasosElevadosWin';
import type { OpHklm } from '../src/plataforma/registroHklmWin';
import type { ResultadoEscritura } from '../src/plataforma/tipos';
import {
  AJUSTES_OPTIMIZACION,
  ServicioOptimizacion,
  pasosAplicar,
  pasosDeshacer,
  validarRegistroGuardado,
  validarInicioGuardado,
  inicioASc,
  type DatosConfirmarOptimizar,
  type DepsOptimizacion,
  type EstadoOptimizacion,
  type LecturaRegistro,
  type LecturaServicio,
  type ValorRegistro,
} from '../src/herramientas/optimizacionWin';

const GUID_ALTO = '8c5e7fda-e8bf-4a96-9a85-a6e23a8c635c';
const GUID_EQUILIBRADO = '381b4222-f694-41f0-9685-ff5bb260df2e';

/** Doble de dependencias: registro y servicios en memoria; nunca toca el sistema real. */
function dobles(init?: {
  registro?: Record<string, { tipo: 'REG_DWORD' | 'REG_SZ'; dato: string }>;
  servicios?: Record<string, LecturaServicio>;
  planActivo?: string;
  planes?: string[];
  elevadoOk?: boolean;
  punto?: ResultadoEscritura;
  /** Fuerza que `escribirRegistro` devuelva este resultado (p. ej. denegado por aislamiento). */
  escrituraFalla?: ResultadoEscritura;
  /** Disco de sistema SSD (para servicios con `requiereSsd`, p. ej. SysMain). Por defecto `true`. */
  ssd?: boolean;
  /** Estado del comando «último acceso NTFS» ('0'..'3' o null). Por defecto '2' (predeterminado Win11). */
  ultimoAcceso?: string | null;
  /** Valores de HKLM en memoria (directivas), por `clave|nombre`. */
  hklm?: Record<string, { tipo: 'REG_DWORD' | 'REG_SZ'; dato: string }>;
}) {
  const registro = new Map<string, { tipo: 'REG_DWORD' | 'REG_SZ'; dato: string }>(
    Object.entries(init?.registro ?? {}),
  );
  const hklm = new Map<string, { tipo: 'REG_DWORD' | 'REG_SZ'; dato: string }>(
    Object.entries(init?.hklm ?? {}),
  );
  const servicios = new Map<string, LecturaServicio>(Object.entries(init?.servicios ?? {}));
  const elevados: { pasos: PasoElevado[]; regops: OpHklm[] }[] = [];
  const escritos: { ruta: string; nombre: string; tipo: string; dato: string }[] = [];
  const borrados: string[] = [];
  let estadoGuardado: EstadoOptimizacion | null = null;
  let reinicios = 0;
  let puntoLlamado = 0;
  const ok: ResultadoEscritura = { ok: true };
  const deps: DepsOptimizacion = {
    async leerRegistro(ruta, nombre): Promise<LecturaRegistro> {
      const v = registro.get(`${ruta}|${nombre}`);
      return v ? { tipo: v.tipo, dato: v.dato } : { ausente: true };
    },
    async escribirRegistro(ruta, nombre, tipo, dato) {
      if (init?.escrituraFalla) return init.escrituraFalla;
      escritos.push({ ruta, nombre, tipo, dato });
      registro.set(`${ruta}|${nombre}`, { tipo, dato });
      return ok;
    },
    async borrarRegistro(ruta, nombre) {
      borrados.push(`${ruta}|${nombre}`);
      registro.delete(`${ruta}|${nombre}`);
      return ok;
    },
    async leerServicios(nombres) {
      const r: Record<string, LecturaServicio> = {};
      for (const n of nombres) r[n] = servicios.get(n) ?? 'ausente';
      return r;
    },
    async planesEnergia() {
      return {
        activo: init?.planActivo ?? GUID_EQUILIBRADO,
        guids: init?.planes ?? [GUID_EQUILIBRADO, GUID_ALTO],
      };
    },
    async discoSistemaSsd() {
      return init?.ssd ?? true;
    },
    async leerComando(comando) {
      if (comando !== 'ntfs-ultimo-acceso') return null;
      return init && 'ultimoAcceso' in init ? (init.ultimoAcceso ?? null) : '2';
    },
    async leerRegistroHklm(clave, nombre): Promise<LecturaRegistro> {
      const v = hklm.get(`${clave}|${nombre}`);
      return v ? { tipo: v.tipo, dato: v.dato } : { ausente: true };
    },
    async aplicarElevado(plan) {
      elevados.push(plan);
      if (init?.elevadoOk === false) return { ok: false, motivo: 'error', detalle: 'falló' };
      // Aplica las escrituras HKLM al mapa en memoria (para comprobar round-trips de deshacer).
      for (const op of plan.regops) {
        const clave = `${op.clave}|${op.nombre}`;
        if (op.accion === 'fijar') hklm.set(clave, { tipo: op.tipo, dato: op.dato });
        else hklm.delete(clave);
      }
      return ok;
    },
    async reiniciarExplorador() {
      reinicios++;
      return ok;
    },
    async crearPunto() {
      puntoLlamado++;
      return init?.punto ?? ok;
    },
    async guardarEstado(e) {
      estadoGuardado = e;
    },
    async cargarEstadoReciente() {
      return estadoGuardado;
    },
    async borrarEstado() {
      estadoGuardado = null;
    },
    ahora: () => 1_700_000_000_000,
  };
  return {
    deps,
    elevados,
    escritos,
    borrados,
    get estado() {
      return estadoGuardado;
    },
    set estado(e: EstadoOptimizacion | null) {
      estadoGuardado = e;
    },
    get reinicios() {
      return reinicios;
    },
    get puntoLlamado() {
      return puntoLlamado;
    },
  };
}

const defSZ: ValorRegistro = {
  ruta: 'HKCU\\Control Panel\\Desktop\\WindowMetrics',
  nombre: 'MinAnimate',
  tipo: 'REG_SZ',
  objetivo: '0',
  permitidos: ['0', '1'],
};
const defDWORD: ValorRegistro = {
  ruta: 'HKCU\\X',
  nombre: 'Y',
  tipo: 'REG_DWORD',
  objetivo: '0',
  permitidos: ['0', '1'],
};

describe('lista cerrada', () => {
  it('no incluye ningún ajuste de seguridad prohibido', () => {
    const texto = JSON.stringify(AJUSTES_OPTIMIZACION).toLowerCase();
    for (const prohibido of [
      'defender',
      'firewall',
      'windowsupdate',
      'wuauserv',
      'smartscreen',
      'uac',
      'bitlocker',
      'deviceguard',
      'hypervisor',
    ]) {
      expect(texto, prohibido).not.toContain(prohibido);
    }
  });

  it('el mínimo es solo HKCU sin admin', () => {
    for (const a of AJUSTES_OPTIMIZACION) {
      if (a.minimo) expect(a.necesitaAdmin).toBe(false);
    }
  });
});

describe('validación del valor guardado (primera barrera)', () => {
  it('conserva el tipo: un DWORD donde se espera SZ se rechaza', () => {
    expect(validarRegistroGuardado(defSZ, { tipo: 'REG_DWORD', dato: '1' })).toBeNull();
    expect(validarRegistroGuardado(defSZ, { tipo: 'REG_SZ', dato: '1' })).toEqual({
      tipo: 'REG_SZ',
      dato: '1',
    });
  });

  it('rechaza un dato fuera del conjunto permitido', () => {
    expect(validarRegistroGuardado(defDWORD, { tipo: 'REG_DWORD', dato: '999' })).toBeNull();
    expect(validarRegistroGuardado(defDWORD, { tipo: 'REG_DWORD', dato: 'rm -rf' })).toBeNull();
  });

  it('acepta «ausente» (para borrar al restaurar)', () => {
    expect(validarRegistroGuardado(defDWORD, { ausente: true })).toEqual({ ausente: true });
  });

  it('valida el inicio de servicio contra los cuatro válidos', () => {
    expect(validarInicioGuardado('Manual')).toBe('Manual');
    expect(validarInicioGuardado('auto; evil')).toBeNull();
    expect(validarInicioGuardado(42)).toBeNull();
  });

  it('mapea el inicio a sc.exe', () => {
    expect(inicioASc('Manual')).toBe('demand');
    expect(inicioASc('AutomaticoRetrasado')).toBe('delayed-auto');
  });
});

describe('pasos elevados (desde la lista, por ID)', () => {
  it('aplicar: servicios de Xbox a Manual y plan de energía', () => {
    const plan = pasosAplicar(['svc-xbox', 'energia-alto-rendimiento'], [GUID_ALTO.toLowerCase()]);
    expect(plan.pasos).toContainEqual({
      archivo: 'sc.exe',
      args: ['config', 'XblAuthManager', 'start=', 'demand'],
    });
    expect(plan.pasos).toContainEqual({ archivo: 'powercfg.exe', args: ['/setactive', GUID_ALTO] });
    expect(plan.regops).toHaveLength(0);
  });

  it('aplicar: la energía se omite si el plan no está disponible (Modern Standby)', () => {
    const plan = pasosAplicar(['energia-alto-rendimiento'], [GUID_EQUILIBRADO.toLowerCase()]);
    expect(plan.pasos).toHaveLength(0);
  });

  it('aplicar: una directiva HKLM produce una operación «fijar» (no un paso exe)', () => {
    const plan = pasosAplicar(['hklm-telemetria'], []);
    expect(plan.pasos).toHaveLength(0);
    expect(plan.regops).toEqual([
      {
        accion: 'fijar',
        clave: 'HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\DataCollection',
        nombre: 'AllowTelemetry',
        tipo: 'REG_DWORD',
        dato: '1',
      },
    ]);
  });

  it('deshacer: usa solo el previo validado; un previo manipulado se ignora', () => {
    const estado: EstadoOptimizacion = {
      version: 1,
      fecha: 'x',
      ajustes: {
        'svc-mapas': {
          clase: 'servicio',
          servicios: [{ servicio: 'MapsBroker', previo: 'Automatico' as LecturaServicio }],
        },
        'svc-xbox': {
          clase: 'servicio',
          // manipulado: servicio ajeno a la lista + inicio inválido
          servicios: [
            { servicio: 'EvilSvc', previo: 'Manual' as LecturaServicio },
            { servicio: 'XblAuthManager', previo: 'auto; evil' as unknown as LecturaServicio },
          ],
        },
      },
    };
    const { pasos, ignorados } = pasosDeshacer(estado, []);
    expect(pasos).toEqual([
      { archivo: 'sc.exe', args: ['config', 'MapsBroker', 'start=', 'auto'] },
    ]);
    expect(ignorados).toContain('svc-xbox:EvilSvc');
    expect(ignorados).toContain('svc-xbox:XblAuthManager');
  });
});

describe('ServicioOptimizacion.aplicar', () => {
  it('sin confirmador FALLA CERRADO', async () => {
    const h = dobles();
    const s = new ServicioOptimizacion(h.deps);
    const r = await s.aplicar(['priv-advertising-id']);
    expect(r.ok).toBe(false);
    expect(r.motivo).toBe('denegado');
    expect(h.escritos).toHaveLength(0);
  });

  it('confirmador que dice no → cancelado, sin tocar nada', async () => {
    const h = dobles();
    const s = new ServicioOptimizacion(h.deps);
    s.fijarConfirmador(async () => false);
    const r = await s.aplicar(['priv-advertising-id']);
    expect(r.motivo).toBe('cancelado');
    expect(h.escritos).toHaveLength(0);
    expect(h.estado).toBeNull();
  });

  it('camino feliz: guarda el previo, aplica HKCU y un solo lote elevado, pide reinicio del Explorador', async () => {
    const h = dobles({ servicios: { MapsBroker: 'Automatico' } });
    const s = new ServicioOptimizacion(h.deps);
    s.fijarConfirmador(async () => true);
    const r = await s.aplicar(['ui-animaciones', 'svc-mapas']);
    expect(r.ok).toBe(true);
    expect(r.hechos).toEqual(['ui-animaciones', 'svc-mapas']);
    expect(r.requiereReinicioExplorador).toBe(true);
    // MinAnimate se escribe como REG_SZ (no DWORD).
    expect(h.escritos).toContainEqual({
      ruta: 'HKCU\\Control Panel\\Desktop\\WindowMetrics',
      nombre: 'MinAnimate',
      tipo: 'REG_SZ',
      dato: '0',
    });
    // Un solo lote elevado con MapsBroker a Manual.
    expect(h.elevados).toHaveLength(1);
    expect(h.elevados[0]!.pasos).toContainEqual({
      archivo: 'sc.exe',
      args: ['config', 'MapsBroker', 'start=', 'demand'],
    });
    // Estado previo guardado para deshacer.
    expect(h.estado?.ajustes['svc-mapas']).toEqual({
      clase: 'servicio',
      servicios: [{ servicio: 'MapsBroker', previo: 'Automatico' }],
    });
  });

  it('omite lo ya aplicado y no eleva si nada cambia', async () => {
    const h = dobles({
      registro: {
        'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\AdvertisingInfo|Enabled': {
          tipo: 'REG_DWORD',
          dato: '0',
        },
      },
    });
    const s = new ServicioOptimizacion(h.deps);
    s.fijarConfirmador(async () => true);
    const r = await s.aplicar(['priv-advertising-id']);
    expect(r.ok).toBe(true);
    expect(r.hechos).toHaveLength(0);
    expect(r.omitidos).toContain('priv-advertising-id');
    expect(h.escritos).toHaveLength(0);
  });

  it('energía no disponible → se omite, no se eleva', async () => {
    const h = dobles({ planes: [GUID_EQUILIBRADO], planActivo: GUID_EQUILIBRADO });
    const s = new ServicioOptimizacion(h.deps);
    s.fijarConfirmador(async () => true);
    const r = await s.aplicar(['energia-alto-rendimiento']);
    expect(r.omitidos).toContain('energia-alto-rendimiento');
    expect(h.elevados).toHaveLength(0);
  });

  it('un ID fuera de la lista lanza', async () => {
    const h = dobles();
    const s = new ServicioOptimizacion(h.deps);
    s.fijarConfirmador(async () => true);
    await expect(s.aplicar(['evil'])).rejects.toThrow();
  });

  it('com-extensiones (1.0.2) escribe HideFileExt=0 y pide reiniciar el Explorador', async () => {
    const h = dobles();
    const s = new ServicioOptimizacion(h.deps);
    s.fijarConfirmador(async () => true);
    const r = await s.aplicar(['com-extensiones']);
    expect(r.ok).toBe(true);
    expect(r.hechos).toContain('com-extensiones');
    expect(h.escritos).toContainEqual({
      ruta: 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced',
      nombre: 'HideFileExt',
      tipo: 'REG_DWORD',
      dato: '0',
    });
    expect(r.requiereReinicioExplorador).toBe(true);
  });

  it('rend-gamedvr (1.0.2) escribe los dos valores HKCU del Game DVR', async () => {
    const h = dobles();
    const s = new ServicioOptimizacion(h.deps);
    s.fijarConfirmador(async () => true);
    const r = await s.aplicar(['rend-gamedvr']);
    expect(r.ok).toBe(true);
    expect(h.escritos.map((e) => e.nombre).sort()).toEqual([
      'AppCaptureEnabled',
      'GameDVR_Enabled',
    ]);
  });

  it('los tweaks nuevos de 1.0.2 NO están en el mínimo', () => {
    const nuevos = [
      'priv-background-apps',
      'priv-lockscreen-ads',
      'rend-gamedvr',
      'com-extensiones',
    ];
    for (const id of nuevos) {
      const a = AJUSTES_OPTIMIZACION.find((x) => x.id === id);
      expect(a, id).toBeDefined();
      expect(a?.minimo, id).toBe(false);
    }
  });

  it('svc-telemetria y svc-fax (1.0.2) van a Manual, nunca Deshabilitado', async () => {
    const h = dobles({ servicios: { DiagTrack: 'Automatico', Fax: 'Manual' } });
    const s = new ServicioOptimizacion(h.deps);
    s.fijarConfirmador(async () => true);
    const r = await s.aplicar(['svc-telemetria', 'svc-fax']);
    expect(r.ok).toBe(true);
    // Fax ya está en Manual → se omite; DiagTrack pasa a Manual (start= demand).
    expect(r.hechos).toContain('svc-telemetria');
    expect(r.omitidos).toContain('svc-fax');
    expect(h.elevados[0]!.pasos).toContainEqual({
      archivo: 'sc.exe',
      args: ['config', 'DiagTrack', 'start=', 'demand'],
    });
    expect(h.estado?.ajustes['svc-telemetria']).toEqual({
      clase: 'servicio',
      servicios: [{ servicio: 'DiagTrack', previo: 'Automatico' }],
    });
  });

  it('svc-sysmain se aplica cuando el disco es SSD', async () => {
    const h = dobles({ ssd: true, servicios: { SysMain: 'Automatico' } });
    const s = new ServicioOptimizacion(h.deps);
    s.fijarConfirmador(async () => true);
    const r = await s.aplicar(['svc-sysmain']);
    expect(r.hechos).toContain('svc-sysmain');
    expect(h.elevados[0]!.pasos).toContainEqual({
      archivo: 'sc.exe',
      args: ['config', 'SysMain', 'start=', 'demand'],
    });
  });

  it('svc-sysmain NO se aplica si el disco no es SSD (se omite, no eleva)', async () => {
    const h = dobles({ ssd: false, servicios: { SysMain: 'Automatico' } });
    const s = new ServicioOptimizacion(h.deps);
    s.fijarConfirmador(async () => true);
    const r = await s.aplicar(['svc-sysmain']);
    expect(r.omitidos).toContain('svc-sysmain');
    expect(r.hechos).not.toContain('svc-sysmain');
    expect(h.elevados).toHaveLength(0);
  });

  it('vista previa: svc-sysmain no disponible sin SSD, disponible con SSD', async () => {
    const sinSsd = new ServicioOptimizacion(dobles({ ssd: false }).deps);
    const filaSin = (await sinSsd.vistaPrevia()).find((f) => f.id === 'svc-sysmain');
    expect(filaSin?.noDisponible).toBe(true);
    const conSsd = new ServicioOptimizacion(dobles({ ssd: true }).deps);
    const filaCon = (await conSsd.vistaPrevia()).find((f) => f.id === 'svc-sysmain');
    expect(filaCon?.noDisponible).toBe(false);
  });

  it('rend-ultimo-acceso (1.0.2) desactiva el último acceso NTFS y guarda el previo', async () => {
    const h = dobles({ ultimoAcceso: '2' });
    const s = new ServicioOptimizacion(h.deps);
    s.fijarConfirmador(async () => true);
    const r = await s.aplicar(['rend-ultimo-acceso']);
    expect(r.ok).toBe(true);
    expect(r.hechos).toContain('rend-ultimo-acceso');
    expect(h.elevados[0]!.pasos).toContainEqual({
      archivo: 'fsutil.exe',
      args: ['behavior', 'set', 'disablelastaccess', '1'],
    });
    expect(h.estado?.ajustes['rend-ultimo-acceso']).toEqual({
      clase: 'comando',
      comando: 'ntfs-ultimo-acceso',
      previo: '2',
    });
  });

  it('rend-ultimo-acceso se omite si ya está en el objetivo', async () => {
    const h = dobles({ ultimoAcceso: '1' });
    const s = new ServicioOptimizacion(h.deps);
    s.fijarConfirmador(async () => true);
    const r = await s.aplicar(['rend-ultimo-acceso']);
    expect(r.omitidos).toContain('rend-ultimo-acceso');
    expect(h.elevados).toHaveLength(0);
  });

  it('rend-ultimo-acceso NO se aplica si no se puede leer el estado (sin cómo deshacer)', async () => {
    const h = dobles({ ultimoAcceso: null });
    const s = new ServicioOptimizacion(h.deps);
    s.fijarConfirmador(async () => true);
    const r = await s.aplicar(['rend-ultimo-acceso']);
    expect(r.omitidos).toContain('rend-ultimo-acceso');
    expect(r.hechos).not.toContain('rend-ultimo-acceso');
    expect(h.elevados).toHaveLength(0);
  });

  it('vista previa: rend-ultimo-acceso según el estado leído', async () => {
    const yaOk = new ServicioOptimizacion(dobles({ ultimoAcceso: '1' }).deps);
    expect((await yaOk.vistaPrevia()).find((f) => f.id === 'rend-ultimo-acceso')?.yaAplicado).toBe(
      true,
    );
    const sinLeer = new ServicioOptimizacion(dobles({ ultimoAcceso: null }).deps);
    expect(
      (await sinLeer.vistaPrevia()).find((f) => f.id === 'rend-ultimo-acceso')?.noDisponible,
    ).toBe(true);
  });

  it('deshacer de rend-ultimo-acceso restaura el valor previo, pero solo si es válido', () => {
    const base = {
      version: 1 as const,
      fecha: '2024-01-01T00:00:00.000Z',
      ajustes: {
        'rend-ultimo-acceso': {
          clase: 'comando' as const,
          comando: 'ntfs-ultimo-acceso',
          previo: '2',
        },
      },
    };
    const { pasos } = pasosDeshacer(base, []);
    expect(pasos).toContainEqual({
      archivo: 'fsutil.exe',
      args: ['behavior', 'set', 'disablelastaccess', '2'],
    });
    // Un previo fuera de los valores válidos se ignora (no se restaura a ciegas).
    const malo = {
      ...base,
      ajustes: {
        'rend-ultimo-acceso': {
          clase: 'comando' as const,
          comando: 'ntfs-ultimo-acceso',
          previo: '9',
        },
      },
    };
    const res = pasosDeshacer(malo, []);
    expect(res.pasos).toHaveLength(0);
    expect(res.ignorados).toContain('rend-ultimo-acceso');
  });
});

describe('ServicioOptimizacion.aplicar — punto de restauración', () => {
  it('con crearPunto crea el punto ANTES de aplicar y confirma con los datos correctos', async () => {
    const h = dobles();
    const s = new ServicioOptimizacion(h.deps);
    let visto: DatosConfirmarOptimizar | null = null;
    s.fijarConfirmador(async (d) => {
      visto = d;
      return true;
    });
    const r = await s.aplicar(['priv-advertising-id'], { crearPunto: true });
    expect(r.ok).toBe(true);
    expect(h.puntoLlamado).toBe(1);
    expect(visto).toMatchObject({ accion: 'aplicar', crearPunto: true });
    expect(h.escritos).toHaveLength(1);
  });

  it('sin crearPunto no crea ningún punto', async () => {
    const h = dobles();
    const s = new ServicioOptimizacion(h.deps);
    s.fijarConfirmador(async () => true);
    const r = await s.aplicar(['priv-advertising-id']);
    expect(r.ok).toBe(true);
    expect(h.puntoLlamado).toBe(0);
  });

  it('punto reciente (<24 h): no aplica nada y pide decidir', async () => {
    const h = dobles({ punto: { ok: false, motivo: 'error', detalle: 'punto-reciente' } });
    const s = new ServicioOptimizacion(h.deps);
    s.fijarConfirmador(async () => true);
    const r = await s.aplicar(['priv-advertising-id'], { crearPunto: true });
    expect(r).toMatchObject({ ok: false, motivo: 'punto', punto: 'reciente' });
    expect(h.escritos).toHaveLength(0);
    expect(h.estado).toBeNull();
  });

  it('protección del sistema apagada: no aplica nada', async () => {
    const h = dobles({ punto: { ok: false, motivo: 'error', detalle: 'proteccion-sistema' } });
    const s = new ServicioOptimizacion(h.deps);
    s.fijarConfirmador(async () => true);
    const r = await s.aplicar(['priv-advertising-id'], { crearPunto: true });
    expect(r).toMatchObject({ ok: false, motivo: 'punto', punto: 'proteccion-apagada' });
    expect(h.escritos).toHaveLength(0);
  });

  it('fallo al crear el punto: no aplica nada', async () => {
    const h = dobles({ punto: { ok: false, motivo: 'error', detalle: 'otro' } });
    const s = new ServicioOptimizacion(h.deps);
    s.fijarConfirmador(async () => true);
    const r = await s.aplicar(['priv-advertising-id'], { crearPunto: true });
    expect(r).toMatchObject({ ok: false, motivo: 'punto', punto: 'fallo' });
    expect(h.escritos).toHaveLength(0);
  });

  it('carpeta de datos de prueba: el punto bloqueado avisa de aislamiento, no es «punto»', async () => {
    const h = dobles({
      punto: {
        ok: false,
        motivo: 'denegado',
        detalle: 'carpeta de datos de prueba (WOLFCORE_DATOS)',
        aislado: true,
      },
    });
    const s = new ServicioOptimizacion(h.deps);
    s.fijarConfirmador(async () => true);
    const r = await s.aplicar(['priv-advertising-id'], { crearPunto: true });
    expect(r).toMatchObject({ ok: false, aislado: true });
    expect(r.motivo).not.toBe('punto');
    expect(h.escritos).toHaveLength(0);
  });

  it('carpeta de datos de prueba: la escritura bloqueada propaga aislado', async () => {
    const h = dobles({
      escrituraFalla: {
        ok: false,
        motivo: 'denegado',
        detalle: 'carpeta de datos de prueba (WOLFCORE_DATOS)',
        aislado: true,
      },
    });
    const s = new ServicioOptimizacion(h.deps);
    s.fijarConfirmador(async () => true);
    const r = await s.aplicar(['priv-advertising-id']);
    expect(r).toMatchObject({ ok: false, aislado: true });
  });

  it('UAC del punto cancelado: cancela todo, no aplica', async () => {
    const h = dobles({ punto: { ok: false, motivo: 'cancelado' } });
    const s = new ServicioOptimizacion(h.deps);
    s.fijarConfirmador(async () => true);
    const r = await s.aplicar(['priv-advertising-id'], { crearPunto: true });
    expect(r.motivo).toBe('cancelado');
    expect(h.escritos).toHaveLength(0);
  });
});

// Optimizar 1.0.2 (C2b-2): directivas de HKLM (telemetría AllowTelemetry=1), vía escritor .NET.
const CLAVE_TELE = 'HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\DataCollection';
const K_TELE = `${CLAVE_TELE}|AllowTelemetry`;

describe('ServicioOptimizacion — directivas HKLM', () => {
  it('aplicar: guarda el previo (lectura sin elevar), eleva una operación «fijar» y no toca el Explorador', async () => {
    const h = dobles(); // AllowTelemetry ausente
    const s = new ServicioOptimizacion(h.deps);
    s.fijarConfirmador(async () => true);
    const r = await s.aplicar(['hklm-telemetria']);
    expect(r.ok).toBe(true);
    expect(r.hechos).toEqual(['hklm-telemetria']);
    expect(r.requiereReinicioExplorador).toBe(false); // HKLM no es HKCU
    expect(h.escritos).toHaveLength(0); // no pasa por el mecanismo HKCU
    expect(h.elevados).toHaveLength(1);
    expect(h.elevados[0]!.regops).toEqual([
      {
        accion: 'fijar',
        clave: CLAVE_TELE,
        nombre: 'AllowTelemetry',
        tipo: 'REG_DWORD',
        dato: '1',
      },
    ]);
    expect(h.estado?.ajustes['hklm-telemetria']).toEqual({
      clase: 'hklm',
      valores: [{ ruta: CLAVE_TELE, nombre: 'AllowTelemetry', previo: { ausente: true } }],
    });
  });

  it('ya aplicado (AllowTelemetry=1): se omite, nada que elevar', async () => {
    const h = dobles({ hklm: { [K_TELE]: { tipo: 'REG_DWORD', dato: '1' } } });
    const s = new ServicioOptimizacion(h.deps);
    s.fijarConfirmador(async () => true);
    const r = await s.aplicar(['hklm-telemetria']);
    expect(r.ok).toBe(true);
    expect(r.omitidos).toContain('hklm-telemetria');
    expect(h.elevados).toHaveLength(0);
  });

  it('vista previa: «ya aplicado» solo si el valor coincide con el objetivo', async () => {
    const aplicado = dobles({ hklm: { [K_TELE]: { tipo: 'REG_DWORD', dato: '1' } } });
    const noAplicado = dobles({ hklm: { [K_TELE]: { tipo: 'REG_DWORD', dato: '3' } } });
    const fila = async (h: ReturnType<typeof dobles>) =>
      (await new ServicioOptimizacion(h.deps).vistaPrevia()).find(
        (f) => f.id === 'hklm-telemetria',
      );
    expect((await fila(aplicado))?.yaAplicado).toBe(true);
    expect((await fila(noAplicado))?.yaAplicado).toBe(false);
  });

  it('round-trip: deshacer BORRA el valor si antes no existía', async () => {
    const h = dobles(); // ausente
    const s = new ServicioOptimizacion(h.deps);
    s.fijarConfirmador(async () => true);
    await s.aplicar(['hklm-telemetria']);
    expect(h.elevados[0]!.regops[0]).toMatchObject({ accion: 'fijar', dato: '1' });
    const r = await s.deshacer();
    expect(r.ok).toBe(true);
    expect(r.hechos).toContain('hklm-telemetria');
    expect(h.elevados[1]!.regops).toEqual([
      { accion: 'borrar', clave: CLAVE_TELE, nombre: 'AllowTelemetry' },
    ]);
  });

  it('deshacer: restaura el valor previo válido (3)', async () => {
    const h = dobles();
    const s = new ServicioOptimizacion(h.deps);
    s.fijarConfirmador(async () => true);
    h.estado = {
      version: 1,
      fecha: 'x',
      ajustes: {
        'hklm-telemetria': {
          clase: 'hklm',
          valores: [
            {
              ruta: CLAVE_TELE,
              nombre: 'AllowTelemetry',
              previo: { tipo: 'REG_DWORD', dato: '3' },
            },
          ],
        },
      },
    };
    const r = await s.deshacer();
    expect(r.ok).toBe(true);
    expect(h.elevados[0]!.regops).toEqual([
      {
        accion: 'fijar',
        clave: CLAVE_TELE,
        nombre: 'AllowTelemetry',
        tipo: 'REG_DWORD',
        dato: '3',
      },
    ]);
  });

  it('deshacer: un previo manipulado (fuera del conjunto permitido) se ignora', async () => {
    const h = dobles();
    const s = new ServicioOptimizacion(h.deps);
    s.fijarConfirmador(async () => true);
    h.estado = {
      version: 1,
      fecha: 'x',
      ajustes: {
        'hklm-telemetria': {
          clase: 'hklm',
          // '9' no está en permitidos; tipo cambiado tampoco valdría.
          valores: [
            {
              ruta: CLAVE_TELE,
              nombre: 'AllowTelemetry',
              previo: { tipo: 'REG_DWORD', dato: '9' },
            },
          ],
        },
      },
    };
    const r = await s.deshacer();
    expect(r.ok).toBe(true);
    expect(r.ignorados).toContain('hklm-telemetria:AllowTelemetry');
    expect(h.elevados).toHaveLength(0); // nada válido que elevar
  });

  it('un ajuste con varios valores (Edge) eleva una «fijar» por valor y guarda cada previo', async () => {
    const CLAVE_EDGE = 'HKLM\\SOFTWARE\\Policies\\Microsoft\\Edge';
    const h = dobles(); // los tres ausentes
    const s = new ServicioOptimizacion(h.deps);
    s.fijarConfirmador(async () => true);
    const r = await s.aplicar(['hklm-edge-telemetria']);
    expect(r.ok).toBe(true);
    expect(r.hechos).toEqual(['hklm-edge-telemetria']);
    expect(h.elevados).toHaveLength(1);
    expect(h.elevados[0]!.regops).toEqual([
      {
        accion: 'fijar',
        clave: CLAVE_EDGE,
        nombre: 'MetricsReportingEnabled',
        tipo: 'REG_DWORD',
        dato: '0',
      },
      {
        accion: 'fijar',
        clave: CLAVE_EDGE,
        nombre: 'PersonalizationReportingEnabled',
        tipo: 'REG_DWORD',
        dato: '0',
      },
      {
        accion: 'fijar',
        clave: CLAVE_EDGE,
        nombre: 'ShowRecommendationsEnabled',
        tipo: 'REG_DWORD',
        dato: '0',
      },
    ]);
    expect(h.estado?.ajustes['hklm-edge-telemetria']).toEqual({
      clase: 'hklm',
      valores: [
        { ruta: CLAVE_EDGE, nombre: 'MetricsReportingEnabled', previo: { ausente: true } },
        { ruta: CLAVE_EDGE, nombre: 'PersonalizationReportingEnabled', previo: { ausente: true } },
        { ruta: CLAVE_EDGE, nombre: 'ShowRecommendationsEnabled', previo: { ausente: true } },
      ],
    });
  });

  it('el confirmador recibe tocaHklm=true solo si el lote incluye alguna directiva HKLM', async () => {
    const capturar = async (ids: string[]) => {
      const h = dobles();
      const s = new ServicioOptimizacion(h.deps);
      let visto: DatosConfirmarOptimizar | null = null;
      s.fijarConfirmador(async (d) => {
        visto = d;
        return true;
      });
      await s.aplicar(ids);
      return visto!;
    };
    expect((await capturar(['priv-advertising-id'])).tocaHklm).toBe(false);
    expect((await capturar(['priv-advertising-id', 'hklm-telemetria'])).tocaHklm).toBe(true);
  });
});

// Optimizar 1.0.2 (C2c): hibernación (powercfg) y arranque rápido (HiberbootEnabled), acoplados en
// el deshacer. La hibernación se lee SIN elevar (HibernateEnabled solo-lectura + HiberbootEnabled).
describe('ServicioOptimizacion — hibernación y arranque rápido', () => {
  const K_HIB = 'HKLM\\SYSTEM\\CurrentControlSet\\Control\\Power|HibernateEnabled';
  const CLAVE_HB = 'HKLM\\SYSTEM\\CurrentControlSet\\Control\\Session Manager\\Power';
  const K_HB = `${CLAVE_HB}|HiberbootEnabled`;
  const PASO_OFF = { archivo: 'powercfg.exe', args: ['/hibernate', 'off'] };
  const PASO_ON = { archivo: 'powercfg.exe', args: ['/hibernate', 'on'] };

  it('pasosAplicar: la hibernación es un solo paso powercfg /hibernate off, sin regops', () => {
    const plan = pasosAplicar(['rend-hibernacion'], []);
    expect(plan.pasos).toEqual([PASO_OFF]);
    expect(plan.regops).toEqual([]);
  });

  it('aplicar: lee ambos sin elevar, guarda los dos previos y eleva solo powercfg off', async () => {
    const h = dobles({
      hklm: { [K_HIB]: { tipo: 'REG_DWORD', dato: '1' }, [K_HB]: { tipo: 'REG_DWORD', dato: '1' } },
    });
    const s = new ServicioOptimizacion(h.deps);
    s.fijarConfirmador(async () => true);
    const r = await s.aplicar(['rend-hibernacion']);
    expect(r.ok).toBe(true);
    expect(r.hechos).toEqual(['rend-hibernacion']);
    expect(r.requiereReinicioExplorador).toBe(false);
    expect(h.elevados).toHaveLength(1);
    expect(h.elevados[0]!.pasos).toEqual([PASO_OFF]);
    expect(h.elevados[0]!.regops).toEqual([]);
    expect(h.estado?.ajustes['rend-hibernacion']).toEqual({
      clase: 'hibernacion',
      hibernatePrevio: { tipo: 'REG_DWORD', dato: '1' },
      hiberbootPrevio: { tipo: 'REG_DWORD', dato: '1' },
    });
  });

  it('ya aplicado (HibernateEnabled=0): se omite', async () => {
    const h = dobles({ hklm: { [K_HIB]: { tipo: 'REG_DWORD', dato: '0' } } });
    const s = new ServicioOptimizacion(h.deps);
    s.fijarConfirmador(async () => true);
    const r = await s.aplicar(['rend-hibernacion']);
    expect(r.omitidos).toContain('rend-hibernacion');
    expect(h.elevados).toHaveLength(0);
  });

  it('no disponible (HibernateEnabled no legible): no se aplica y la vista previa lo marca', async () => {
    const h = dobles(); // ausente
    const s = new ServicioOptimizacion(h.deps);
    s.fijarConfirmador(async () => true);
    const r = await s.aplicar(['rend-hibernacion']);
    expect(r.omitidos).toContain('rend-hibernacion');
    expect(h.elevados).toHaveLength(0);
    const fila = (await s.vistaPrevia()).find((f) => f.id === 'rend-hibernacion');
    expect(fila?.noDisponible).toBe(true);
  });

  it('deshacer: re-enciende la hibernación y devuelve el arranque rápido a su previo (0)', async () => {
    const h = dobles();
    const s = new ServicioOptimizacion(h.deps);
    s.fijarConfirmador(async () => true);
    h.estado = {
      version: 1,
      fecha: 'x',
      ajustes: {
        'rend-hibernacion': {
          clase: 'hibernacion',
          hibernatePrevio: { tipo: 'REG_DWORD', dato: '1' },
          hiberbootPrevio: { tipo: 'REG_DWORD', dato: '0' },
        },
      },
    };
    const r = await s.deshacer();
    expect(r.ok).toBe(true);
    expect(h.elevados[0]!.pasos).toEqual([PASO_ON]);
    expect(h.elevados[0]!.regops).toEqual([
      {
        accion: 'fijar',
        clave: CLAVE_HB,
        nombre: 'HiberbootEnabled',
        tipo: 'REG_DWORD',
        dato: '0',
      },
    ]);
  });

  it('deshacer: si la hibernación ya estaba en 0, no la re-enciende; solo restaura el arranque rápido', async () => {
    const h = dobles();
    const s = new ServicioOptimizacion(h.deps);
    s.fijarConfirmador(async () => true);
    h.estado = {
      version: 1,
      fecha: 'x',
      ajustes: {
        'rend-hibernacion': {
          clase: 'hibernacion',
          hibernatePrevio: { tipo: 'REG_DWORD', dato: '0' },
          hiberbootPrevio: { tipo: 'REG_DWORD', dato: '1' },
        },
      },
    };
    const r = await s.deshacer();
    expect(r.ok).toBe(true);
    expect(h.elevados[0]?.pasos ?? []).toEqual([]);
    expect(h.elevados[0]!.regops).toEqual([
      {
        accion: 'fijar',
        clave: CLAVE_HB,
        nombre: 'HiberbootEnabled',
        tipo: 'REG_DWORD',
        dato: '1',
      },
    ]);
  });

  it('deshacer: un HibernateEnabled previo manipulado (9) se ignora y no toca la hibernación', async () => {
    const h = dobles();
    const s = new ServicioOptimizacion(h.deps);
    s.fijarConfirmador(async () => true);
    h.estado = {
      version: 1,
      fecha: 'x',
      ajustes: {
        'rend-hibernacion': {
          clase: 'hibernacion',
          hibernatePrevio: { tipo: 'REG_DWORD', dato: '9' },
          hiberbootPrevio: { tipo: 'REG_DWORD', dato: '1' },
        },
      },
    };
    const r = await s.deshacer();
    expect(r.ok).toBe(true);
    expect(r.ignorados).toContain('rend-hibernacion:HibernateEnabled');
    expect(h.elevados[0]?.pasos ?? []).toEqual([]);
  });

  it('arranque rápido (ajuste HKLM aparte): aplicar fija HiberbootEnabled=0', async () => {
    const h = dobles(); // ausente
    const s = new ServicioOptimizacion(h.deps);
    s.fijarConfirmador(async () => true);
    const r = await s.aplicar(['rend-arranque-rapido']);
    expect(r.ok).toBe(true);
    expect(r.hechos).toEqual(['rend-arranque-rapido']);
    expect(h.elevados[0]!.regops).toEqual([
      {
        accion: 'fijar',
        clave: CLAVE_HB,
        nombre: 'HiberbootEnabled',
        tipo: 'REG_DWORD',
        dato: '0',
      },
    ]);
  });
});

// Optimizar 1.0.2 (arreglo requerido por QA): el estado se FUSIONA entre lotes (no se sobrescribe),
// así que «Deshacer» restaura todo lo aplicado en varios lotes, no solo el último.
describe('ServicioOptimizacion — estado acumulado (varios lotes)', () => {
  const CLAVE_HB = 'HKLM\\SYSTEM\\CurrentControlSet\\Control\\Session Manager\\Power';
  const K_HIB = 'HKLM\\SYSTEM\\CurrentControlSet\\Control\\Power|HibernateEnabled';
  const K_HB = `${CLAVE_HB}|HiberbootEnabled`;
  const CLAVE_TELE = 'HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\DataCollection';

  it('un segundo lote no pisa el previo del primero (fusión conserva el original)', async () => {
    const h = dobles(); // AllowTelemetry y la clave de Copilot ausentes
    const s = new ServicioOptimizacion(h.deps);
    s.fijarConfirmador(async () => true);
    await s.aplicar(['hklm-telemetria']); // previo ausente; tras aplicar, AllowTelemetry=1
    await s.aplicar(['hklm-copilot']); // otro lote; NO debe pisar el previo de telemetría
    const ids = await s.idsGuardados();
    expect(ids).toContain('hklm-telemetria');
    expect(ids).toContain('hklm-copilot');
    const r = await s.deshacer();
    expect(r.ok).toBe(true);
    // Telemetría se BORRA (su previo original era ausente). Si el 2.º lote hubiera pisado el previo,
    // habría quedado el '1' ya aplicado y deshacer lo dejaría en 1 en vez de borrarlo.
    const ult = h.elevados[h.elevados.length - 1]!;
    expect(ult.regops).toContainEqual({
      accion: 'borrar',
      clave: CLAVE_TELE,
      nombre: 'AllowTelemetry',
    });
  });

  it('arranque rápido y luego hibernación en lotes distintos: deshacer devuelve HiberbootEnabled a 1', async () => {
    const h = dobles({
      hklm: {
        [K_HIB]: { tipo: 'REG_DWORD', dato: '1' }, // hibernación encendida
        [K_HB]: { tipo: 'REG_DWORD', dato: '1' }, // arranque rápido encendido (ORIGINAL)
      },
    });
    const s = new ServicioOptimizacion(h.deps);
    s.fijarConfirmador(async () => true);
    await s.aplicar(['rend-arranque-rapido']); // HiberbootEnabled → 0
    await s.aplicar(['rend-hibernacion']); // lee HiberbootEnabled ya en 0, powercfg off
    const r = await s.deshacer();
    expect(r.ok).toBe(true);
    const ult = h.elevados[h.elevados.length - 1]!;
    // UNA sola «fijar» de HiberbootEnabled, al ORIGINAL (1), la del ajuste más antiguo; no a 0.
    expect(ult.regops.filter((o) => o.nombre === 'HiberbootEnabled')).toEqual([
      {
        accion: 'fijar',
        clave: CLAVE_HB,
        nombre: 'HiberbootEnabled',
        tipo: 'REG_DWORD',
        dato: '1',
      },
    ]);
    // Y re-enciende la hibernación.
    expect(ult.pasos).toContainEqual({ archivo: 'powercfg.exe', args: ['/hibernate', 'on'] });
  });

  it('tras deshacer todo, el estado se borra', async () => {
    const h = dobles();
    const s = new ServicioOptimizacion(h.deps);
    s.fijarConfirmador(async () => true);
    await s.aplicar(['hklm-copilot']);
    expect(await s.idsGuardados()).toEqual(['hklm-copilot']);
    await s.deshacer();
    expect(await s.idsGuardados()).toEqual([]);
  });
});

describe('ServicioOptimizacion.deshacer', () => {
  const estadoUnAjuste = (): EstadoOptimizacion => ({
    version: 1,
    fecha: 'x',
    ajustes: {
      'ui-animaciones': {
        clase: 'registro',
        valores: [
          {
            ruta: 'HKCU\\Control Panel\\Desktop\\WindowMetrics',
            nombre: 'MinAnimate',
            previo: { tipo: 'REG_SZ', dato: '1' },
          },
        ],
      },
    },
  });

  it('sin confirmador FALLA CERRADO y no restaura nada', async () => {
    const h = dobles();
    h.estado = estadoUnAjuste();
    const s = new ServicioOptimizacion(h.deps);
    const r = await s.deshacer();
    expect(r.motivo).toBe('denegado');
    expect(h.escritos).toHaveLength(0);
  });

  it('confirmador que dice no → cancelado, sin restaurar nada', async () => {
    const h = dobles();
    h.estado = estadoUnAjuste();
    const s = new ServicioOptimizacion(h.deps);
    let visto: DatosConfirmarOptimizar | null = null;
    s.fijarConfirmador(async (d) => {
      visto = d;
      return false;
    });
    const r = await s.deshacer();
    expect(r.motivo).toBe('cancelado');
    expect(visto).toMatchObject({ accion: 'deshacer', crearPunto: false });
    expect(h.escritos).toHaveLength(0);
  });
});

describe('ServicioOptimizacion.deshacer', () => {
  it('restaura el valor previo con su tipo y borra lo que no existía', async () => {
    const h = dobles();
    h.estado = {
      version: 1,
      fecha: 'x',
      ajustes: {
        'ui-animaciones': {
          clase: 'registro',
          valores: [
            {
              ruta: 'HKCU\\Control Panel\\Desktop\\WindowMetrics',
              nombre: 'MinAnimate',
              previo: { tipo: 'REG_SZ', dato: '1' },
            },
            {
              ruta: 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced',
              nombre: 'TaskbarAnimations',
              previo: { ausente: true },
            },
          ],
        },
      },
    };
    const s = new ServicioOptimizacion(h.deps);
    s.fijarConfirmador(async () => true);
    const r = await s.deshacer();
    expect(r.ok).toBe(true);
    expect(h.escritos).toContainEqual({
      ruta: 'HKCU\\Control Panel\\Desktop\\WindowMetrics',
      nombre: 'MinAnimate',
      tipo: 'REG_SZ',
      dato: '1',
    });
    expect(h.borrados).toContain(
      'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced|TaskbarAnimations',
    );
  });

  it('un archivo de estado manipulado no cambia nada fuera de la lista', async () => {
    const h = dobles();
    h.estado = {
      version: 1,
      fecha: 'x',
      ajustes: {
        // ruta/nombre ajenos a la definición del ajuste: se ignora
        'ui-transparencia': {
          clase: 'registro',
          valores: [{ ruta: 'HKCU\\Evil', nombre: 'Pwn', previo: { tipo: 'REG_SZ', dato: 'x' } }],
        },
        // valor fuera del conjunto permitido: se ignora
        'priv-advertising-id': {
          clase: 'registro',
          valores: [
            {
              ruta: 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\AdvertisingInfo',
              nombre: 'Enabled',
              previo: { tipo: 'REG_DWORD', dato: '999' },
            },
          ],
        },
      },
    };
    const s = new ServicioOptimizacion(h.deps);
    s.fijarConfirmador(async () => true);
    const r = await s.deshacer();
    expect(h.escritos).toHaveLength(0);
    expect(h.borrados).toHaveLength(0);
    expect(r.ignorados).toContain('ui-transparencia:Pwn');
    expect(r.ignorados).toContain('priv-advertising-id:Enabled');
  });

  it('un ID desconocido en el estado no aborta el deshacer: va a ignorados y restaura el resto', async () => {
    const h = dobles();
    h.estado = {
      version: 1,
      fecha: 'x',
      ajustes: {
        // ID que ya no existe en la lista cerrada (JSON viejo o manipulado).
        'ajuste-inventado': {
          clase: 'registro',
          valores: [{ ruta: 'HKCU\\X', nombre: 'Y', previo: { tipo: 'REG_SZ', dato: '1' } }],
        },
        // Ajuste válido que SÍ debe restaurarse.
        'ui-animaciones': {
          clase: 'registro',
          valores: [
            {
              ruta: 'HKCU\\Control Panel\\Desktop\\WindowMetrics',
              nombre: 'MinAnimate',
              previo: { tipo: 'REG_SZ', dato: '1' },
            },
          ],
        },
      },
    };
    const s = new ServicioOptimizacion(h.deps);
    s.fijarConfirmador(async () => true);
    const r = await s.deshacer();
    expect(r.ok).toBe(true);
    expect(r.ignorados).toContain('ajuste-inventado');
    // El válido se restauró; nada del ID desconocido se tocó.
    expect(h.escritos).toContainEqual({
      ruta: 'HKCU\\Control Panel\\Desktop\\WindowMetrics',
      nombre: 'MinAnimate',
      tipo: 'REG_SZ',
      dato: '1',
    });
    expect(h.escritos).toHaveLength(1);
    expect(r.hechos).toContain('ui-animaciones');
    expect(r.hechos).not.toContain('ajuste-inventado');
  });
});

describe('reiniciar el Explorador', () => {
  const s = scriptReiniciarExplorador();
  it('mata por PID (regla del proyecto), nunca por nombre', () => {
    expect(s).toContain('Stop-Process -Id $shell.Id');
    expect(s).not.toContain('-Name explorer');
    expect(s).not.toMatch(/Stop-Process\s+-Name/);
    expect(s.toLowerCase()).not.toContain('taskkill');
  });
  it('se limita al shell de ESTA sesión y reinicia con ruta absoluta', () => {
    expect(s).toContain('$sid = (Get-Process -Id $PID).SessionId');
    expect(s).toContain('$_.SessionId -eq $sid');
    expect(s).toContain("Join-Path $env:SystemRoot 'explorer.exe'");
  });
});

describe('vistaPrevia', () => {
  it('marca energía no disponible y lo ya aplicado', async () => {
    const h = dobles({
      planes: [GUID_EQUILIBRADO],
      planActivo: GUID_EQUILIBRADO,
      registro: {
        'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\AdvertisingInfo|Enabled': {
          tipo: 'REG_DWORD',
          dato: '0',
        },
      },
    });
    const s = new ServicioOptimizacion(h.deps);
    const filas = await s.vistaPrevia();
    const energia = filas.find((f) => f.id === 'energia-alto-rendimiento');
    expect(energia?.noDisponible).toBe(true);
    const adv = filas.find((f) => f.id === 'priv-advertising-id');
    expect(adv?.yaAplicado).toBe(true);
  });
});
