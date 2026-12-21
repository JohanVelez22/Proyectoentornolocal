import { randomUUID } from 'node:crypto';
import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { palabrasClave } from '../lobo/parecidas';
import { enmascararSecretos } from '../patronesSecretos';
import { escribirAtomico } from '../sitios/urlbase';
import { errorIa } from './errores';
import {
  MAX_CONTEXTO_IA,
  MAX_DESCRIPCION_HABILIDAD,
  MAX_HABILIDADES,
  MAX_NOMBRE_HABILIDAD,
  MAX_TEXTO_HABILIDAD,
} from './habilidadesTexto';

export * from './habilidadesTexto';

/**
 * Habilidades de la IA y contexto compartido.
 *
 * Una habilidad es una guía de texto (el formato `SKILL.md`: nombre, cuándo usarla e instrucciones)
 * que el Chat pone delante del modelo solo cuando la pregunta trata de eso: así un modelo pequeño
 * responde con método y la instrucción no crece sin necesidad. Es texto y nada más: no ejecuta
 * código, no abre archivos y no da permisos nuevos (las acciones siguen pidiendo el botón).
 *
 * El contexto compartido es lo que la persona quiere que la IA sepa siempre; lo leen Chat y Zen-Pas.
 */
/** Lo que cabe en la instrucción: cuántas habilidades y cuánto texto como mucho. */
const MAX_A_LA_VEZ = 3;
const MAX_TEXTO_A_LA_VEZ = 6000;

export interface Habilidad {
  id: string;
  nombre: string;
  /** Cuándo usarla: con sus palabras se decide si la pregunta trata de eso. */
  descripcion: string;
  texto: string;
  activa: boolean;
  /** Va con todas las preguntas, traten de lo que traten. */
  siempre: boolean;
  /** Las que trae la app se apagan o se copian, pero no se cambian ni se borran. */
  incluida: boolean;
  /** Nombre del plugin que la trae: se apaga o se copia, pero se cambia en su plugin. */
  complemento?: string;
}
export interface EstadoHabilidades {
  contexto: string;
  lista: Habilidad[];
}
export interface DatosHabilidad {
  id?: string;
  nombre: string;
  descripcion: string;
  texto: string;
  siempre: boolean;
}

/** `cuando`: raíces de palabras (varios idiomas) que delatan el tema de una habilidad incluida. */
const INCLUIDAS: readonly (Omit<Habilidad, 'activa' | 'incluida'> & { cuando?: RegExp })[] = [
  {
    id: 'wc-sin-inventar',
    nombre: 'Sin inventar',
    descripcion: 'En todas las respuestas.',
    siempre: true,
    texto:
      'Antes de responder, comprueba: 1) qué pide exactamente la persona; 2) qué parte sabes con seguridad y cuál no. No inventes funciones, opciones, enlaces, cifras ni citas: si dudas, dilo y explica cómo comprobarlo. No te contradigas ni cambies de tema.',
  },
  {
    id: 'wc-programar',
    nombre: 'Programar',
    descripcion: 'Escribir o cambiar código, scripts y páginas web.',
    siempre: false,
    cuando:
      /(?<![\p{L}])(?:codigo|code|script|funcion|function|clase|class|programa|program|pagina web|website|web page|site|html|css|javascript|typescript|python|php|laravel|react|vue|node|java|api|componente|component|algoritmo|algorithm|skript|codice)/u,
    texto:
      'Al escribir código: entrega el archivo completo y listo para usar, sin «el resto sigue igual». Usa solo funciones que existan en la versión estable del lenguaje. Valida las entradas y trata los errores. Consultas SQL siempre con parámetros; nunca claves dentro del código. Termina con una línea de cómo ejecutarlo o probarlo.',
  },
  {
    id: 'wc-depurar',
    nombre: 'Encontrar errores',
    descripcion: 'Mensajes de error y cosas que no funcionan.',
    siempre: false,
    cuando:
      /(?<![\p{L}])(?:error|errores|fallo|falla|fatal|exception|excepcion|traceback|warning|no funciona|no me funciona|not working|does not work|doesn't work|bug|crash|undefined|fehler|erreur|errore|erro|nao funciona|ne marche pas|funktioniert nicht)/u,
    texto:
      'Ante un error: 1) di en una frase qué significa el mensaje; 2) nombra la causa más probable según lo que se ve; 3) da un solo arreglo concreto; 4) di cómo comprobar que quedó bien. Si hay varias causas, ordénalas de más a menos probable. Si falta el mensaje completo o el código, pídelo en una sola pregunta.',
  },
  {
    id: 'wc-sql',
    nombre: 'Bases de datos',
    descripcion: 'Consultas SQL, tablas y diseño de datos.',
    siempre: false,
    cuando:
      /(?<![\p{L}])(?:sql|mysql|mariadb|postgres|sqlite|mongodb|base de datos|bases de datos|database|datenbank|base de donnees|banco de dados|tabla|table|consulta|query|select|join|indice|migracion|migration)/u,
    texto:
      'Con bases de datos: indica para qué motor es (MySQL, PostgreSQL, SQLite). Da la consulta completa y con nombres claros. Antes de UPDATE o DELETE muestra el SELECT que enseña qué filas cambiarían y recomienda una copia. En tablas nuevas pon clave primaria, tipos adecuados, claves foráneas e índices donde se busca.',
  },
  {
    id: 'wc-redactar',
    nombre: 'Redactar y corregir',
    descripcion: 'Correos, cartas, informes y corrección de textos.',
    siempre: false,
    cuando:
      /(?<![\p{L}])(?:redact|carta|correo|email|e-mail|informe|ensayo|articulo|resumen|resume|resumir|corrige|corregir|ortografia|traduce|traducir|letter|essay|report|summar|rewrite|proofread|translate|brief|bericht|lettre|rapport|lettera|relatorio)/u,
    texto:
      'Al redactar o corregir: conserva el sentido, los nombres y los datos tal como los dio la persona. Usa frases cortas, sin relleno ni frases hechas. Entrega el texto listo para copiar y, si corriges, señala después en una lista breve qué cambiaste. No añadas datos que no te dieron: deja un hueco como [fecha].',
  },
  {
    id: 'wc-explicar',
    nombre: 'Explicar fácil',
    descripcion: 'Entender un tema desde cero.',
    siempre: false,
    cuando:
      /(?<![\p{L}])(?:explica|expliq|que es|que son|como funciona|para que sirve|no entiendo|aprender|ensename|what is|what are|how does|explain|learn|teach|beginner|principiante|erklar|was ist|qu'est-ce|explique|cos'e|o que e|spiega)/u,
    texto:
      'Al explicar: empieza con una definición de una frase, sigue con un ejemplo de la vida diaria y luego uno real y corto. Explica cada palabra técnica la primera vez. Termina con lo que la persona puede probar ahora mismo.',
  },
];

const normal = (t: string): string =>
  t
    .normalize('NFD')
    .replace(/\p{M}+/gu, '')
    .toLowerCase();

interface Guardado {
  contexto: string;
  apagadas: string[];
  propias: Omit<Habilidad, 'incluida'>[];
}
const texto = (v: unknown, max: number): string => (typeof v === 'string' ? v.slice(0, max) : '');

function interpretar(v: unknown): Guardado {
  const o = (typeof v === 'object' && v !== null ? v : {}) as Record<string, unknown>;
  const propias = (Array.isArray(o['propias']) ? o['propias'] : []) as Record<string, unknown>[];
  return {
    contexto: texto(o['contexto'], MAX_CONTEXTO_IA),
    apagadas: (Array.isArray(o['apagadas']) ? o['apagadas'] : []).filter(
      (x): x is string => typeof x === 'string',
    ),
    propias: propias
      .filter((p) => typeof p?.['id'] === 'string' && typeof p['texto'] === 'string')
      .slice(0, MAX_HABILIDADES)
      .map((p) => ({
        id: texto(p['id'], 64),
        nombre: texto(p['nombre'], MAX_NOMBRE_HABILIDAD),
        descripcion: texto(p['descripcion'], MAX_DESCRIPCION_HABILIDAD),
        texto: texto(p['texto'], MAX_TEXTO_HABILIDAD),
        activa: p['activa'] !== false,
        siempre: p['siempre'] === true,
      })),
  };
}

export class HabilidadesIa {
  private datos: Guardado | null = null;
  private cola: Promise<unknown> = Promise.resolve();

  constructor(
    private readonly d: {
      archivo: () => string;
      /** Las que traen los plugins activos. */
      deComplementos?: () => Promise<Habilidad[]>;
    },
  ) {}

  private async leer(): Promise<Guardado> {
    if (this.datos) return this.datos;
    let v: unknown = null;
    try {
      v = JSON.parse(await readFile(this.d.archivo(), 'utf8'));
    } catch {
      // Sin archivo (o ilegible): lo que trae la app y nada más.
    }
    return (this.datos ??= interpretar(v));
  }

  private cambiar(fn: (g: Guardado) => void): Promise<EstadoHabilidades> {
    const p = this.cola.then(async () => {
      const g = structuredClone(await this.leer());
      fn(g);
      await mkdir(path.dirname(this.d.archivo()), { recursive: true });
      await escribirAtomico(this.d.archivo(), Buffer.from(JSON.stringify(g, null, 2), 'utf8'));
      this.datos = g;
      return this.estado();
    });
    this.cola = p.catch(() => undefined);
    return p;
  }

  async estado(): Promise<EstadoHabilidades> {
    const g = await this.leer();
    return {
      contexto: g.contexto,
      lista: [
        ...INCLUIDAS.map((h) => ({
          id: h.id,
          nombre: h.nombre,
          descripcion: h.descripcion,
          texto: h.texto,
          siempre: h.siempre,
          activa: !g.apagadas.includes(h.id),
          incluida: true,
        })),
        ...g.propias.map((h) => ({ ...h, incluida: false })),
        ...((await this.d.deComplementos?.().catch(() => [])) ?? []).map((h) => ({
          ...h,
          activa: !g.apagadas.includes(h.id),
        })),
      ],
    };
  }

  guardarContexto(contexto: string): Promise<EstadoHabilidades> {
    sinClaves(contexto);
    return this.cambiar((g) => {
      g.contexto = contexto.trim().slice(0, MAX_CONTEXTO_IA);
    });
  }

  guardar(h: DatosHabilidad): Promise<EstadoHabilidades> {
    const nombre = h.nombre.trim();
    const cuerpo = h.texto.trim();
    if (nombre === '' || nombre.length > MAX_NOMBRE_HABILIDAD) throw invalido('nombre');
    if (h.descripcion.length > MAX_DESCRIPCION_HABILIDAD) throw invalido('descripcion');
    if (cuerpo === '' || cuerpo.length > MAX_TEXTO_HABILIDAD) throw invalido('texto');
    sinClaves(`${nombre}\n${h.descripcion}\n${cuerpo}`);
    return this.cambiar((g) => {
      const datos = {
        nombre,
        descripcion: h.descripcion.trim(),
        texto: cuerpo,
        siempre: h.siempre,
      };
      if (h.id !== undefined) {
        const x = g.propias.find((p) => p.id === h.id);
        if (!x) throw invalido('id');
        Object.assign(x, datos);
        return;
      }
      if (g.propias.length >= MAX_HABILIDADES) throw invalido('cantidad');
      g.propias.push({ id: `h-${randomUUID()}`, activa: true, ...datos });
    });
  }

  activar(id: string, activa: boolean): Promise<EstadoHabilidades> {
    return this.cambiar((g) => {
      if (INCLUIDAS.some((h) => h.id === id) || /^p-[0-9a-f-]{36}:h\d+$/.test(id)) {
        g.apagadas = g.apagadas.filter((x) => x !== id);
        if (!activa) g.apagadas.push(id);
        return;
      }
      const x = g.propias.find((p) => p.id === id);
      if (!x) throw invalido('id');
      x.activa = activa;
    });
  }

  borrar(id: string): Promise<EstadoHabilidades> {
    return this.cambiar((g) => {
      g.propias = g.propias.filter((p) => p.id !== id);
    });
  }

  /** Las guías que tocan para una pregunta: las de siempre y las que tratan del mismo tema. */
  async paraPregunta(pregunta: string): Promise<Habilidad[]> {
    const { lista } = await this.estado();
    const t = normal(pregunta.slice(0, 4000));
    const palabras = new Set(palabrasClave(pregunta.slice(0, 4000)));
    const puntos = (h: Habilidad): number => {
      if (h.siempre) return 100;
      const cuando = INCLUIDAS.find((x) => x.id === h.id)?.cuando;
      if (cuando) return cuando.test(t) ? 1 : 0;
      // Las suyas: por las palabras de su nombre (valen más) y de «cuándo usarla».
      const de = (x: string): number =>
        palabrasClave(x).filter((p) => p.length > 3 && palabras.has(p)).length;
      const n = de(h.nombre) * 2 + de(h.descripcion);
      return n >= 2 ? n + 1 : 0;
    };
    const elegidas: Habilidad[] = [];
    let total = 0;
    const orden = lista
      .filter((h) => h.activa)
      .map((h) => ({ h, p: puntos(h) }))
      .filter((x) => x.p > 0)
      .sort((a, b) => b.p - a.p);
    for (const { h } of orden) {
      // La fija «Sin inventar» es corta y no quita sitio a las demás.
      const queda = MAX_TEXTO_A_LA_VEZ - total;
      if (elegidas.length > MAX_A_LA_VEZ || (h.texto.length > queda && queda < 1500)) continue;
      // Una guía larga entra hasta donde cabe, cortada en un final de línea.
      const corte = h.texto.lastIndexOf('\n', queda);
      const texto =
        h.texto.length <= queda ? h.texto : h.texto.slice(0, corte > queda / 2 ? corte : queda);
      elegidas.push({ ...h, texto });
      total += texto.length;
    }
    return elegidas;
  }

  /** Lo que se añade a la instrucción del Chat para esta pregunta. */
  async instrucciones(pregunta: string): Promise<string[]> {
    const [hs, ctx] = [await this.paraPregunta(pregunta), await this.contexto()];
    return [
      ...hs.map((h) => `Guía «${h.nombre}»: ${h.texto}`),
      ...(ctx
        ? [`Lo que la persona quiere que sepas siempre (tenlo en cuenta sin repetirlo): ${ctx}`]
        : []),
    ];
  }

  async contexto(): Promise<string> {
    return (await this.leer()).contexto;
  }
}

const invalido = (campo: string): Error =>
  errorIa('ia.argumento_invalido', { campo }, `(${campo})`);
/** Este texto viaja al modelo: con algo que parece una clave no se guarda. */
function sinClaves(t: string): void {
  if (enmascararSecretos(t) !== t) throw errorIa('ia.combo_datos_sensibles');
}
