import { mkdir, readdir, readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { quitarSecretos } from '../chat/guardia';
import type { MotorPreparado } from '../chat/servicio';
import { ErrorWolf } from '../errores';
import type { MensajeChatIa } from '../ia/proveedores';
import type { Rutas } from '../rutas';
import { escribirAtomico } from '../sitios/urlbase';
import type { Sitio } from '../tipos';
import { asegurarSecretos } from './construir';
import {
  interpretarRecorridoIa,
  MAX_DESCRIPCION_RECORRIDO_IA,
  sistemaGenerarRecorrido,
} from './ia';
import { parsearRecorrido, serializarRecorrido } from './md';
import {
  ejecutarPaso,
  reproducir,
  type EventoRecorrido,
  type NavegadorRecorrido,
  type ResultadoEjecucionPaso,
} from './motor';
import { origenPermitido } from './origen';
import {
  esObjetivoPeligroso,
  estadoParaIa,
  interpretarAccionIa,
  MAX_PASOS_PRUEBA,
  sistemaProbarRecorrido,
  TOPE_TIEMPO_PRUEBA_MS,
} from './probar';
import {
  esCampoSensible,
  esIdSecretoRecorrido,
  MAX_PASOS,
  RecorridoSchema,
  ResultadoRecorridoSchema,
  type Paso,
  type Recorrido,
  type ResultadoPaso,
  type ResultadoRecorrido,
} from './tipos';

/** Navegador abierto para una reproducción: el puerto más `cerrar()`. Lo da la app (Electron). */
export type NavegadorAbierto = NavegadorRecorrido & { cerrar: () => Promise<void> };

export interface DepsRecorridos {
  rutas: Pick<Rutas, 'resultadoRecorridos' | 'capturasRecorridos'>;
  leerSitios: () => Promise<Sitio[]>;
  /** Origen local actual del proyecto (http/https + puerto reales). */
  urlDe: (sitio: Sitio) => Promise<string>;
  emitir?: (e: EventoRecorrido) => void;
}

/**
 * Acceso al almacén de secretos (lo conecta la app, como el navegador): guarda y lee credenciales
 * de prueba por id; el valor nunca llega al renderer.
 */
export interface AlmacenRecorridos {
  leer: (id: string) => Promise<string | null>;
  guardar: (id: string, valor: string) => Promise<void>;
  borrar: (id: string) => Promise<void>;
  /**
   * Lista los ids guardados que empiezan por `prefijo` (para enumerar las credenciales de prueba
   * del proyecto). Opcional: si el almacén no sabe enumerar, «Probar con IA» simplemente no sugiere
   * ids a la IA (sigue pudiendo usarlos si la persona los nombra en la descripción).
   */
  listar?: (prefijo: string) => Promise<string[]>;
}

/** Resumen de un recorrido guardado, para la lista del renderer. */
export interface ResumenRecorrido {
  nombre: string;
  pasos: number;
  /** Si el .md no se pudo leer/validar. */
  error?: string;
}

function slug(s: string): string {
  const b = s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // quita acentos (ó→o) y la tilde de la ñ (ñ→n)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  return b || 'recorrido';
}

/** Un título corto para el recorrido generado, sacado de la primera línea de la descripción. */
function tituloDesde(descripcion: string): string {
  const linea = descripcion.split('\n')[0]?.trim() ?? '';
  return (linea || descripcion.trim() || 'Recorrido').slice(0, 60).trim() || 'Recorrido';
}

/** Resultado de «Generar con IA»: el recorrido propuesto (aún sin guardar) o el motivo del fallo. */
export type ResultadoGenerarRecorrido =
  | { ok: true; recorrido: Recorrido; modelo: string; proveedor: string; local: boolean }
  | { ok: false; motivo: 'descripcion' | 'sinRecorrido' | 'invalido' | 'cancelada' };

/**
 * Resultado de «Probar con IA»: el recorrido propuesto (de los pasos que salieron bien, aún SIN
 * guardar) más el informe de la sesión (cada paso con su captura), o el motivo del fallo.
 */
export type ResultadoProbarRecorrido =
  | {
      ok: true;
      recorrido: Recorrido;
      pasos: ResultadoPaso[];
      modelo: string;
      proveedor: string;
      local: boolean;
    }
  | { ok: false; motivo: 'descripcion' | 'origen' | 'sinPasos' | 'cancelada' };

/**
 * «Probar con IA»: en un campo sensible deja PASAR una única
 * cosa, la referencia a una credencial de prueba del proyecto (id bajo el prefijo fijo
 * `recorrido:<sitio>:_prueba:`); la persona la guardó en la pestaña y la IA nunca ve su valor.
 * Cualquier otra referencia a secreto, o un texto literal en un campo sensible, se escribe VACÍO.
 */
function prepararSensible(paso: Paso, prefijoPrueba: string): Paso {
  if (paso.tipo !== 'escribir') return paso;
  const sensible = 'secreto' in paso.valor || esCampoSensible(paso.campo);
  if (!sensible) return paso;
  if (
    'secreto' in paso.valor &&
    esIdSecretoRecorrido(paso.valor.secreto) &&
    paso.valor.secreto.startsWith(prefijoPrueba)
  )
    return paso;
  return { tipo: 'escribir', campo: paso.campo, valor: { texto: '' } };
}

/** Nombres de los campos sensibles ya vistos, para taparlos en todas las capturas de la sesión. */
function camposSensiblesDe(pasos: Paso[]): string[] {
  const set = new Set<string>();
  for (const p of pasos)
    if (p.tipo === 'escribir' && ('secreto' in p.valor || esCampoSensible(p.campo)))
      set.add(p.campo);
  return [...set];
}

/**
 * «Recorridos» (pruebas de recorrido): guarda recorridos como .md legibles dentro del proyecto
 * (`<proyecto>/.wolfcore/recorridos/<nombre>.md`, versionables) y los reproduce contra el sitio
 * LOCAL con el navegador que conecta la app (la misma ventana de capturas de la auditoría). Va de
 * uno en uno. No abre ningún navegador por su cuenta: la app lo pone con `fijarNavegador`.
 */
export class ServicioRecorridos {
  private actual: { control: AbortController } | null = null;
  private readonly ultimos = new Map<string, ResultadoRecorrido>();
  private abrir:
    | ((origen: string, carpetaCapturas: string, senal: AbortSignal) => Promise<NavegadorAbierto>)
    | null = null;
  private almacen: AlmacenRecorridos | null = null;
  private confirmador: ((paso: Paso) => Promise<boolean>) | null = null;

  constructor(private readonly d: DepsRecorridos) {}

  /** La app conecta el navegador (ventana de Electron) que conduce los recorridos. */
  fijarNavegador(
    fn: (origen: string, carpetaCapturas: string, senal: AbortSignal) => Promise<NavegadorAbierto>,
  ): void {
    this.abrir = fn;
  }

  /** La app conecta el almacén de secretos (para las credenciales de prueba por referencia). */
  fijarAlmacen(almacen: AlmacenRecorridos): void {
    this.almacen = almacen;
  }

  /**
   * La app conecta la confirmación NATIVA (diálogo del proceso principal) que «Probar con IA» pide
   * antes de pulsar algo que suene a acción destructiva o de envío. Sin ella, esos pasos NO se
   * corren (falla cerrado). La decisión nace en el proceso principal, nunca en la ventana.
   */
  fijarConfirmador(fn: (paso: Paso) => Promise<boolean>): void {
    this.confirmador = fn;
  }

  private secretos(): AlmacenRecorridos {
    if (!this.almacen)
      throw new ErrorWolf('recorridos.sin_almacen', 'El almacén de secretos no está listo.');
    return this.almacen;
  }

  private async sitio(sitioId: string): Promise<Sitio> {
    const s = (await this.d.leerSitios()).find((x) => x.id === sitioId);
    if (!s) throw new ErrorWolf('recorridos.sin_sitio', 'No se encontró el proyecto.');
    return s;
  }

  private carpetaMd(sitio: Sitio): string {
    return path.join(sitio.carpeta, '.wolfcore', 'recorridos');
  }

  private archivoMd(sitio: Sitio, nombre: string): string {
    return path.join(this.carpetaMd(sitio), `${slug(nombre)}.md`);
  }

  /** Lista los recorridos guardados del proyecto (nombre y número de pasos). */
  async listar(sitioId: string): Promise<ResumenRecorrido[]> {
    const sitio = await this.sitio(sitioId);
    let archivos: string[];
    try {
      archivos = (await readdir(this.carpetaMd(sitio))).filter((a) => a.endsWith('.md'));
    } catch {
      return [];
    }
    const out: ResumenRecorrido[] = [];
    for (const a of archivos.sort()) {
      try {
        const r = parsearRecorrido(await readFile(path.join(this.carpetaMd(sitio), a), 'utf8'));
        out.push({ nombre: r.nombre, pasos: r.pasos.length });
      } catch (e) {
        out.push({
          nombre: a.replace(/\.md$/, ''),
          pasos: 0,
          error: e instanceof Error ? e.message : 'no se pudo leer',
        });
      }
    }
    return out;
  }

  /** Lee un recorrido por nombre. */
  async leer(sitioId: string, nombre: string): Promise<Recorrido> {
    const sitio = await this.sitio(sitioId);
    let txt: string;
    try {
      txt = await readFile(this.archivoMd(sitio, nombre), 'utf8');
    } catch {
      throw new ErrorWolf('recorridos.sin_recorrido', 'No se encontró el recorrido.');
    }
    return parsearRecorrido(txt);
  }

  /**
   * Guarda (o reemplaza) un recorrido como .md. Refuerza las reglas de QA: rechaza un origen no
   * local, y pasa cualquier credencial en claro a una referencia a secreto antes de escribir el .md.
   */
  async guardar(sitioId: string, entrada: Recorrido): Promise<Recorrido> {
    const sitio = await this.sitio(sitioId);
    const v = RecorridoSchema.safeParse(entrada);
    if (!v.success) throw new ErrorWolf('recorridos.invalido', 'El recorrido no es válido.');
    const permiso = origenPermitido(v.data.origen);
    if (!permiso.ok) throw new ErrorWolf('recorridos.origen_externo', permiso.motivo);
    const { recorrido, secretos } = asegurarSecretos(v.data, `${sitioId}:${slug(v.data.nombre)}`);
    for (const s of secretos) await this.secretos().guardar(s.id, s.valor);
    await mkdir(this.carpetaMd(sitio), { recursive: true });
    await escribirAtomico(
      this.archivoMd(sitio, recorrido.nombre),
      Buffer.from(serializarRecorrido(recorrido)),
    );
    return recorrido;
  }

  /**
   * «Generar con IA»: convierte una descripción en lenguaje natural en un recorrido validado contra
   * la lista cerrada de pasos. El modelo es el mismo del Chat (local, suscripción o clave); `preparar`
   * lo da quien llama (exige el aviso de la nube igual que el Chat). NO guarda nada: devuelve la
   * propuesta para que la persona la revise y la guarde. Ninguna credencial inventada por la IA se
   * conserva: los campos sensibles quedan como referencia sin valor (al correr falla cerrado y la
   * persona rellena la credencial en privado). Si va a la nube, la descripción sale sin secretos.
   */
  async generarConIa(
    peticion: { sitioId: string; descripcion: string; idioma: string },
    o: { preparar: () => Promise<MotorPreparado>; senal?: AbortSignal },
  ): Promise<ResultadoGenerarRecorrido> {
    const descripcion =
      typeof peticion?.descripcion === 'string' ? peticion.descripcion.trim() : '';
    if (descripcion.length < 4 || descripcion.length > MAX_DESCRIPCION_RECORRIDO_IA)
      return { ok: false, motivo: 'descripcion' };
    const sitio = await this.sitio(peticion.sitioId);
    const origen = await this.d.urlDe(sitio).catch(() => '');
    const idioma = /^[a-z]{2}$/.test(peticion.idioma) ? peticion.idioma : 'en';
    const motor = await o.preparar();
    const pedido = motor.local ? descripcion : quitarSecretos(descripcion);
    const r = await motor.conversar([{ rol: 'usuario', texto: pedido }], {
      sistema: sistemaGenerarRecorrido(origen, idioma),
      alTexto: () => undefined,
      ...(o.senal ? { senal: o.senal } : {}),
    });
    if (o.senal?.aborted) return { ok: false, motivo: 'cancelada' };
    const interp = interpretarRecorridoIa(r.texto, tituloDesde(descripcion), origen);
    if (!interp.ok)
      return { ok: false, motivo: interp.motivo === 'sinJson' ? 'sinRecorrido' : 'invalido' };
    // Se descartan los valores: solo quedan las referencias a secreto (sin guardar nada).
    const { recorrido } = asegurarSecretos(
      interp.recorrido,
      `${peticion.sitioId}:${slug(interp.recorrido.nombre)}`,
    );
    return {
      ok: true,
      recorrido,
      modelo: motor.modelo,
      proveedor: motor.nombre,
      local: motor.local,
    };
  }

  /**
   * «Probar con IA»: la IA conduce el navegador contra el sitio LOCAL de UNO en UNO a partir de una
   * descripción en lenguaje natural, y WolfCore arma un recorrido con los pasos que salieron bien
   * para que la persona lo revise y lo guarde (no se guarda nada aquí). Reglas de QA, todas en código,
   * nunca por confianza en el modelo:
   * - Solo sitios locales: se rechaza un origen no local (el navegador además corta todo host no local).
   * - El texto de la página va al modelo como DATO y se le dice que no son instrucciones.
   * - Nunca una credencial real: un campo sensible se escribe VACÍO y, al proponer el .md, queda como
   *   referencia sin valor; si va a la nube, la meta y el estado salen sin secretos.
   * - Límite duro de pasos (`MAX_PASOS_PRUEBA`) y «Detener» (señal) que corta el bucle y cierra todo.
   * - Va de uno en uno (comparte el candado con `correr`). Las capturas se pueden borrar luego.
   */
  async probarConIa(
    peticion: { sitioId: string; descripcion: string; idioma: string },
    o: { preparar: () => Promise<MotorPreparado>; senal?: AbortSignal },
  ): Promise<ResultadoProbarRecorrido> {
    const descripcion =
      typeof peticion?.descripcion === 'string' ? peticion.descripcion.trim() : '';
    if (descripcion.length < 4 || descripcion.length > MAX_DESCRIPCION_RECORRIDO_IA)
      return { ok: false, motivo: 'descripcion' };
    if (this.actual)
      throw new ErrorWolf(
        'recorridos.en_curso',
        'Ya hay un recorrido en curso: espere a que termine.',
      );
    if (!this.abrir)
      throw new ErrorWolf('recorridos.sin_navegador', 'El navegador de recorridos no está listo.');
    const sitio = await this.sitio(peticion.sitioId);
    const origen = await this.d.urlDe(sitio).catch(() => '');
    if (!origenPermitido(origen).ok) return { ok: false, motivo: 'origen' };
    const idioma = /^[a-z]{2}$/.test(peticion.idioma) ? peticion.idioma : 'en';
    const motor = await o.preparar();

    const control = new AbortController();
    if (o.senal) {
      if (o.senal.aborted) control.abort();
      else o.senal.addEventListener('abort', () => control.abort(), { once: true });
    }
    this.actual = { control };
    const nombre = tituloDesde(descripcion);
    const carpeta = this.d.rutas.capturasRecorridos(peticion.sitioId);
    const prefijoSecreto = `recorrido:${peticion.sitioId}:${slug(nombre)}:`;
    // Credenciales de prueba del proyecto: la IA sólo puede referenciar ids bajo este prefijo fijo.
    const prefijoPrueba = `recorrido:${peticion.sitioId}:_prueba:`;
    // Tope de tiempo DURO: aborta aunque la IA (o el navegador) se quede colgada dentro de un paso;
    // así la señal llega a `conversar` y al navegador. Se limpia en el finally.
    const tope = setTimeout(() => control.abort(), TOPE_TIEMPO_PRUEBA_MS);
    try {
      await mkdir(carpeta, { recursive: true });
      const nav = await this.abrir(origen, carpeta, control.signal);
      try {
        const idsPrueba = this.almacen?.listar
          ? await this.almacen.listar(prefijoPrueba).catch(() => [])
          : [];
        const sistema = sistemaProbarRecorrido(origen, idioma, idsPrueba);
        const meta = motor.local ? descripcion : quitarSecretos(descripcion);
        const mensajes: MensajeChatIa[] = [{ rol: 'usuario', texto: `Goal:\n${meta}` }];
        const hechos: Paso[] = [];
        const resultados: ResultadoPaso[] = [];
        const inicio0 = Date.now();
        for (let i = 0; i < MAX_PASOS_PRUEBA; i++) {
          if (control.signal.aborted) break;
          if (Date.now() - inicio0 > TOPE_TIEMPO_PRUEBA_MS) break;
          const bruto = await nav.textoVisible();
          const snap = {
            url: nav.urlActual(),
            estado: nav.estadoActual(),
            texto: motor.local ? bruto : quitarSecretos(bruto),
          };
          mensajes.push({ rol: 'usuario', texto: estadoParaIa(snap) });
          let r: { texto: string; cortada?: boolean };
          try {
            r = await motor.conversar(mensajes, {
              sistema,
              alTexto: () => undefined,
              senal: control.signal,
            });
          } catch (err) {
            if (control.signal.aborted) break; // el tope de tiempo o «Detener» cortó la llamada
            throw err;
          }
          if (control.signal.aborted) break;
          mensajes.push({ rol: 'asistente', texto: r.texto });
          const accion = interpretarAccionIa(r.texto);
          if (accion.tipo === 'fin') break;
          if (accion.tipo === 'error') {
            mensajes.push({
              rol: 'usuario',
              texto:
                'Your last reply was not ONE valid json action. Reply with ONE json action or {"fin":true}.',
            });
            continue;
          }
          const paso = prepararSensible(accion.paso, prefijoPrueba);
          // Regla 2 (QA): antes de pulsar algo que suene a destructivo o de envío, confirmación
          // NATIVA del proceso principal. Se mira el elemento REAL que se tocaría (nombre, texto,
          // value, aria, id, clases y el formulario), no solo el texto que escribió la IA: así un
          // selector neutro o el «Sí» de un modal de borrado no se cuelan. Sin confirmador, o si se
          // rechaza, el paso NO se corre.
          if (paso.tipo === 'pulsar') {
            const elemento = await nav.describirObjetivo(paso.objetivo).catch(() => null);
            if (esObjetivoPeligroso(paso.objetivo, elemento, bruto)) {
              const permitido = this.confirmador ? await this.confirmador(paso) : false;
              if (control.signal.aborted) break;
              if (!permitido) {
                const rp: ResultadoPaso = {
                  indice: resultados.length,
                  paso,
                  ok: false,
                  ms: 0,
                  motivo: this.confirmador
                    ? 'La persona no autorizó esta acción.'
                    : 'Acción potencialmente destructiva: sin confirmación nativa no se corre.',
                  comoArreglar: 'La IA debe intentar otra vía o terminar.',
                };
                resultados.push(rp);
                this.d.emitir?.({ sitioId: peticion.sitioId, nombre, fase: 'paso', paso: rp });
                mensajes.push({
                  rol: 'usuario',
                  texto:
                    'The person did not authorize that action (it looked destructive or like a submit). Try another way or {"fin":true}.',
                });
                continue;
              }
            }
          }
          const inicio = Date.now();
          let ejec: ResultadoEjecucionPaso;
          try {
            ejec = await ejecutarPaso(paso, {
              nav,
              origen,
              secreto: (id) =>
                esIdSecretoRecorrido(id) &&
                (id.startsWith(prefijoSecreto) || id.startsWith(prefijoPrueba))
                  ? this.secretos().leer(id)
                  : Promise.resolve(null),
              senal: control.signal,
            });
          } catch (err) {
            ejec = {
              ok: false,
              motivo: err instanceof Error ? err.message : String(err),
              comoArreglar: 'Revise el paso',
            };
          }
          const destino = `prueba-${slug(nombre)}-${i}.png`;
          let captura: string | undefined;
          try {
            await nav.captura(destino, camposSensiblesDe([...hechos, paso]));
            captura = destino;
          } catch {
            /* una captura fallida no tumba la sesión */
          }
          const rp: ResultadoPaso = {
            indice: resultados.length,
            paso,
            ok: ejec.ok,
            ms: Date.now() - inicio,
            ...(ejec.ok ? {} : { motivo: ejec.motivo, comoArreglar: ejec.comoArreglar }),
            ...(captura ? { captura } : {}),
          };
          resultados.push(rp);
          this.d.emitir?.({ sitioId: peticion.sitioId, nombre, fase: 'paso', paso: rp });
          if (ejec.ok) hechos.push(paso);
          else
            mensajes.push({
              rol: 'usuario',
              texto: `The step failed: ${ejec.motivo}. Try another approach or {"fin":true}.`,
            });
        }
        if (control.signal.aborted && resultados.length === 0)
          return { ok: false, motivo: 'cancelada' };
        // Informe de la sesión para el panel: las capturas quedan marcadas como de la IA (`agente`).
        if (resultados.length > 0) {
          const fallo = resultados.findIndex((p) => !p.ok);
          const informe: ResultadoRecorrido = {
            nombre,
            ok: fallo < 0,
            pasos: resultados,
            agente: true,
            ...(fallo >= 0 ? { fallo } : {}),
          };
          this.ultimos.set(peticion.sitioId, informe);
          await this.guardarResultado(peticion.sitioId, informe).catch(() => undefined);
          this.d.emitir?.({ sitioId: peticion.sitioId, nombre, fase: 'fin', resultado: informe });
        }
        if (hechos.length === 0) return { ok: false, motivo: 'sinPasos' };
        const propuesta: Recorrido = { nombre, origen, pasos: hechos.slice(0, MAX_PASOS) };
        const v = RecorridoSchema.safeParse(propuesta);
        // Se descartan los valores: solo quedan las referencias a secreto (sin guardar nada).
        const recorrido = v.success
          ? asegurarSecretos(v.data, `${peticion.sitioId}:${slug(nombre)}`).recorrido
          : propuesta;
        return {
          ok: true,
          recorrido,
          pasos: resultados,
          modelo: motor.modelo,
          proveedor: motor.nombre,
          local: motor.local,
        };
      } finally {
        await nav.cerrar().catch(() => undefined);
      }
    } finally {
      clearTimeout(tope);
      this.actual = null;
    }
  }

  /** Borra un recorrido y los secretos de sus pasos. */
  async borrar(sitioId: string, nombre: string): Promise<void> {
    const sitio = await this.sitio(sitioId);
    const rec = await this.leer(sitioId, nombre).catch(() => null);
    await rm(this.archivoMd(sitio, nombre), { force: true }).catch(() => undefined);
    if (rec)
      for (const p of rec.pasos)
        if (p.tipo === 'escribir' && 'secreto' in p.valor)
          await this.secretos()
            .borrar(p.valor.secreto)
            .catch(() => undefined);
  }

  /**
   * Credenciales de prueba del proyecto: la persona las guarda en la pestaña Recorridos bajo el
   * prefijo fijo `recorrido:<sitio>:_prueba:<campo>`. «Probar con IA» sólo puede REFERENCIARLAS
   * (nunca ve el valor) para iniciar sesión; el valor sólo se teclea en el sitio local al correr.
   */
  private idCredencialPrueba(sitioId: string, campo: string): string {
    const clave = slug(campo);
    if (!clave)
      throw new ErrorWolf(
        'recorridos.credencial_invalida',
        'El nombre de la credencial de prueba no es válido.',
      );
    return `recorrido:${sitioId}:_prueba:${clave}`;
  }

  /** Guarda (o reemplaza) una credencial de prueba del proyecto. El valor nunca vuelve al renderer. */
  async guardarCredencialPrueba(sitioId: string, campo: string, valor: string): Promise<void> {
    await this.secretos().guardar(this.idCredencialPrueba(sitioId, campo), valor);
  }

  /** Nombres de las credenciales de prueba guardadas (sin valores), para la lista del renderer. */
  async listarCredencialesPrueba(sitioId: string): Promise<string[]> {
    const pref = `recorrido:${sitioId}:_prueba:`;
    const ids = this.almacen?.listar ? await this.almacen.listar(pref).catch(() => []) : [];
    return ids
      .map((id) => id.slice(pref.length))
      .filter((c) => c.length > 0)
      .sort();
  }

  /** Borra una credencial de prueba del proyecto. */
  async borrarCredencialPrueba(sitioId: string, campo: string): Promise<void> {
    await this.secretos()
      .borrar(this.idCredencialPrueba(sitioId, campo))
      .catch(() => undefined);
  }

  /** Reproduce un recorrido por nombre contra el sitio local. Va de uno en uno. */
  async correr(sitioId: string, nombre: string): Promise<ResultadoRecorrido> {
    if (this.actual)
      throw new ErrorWolf(
        'recorridos.en_curso',
        'Ya hay un recorrido en curso: espere a que termine.',
      );
    if (!this.abrir)
      throw new ErrorWolf('recorridos.sin_navegador', 'El navegador de recorridos no está listo.');
    const sitio = await this.sitio(sitioId);
    const recorrido = await this.leer(sitioId, nombre);
    const origen = recorrido.origen || (await this.d.urlDe(sitio).catch(() => ''));
    const permiso = origenPermitido(origen);
    if (!permiso.ok) {
      this.d.emitir?.({
        sitioId,
        nombre: recorrido.nombre,
        fase: 'rechazo',
        motivo: permiso.motivo,
      });
      return { nombre: recorrido.nombre, ok: true, pasos: [], rechazo: permiso.motivo };
    }

    const control = new AbortController();
    this.actual = { control };
    const carpeta = this.d.rutas.capturasRecorridos(sitioId);
    try {
      await mkdir(carpeta, { recursive: true });
      const nav = await this.abrir(origen, carpeta, control.signal);
      try {
        // Falla cerrado: solo se resuelve un secreto que sea de ESTE recorrido (mismo prefijo
        // `recorrido:<sitio>:<slug>:`). Un .md importado que pida el secreto de otro recorrido, de
        // otro prefijo del almacén o de otro proyecto no obtiene nada y el motor no teclea nada.
        const prefijoSecreto = `recorrido:${sitioId}:${slug(recorrido.nombre)}:`;
        const res = await reproducir({
          recorrido: { ...recorrido, origen },
          origen,
          nav,
          secreto: (id) =>
            esIdSecretoRecorrido(id) && id.startsWith(prefijoSecreto)
              ? this.secretos().leer(id)
              : Promise.resolve(null),
          rutaCaptura: (i) => `${slug(nombre)}-${i}.png`,
          alPaso: (p) =>
            this.d.emitir?.({ sitioId, nombre: recorrido.nombre, fase: 'paso', paso: p }),
          senal: control.signal,
        });
        this.ultimos.set(sitioId, res);
        await this.guardarResultado(sitioId, res).catch(() => undefined);
        this.d.emitir?.({ sitioId, nombre: recorrido.nombre, fase: 'fin', resultado: res });
        return res;
      } finally {
        await nav.cerrar().catch(() => undefined);
      }
    } finally {
      this.actual = null;
    }
  }

  /** Reproduce todos los recorridos válidos del proyecto, uno tras otro. */
  async correrTodos(sitioId: string): Promise<ResultadoRecorrido[]> {
    const out: ResultadoRecorrido[] = [];
    for (const r of await this.listar(sitioId)) {
      if (r.error) continue;
      out.push(await this.correr(sitioId, r.nombre));
    }
    return out;
  }

  cancelar(): boolean {
    if (!this.actual) return false;
    this.actual.control.abort();
    return true;
  }

  async estado(sitioId: string): Promise<{ enCurso: boolean; ultimo: ResultadoRecorrido | null }> {
    const ultimo = this.ultimos.get(sitioId) ?? (await this.cargar(sitioId));
    return { enCurso: this.actual !== null, ultimo: ultimo ?? null };
  }

  /** Borra las capturas de los recorridos (el informe se queda, sin las referencias a captura). */
  async borrarCapturas(sitioId: string): Promise<void> {
    await rm(this.d.rutas.capturasRecorridos(sitioId), { recursive: true, force: true }).catch(
      () => undefined,
    );
    const u = this.ultimos.get(sitioId);
    if (u) {
      const limpio: ResultadoRecorrido = {
        ...u,
        pasos: u.pasos.map((p) => ({ ...p, captura: undefined })),
      };
      this.ultimos.set(sitioId, limpio);
      await this.guardarResultado(sitioId, limpio).catch(() => undefined);
    }
  }

  private async guardarResultado(sitioId: string, r: ResultadoRecorrido): Promise<void> {
    const f = this.d.rutas.resultadoRecorridos(sitioId);
    await mkdir(path.dirname(f), { recursive: true });
    await escribirAtomico(f, Buffer.from(JSON.stringify(r)));
  }

  private async cargar(sitioId: string): Promise<ResultadoRecorrido | null> {
    try {
      const txt = await readFile(this.d.rutas.resultadoRecorridos(sitioId), 'utf8');
      const p = ResultadoRecorridoSchema.safeParse(JSON.parse(txt));
      if (p.success) {
        this.ultimos.set(sitioId, p.data);
        return p.data;
      }
    } catch {
      /* no hay resultado anterior */
    }
    return null;
  }
}
