import type { ServicioChat, SeleccionChat } from '../chat/servicio';
import { NOMBRES_IDIOMA_IA } from '../lobo/asistente';
import { ErrorWolf, esErrorWolf } from '../errores';
import { lanzarPorLineas } from '../plataforma/lanzarPorLineas';
import { quitarSecretos } from '../chat/guardia';
import { trabajar, type FaseAgente, type PasoAgente } from './agente';
import {
  esAsistenteAgente,
  PLAZO_ASISTENTE_MS,
  trabajarConAsistente,
  type IdAsistenteAgente,
} from './asistentes';
import { listarProyecto, rutaAgente } from './proyecto';
import type { CambioAgente, SesionesAgente, SesionPublicaAgente } from './sesiones';

/** Con qué se trabaja: un modelo (los mismos del Chat) o un asistente de suscripción ya instalado. */
export type MotorAgente = SeleccionChat | { tipo: 'asistente'; id: IdAsistenteAgente };

export interface PeticionAgente {
  /** Lo elige la ventana: sirve para detener y para reconocer los avisos. */
  id: string;
  sitioId: string;
  /** null = empezar una sesión nueva. */
  sesionId: string | null;
  texto: string;
  motor: MotorAgente;
  adjuntos?: string[];
  idioma: string;
}
export type EventoAgente =
  | { tipo: 'paso'; peticion: string; paso: PasoAgente }
  | { tipo: 'texto'; peticion: string; texto: string }
  | { tipo: 'motor'; peticion: string; nombre: string; modelo: string; local: boolean }
  | { tipo: 'fase'; peticion: string; fase: FaseAgente }
  | { tipo: 'plan'; peticion: string; pasos: string[] }
  /** Un archivo que acaba de proponer, para verlo en «Cambios» antes de que termine. */
  | { tipo: 'borrador'; peticion: string; cambio: CambioAgente };

export interface AsistenteDisponible {
  id: IdAsistenteAgente;
  nombre: string;
  instalado: boolean;
}

export const MAX_PETICION_AGENTE = 12_000;
export const MAX_ADJUNTOS_AGENTE = 12;

export interface DepsServicioAgente {
  sesiones: SesionesAgente;
  sitio(id: string): Promise<{ carpeta: string; tipo: string }>;
  asistentes(): Promise<{ id: string; nombre: string; instalado: boolean }[]>;
  ejecutable(id: IdAsistenteAgente): Promise<{ cmd: string; previos: string[]; nombre: string }>;
  lanzar?: typeof lanzarPorLineas;
  entorno?: NodeJS.ProcessEnv;
  ahora?: () => Date;
}

export class ServicioAgente {
  readonly sesiones: SesionesAgente;
  /** Un trabajo por proyecto: dos a la vez propondrían sobre versiones distintas. */
  private readonly ocupados = new Set<string>();

  constructor(private readonly d: DepsServicioAgente) {
    this.sesiones = d.sesiones;
  }

  /** Los asistentes de suscripción que sabe usar, y cuáles están instalados. */
  async asistentes(): Promise<AsistenteDisponible[]> {
    const todos = await this.d.asistentes();
    return todos.flatMap((a) =>
      esAsistenteAgente(a.id) ? [{ id: a.id, nombre: a.nombre, instalado: a.instalado }] : [],
    );
  }

  /** Los archivos del proyecto, para elegir cuáles tener en cuenta. */
  async archivos(sitioId: string): Promise<string[]> {
    const { carpeta } = await this.d.sitio(sitioId);
    return (await listarProyecto(carpeta)).archivos.map((a) => a.ruta);
  }

  /**
   * «Editar a mano» una propuesta. No mientras el agente trabaja en ese proyecto: su turno se
   * cerraría sobre la propuesta de antes y lo escrito a mano se perdería sin aviso.
   */
  async editar(id: string, ruta: string, texto: string): Promise<SesionPublicaAgente> {
    const s = await this.sesiones.obtener(id);
    if (this.ocupados.has(s.sitioId))
      throw new ErrorWolf('agente.ocupado', 'Ya hay un cambio en curso en este proyecto.');
    return this.sesiones.editar(id, ruta, texto);
  }

  async proponer(
    p: PeticionAgente,
    o: {
      chat: Pick<ServicioChat, 'prepararMotor'>;
      clave(id: string): Promise<string | null>;
      alEvento(e: EventoAgente): void;
      senal?: AbortSignal;
    },
  ): Promise<SesionPublicaAgente> {
    const texto = p.texto.trim();
    if (texto === '') throw new ErrorWolf('agente.peticion_vacia', 'Escriba qué quiere cambiar.');
    if (texto.length > MAX_PETICION_AGENTE)
      throw new ErrorWolf('chat.mensaje_largo', 'El mensaje es demasiado largo.', {
        maximo: MAX_PETICION_AGENTE,
      });
    if (this.ocupados.has(p.sitioId))
      throw new ErrorWolf('agente.ocupado', 'Ya hay un cambio en curso en este proyecto.');
    this.ocupados.add(p.sitioId);
    try {
      const sitio = await this.d.sitio(p.sitioId);
      const s =
        p.sesionId === null
          ? this.sesiones.crear(p.sitioId, sitio.carpeta)
          : await this.sesiones.obtener(p.sesionId);
      if (s.sitioId !== p.sitioId || s.carpeta !== sitio.carpeta)
        throw new ErrorWolf(
          'agente.sesion_no_existe',
          'Esa sesión es de otro proyecto o de otra carpeta.',
        );
      const pasos: PasoAgente[] = [];
      const alPaso = (paso: PasoAgente): void => {
        const limpio = { ...paso, detalle: quitarSecretos(paso.detalle).slice(0, 200) };
        if (pasos.length < 200) pasos.push(limpio);
        o.alEvento({ tipo: 'paso', peticion: p.id, paso: limpio });
      };
      const alTexto = (t: string): void =>
        o.alEvento({ tipo: 'texto', peticion: p.id, texto: quitarSecretos(t) });
      const idioma = NOMBRES_IDIOMA_IA[p.idioma] ?? 'English';
      const propuesto = this.sesiones.propuesto(s);
      const cambios = new Map<string, string | null>();
      let dicho = '';
      let plan: string[] = [];
      let aMedias = false;
      let nombreMotor: string;
      const parada = (e: unknown): boolean => {
        // Detenerlo no pierde lo que ya había propuesto.
        if (!o.senal?.aborted) throw e;
        return cambios.size > 0;
      };

      // Una clave escrita en la petición no sale del equipo (a un modelo local sí le llega).
      const seguro = quitarSecretos(texto);
      if (p.motor.tipo === 'asistente') {
        const { id } = p.motor;
        const l = await this.d.ejecutable(id);
        nombreMotor = l.nombre;
        o.alEvento({ tipo: 'motor', peticion: p.id, nombre: l.nombre, modelo: '', local: false });
        o.alEvento({ tipo: 'fase', peticion: p.id, fase: { fase: 'pensando' } });
        const previos = this.sesiones
          .previos(s)
          .map((m) => `${m.rol === 'usuario' ? 'PERSON' : 'YOU'}: ${m.texto}`);
        const r = await trabajarConAsistente({
          raiz: s.carpeta,
          id,
          nombre: l.nombre,
          peticion:
            previos.length > 0
              ? `${seguro}\n\nEARLIER IN THIS CONVERSATION:\n${previos.join('\n').slice(0, 8000)}`
              : seguro,
          idioma,
          propuesto,
          alPaso,
          alTexto,
          senal: o.senal,
          lanzar: (args, x) =>
            (this.d.lanzar ?? lanzarPorLineas)(l.cmd, [...l.previos, ...args], {
              ...x,
              plazoMs: PLAZO_ASISTENTE_MS,
              env: this.d.entorno ?? process.env,
            }),
        });
        dicho = r.texto;
        for (const [k, v] of r.cambios) cambios.set(k, v);
      } else {
        const motor = await o.chat.prepararMotor(p.motor, o.clave);
        nombreMotor = motor.modelo;
        o.alEvento({
          tipo: 'motor',
          peticion: p.id,
          nombre: motor.nombre,
          modelo: motor.modelo,
          local: motor.local,
        });
        try {
          const r = await trabajar({
            raiz: s.carpeta,
            local: motor.local,
            tipoProyecto: sitio.tipo,
            idioma,
            peticion: motor.local ? texto : seguro,
            previos: this.sesiones.previos(s),
            adjuntos: (p.adjuntos ?? []).slice(0, MAX_ADJUNTOS_AGENTE).map(rutaAgente),
            propuesto,
            conversar: (mensajes, sistema, alTrozo) =>
              motor.conversar(mensajes, {
                sistema,
                alTexto: alTrozo,
                ...(o.senal ? { senal: o.senal } : {}),
              }),
            alPaso,
            alTexto,
            alCambiar: (ruta, contenido) => {
              cambios.set(ruta, contenido);
              void this.sesiones
                .vistaPrevia(s, ruta, contenido)
                .then((cambio) => {
                  if (cambio) o.alEvento({ tipo: 'borrador', peticion: p.id, cambio });
                })
                .catch(() => undefined);
            },
            alFase: (fase) => o.alEvento({ tipo: 'fase', peticion: p.id, fase }),
            alPlan: (pasos) => {
              plan = pasos.map((x) => quitarSecretos(x));
              o.alEvento({ tipo: 'plan', peticion: p.id, pasos: plan });
            },
            senal: o.senal,
          });
          dicho = r.texto;
          aMedias = r.cortado;
        } catch (e) {
          if (!parada(e)) throw e;
          aMedias = true;
        }
      }

      const archivos: string[] = [];
      for (const [ruta, contenido] of cambios) {
        try {
          if (await this.sesiones.proponer(s, ruta, contenido)) archivos.push(ruta);
        } catch (e) {
          // Un asistente pudo «crear» uno que no se le dio por ser binario o enorme: ese no se propone.
          if (!esErrorWolf(e)) throw e;
          alPaso({ que: 'omitir', detalle: ruta });
        }
      }
      await this.sesiones.cerrarTurno(s, {
        peticion: quitarSecretos(texto),
        respuesta: quitarSecretos(dicho).slice(0, 8000),
        motor: nombreMotor,
        fecha: (this.d.ahora?.() ?? new Date()).toISOString(),
        pasos,
        archivos,
        aMedias,
        ...(plan.length > 0 ? { plan } : {}),
      });
      return await this.sesiones.publica(s);
    } finally {
      this.ocupados.delete(p.sitioId);
    }
  }
}
