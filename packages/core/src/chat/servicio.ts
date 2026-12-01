/**
 * Chat libre (G3c): conversar de cualquier tema con un modelo configurado (Ollama o LM Studio en
 * este equipo, un proveedor en la nube o un combo). Lo que lo distingue de Zen-Pas es lo que NO
 * hace: no recibe manual, estado, rutas ni nombres de proyectos, no tiene herramientas y no lee
 * archivos; el modelo solo ve la instrucción neutra, los turnos de la conversación y lo que la
 * persona pega o adjunta.
 *
 * Reglas que se cumplen aquí, no en la ventana:
 *  - lo que parezca una clave no sale sin que la persona decida (quitarlo o enviarlo a sabiendas), y
 *    el historial nunca lo guarda;
 *  - un proveedor que saca el texto del equipo exige haber aceptado el aviso (por proveedor, con la
 *    huella de su dirección; en un combo, de todos los de la cadena);
 *  - las imágenes solo se envían a modelos con visión y con tipo, firma y tamaño comprobados;
 *  - la clave del proveedor la pone quien llama, solo viaja en la cabecera y se quita de lo que vuelve.
 */
import { ErrorWolf } from '../errores';
import { tieneVision } from '../equipo/etiquetasModelo';
import type { GestorIa } from '../ia/gestorIa';
import { quitarClave, errorIa, esClaveCorta } from '../ia/errores';
import type { FetchIa } from '../ia/http';
import {
  crearClienteIa,
  esProveedorLocal,
  TIPOS_CON_CLAVE,
  urlBaseDe,
  type ComboIa,
  type ConfigProveedorIa,
  type ImagenChatIa,
  type MensajeChatIa,
} from '../ia/proveedores';
import { elegirModeloLocal, NOMBRES_IDIOMA_IA } from '../lobo/asistente';
import type { EstadoLocales, LocalDetectado } from '../lobo/localesIa';
import { MAX_BYTES_IMAGEN, MAX_IMAGENES_CHAT, MAX_TEXTO_CHAT, TIPOS_IMAGEN_CHAT } from './limites';
import { AlmacenChat, type Conversacion, type ResumenConversacion } from './almacen';
import { buscarSecretos, quitarSecretos, type HallazgoSecreto } from './guardia';

const MAX_BYTES_IMAGENES_TOTAL = 15 * 1024 * 1024;
/** Lo que se reenvía de la conversación anterior (caracteres): lo más viejo se descarta primero. */
export const MAX_CONTEXTO_CHAT = 120_000;
export { MAX_BYTES_IMAGEN, MAX_IMAGENES_CHAT, MAX_TEXTO_CHAT };
export const MAX_SIMULTANEAS_CHAT = 3;
const MAX_TOKENS_CHAT = 4096;
const PLAZO_LOCAL_MS = 120_000;
const PLAZO_NUBE_MS = 60_000;
/** Cada cuánto se entregan los trozos de texto a la ventana (agrupa lo que llega más seguido). */
const INTERVALO_FLUJO_MS = 40;

export type SeleccionChat =
  | { tipo: 'auto' }
  | { tipo: 'local'; motor: 'ollama' | 'lmstudio'; modelo: string }
  | { tipo: 'proveedor'; id: string }
  | { tipo: 'combo'; id: string };

export interface PeticionChat {
  /** Lo elige la ventana (sirve para cancelar y para reconocer los eventos). */
  id: string;
  /** null = una conversación nueva. */
  conversacionId: string | null;
  texto: string;
  imagenes: ImagenChatIa[];
  seleccion: SeleccionChat;
  /** Idioma de la interfaz (dos letras). */
  idioma: string;
  /** Qué hacer con lo que parece un secreto: sin esto, el envío se detiene. */
  secretos?: 'quitar' | 'enviar';
  /** Otra respuesta a la última pregunta (sin repetirla). */
  regenerar?: boolean;
}

export interface ViaChat {
  id: string;
  nombre: string;
  local: boolean;
}

export type EventoChat =
  | { tipo: 'inicio'; peticion: string; conversacionId: string }
  | { tipo: 'via'; peticion: string; proveedor: ViaChat; modelo: string }
  /** `texto` es todo lo recibido hasta ahora (no solo lo nuevo), ya sin secretos: uno partido entre trozos no se escapa. */
  | { tipo: 'trozo'; peticion: string; texto: string };

export interface OpcionesEnviarChat {
  /** La clave del proveedor (del almacén de secretos); nunca se devuelve ni se guarda. */
  clave(proveedorId: string): Promise<string | null>;
  alEvento(e: EventoChat): void;
  senal?: AbortSignal;
}

export interface ResultadoChat {
  conversacion: Conversacion;
  /** La persona detuvo la respuesta: lo recibido hasta ahí queda guardado como incompleto. */
  cancelada: boolean;
  proveedor: ViaChat | null;
  modelo: string | null;
  huboRespaldo: boolean;
}

export interface LocalChat extends LocalDetectado {
  vision: boolean;
}
export interface ProveedorChat {
  id: string;
  nombre: string;
  modelo: string | null;
  sale: boolean;
  vision: boolean;
  nubeAceptada: boolean;
}
export interface ComboChat {
  id: string;
  nombre: string;
  sale: boolean;
  /** Todos los proveedores de la cadena aceptan imágenes. */
  vision: boolean;
  /** Nombres de los proveedores de la cadena, en orden. */
  proveedores: string[];
  /** Ids de esos mismos proveedores, en el mismo orden (los nombres pueden repetirse). */
  proveedorIds: string[];
  nubeAceptada: boolean;
}
/** Compatible con el estado de Zen-Pas (el selector de modelo lo entiende), con lo del Chat de más. */
export interface EstadoChat {
  local: { disponible: boolean; modelo: string | null };
  locales: LocalChat[];
  ollama: 'encendido' | 'apagado' | 'desconocido';
  lmstudio: 'encendido' | 'apagado' | 'desconocido';
  proveedores: ProveedorChat[];
  combos: ComboChat[];
}

export interface EtiquetasExportacion {
  usuario: string;
  asistente: string;
  exportadoEl: string;
  con: string;
  /** AAAA-MM-DD: la pone quien llama (el reloj no es del núcleo). */
  fecha: string;
}

export interface DepsServicioChat {
  almacen: AlmacenChat;
  ia: Pick<GestorIa, 'proveedores' | 'combos' | 'cadenaDeCombo' | 'registrarMuestra'> &
    Partial<Pick<GestorIa, 'opcionesUso'>>;
  detectarLocales(): Promise<EstadoLocales | null>;
  fetch?: FetchIa;
  /** Reloj monotónico en ms (por omisión `performance.now`). */
  ahora?: () => number;
  plazoLocalMs?: number;
  plazoNubeMs?: number;
  /** 0 entrega cada trozo en cuanto llega (pruebas). */
  intervaloFlujoMs?: number;
}

interface Intento {
  proveedor: ConfigProveedorIa;
  modelo: string;
  local: boolean;
  /** Nombre que se muestra («Ollama», «LM Studio» o el del proveedor). */
  nombre: string;
  clave: string | null;
}

const argumento = (campo: string): ErrorWolf =>
  new ErrorWolf('chat.argumento_invalido', `Argumento no válido: ${campo}`, { campo });

/** Instrucción de sistema: neutra y corta, sin nada del programa. */
function instruccion(idioma: string): string {
  const lengua = NOMBRES_IDIOMA_IA[idioma] ?? 'English';
  return [
    'Eres un asistente de conversación general: contestas sobre cualquier tema con claridad, sin rodeos y con amabilidad.',
    'No tienes acceso al equipo de la persona, a sus archivos, a sus proyectos ni a ningún programa; no ejecutas código ni abres enlaces. Trabajas solo con lo que la persona escribe o adjunta en esta conversación; si algo exigiera ese acceso, dilo.',
    'Nunca pidas contraseñas, claves ni tokens.',
    `Responde en ${lengua} (salvo que la persona use otro idioma) y en Markdown simple, sin HTML.`,
  ].join('\n');
}

/** Firma de los bytes de cada tipo de imagen admitido. */
function firmaValida(tipo: string, b: Buffer): boolean {
  if (tipo === 'image/png') {
    return (
      b.length > 8 &&
      b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
    );
  }
  if (tipo === 'image/jpeg') return b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
  if (tipo === 'image/webp') {
    return (
      b.length > 12 &&
      b.toString('latin1', 0, 4) === 'RIFF' &&
      b.toString('latin1', 8, 12) === 'WEBP'
    );
  }
  return false;
}

/** Imágenes de la petición ya comprobadas: tipo de la lista, base64 limpio, firma y tamaños. */
function validarImagenes(v: unknown): ImagenChatIa[] {
  if (v === undefined || v === null) return [];
  if (!Array.isArray(v)) throw argumento('imagenes');
  if (v.length > MAX_IMAGENES_CHAT) {
    throw new ErrorWolf('chat.demasiadas_imagenes', 'Hay demasiadas imágenes en el mensaje.', {
      maximo: MAX_IMAGENES_CHAT,
    });
  }
  const malas = (): ErrorWolf => new ErrorWolf('chat.imagen_invalida', 'La imagen no es válida.');
  let total = 0;
  return v.map((x) => {
    const i = x as Partial<ImagenChatIa> | null;
    if (
      !i ||
      typeof i.tipo !== 'string' ||
      !(TIPOS_IMAGEN_CHAT as readonly string[]).includes(i.tipo) ||
      typeof i.base64 !== 'string' ||
      i.base64 === '' ||
      i.base64.length > Math.ceil((MAX_BYTES_IMAGEN * 4) / 3) + 8 ||
      !/^[A-Za-z0-9+/]+={0,2}$/.test(i.base64)
    ) {
      throw malas();
    }
    const bytes = Buffer.from(i.base64, 'base64');
    total += bytes.length;
    if (bytes.length > MAX_BYTES_IMAGEN || total > MAX_BYTES_IMAGENES_TOTAL) throw malas();
    if (!firmaValida(i.tipo, bytes)) throw malas();
    return { tipo: i.tipo as ImagenChatIa['tipo'], base64: i.base64 };
  });
}

/** Lo guardado a lo que se envía: turnos alternados, sin vacíos, empezando por la persona y acotado. */
function prepararHistorial(guardados: readonly MensajeChatIa[]): MensajeChatIa[] {
  const turnos: MensajeChatIa[] = [];
  for (const m of guardados) {
    if (m.texto === '' && !m.imagenes?.length) continue;
    const ultimo = turnos[turnos.length - 1];
    if (ultimo && ultimo.rol === m.rol) {
      if (m.texto !== '')
        ultimo.texto = ultimo.texto === '' ? m.texto : `${ultimo.texto}\n\n${m.texto}`;
      if (m.imagenes?.length) ultimo.imagenes = [...(ultimo.imagenes ?? []), ...m.imagenes];
    } else {
      turnos.push({
        rol: m.rol,
        texto: m.texto,
        ...(m.imagenes?.length ? { imagenes: m.imagenes } : {}),
      });
    }
  }
  let total = 0;
  let desde = turnos.length;
  while (desde > 0) {
    const n = turnos[desde - 1]!.texto.length;
    if (total + n > MAX_CONTEXTO_CHAT && desde < turnos.length) break;
    total += n;
    desde--;
  }
  const salida = turnos.slice(desde);
  while (salida[0]?.rol === 'asistente') salida.shift();
  return salida;
}

/** Con qué se identifica un proveedor para el aviso de la nube: el tipo y su dirección. */
function huellaDe(p: ConfigProveedorIa): string {
  try {
    return `${p.tipo}|${new URL(urlBaseDe(p)).host}`;
  } catch {
    return `${p.tipo}|?`;
  }
}

export class ServicioChat {
  private readonly ocupadas = new Set<string>();
  private activas = 0;

  constructor(private readonly d: DepsServicioChat) {}

  private ahora(): number {
    return (this.d.ahora ?? (() => performance.now()))();
  }

  // ---- Lectura ----

  /** Lo que se puede elegir (sin claves): modelos locales, proveedores y combos. */
  async estado(): Promise<EstadoChat> {
    const det = await this.d.detectarLocales().catch(() => null);
    const locales = (det?.locales ?? [])
      .filter((l) => !l.embedding)
      .map((l) => ({ ...l, vision: tieneVision(l.modelo) }));
    const auto = this.autoLocal(det);
    const todos = await this.d.ia.proveedores();
    const combos = await this.d.ia.combos();
    const huellas = new Map(todos.map((p) => [p.id, huellaDe(p)]));
    const aceptados = new Set(await this.d.almacen.listaNubeAceptada(huellas));
    return {
      local: { disponible: auto !== null, modelo: auto?.modelo ?? null },
      locales,
      ollama: det?.ollama ?? 'desconocido',
      lmstudio: det?.lmstudio ?? 'desconocido',
      proveedores: todos.map((p) => {
        const sale = !esProveedorLocal(p);
        return {
          id: p.id,
          nombre: p.nombre,
          modelo: p.modelo,
          sale,
          vision: p.modelo !== null && tieneVision(p.modelo),
          nubeAceptada: sale && aceptados.has(p.id),
        };
      }),
      combos: combos.map((c) => {
        const cadena = [c.proveedorId, ...c.respaldos]
          .map((id) => todos.find((p) => p.id === id))
          .filter((p): p is ConfigProveedorIa => p !== undefined);
        const nube = cadena.filter((p) => !esProveedorLocal(p));
        return {
          id: c.id,
          nombre: c.nombre,
          sale: nube.length > 0,
          vision:
            cadena.length > 0 &&
            cadena.every((p) => {
              const modelo = p.id === c.proveedorId ? (c.modelo ?? p.modelo) : p.modelo;
              return modelo !== null && tieneVision(modelo);
            }),
          proveedores: cadena.map((p) => p.nombre),
          proveedorIds: cadena.map((p) => p.id),
          nubeAceptada: nube.length > 0 && nube.every((p) => aceptados.has(p.id)),
        };
      }),
    };
  }

  /** Lo que parece un secreto en un texto (la ventana lo consulta antes de enviar). */
  revisar(texto: string): HallazgoSecreto[] {
    return buscarSecretos(typeof texto === 'string' ? texto.slice(0, MAX_TEXTO_CHAT * 2) : '');
  }

  conversaciones(): Promise<ResumenConversacion[]> {
    return this.d.almacen.listar();
  }
  obtener(id: string): Promise<Conversacion> {
    return this.d.almacen.obtener(id);
  }
  renombrar(id: string, titulo: string): Promise<Conversacion> {
    return this.d.almacen.renombrar(id, titulo);
  }
  borrar(id: string): Promise<void> {
    return this.d.almacen.borrar(id);
  }
  borrarTodo(): Promise<void> {
    return this.d.almacen.borrarTodo();
  }

  // ---- Aviso de la nube ----

  /** Acepta el aviso de estos proveedores de la nube (exige la confirmación de la persona). */
  async aceptarNube(proveedorIds: readonly string[], confirmado: boolean): Promise<void> {
    if (confirmado !== true) {
      throw new ErrorWolf('chat.sin_confirmar', 'Confirme el aviso antes de continuar.');
    }
    if (!Array.isArray(proveedorIds) || proveedorIds.length === 0 || proveedorIds.length > 10) {
      throw argumento('proveedores');
    }
    const todos = await this.d.ia.proveedores();
    const elegidos = proveedorIds.map((id) => {
      const p = todos.find((x) => x.id === id);
      if (!p) throw new ErrorWolf('ia.proveedor_no_existe', 'El proveedor de IA ya no existe.');
      if (esProveedorLocal(p)) throw argumento('proveedores');
      return p;
    });
    for (const p of elegidos) await this.d.almacen.aceptarNube(p.id, huellaDe(p));
  }

  revocarNube(proveedorId: string): Promise<void> {
    return this.d.almacen.revocarNube(proveedorId);
  }

  // ---- Exportar ----

  async exportarMarkdown(
    id: string,
    et: EtiquetasExportacion,
  ): Promise<{ nombre: string; contenido: string }> {
    const c = await this.d.almacen.obtener(id);
    const titulo = c.titulo === '' ? 'Chat' : c.titulo;
    const partes: string[] = [`# ${titulo}`, '', `_${et.exportadoEl} ${et.fecha}_`, ''];
    for (const m of c.mensajes) {
      partes.push(`## ${m.rol === 'usuario' ? et.usuario : et.asistente}`);
      if (m.rol === 'asistente' && m.modelo) {
        partes.push('', `_${et.con} ${m.modelo}${m.proveedor ? ` (${m.proveedor})` : ''}_`);
      }
      partes.push('', m.texto, '');
    }
    const slug = titulo
      .normalize('NFC')
      .replace(/[^\p{L}\p{N}_-]+/gu, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 50)
      .replace(/-+$/g, '');
    const fecha = /^\d{4}-\d{2}-\d{2}$/.test(et.fecha) ? et.fecha : 'chat';
    return {
      nombre: `${slug || 'chat'}-${fecha}.md`,
      contenido: `${partes.join('\n').trimEnd()}\n`,
    };
  }

  // ---- Enviar ----

  private autoLocal(det: EstadoLocales | null): LocalDetectado | null {
    const chat = (det?.locales ?? []).filter((l) => !l.embedding);
    const deOllama = chat.filter((l) => l.motor === 'ollama');
    const nombre = elegirModeloLocal(deOllama.map((l) => l.modelo));
    return deOllama.find((l) => l.modelo === nombre) ?? chat[0] ?? null;
  }

  private intentoLocal(l: LocalDetectado): Intento {
    if (l.motor === 'lmstudio') {
      return {
        proveedor: {
          id: 'lmstudio-local',
          tipo: 'compatible',
          nombre: 'LM Studio',
          urlBase: `http://127.0.0.1:${l.puerto}/v1`,
          modelo: l.modelo,
        },
        modelo: l.modelo,
        local: true,
        nombre: 'LM Studio',
        clave: null,
      };
    }
    return {
      proveedor: {
        id: 'ollama-local',
        tipo: 'ollama',
        nombre: 'Ollama',
        urlBase: `http://127.0.0.1:${l.puerto}`,
        modelo: l.modelo,
      },
      modelo: l.modelo,
      local: true,
      nombre: 'Ollama',
      clave: null,
    };
  }

  /** A qué modelos se puede pedir la respuesta, en orden. Lanza si la elección ya no vale. */
  private async resolver(
    sel: SeleccionChat,
    clave: OpcionesEnviarChat['clave'],
  ): Promise<{ intentos: Intento[]; combo: ComboIa | null }> {
    const s = sel as { tipo?: unknown; motor?: unknown; modelo?: unknown; id?: unknown } | null;
    if (!s || typeof s !== 'object') throw argumento('seleccion');
    if (s.tipo === 'auto' || s.tipo === 'local') {
      const det = await this.d.detectarLocales().catch(() => null);
      let l: LocalDetectado | null;
      if (s.tipo === 'local') {
        if ((s.motor !== 'ollama' && s.motor !== 'lmstudio') || typeof s.modelo !== 'string') {
          throw argumento('seleccion');
        }
        // Solo vale lo que está instalado ahora mismo: nunca un nombre que viniera de la ventana.
        l =
          (det?.locales ?? []).find(
            (x) => x.motor === s.motor && x.modelo === s.modelo && !x.embedding,
          ) ?? null;
        if (!l) throw errorIa('ia.modelo_invalido');
      } else {
        l = this.autoLocal(det);
        if (!l) throw new ErrorWolf('chat.sin_modelo', 'No hay ningún modelo local disponible.');
      }
      return { intentos: [this.intentoLocal(l)], combo: null };
    }
    if (typeof s.id !== 'string') throw argumento('seleccion');
    const todos = await this.d.ia.proveedores();
    if (s.tipo === 'proveedor') {
      const p = todos.find((x) => x.id === s.id);
      if (!p) throw new ErrorWolf('ia.proveedor_no_existe', 'El proveedor de IA ya no existe.');
      if (!p.modelo) throw errorIa('ia.modelo_invalido');
      return {
        intentos: [
          {
            proveedor: p,
            modelo: p.modelo,
            local: esProveedorLocal(p),
            nombre: p.nombre,
            clave: await clave(p.id),
          },
        ],
        combo: null,
      };
    }
    if (s.tipo === 'combo') {
      const { combo, ids } = await this.d.ia.cadenaDeCombo(s.id);
      const intentos: Intento[] = [];
      for (const id of ids) {
        const p = todos.find((x) => x.id === id);
        if (!p) continue;
        const modelo = id === combo.proveedorId ? (combo.modelo ?? p.modelo) : p.modelo;
        if (!modelo) continue;
        const k = await clave(id);
        if (TIPOS_CON_CLAVE.has(p.tipo) && !k) continue;
        intentos.push({
          proveedor: p,
          modelo,
          local: esProveedorLocal(p),
          nombre: p.nombre,
          clave: k,
        });
      }
      if (intentos.length === 0) {
        throw new ErrorWolf('chat.combo_sin_opciones', 'Ningún proveedor del combo se puede usar.');
      }
      return { intentos, combo };
    }
    throw argumento('seleccion');
  }

  private async exigirNube(intentos: readonly Intento[]): Promise<void> {
    const nube = intentos.filter((i) => !i.local);
    if (nube.length === 0) return;
    const faltan: string[] = [];
    for (const i of nube) {
      if (!(await this.d.almacen.nubeAceptada(i.proveedor.id, huellaDe(i.proveedor)))) {
        faltan.push(i.nombre);
      }
    }
    if (faltan.length > 0) {
      throw new ErrorWolf(
        'chat.nube_sin_aceptar',
        'Acepte antes el aviso: el texto sale de su equipo.',
        { proveedores: faltan.join(', ').slice(0, 190) },
      );
    }
  }

  async enviar(pet: PeticionChat, o: OpcionesEnviarChat): Promise<ResultadoChat> {
    const regenerar = pet.regenerar === true;
    const peticion = typeof pet.id === 'string' ? pet.id : '';
    if (peticion === '' || peticion.length > 80) throw argumento('id');
    const idioma =
      typeof pet.idioma === 'string' && /^[a-z]{2}$/.test(pet.idioma) ? pet.idioma : 'en';
    const texto = typeof pet.texto === 'string' ? pet.texto : '';
    const imagenes = validarImagenes(pet.imagenes);
    if (pet.conversacionId !== null && typeof pet.conversacionId !== 'string') {
      throw argumento('conversacionId');
    }
    if (regenerar) {
      if (pet.conversacionId === null) throw argumento('conversacionId');
    } else {
      if (texto.trim() === '' && imagenes.length === 0) {
        throw new ErrorWolf('chat.mensaje_vacio', 'Escriba un mensaje o adjunte una imagen.');
      }
      if (texto.length > MAX_TEXTO_CHAT) {
        throw new ErrorWolf('chat.mensaje_largo', 'El mensaje es demasiado largo.', {
          maximo: MAX_TEXTO_CHAT,
        });
      }
    }
    if (pet.conversacionId !== null && this.ocupadas.has(pet.conversacionId)) {
      throw new ErrorWolf('chat.ocupado', 'Esta conversación ya está esperando una respuesta.');
    }
    if (this.activas >= MAX_SIMULTANEAS_CHAT) {
      throw new ErrorWolf(
        'chat.demasiadas',
        'Hay demasiadas respuestas en curso: espere o detenga alguna.',
      );
    }

    // La guardia de secretos: sin decisión de la persona, no sale ni se guarda nada.
    let aEnviar = texto;
    if (!regenerar) {
      const hallazgos = buscarSecretos(texto);
      if (hallazgos.length > 0) {
        if (pet.secretos === 'quitar') aEnviar = quitarSecretos(texto);
        else if (pet.secretos !== 'enviar') {
          throw new ErrorWolf(
            'chat.datos_sensibles',
            'El mensaje parece contener una clave o un secreto: decida qué hacer antes de enviarlo.',
            { cantidad: hallazgos.length },
          );
        }
      }
    }

    // La marca se pone aquí, sin ningún await entre la comprobación y ella: si no, dos envíos que
    // llegan a la vez pasarían los dos la comprobación y la liberación del finally quedaría a medias.
    const marcada = pet.conversacionId;
    if (marcada !== null) this.ocupadas.add(marcada);
    this.activas++;
    let convId = pet.conversacionId;
    try {
      const { intentos, combo } = await this.resolver(pet.seleccion, o.clave);
      await this.exigirNube(intentos);
      if (imagenes.length > 0 && !intentos.every((i) => tieneVision(i.modelo))) {
        throw new ErrorWolf('chat.sin_vision', 'Este modelo no admite imágenes.');
      }

      let conv: Conversacion;
      if (regenerar) {
        if (imagenes.length > 0) {
          // Las imágenes no se guardan: la ventana las reenvía y solo valen si son las de la
          // última pregunta de esta conversación (mismas en cantidad), nunca las de otra.
          const previa = await this.d.almacen.obtener(convId!);
          const pregunta = [...previa.mensajes].reverse().find((m) => m.rol === 'usuario');
          if ((pregunta?.imagenes ?? 0) !== imagenes.length) {
            throw new ErrorWolf(
              'chat.imagen_invalida',
              'Las imágenes no son las de esta pregunta.',
            );
          }
        }
        conv = await this.d.almacen.quitarUltimoDelAsistente(convId!);
        if (conv.mensajes[conv.mensajes.length - 1]?.rol !== 'usuario') {
          throw new ErrorWolf('chat.mensaje_vacio', 'No hay ninguna pregunta que repetir.');
        }
      } else {
        const base =
          convId === null ? await this.d.almacen.crear() : await this.d.almacen.obtener(convId);
        conv = await this.d.almacen.agregarMensaje(base.id, {
          rol: 'usuario',
          texto,
          ...(imagenes.length > 0 ? { imagenes: imagenes.length } : {}),
        });
      }
      convId = conv.id;
      this.ocupadas.add(conv.id);
      o.alEvento({ tipo: 'inicio', peticion, conversacionId: conv.id });

      // El último turno es el que se acaba de escribir (con lo que la persona decidió enviar, que
      // puede traer un secreto que el historial no guarda) y las imágenes, que tampoco se guardan.
      const previos: MensajeChatIa[] = conv.mensajes.map((m) => ({ rol: m.rol, texto: m.texto }));
      if (!regenerar) previos.pop();
      const historial = prepararHistorial([
        ...previos,
        ...(regenerar
          ? []
          : [
              {
                rol: 'usuario' as const,
                texto: aEnviar,
                ...(imagenes.length > 0 ? { imagenes } : {}),
              },
            ]),
      ]);
      const ultimo = historial[historial.length - 1];
      if (!ultimo || ultimo.rol !== 'usuario') {
        throw new ErrorWolf('chat.mensaje_vacio', 'No hay ninguna pregunta que responder.');
      }
      // Reintentar con imágenes: la ventana las conserva y las vuelve a mandar.
      if (regenerar && imagenes.length > 0) ultimo.imagenes = imagenes;

      return await this.responder({
        peticion,
        conv,
        historial,
        intentos,
        combo,
        idioma,
        o,
      });
    } finally {
      this.activas--;
      if (marcada !== null) this.ocupadas.delete(marcada);
      if (convId !== null) this.ocupadas.delete(convId);
    }
  }

  private async responder(a: {
    peticion: string;
    conv: Conversacion;
    historial: MensajeChatIa[];
    intentos: Intento[];
    combo: ComboIa | null;
    idioma: string;
    o: OpcionesEnviarChat;
  }): Promise<ResultadoChat> {
    const { peticion, conv, historial, intentos, combo, o } = a;
    const intervalo = this.d.intervaloFlujoMs ?? INTERVALO_FLUJO_MS;
    let acumulado = '';
    let pendiente = false;
    let temporizador: ReturnType<typeof setTimeout> | null = null;
    const vaciar = (): void => {
      if (temporizador) clearTimeout(temporizador);
      temporizador = null;
      if (pendiente) {
        pendiente = false;
        o.alEvento({ tipo: 'trozo', peticion, texto: quitarSecretos(acumulado) });
      }
    };
    const trozo = (t: string): void => {
      acumulado += t;
      pendiente = true;
      if (intervalo <= 0) vaciar();
      else if (!temporizador) temporizador = setTimeout(vaciar, intervalo);
    };

    const inicio = this.ahora();
    const tope = combo ? combo.topeSeg * 1000 : Number.POSITIVE_INFINITY;
    let huboRespaldo = false;
    let ultimoError: unknown = null;
    let intentoActual: Intento = intentos[0]!;
    let exito: {
      intento: Intento;
      texto: string;
      tokens?: { entrada: number; salida: number };
      cortada?: boolean;
    } | null = null;
    let cancelada = false;

    try {
      for (const [i, it] of intentos.entries()) {
        if (o.senal?.aborted) {
          cancelada = true;
          break;
        }
        const restante = tope - (this.ahora() - inicio);
        if (i > 0 && restante <= 0) break;
        o.alEvento({
          tipo: 'via',
          peticion,
          proveedor: { id: it.proveedor.id, nombre: it.nombre, local: it.local },
          modelo: it.modelo,
        });
        const t0 = this.ahora();
        intentoActual = it;
        const marca: { primero: number | null } = { primero: null };
        const inactivo = it.local
          ? (this.d.plazoLocalMs ?? PLAZO_LOCAL_MS)
          : (this.d.plazoNubeMs ?? PLAZO_NUBE_MS);
        try {
          const r = await crearClienteIa(it.proveedor, this.d.fetch, {
            plazoMs: inactivo,
            ...(this.d.ia.opcionesUso?.('chat') ?? {}),
          }).chat(it.clave, it.modelo, historial, {
            sistema: instruccion(a.idioma),
            maxTokens: MAX_TOKENS_CHAT,
            ...(o.senal ? { senal: o.senal } : {}),
            ...(combo
              ? { plazoInicialMs: Math.max(1000, Math.min(combo.plazoSeg * 1000, restante)) }
              : {}),
            alTexto: (t) => {
              marca.primero ??= this.ahora();
              trozo(t);
            },
          });
          if (combo)
            this.d.ia.registrarMuestra(it.proveedor.id, true, (marca.primero ?? this.ahora()) - t0);
          exito = {
            intento: it,
            texto: r.texto,
            ...(r.tokens ? { tokens: r.tokens } : {}),
            ...(r.cortada ? { cortada: true } : {}),
          };
          break;
        } catch (e) {
          if (o.senal?.aborted) {
            cancelada = true;
            break;
          }
          ultimoError = e;
          if (combo) this.d.ia.registrarMuestra(it.proveedor.id, false, this.ahora() - t0);
          // Con texto ya entregado no se cambia de proveedor a mitad de una respuesta.
          if (acumulado !== '') break;
          if (i < intentos.length - 1) huboRespaldo = true;
        }
      }
    } finally {
      vaciar();
    }

    const quien = (it: Intento): ViaChat => ({
      id: it.proveedor.id,
      nombre: it.nombre,
      local: it.local,
    });
    const ultimoIntento = exito?.intento ?? intentoActual;
    const limpiar = (t: string): string => {
      let r = t;
      for (const it of intentos)
        if (it.clave && !esClaveCorta(it.clave)) r = quitarClave(r, it.clave);
      return r;
    };

    if (exito) {
      const textoFinal = limpiar(exito.texto);
      if (textoFinal.trim() === '') {
        throw new ErrorWolf('chat.sin_respuesta', 'El modelo no respondió nada.');
      }
      const guardada = await this.d.almacen.agregarMensaje(conv.id, {
        rol: 'asistente',
        texto: textoFinal,
        modelo: exito.intento.modelo,
        proveedor: exito.intento.nombre,
        ...(exito.tokens ? { tokens: exito.tokens } : {}),
        ...(exito.cortada ? { cortada: true } : {}),
      });
      return {
        conversacion: guardada,
        cancelada: false,
        proveedor: quien(exito.intento),
        modelo: exito.intento.modelo,
        huboRespaldo,
      };
    }

    // Sin respuesta completa: lo recibido hasta aquí queda guardado como incompleto.
    const parcial = limpiar(acumulado);
    const conParcial =
      parcial.trim() !== ''
        ? await this.d.almacen.agregarMensaje(conv.id, {
            rol: 'asistente',
            texto: parcial,
            modelo: ultimoIntento.modelo,
            proveedor: ultimoIntento.nombre,
            incompleta: true,
          })
        : null;
    if (cancelada) {
      return {
        conversacion: conParcial ?? (await this.d.almacen.obtener(conv.id)),
        cancelada: true,
        proveedor: quien(ultimoIntento),
        modelo: ultimoIntento.modelo,
        huboRespaldo,
      };
    }
    throw ultimoError ?? new ErrorWolf('chat.sin_respuesta', 'El modelo no respondió nada.');
  }
}
