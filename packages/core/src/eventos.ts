import type { ProgresoDesechable } from './sandbox/desechable';
import type { EstadoActualizador } from './actualizador/tipos';
import type { PeticionPermiso } from './plataforma/permisoAdmin';
import type { EstadoGrabacion } from './grabacion/tipos';
import type { Aviso } from './avisos/avisos';
import type { EventoChat } from './chat/servicio';
import type { EstadoConversacion } from './whatsapp/conversacion';
import type { EstadoTelegram } from './telegram/servicio';
import type { AvisoAgenda } from './agenda/tipos';
import type { AvisoReloj } from './reloj/servicio';
import type { EstadoCopias } from './copias/tipos';
import type { LineasContenedor } from './contenedores/contenedores';
import type { ProgresoMaquinaPodman } from './contenedores/maquinaPodman';
import type { MotorBd } from './bd/env';
import type { FinBusqueda, LoteBusqueda } from './herramientas/buscar';
import type { EstadoCompartir } from './compartir/compartir';
import type { EstadoCompartirFtp } from './compartir/ftpLocal';
import type { AccesoCompartido } from './compartir/servidor';
import type { EstadoInspector } from './inspector/inspector';
import type { ResumenPeticionInspector } from './inspector/captura';
import type { ProgresoUsoDisco } from './herramientas/usoDisco';
import type { ProgresoLiberacion } from './sistema/liberarMemoria';
import type { AvanceAnalisisLimpieza, ProgresoLimpiezaDisco } from './sistema/limpiezaDisco';
import type { ProgresoDescompresion } from './herramientas/descomprimir';
import type { ProgresoCompresion } from './herramientas/comprimir';
import type { ProgresoEscaneoRed, ProgresoVelocidad } from './miRed/servicio';
import type { DatosTerminal, EstadoTerminal, TransferenciaRemota } from './terminalRemota/tipos';
import type { ResumenDump } from './depuracion/receptor';
import type { CierreConfirmacion, SolicitudConfirmacion } from './mcp/servidor';
import type { MuestraSistema } from './monitor/metricas';
import type { ProgresoPerfil } from './perfiles/tipos';
import type { SugerenciaProyecto } from './proyectos/vigilar';
import type { EventoPruebas } from './proyectos/pruebas';
import type { EventoRevision } from './revision/tipos';
import type { EventoRecorrido } from './recorridos/motor';
import type { EventoAgente } from './agenteCodigo/servicio';
import type { EstadoDispositivo } from './git/sesionGithub';
import type { EstadoSondeoGithub } from './git/avisosGithub';
import type { PasoPublicar } from './git/publicarGithub';
import type {
  EstadoHosts,
  EstadoServicio,
  EstadoTunel,
  ProgresoHerramienta,
  ProgresoInstalacion,
  Sitio,
} from './tipos';

/** El sitio que se ve dentro de «Editar con IA» (lo lleva la ventana, no el núcleo). */
export interface EstadoVista {
  url: string;
  titulo: string;
  cargando: boolean;
  /** Código HTTP de la página; null si aún no contesta. */
  codigo: number | null;
  /** No se pudo abrir (nombre del error de Chromium). */
  fallo: string | null;
  /** Lo que falló en la página: recursos, JavaScript y códigos de error. */
  errores: string[];
  atras: boolean;
  adelante: boolean;
}

export interface ProgresoBd {
  operacion: 'restaurar' | 'respaldar' | 'importar';
  motor: MotorBd;
  base: string;
  /** Una línea de la salida de la herramienta (sin claves). */
  linea: string;
}

/** Estado de un paso de receta (Task 3). */
export type EstadoPasoReceta = 'pendiente' | 'corriendo' | 'listo' | 'error' | 'omitido';

export interface ProgresoReceta {
  sitioId: string;
  pasoId: string;
  estado: EstadoPasoReceta;
  /** Una línea del registro en vivo del paso (o el mensaje del error). */
  linea?: string;
  /** Es de una corrida suelta (p. ej. tras traer cambios): no cambia la receta guardada. */
  suelta?: boolean;
}

/** Tiempos (ms) de una descarga de modelo por fase: dónde se va la espera. */
export interface TiemposDescargaIa {
  /** Desde la petición hasta que Ollama contesta la cabecera. */
  respuesta: number;
  /** Desde la petición hasta la primera línea de progreso. */
  primerDato: number;
  manifiesto: number;
  descarga: number;
  verificacion: number;
  escritura: number;
  total: number;
}

/** Avance de TODAS las capas del modelo juntas (Ollama informa una capa a la vez). */
export interface AvanceGeneralIa {
  completado: number;
  /** Suma de las capas conocidas hasta ahora (crece mientras Ollama las va anunciando). */
  total: number;
  /** Velocidad de los últimos segundos; 0 si todavía no se puede calcular. */
  bytesPorSegundo: number;
  /** Lo que falta a esa velocidad, o null si no se puede estimar. */
  segundosRestantes: number | null;
}

export interface ProgresoIa {
  modelo: string;
  estado: string;
  /** De la capa que se está bajando. */
  completado: number;
  total: number;
  /** De todo el modelo (todas las capas). */
  general?: AvanceGeneralIa;
  /** Solo en el evento final (`success`). */
  tiemposMs?: TiemposDescargaIa;
}

export type EventosNucleo = {
  'servicio:estado': EstadoServicio;
  'sitio:cambio': Sitio[];
  'tunel:estado': EstadoTunel;
  /** URL de autorización de `cloudflared tunnel login` mientras espera (null al terminar). */
  'tunel:autorizacion': { url: string | null };
  'instalacion:progreso': ProgresoInstalacion;
  /** Avance de una instalación con winget u otro gestor (fase, porcentaje si lo hay y bytes). */
  'herramienta:progreso': ProgresoHerramienta;
  'hosts:estado': EstadoHosts;
  'bd:progreso': ProgresoBd;
  /** La importación de un perfil pasó a otra fase. */
  'perfil:progreso': ProgresoPerfil;
  /** Avance de exportar o importar un proyecto (`.wolfcore`): la fase y, al instalar, una línea. */
  'portable:progreso': {
    operacion: 'exportar' | 'importar';
    fase: string;
    linea?: string;
  };
  'ia:progreso': ProgresoIa;
  'receta:progreso': ProgresoReceta;
  /**
   * Un proceso de proyecto terminó y no se reinicia: `codigo` 0 = terminó bien. `sinCodigo`: el
   * proceso terminó pero no se pudo leer su código (lanzador oculto de Windows): ni éxito ni fallo.
   */
  'proceso:terminado': { id: string; sitioId: string; codigo: number | null; sinCodigo?: boolean };
  /** Una receta terminó del todo (`lista` o `error`); cancelar no la emite. */
  'receta:terminada': { sitioId: string; estado: 'lista' | 'error' };
  /** Una tarea programada terminó (o no pudo correr): la interfaz recarga su estado. */
  'tarea:terminada': {
    sitioId: string;
    tareaId: string;
    estado: 'ok' | 'fallo' | 'tiempo' | 'cancelada' | 'omitida' | 'bloqueada';
  };
  /** Pruebas de un sitio (G5b): una línea de la salida (enmascarada) o el resultado final. */
  'pruebas:evento': EventoPruebas;
  /** «Revisar mi proyecto»: por dónde va o el resultado. */
  'revision:evento': EventoRevision;
  /** Recorridos (pruebas de recorrido): un paso reproducido, el fin, o el rechazo de un recorrido. */
  'recorrido:evento': EventoRecorrido;
  'agente:evento': EventoAgente;
  'vista:estado': EstadoVista;
  /** Una línea de progreso (saneada, sin tokens) del clon de `destino`. */
  'git:progreso': { destino: string; linea: string };
  /** Inicio de sesión de GitHub por dispositivo (P5): el código de un solo uso, nunca el token. */
  'github:sesion': EstadoDispositivo;
  /** Estado de la consulta de avisos de GitHub (P5). */
  'github:avisos': EstadoSondeoGithub;
  /** Paso en curso de «Publicar en GitHub» (P5). */
  'github:publicar': { sitioId: string; paso: PasoPublicar };
  /** Cambió la lista de carpetas nuevas que parecen un proyecto (carpeta vigilada). */
  'proyectos:sugerencias': SugerenciaProyecto[];
  /** Hay un aviso de inicio nuevo (p. ej. servicios que no encendieron); se lee con tomarAvisoInicio. */
  'aviso:inicio': string;
  /** Un aviso nuevo en el centro de avisos (ya con id, fecha y sin leer). */
  'aviso:nuevo': Aviso;
  /** Chat libre (G3c): el comienzo, el modelo que responde y cada trozo de texto de una respuesta. */
  'chat:flujo': EventoChat;
  /** Zen-Pas: lo recibido hasta ahora de una respuesta (ya filtrado), con el id de su pregunta. */
  'lobo:flujo': { peticion: string; texto: string };
  /** Telegram (G3t): cambió la conexión, el chat, los pendientes o las preferencias (sin el token). */
  'telegram:estado': EstadoTelegram;
  /** Conversar por WhatsApp: cambió la conexión (lleva el QR de vincular, nunca una clave). */
  'whatsapp:conversacion': EstadoConversacion;
  /** «Salir» de la bandeja: la ventana pregunta con los colores del tema y responde por IPC. */
  'salida:preguntar': {
    id: number;
    tipo: 'apagar' | 'sin-guardar';
    titulo: string;
    texto: string | null;
    botones: string[];
  };
  /** Copias de seguridad (G3d): estado sin secretos (última, próxima, en curso). */
  'copias:estado': EstadoCopias;
  /** El historial del portapapeles de WolfCore Dev cambió: la ventana vuelve a pedir su estado. */
  'portapapeles:cambio': { version: number };
  /** El usuario hizo clic en la notificación nativa de este aviso: la interfaz navega a su acción. */
  'aviso:abrir': Aviso;
  /** Una muestra de rendimiento (solo mientras las métricas están iniciadas). */
  'metricas:muestra': MuestraSistema;
  /** Líneas nuevas (saneadas) de una fuente de registro que se está siguiendo. */
  'registro:lineas': { id: string; lineas: string[] };
  /** Un cliente MCP pide una acción destructiva: la ventana responde con responderConfirmacionMcp. */
  'mcp:confirmar': SolicitudConfirmacion;
  /** Hace falta permiso de administrador: la ventana lo explica y contesta con `responderPermiso`. */
  'permiso:pedido': PeticionPermiso;
  /** Esa pregunta ya no espera respuesta. */
  'permiso:cerrado': { id: string };
  /** Esa confirmación ya no está pendiente (aprobada, rechazada, vencida, cancelada o detenido). */
  'mcp:confirmacion-cerrada': CierreConfirmacion;
  /** El actualizador de la app cambió de estado (F3). */
  'actualizador:estado': EstadoActualizador;
  /** Llegó un volcado de dump()/wd()/wolfdump (solo el resumen; el texto se pide con leer). */
  'dump:nuevo': ResumenDump;
  /** Líneas nuevas (saneadas) del registro de un contenedor que se está siguiendo. */
  'contenedor:lineas': LineasContenedor;
  /** Avance de crear, encender o apagar la máquina de Podman (ronda usuario). */
  'podman:maquina': ProgresoMaquinaPodman;
  /** Descarga, comprobación o apertura de una máquina desechable (Linux y macOS). */
  'desechable:progreso': ProgresoDesechable;
  /** Un lote de resultados de una búsqueda en curso (herramienta Buscar). */
  'busqueda:resultado': LoteBusqueda;
  /** La búsqueda terminó (con su resumen) o falló (con su error). Siempre llega una vez. */
  'busqueda:fin': FinBusqueda;
  /** Avance del análisis de «Uso del disco» en curso (archivos, carpetas y bytes vistos). */
  'disco:progreso': ProgresoUsoDisco;
  /** Paso en el que va la liberación de memoria en curso. */
  'memoria:progreso': ProgresoLiberacion;
  /** Avance de la limpieza de disco en curso (archivos y bytes ya procesados). */
  'limpieza:progreso': ProgresoLimpiezaDisco;
  /** Una categoría del análisis de limpieza terminó (llega apenas acaba, sin esperar a las demás). */
  'limpieza:analisis': AvanceAnalisisLimpieza;
  /** Avance de la extracción de «Descomprimir» en curso (archivos y bytes hechos). */
  'descomprimir:progreso': ProgresoDescompresion;
  /** Avance de «Comprimir» en curso (bytes leídos de verdad y archivos hechos). */
  'comprimir:progreso': ProgresoCompresion;
  /** Avance (0 a 100) de la transcripción de voz a texto en curso (G2d). */
  'voz:progreso': { porcentaje: number };
  /** Avance del escaneo de «Mi red» (equipos revisados de los que se harán). */
  'red:escaneo': ProgresoEscaneoRed;
  /** Fase de la prueba de velocidad de «Mi red» en curso. */
  'red:velocidad': ProgresoVelocidad;
  /** Cambió lo compartido por túnel (D52): fase, URL, vencimiento o fin. */
  'compartir:estado': EstadoCompartir;
  /** Un acceso a lo compartido (hora, IP, ruta relativa y código; nunca el token). */
  'compartir:acceso': AccesoCompartido;
  /** Cambió el FTP de Compartir en la red local (ronda usuario). */
  'compartirFtp:estado': EstadoCompartirFtp;
  /** Un acceso al FTP de Compartir (entrada, descarga o subida; nunca la contraseña). */
  'compartirFtp:acceso': AccesoCompartido;
  /** Cambió el inspector de peticiones (G3b): encendido, puerto, respuesta, recuento o túnel. */
  'inspector:estado': EstadoInspector;
  /** Llegó una petición al cubo del inspector (solo el resumen: sin cabeceras ni cuerpo). */
  'inspector:peticion': ResumenPeticionInspector;
  /** Una captura de pantalla espera en el proceso principal para el conversor de imágenes (D35). */
  'captura:imagen': { ancho: number; alto: number };
  /** Una región capturada para la imagen a texto («capturar y leer»). */
  'captura:imagen-ocr': { ancho: number; alto: number };
  /** Cambió el estado de la grabación de pantalla (fase, tiempo, tamaño o resultado; G2g). */
  'grabacion:estado': EstadoGrabacion;
  /** Salida de una sesión de la terminal remota (texto UTF-8, en lotes). */
  'terminal:datos': DatosTerminal;
  /** Cambió la fase de una sesión de la terminal remota (huella, conectada, cerrada, error). */
  'terminal:estado': EstadoTerminal;
  /** Avance de una subida o bajada de archivos por SSH. */
  'terminal:transferencia': TransferenciaRemota;
  /** Sonó (o se perdió con la app cerrada) un recordatorio de la Agenda (P10). */
  'agenda:aviso': AvisoAgenda;
  /** Cambió la agenda (eventos, recordatorios, notas o la vista de Google): la ventana recarga. */
  'agenda:cambio': { en: number };
  /** P4b: terminó una vuelta por los remotos de los repositorios (la interfaz vuelve a leer). */
  'remotos:cambio': { en: number };
  /** Sonó una alarma o terminó un temporizador del Reloj (P10). */
  'reloj:aviso': AvisoReloj;
  /** Cambiaron las alarmas, las zonas o los temporizadores del Reloj. */
  'reloj:cambio': { en: number };
};

export class Eventos<M extends Record<string, unknown>> {
  private oyentes = new Map<keyof M, Set<(dato: never) => void>>();

  on<K extends keyof M>(evento: K, fn: (dato: M[K]) => void): () => void {
    let set = this.oyentes.get(evento);
    if (!set) {
      set = new Set();
      this.oyentes.set(evento, set);
    }
    set.add(fn as (dato: never) => void);
    return () => {
      set.delete(fn as (dato: never) => void);
    };
  }

  emit<K extends keyof M>(evento: K, dato: M[K]): void {
    for (const fn of [...(this.oyentes.get(evento) ?? [])]) {
      try {
        (fn as (d: M[K]) => void)(dato);
      } catch (e) {
        console.error(`Error en oyente de "${String(evento)}":`, e);
      }
    }
  }
}
