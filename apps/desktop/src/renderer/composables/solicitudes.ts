import type { InfoRuta, OrigenArreglo, PeticionHttp } from '@pel/core';
import { reactive } from 'vue';

/**
 * Pedidos entre pantallas (la paleta de comandos, Inicio o Ajustes piden algo que hace otra
 * vista). Quien atiende el pedido lo vuelve a dejar en null/false; así funciona aunque la vista
 * se monte después de navegar.
 */
export const solicitudes = reactive({
  /** Herramienta que debe abrir la pantalla Herramientas (p. ej. 'puertos'). */
  herramienta: null as string | null,
  /** Pestaña de la Agenda o del Reloj que debe verse al abrirlos (la pide Zen-Pas). */
  pestanaHerramienta: null as string | null,
  /** Proyecto cuya carpeta se verá en la máquina desechable (Linux y macOS). */
  desechable: null as { id: string; nombre: string } | null,
  /** Proveedor de correo (id de su plantilla, p. ej. 'gmail') cuyo formulario Correo abre al llegar. */
  nuevoSmtp: null as string | null,
  /** Repositorio (`dueño/nombre`) que la herramienta GitHub debe abrir al llegar. */
  repoGithub: null as string | null,
  /** Petición que el cliente HTTP debe cargar (la pide `abrirConPeticion`, D49). */
  peticionHttp: null as Partial<PeticionHttp> | null,
  /**
   * Se va a Túneles a exponer el inspector de peticiones (G3b): el inspector no se apaga al
   * desmontarse y Túneles muestra su tarjeta resaltada. Túneles lo vuelve a dejar en false.
   */
  tunelInspector: false,
  /** Archivo que el editor de código (D43) debe abrir; lo pide `abrirEnEditor`. */
  archivoEditor: null as string | null,
  /** Archivo o carpeta soltado o elegido que Info de archivo debe mostrar (D55); ya está registrado. */
  archivoInfo: null as InfoRuta | null,
  /** El `File` de ese archivo (sin proxy), para dibujar su miniatura si es una imagen. */
  archivoFile: null as object | null,
  /** Archivos o carpetas que Comprimir debe cargar al abrirse (los pide Buscar, P11a); ya registrados. */
  comprimir: null as string[] | null,
  /** Archivo comprimido que Descomprimir debe abrir al llegar (lo pide Buscar, P11a); ya registrado. */
  descomprimir: null as string | null,
  /** Carpeta que Uso del disco debe analizar al abrirse (la pide Info de archivo, D55). */
  carpetaDisco: null as string | null,
  /** Operación de PDF que el conversor debe abrir al llegar (la pide el Editor de PDF, P7). */
  pdfOperacion: null as 'unir' | 'dividir' | null,
  /** El editor de código (o el de PDF) tiene cambios sin guardar (para avisar al cerrar o salir). */
  editorSinGuardar: false,
  /**
   * Proyecto que «Editar con IA» debe abrir, y lo que deja escrito. Con `enviar` empieza solo (un
   * «Solucionar»): propone y la persona decide cada cambio. `sesion` abre un arreglo ya hecho.
   */
  editarIa: null as {
    sitioId: string;
    texto?: string;
    archivos?: string[];
    origen?: OrigenArreglo;
    enviar?: boolean;
    sesion?: string;
  } | null,
  /** Abrir algo de un proyecto en Proyectos (el arreglo de «¿Abre el sitio?»). */
  proyecto: null as {
    id: string;
    accion: 'editar' | 'preparar' | 'env' | 'registros' | 'revisar' | 'comprobar';
    /** Con `revisar`: la pestaña de «Revisar proyecto» que se abre. */
    seccion?: 'funcionamiento' | 'seguridad' | 'recorridos';
  } | null,
  /** Proyecto (id) cuyo gestor de variables .env debe abrir Proyectos (lo pide el editor de código). */
  verEnv: null as string | null,
  /** Abrir "Agregar proyecto" (en la pestaña de GitHub) en Proyectos. */
  agregarProyecto: false,
  /** Abrir el asistente "Nuevo proyecto" en Proyectos. */
  nuevoProyecto: false,
  /** Proyecto en el que "Traer cambios" debe correr (con sus pasos sugeridos). */
  traerCambios: null as string | null,
  /** Proyecto cuyo panel del repositorio debe abrirse en «Novedades» (lo pide «Ver en Git»). */
  verNovedades: null as string | null,
  /** Mostrar el asistente de primer uso (el recorrido de 7 pasos). */
  asistente: false,
  /** Mostrar el asistente de primeros pasos (el que prepara el entorno). */
  primerosPasos: false,
  /** Mostrar «Preparar la IA local» (P6): sola en el primer arranque o desde IA › Local. */
  prepararIa: false,
  /** Invitación discreta a la IA local en Inicio (en vez de abrir la guía sola tras los primeros pasos). */
  ofertaIa: false,
  /** Abrir "Agregar proyecto" en Proyectos directamente en la pestaña de carpeta. */
  agregarCarpeta: false,
  /** Mostrar la paleta de comandos. */
  paleta: false,
  /**
   * Abrir «Reportar un problema» (no nulo = abierto). `paso` deja escrita la tercera pregunta
   * («¿Qué pasó?») cuando se llega desde un aviso de error.
   */
  reporte: null as { paso: string } | null,
});
