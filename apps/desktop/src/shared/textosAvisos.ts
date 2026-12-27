import type { Aviso, IdiomaUi } from '@pel/core';
import { AVISOS_POR_TIPO_NUEVOS } from './textosAvisosNuevos';
import { AVISOS_P11C, MOTIVOS_FALTANTE_P11C } from './textosAvisosP11c';

/**
 * Textos de los avisos (centro de avisos y notificación nativa). Se arman solo con el código del
 * aviso y unos pocos datos cortos: nunca con rutas, mensajes de error ni salidas de logs.
 * Un código sin texto propio (p. ej. el de otra tarea) usa el genérico de su tipo.
 */
export interface TextoAviso {
  titulo: string;
  cuerpo: string;
  /** Texto del botón de acción del toast (solo los avisos que lo ofrecen). */
  accion?: string;
}

type Datos = Record<string, string | number>;
type Plantilla = (d: Datos) => TextoAviso;

/** Valor corto y sin separadores de ruta: lo demás se ignora (no debe filtrarse una ruta). */
function limpio(v: string | number | undefined, respaldo: string): string {
  if (v === undefined) return respaldo;
  const t = String(v);
  return t === '' || t.length > 60 || /[\\/]/.test(t) ? respaldo : t;
}

/** ¿El recuento que llega en los datos es exactamente uno? (para el singular). */
function esUno(v: string | number | undefined): boolean {
  return String(v ?? '').trim() === '1';
}

/** `owner/name` de un aviso de GitHub; cualquier otra cosa se cambia por «GitHub». */
function repoGh(v: string | number | undefined): string {
  const t = String(v ?? '');
  return /^[A-Za-z0-9._-]{1,100}\/[A-Za-z0-9._-]{1,100}$/.test(t) ? t : 'GitHub';
}

/** Título del PR o issue (de GitHub): una línea y como mucho 120 caracteres. */
function tituloGh(v: string | number | undefined): string {
  const t = String(v ?? '')
    .replace(/[\r\n\t]+/g, ' ')
    .trim();
  return t.length > 120 ? `${t.slice(0, 119)}…` : t;
}

const cuerpoGh = (d: Datos): string => {
  const t = tituloGh(d['titulo']);
  return t ? `${repoGh(d['repo'])}: ${t}` : repoGh(d['repo']);
};

/**
 * Avisos de GitHub (P5) por tipo de notificación: PR, issue, comentario o mención, revisión
 * pedida, discusión y commit. El cuerpo es el repositorio y el título, iguales en todo idioma.
 */
function avisosGithub(
  t: [string, string, string, string, string, string],
): Record<string, Plantilla> {
  const p =
    (titulo: string): Plantilla =>
    (d) => ({ titulo, cuerpo: cuerpoGh(d) });
  return {
    'avisos.github_pr': p(t[0]),
    'avisos.github_issue': p(t[1]),
    'avisos.github_comentario': p(t[2]),
    'avisos.github_revision': p(t[3]),
    'avisos.github_discusion': p(t[4]),
    'avisos.github_commit': p(t[5]),
  };
}

/**
 * P4b: commits nuevos en el remoto de un proyecto (`git.cambios_remotos`) y versión nueva de la
 * propia app (`app.version_nueva`). Plantillas con `{nombre}`, `{n}`, `{rama}` y `{version}`.
 */
function avisosP4(t: {
  remotoTitulo: string;
  remotoUno: string;
  remotoVarios: string;
  versionTitulo: string;
  versionCuerpo: string;
}): Record<string, Plantilla> {
  const poner = (base: string, v: Record<string, string>): string =>
    Object.entries(v).reduce((r, [k, x]) => r.split(`{${k}}`).join(x), base);
  return {
    'git.cambios_remotos': (d) => {
      const rama = String(d['rama'] ?? '');
      const v = {
        nombre: limpio(d['nombre'], 'Git'),
        n: /^\d{1,6}$/.test(String(d['n'] ?? '')) ? String(d['n']) : '',
        rama: /^[\w./-]{1,100}$/.test(rama) ? rama : 'origin',
      };
      return {
        titulo: poner(t.remotoTitulo, v),
        cuerpo: poner(esUno(d['n']) ? t.remotoUno : t.remotoVarios, v),
      };
    },
    'app.version_nueva': (d) => {
      const version = /^\d{1,6}\.\d{1,6}\.\d{1,6}$/.test(String(d['version'] ?? ''))
        ? String(d['version'])
        : '';
      return {
        titulo: poner(t.versionTitulo, { version }).replace(/\s+/g, ' ').trim(),
        cuerpo: t.versionCuerpo,
      };
    },
  };
}

/**
 * P11: novedades de GitHub del repositorio de un proyecto (`git.novedades_github`): issues, pull
 * requests y comentarios nuevos. Plantillas con `{nombre}`, `{n}` y `{repo}`.
 */
function avisosP11(t: { titulo: string; uno: string; varios: string }): Record<string, Plantilla> {
  const poner = (base: string, v: Record<string, string>): string =>
    Object.entries(v).reduce((r, [k, x]) => r.split(`{${k}}`).join(x), base);
  return {
    'git.novedades_github': (d) => {
      const v = {
        nombre: limpio(d['nombre'], 'GitHub'),
        n: /^\d{1,6}$/.test(String(d['n'] ?? '')) ? String(d['n']) : '',
        repo: repoGh(d['repo']),
      };
      return {
        titulo: poner(t.titulo, v),
        cuerpo: poner(esUno(d['n']) ? t.uno : t.varios, v),
      };
    },
  };
}

interface Diccionario {
  porCodigo: Record<string, Plantilla>;
  porTipo: Record<Aviso['tipo'], TextoAviso>;
}

const ES: Diccionario = {
  porCodigo: {
    ...avisosP11({
      titulo: 'Novedades en GitHub de {nombre}',
      uno: '1 novedad en {repo}: issues, pull requests o comentarios.',
      varios: '{n} novedades en {repo}: issues, pull requests o comentarios.',
    }),
    ...avisosP4({
      remotoTitulo: 'Commits nuevos en {nombre}',
      remotoUno: '1 commit nuevo en {rama}.',
      remotoVarios: '{n} commits nuevos en {rama}.',
      versionTitulo: 'WolfCore Dev {version} disponible',
      versionCuerpo: 'Puede instalarla desde Ajustes › Actualizaciones.',
    }),
    ...avisosGithub([
      'Novedades en un pull request',
      'Novedades en un issue',
      'Nuevo comentario o mención',
      'Le piden revisar un pull request',
      'Novedades en una discusión',
      'Novedades en un commit',
    ]),
    'avisos.copia_fallida': (d) => ({
      titulo:
        d['origen'] === 'programada'
          ? 'Falló la copia de seguridad programada'
          : 'La copia de seguridad falló',
      cuerpo: 'Abra Ajustes › Copias de seguridad para ver el motivo y volver a intentarlo.',
    }),
    'avisos.disco_salud': (d) => ({
      titulo:
        d['estado'] === 'critico'
          ? 'Un disco está en estado crítico'
          : 'Un disco necesita atención',
      cuerpo: `${limpio(d['modelo'], 'Un disco')}: Revise la salud de los discos y haga un respaldo.`,
    }),
    'avisos.disco_temperatura': (d) => ({
      titulo: 'Un disco está muy caliente',
      cuerpo: `${limpio(d['modelo'], 'Un disco')}: ${limpio(d['temperatura'], '?')} °C (se avisa desde ${limpio(d['limite'], '?')} °C). Revise la ventilación y Salud de discos; si sigue así, haga un respaldo.`,
    }),
    'avisos.servicio_caido': (d) => ({
      titulo: 'Un servicio se detuvo con un error',
      cuerpo: `${limpio(d['nombre'], 'Un servicio')} dejó de funcionar. Abra Servicios para ver el detalle.`,
    }),
    'avisos.iniciar_todo_fallos': (d) => ({
      titulo: 'Iniciar todo no pudo encender todo',
      cuerpo: `No arrancó: ${limpio(d['nombres'], 'algún servicio')}. Abra Servicios para ver el detalle.`,
    }),
    'avisos.workspace_fallos': (d) => ({
      titulo: 'Un workspace no pudo encender todo',
      cuerpo: `${limpio(d['nombre'], 'El workspace')}: no arrancó ${limpio(d['nombres'], 'algún elemento')}. Abra Inicio para ver qué quedó encendido.`,
    }),
    'avisos.workspace_fallos_detener': (d) => ({
      titulo: 'Un workspace no pudo apagar todo',
      cuerpo: `${limpio(d['nombre'], 'El workspace')}: no se apagó ${limpio(d['nombres'], 'algún elemento')}. Abra Inicio para ver qué sigue encendido.`,
    }),
    'avisos.tarea_fallo': (d) => ({
      titulo:
        d['motivo'] === 'tiempo'
          ? 'Una tarea programada tardó demasiado'
          : 'Una tarea programada falló',
      cuerpo: `${limpio(d['nombre'], 'Una tarea')} (${limpio(d['sitio'], 'un proyecto')}) ${d['motivo'] === 'tiempo' ? 'superó su tiempo máximo y se detuvo' : 'terminó con un error'}. Abra el proyecto para ver su registro.`,
    }),
    'avisos.tarea_bloqueada': (d) => ({
      titulo: 'Una tarea programada no se ejecutó',
      cuerpo: `${limpio(d['nombre'], 'Una tarea')} (${limpio(d['sitio'], 'un proyecto')}): ${
        {
          aislado: 'la carpeta de datos es de prueba y no se permitió ejecutar tareas',
          no_confiado: 'el proyecto no está marcado como de confianza',
          receta_cambio: 'la receta del proyecto cambió desde que confió en él',
          sin_confirmar: 'falta confirmar su comando',
          comando_invalido: 'su comando no está permitido',
          cron_invalida: 'su horario no es válido',
          carpeta: 'la carpeta del proyecto no existe',
        }[String(d['motivo'])] ?? 'no se cumplen las condiciones'
      }.`,
    }),
    'avisos.php_cambio_no_recuperado': (d) => ({
      titulo: 'Un cambio de PHP quedó a medias y no se pudo recuperar',
      cuerpo: `PHP ${limpio(d['rama'], '?')}: no se pudo terminar ni deshacer un cambio de versión interrumpido. Abra Servicios y revise PHP: la versión anterior sigue guardada en la carpeta de parches.`,
    }),
    'avisos.php_cambio_recuperado': (d) => ({
      titulo: 'Se recuperó un cambio de PHP interrumpido',
      cuerpo:
        d['accion'] === 'terminado'
          ? `PHP ${limpio(d['rama'], '?')}: el cambio ya estaba hecho y se dio por bueno. Abra Servicios para comprobar que todo funciona.`
          : `PHP ${limpio(d['rama'], '?')}: el cambio no había terminado y se volvió a la versión que tenía. Abra Servicios para comprobar que todo funciona.`,
    }),
    'avisos.puerto_cambiado': (d) => ({
      titulo: `${limpio(d['servicio'], '?')} usará el puerto ${limpio(d['puerto'], '?')}`,
      cuerpo: `${limpio(d['programa'], 'otro programa')} ya usa el puerto ${limpio(d['anterior'], '?')}. No se tocó: ${limpio(d['servicio'], '?')} quedó en el ${limpio(d['puerto'], '?')} y los proyectos nuevos lo toman solos.`,
    }),
    'avisos.puerto_ocupado': (d) => ({
      titulo: 'Puerto ocupado',
      cuerpo: `El puerto ${limpio(d['puerto'], '?')} lo usa ${limpio(d['nombre'], 'otro programa')}: no se pudo iniciar el servicio.`,
    }),
    'avisos.proceso_error': (d) => ({
      titulo: 'Un proceso de proyecto terminó con un error',
      cuerpo: `${limpio(d['nombre'], 'Un proceso')} dejó de funcionar. Revise sus registros.`,
    }),
    'avisos.proceso_terminado': (d) => ({
      titulo: 'Un proceso terminó',
      cuerpo: `${limpio(d['nombre'], 'Un proceso')} terminó sin errores.`,
    }),
    'avisos.proceso_sin_codigo': (d) => ({
      titulo: 'Un proceso terminó',
      cuerpo: `${limpio(d['nombre'], 'Un proceso')} terminó (código desconocido). No se pudo saber si fue bien: revise sus registros.`,
    }),
    'avisos.proceso_fallo': (d) => ({
      titulo: 'Un proceso falló',
      cuerpo: `${limpio(d['nombre'], 'Un proceso')} terminó con un error${d['codigoSalida'] !== undefined ? ` (código ${limpio(d['codigoSalida'], '?')})` : ''}. Revise sus registros.`,
    }),
    'avisos.receta_terminada': (d) => ({
      titulo: 'Una receta terminó',
      cuerpo: `La receta de ${limpio(d['sitio'], 'un proyecto')} terminó sin errores.`,
    }),
    'avisos.receta_fallo': (d) => ({
      titulo: 'Una receta falló',
      cuerpo: `La receta de ${limpio(d['sitio'], 'un proyecto')} se detuvo con un error. Abra el proyecto para ver el paso.`,
    }),
    'avisos.tunel_caido': (d) => ({
      titulo: 'Un túnel se cayó',
      cuerpo: `El túnel de ${limpio(d['fuente'], 'un proyecto')} dejó de funcionar.`,
    }),
    'avisos.contenedor_detenido': (d) => ({
      titulo: 'Un contenedor se detuvo',
      cuerpo: `${limpio(d['nombre'], 'Un contenedor')} (${limpio(d['motor'], 'Docker')}) se detuvo sin que se lo pidiera${d['codigoSalida'] !== undefined ? ` (código ${limpio(d['codigoSalida'], '?')})` : ''}.`,
    }),
    'avisos.ca_por_vencer': (d) => ({
      titulo: 'La autoridad de certificados vence pronto',
      cuerpo: `Vence en ${limpio(d['dias'], '?')} días. Regenérela y vuelva a confiar en ella.`,
    }),
    'avisos.certificado_por_vencer': (d) => ({
      titulo: 'Un certificado vence pronto',
      cuerpo: `El certificado de ${limpio(d['fuente'], 'un sitio')} vence en ${limpio(d['dias'], '?')} días.`,
    }),
    'avisos.certificado_vence_pronto': (d) => ({
      titulo: 'Un certificado vence muy pronto',
      cuerpo: `El certificado de ${limpio(d['fuente'], 'un sitio')} vence en ${limpio(d['dias'], '?')} días: renuévelo ya.`,
    }),
    'avisos.certificado_vencido': (d) => ({
      titulo: 'Un certificado venció',
      cuerpo: `El certificado de ${limpio(d['fuente'], 'un sitio')} ya no es válido. Regenérelo.`,
    }),
    'avisos.credenciales_sin_proteccion': () => ({
      titulo: 'Las claves guardadas no quedaron protegidas',
      cuerpo:
        'No se pudo dejar el archivo de claves de WolfCore Dev legible solo para su usuario de Windows. Los datos están a salvo, pero revise los permisos de la carpeta de datos.',
    }),
    'avisos.php_sitio_fallo': (d) => ({
      titulo: 'El PHP propio de un sitio no arrancó',
      cuerpo: `El PHP de ${limpio(d['fuente'], 'un sitio')} no arrancó (puede que su puerto lo use otro programa). Revise la sección PHP de su tarjeta.`,
    }),
    'avisos.php_sitio_sin_puertos': (d) => ({
      titulo: 'Sin puertos para el PHP de un sitio',
      cuerpo: `${limpio(d['fuente'], 'Un sitio')} usa el PHP compartido de su versión, sin sus ajustes: no quedan puertos libres para su PHP propio.`,
    }),
    'avisos.php_sitio_descartados': (d) => ({
      titulo: 'Ajustes de PHP descartados',
      cuerpo: `Algunos ajustes de PHP de ${limpio(d['fuente'], 'un sitio')} no son válidos y no se aplicaron: ${limpio(d['claves'], 'revise la sección PHP')}.`,
    }),
    'avisos.lan_red_cambio': (d) => ({
      titulo: 'Se dejó de compartir en la red local',
      cuerpo: `La red cambió: se dejó de compartir ${limpio(d['fuente'], 'un sitio')}.`,
    }),
    'avisos.https_quitado': (d) => ({
      titulo: 'Sitios sin HTTPS',
      cuerpo: `Sin HTTPS: ${limpio(d['fuente'], 'Algunos sitios')}. El puerto ${limpio(d['puerto'], '443')} lo ocupa ${limpio(d['ocupadoPor'], 'otro programa')}. Ciérrelo o cambie el puerto HTTPS en Ajustes y el HTTPS volverá al aplicar.`,
    }),
    'avisos.vhost_reglas_descartadas': (d) => ({
      titulo: 'Reglas de Nginx descartadas',
      cuerpo: `Las reglas propias de ${limpio(d['fuente'], 'un sitio')} ya no pasan la revisión (cambió su carpeta, sus dominios o los puertos) y quedaron fuera de su vhost. Revíselas en su sección Nginx.`,
    }),
    'avisos.vhost_manual_descartado': (d) => ({
      titulo: 'Vhost escrito a mano sin usar',
      cuerpo: `El vhost escrito a mano de ${limpio(d['fuente'], 'un sitio')} ya no pasa la revisión (cambió su carpeta, sus dominios o los puertos): se usa el generado. Revíselo en su sección Nginx.`,
    }),
    'avisos.rustup_entrada_ajena': () => ({
      titulo: 'Rustup ya estaba instalado en otro lugar',
      cuerpo:
        'Se instaló el Rust de WolfCore Dev en su propia carpeta. Windows ya tenía una entrada de desinstalación de rustup que apunta a otra instalación: no se tocó.',
    }),
    'avisos.version_nueva': (d) => ({
      titulo: `Hay una versión nueva de ${limpio(d['servicio'], 'un servicio')}`,
      cuerpo: `${limpio(d['nueva'], 'Una versión nueva')} ya está publicada (tiene ${limpio(d['actual'], 'otra')}). Ábrala en Servicios → Versiones para actualizar; nada se instala solo.`,
      accion: 'Actualizar',
    }),
    'avisos.version_nueva_sin_huella': (d) => ({
      titulo: `Hay una versión nueva de ${limpio(d['servicio'], 'un servicio')}`,
      cuerpo: `${limpio(d['nueva'], 'Una versión nueva')} ya está publicada (tiene ${limpio(d['actual'], 'otra')}), sin huella publicada: no se puede verificar la descarga. Revísela en Servicios → Versiones; instalarla pide su confirmación.`,
    }),
    'avisos.rama_nueva_sin_huella': (d) => ({
      titulo: `Nueva versión principal de ${limpio(d['servicio'], 'un servicio')}`,
      cuerpo: `${limpio(d['nueva'], 'Una versión principal nueva')} es más nueva que la que usa (${limpio(d['actual'], '?')}), sin huella publicada: no se puede verificar la descarga. Revísela en Servicios → Versiones; instalarla pide su confirmación.`,
    }),
    'avisos.rama_nueva': (d) => ({
      titulo: `Nueva versión principal de ${limpio(d['servicio'], 'un servicio')}`,
      cuerpo: `${limpio(d['nueva'], 'Una versión principal nueva')} es más nueva que la que usa (${limpio(d['actual'], '?')}). Se instala aparte, sin tocar sus datos.`,
      accion: 'Actualizar',
    }),
    'doctor.hallazgos': (d) => ({
      titulo: 'El Doctor encontró errores en el entorno',
      cuerpo: esUno(d['errores'])
        ? 'Hay 1 problema que puede impedir que el entorno funcione. Abra el Doctor para ver cómo corregirlo.'
        : `Hay ${limpio(d['errores'], 'varios')} problemas que pueden impedir que el entorno funcione. Abra el Doctor para ver cómo corregirlos.`,
    }),
  },
  porTipo: {
    'servicio-caido': {
      titulo: 'Un servicio se detuvo',
      cuerpo: 'Abra Servicios para ver el detalle.',
    },
    'puerto-ocupado': {
      titulo: 'Puerto ocupado',
      cuerpo: 'Abra Servicios para ver el detalle.',
    },
    'certificado-por-vencer': {
      titulo: 'Un certificado vence pronto',
      cuerpo: 'Encontrará el detalle en la sección correspondiente.',
    },
    'tunel-caido': {
      titulo: 'Un túnel se cayó',
      cuerpo: 'Encontrará el detalle en la sección correspondiente.',
    },
    'proceso-error': {
      titulo: 'Un proceso terminó con un error',
      cuerpo: 'Encontrará el detalle en la sección correspondiente.',
    },
    'proceso-terminado': {
      titulo: 'Un proceso terminó',
      cuerpo: 'Encontrará el detalle en la sección correspondiente.',
    },
    'receta-terminada': {
      titulo: 'Una receta terminó',
      cuerpo: 'Encontrará el detalle en la sección correspondiente.',
    },
    doctor: {
      titulo: 'El Doctor encontró problemas',
      cuerpo: 'Abra el Doctor para ver cómo corregirlos.',
    },
    'contenedor-detenido': {
      titulo: 'Un contenedor se detuvo',
      cuerpo: 'Encontrará el detalle en la sección correspondiente.',
    },
    'salud-disco': {
      titulo: 'La salud de un disco empeoró',
      cuerpo: 'Revise la salud de los discos y haga un respaldo.',
    },
    'copia-seguridad': {
      titulo: 'Una copia de seguridad falló',
      cuerpo: 'Abra Ajustes › Copias de seguridad para ver el motivo y volver a intentarlo.',
    },
    'version-nueva': {
      titulo: 'Hay una versión nueva',
      cuerpo: 'Puede actualizar desde la sección correspondiente.',
    },
    github: {
      titulo: 'Novedades en GitHub',
      cuerpo: 'Abra el aviso para verlo en GitHub.',
    },
  },
};

const EN: Diccionario = {
  porCodigo: {
    ...avisosP11({
      titulo: 'GitHub activity in {nombre}',
      uno: '1 new item in {repo}: issues, pull requests or comments.',
      varios: '{n} new items in {repo}: issues, pull requests or comments.',
    }),
    ...avisosP4({
      remotoTitulo: 'New commits in {nombre}',
      remotoUno: '1 new commit on {rama}.',
      remotoVarios: '{n} new commits on {rama}.',
      versionTitulo: 'WolfCore Dev {version} is available',
      versionCuerpo: 'You can install it from Settings › Updates.',
    }),
    ...avisosGithub([
      'News on a pull request',
      'News on an issue',
      'New comment or mention',
      'Your review is requested on a pull request',
      'News on a discussion',
      'News on a commit',
    ]),
    'avisos.copia_fallida': (d) => ({
      titulo: d['origen'] === 'programada' ? 'The scheduled backup failed' : 'The backup failed',
      cuerpo: 'Open Settings › Backups to see why and try again.',
    }),
    'avisos.disco_salud': (d) => ({
      titulo:
        d['estado'] === 'critico' ? 'A disk is in a critical state' : 'A disk needs attention',
      cuerpo: `${limpio(d['modelo'], 'A disk')}: Review the disk health and make a backup.`,
    }),
    'avisos.disco_temperatura': (d) => ({
      titulo: 'A drive is running very hot',
      cuerpo: `${limpio(d['modelo'], 'A drive')}: ${limpio(d['temperatura'], '?')} °C (warning from ${limpio(d['limite'], '?')} °C). Check the airflow and Disk health; if it stays like this, make a backup.`,
    }),
    'avisos.servicio_caido': (d) => ({
      titulo: 'A service stopped with an error',
      cuerpo: `${limpio(d['nombre'], 'A service')} stopped working. Open Services for details.`,
    }),
    'avisos.iniciar_todo_fallos': (d) => ({
      titulo: 'Start all could not start everything',
      cuerpo: `Did not start: ${limpio(d['nombres'], 'some service')}. Open Services for details.`,
    }),
    'avisos.workspace_fallos': (d) => ({
      titulo: 'A workspace could not start everything',
      cuerpo: `${limpio(d['nombre'], 'The workspace')}: ${limpio(d['nombres'], 'some item')} did not start. Open Home to see what is running.`,
    }),
    'avisos.workspace_fallos_detener': (d) => ({
      titulo: 'A workspace could not stop everything',
      cuerpo: `${limpio(d['nombre'], 'The workspace')}: ${limpio(d['nombres'], 'some item')} did not stop. Open Home to see what is still running.`,
    }),
    'avisos.tarea_fallo': (d) => ({
      titulo:
        d['motivo'] === 'tiempo' ? 'A scheduled task took too long' : 'A scheduled task failed',
      cuerpo: `${limpio(d['nombre'], 'A task')} (${limpio(d['sitio'], 'a project')}) ${d['motivo'] === 'tiempo' ? 'exceeded its time limit and was stopped' : 'ended with an error'}. Open the project to see its log.`,
    }),
    'avisos.tarea_bloqueada': (d) => ({
      titulo: 'A scheduled task did not run',
      cuerpo: `${limpio(d['nombre'], 'A task')} (${limpio(d['sitio'], 'a project')}): ${
        {
          aislado: 'the data folder is a test one and tasks were not allowed to run',
          no_confiado: 'the project is not marked as trusted',
          receta_cambio: 'the project recipe changed since you trusted it',
          sin_confirmar: 'its command needs to be confirmed',
          comando_invalido: 'its command is not allowed',
          cron_invalida: 'its schedule is not valid',
          carpeta: 'the project folder does not exist',
        }[String(d['motivo'])] ?? 'the conditions are not met'
      }.`,
    }),
    'avisos.php_cambio_no_recuperado': (d) => ({
      titulo: 'A PHP change was left half done and could not be recovered',
      cuerpo: `PHP ${limpio(d['rama'], '?')}: an interrupted version change could be neither finished nor undone. Open Services and check PHP: the previous version is still kept in the patches folder.`,
    }),
    'avisos.php_cambio_recuperado': (d) => ({
      titulo: 'An interrupted PHP change was recovered',
      cuerpo:
        d['accion'] === 'terminado'
          ? `PHP ${limpio(d['rama'], '?')}: the change was already done and was kept. Open Services to check that everything works.`
          : `PHP ${limpio(d['rama'], '?')}: the change had not finished and the previous version was restored. Open Services to check that everything works.`,
    }),
    'avisos.puerto_cambiado': (d) => ({
      titulo: `${limpio(d['servicio'], '?')} will use port ${limpio(d['puerto'], '?')}`,
      cuerpo: `${limpio(d['programa'], 'another program')} already uses port ${limpio(d['anterior'], '?')}. It was left alone: ${limpio(d['servicio'], '?')} now uses ${limpio(d['puerto'], '?')}, and new projects pick it up on their own.`,
    }),
    'avisos.puerto_ocupado': (d) => ({
      titulo: 'Port in use',
      cuerpo: `Port ${limpio(d['puerto'], '?')} is used by ${limpio(d['nombre'], 'another program')}: the service could not start.`,
    }),
    'avisos.proceso_error': (d) => ({
      titulo: 'A project process ended with an error',
      cuerpo: `${limpio(d['nombre'], 'A process')} stopped working. Check its logs.`,
    }),
    'avisos.proceso_terminado': (d) => ({
      titulo: 'A process finished',
      cuerpo: `${limpio(d['nombre'], 'A process')} finished without errors.`,
    }),
    'avisos.proceso_sin_codigo': (d) => ({
      titulo: 'A process finished',
      cuerpo: `${limpio(d['nombre'], 'A process')} finished (exit code unknown). It could not be determined whether it went well: check its logs.`,
    }),
    'avisos.proceso_fallo': (d) => ({
      titulo: 'A process failed',
      cuerpo: `${limpio(d['nombre'], 'A process')} ended with an error${d['codigoSalida'] !== undefined ? ` (code ${limpio(d['codigoSalida'], '?')})` : ''}. Check its logs.`,
    }),
    'avisos.receta_terminada': (d) => ({
      titulo: 'A recipe finished',
      cuerpo: `The recipe of ${limpio(d['sitio'], 'a project')} finished without errors.`,
    }),
    'avisos.receta_fallo': (d) => ({
      titulo: 'A recipe failed',
      cuerpo: `The recipe of ${limpio(d['sitio'], 'a project')} stopped with an error. Open the project to see the step.`,
    }),
    'avisos.tunel_caido': (d) => ({
      titulo: 'A tunnel went down',
      cuerpo: `The tunnel for ${limpio(d['fuente'], 'a project')} stopped working.`,
    }),
    'avisos.contenedor_detenido': (d) => ({
      titulo: 'A container stopped',
      cuerpo: `${limpio(d['nombre'], 'A container')} (${limpio(d['motor'], 'Docker')}) stopped without being asked to${d['codigoSalida'] !== undefined ? ` (code ${limpio(d['codigoSalida'], '?')})` : ''}.`,
    }),
    'avisos.ca_por_vencer': (d) => ({
      titulo: 'The certificate authority expires soon',
      cuerpo: `It expires in ${limpio(d['dias'], '?')} days. Regenerate it and trust it again.`,
    }),
    'avisos.certificado_por_vencer': (d) => ({
      titulo: 'A certificate expires soon',
      cuerpo: `The certificate for ${limpio(d['fuente'], 'a site')} expires in ${limpio(d['dias'], '?')} days.`,
    }),
    'avisos.certificado_vence_pronto': (d) => ({
      titulo: 'A certificate expires very soon',
      cuerpo: `The certificate for ${limpio(d['fuente'], 'a site')} expires in ${limpio(d['dias'], '?')} days: renew it now.`,
    }),
    'avisos.certificado_vencido': (d) => ({
      titulo: 'A certificate expired',
      cuerpo: `The certificate for ${limpio(d['fuente'], 'a site')} is no longer valid. Regenerate it.`,
    }),
    'avisos.credenciales_sin_proteccion': () => ({
      titulo: 'The saved keys were not protected',
      cuerpo:
        'WolfCore Dev could not make its keys file readable only by your Windows user. Your data is safe, but please check the permissions of the data folder.',
    }),
    'avisos.php_sitio_fallo': (d) => ({
      titulo: "A site's own PHP did not start",
      cuerpo: `The PHP of ${limpio(d['fuente'], 'a site')} did not start (another program may be using its port). Check the PHP section of its card.`,
    }),
    'avisos.php_sitio_sin_puertos': (d) => ({
      titulo: "No ports for a site's PHP",
      cuerpo: `${limpio(d['fuente'], 'A site')} uses the shared PHP of its version, without its settings: there are no free ports left for its own PHP.`,
    }),
    'avisos.php_sitio_descartados': (d) => ({
      titulo: 'PHP settings discarded',
      cuerpo: `Some PHP settings of ${limpio(d['fuente'], 'a site')} are not valid and were not applied: ${limpio(d['claves'], 'check the PHP section')}.`,
    }),
    'avisos.lan_red_cambio': (d) => ({
      titulo: 'Sharing on the local network stopped',
      cuerpo: `The network changed: stopped sharing ${limpio(d['fuente'], 'a site')}.`,
    }),
    'avisos.https_quitado': (d) => ({
      titulo: 'Sites without HTTPS',
      cuerpo: `No HTTPS: ${limpio(d['fuente'], 'Some sites')}. Port ${limpio(d['puerto'], '443')} is used by ${limpio(d['ocupadoPor'], 'another program')}. Close it or change the HTTPS port in Settings and HTTPS will return on the next apply.`,
    }),
    'avisos.vhost_reglas_descartadas': (d) => ({
      titulo: 'Custom Nginx rules discarded',
      cuerpo: `The custom rules of ${limpio(d['fuente'], 'a site')} no longer pass the check (its folder, domains or ports changed) and were left out of its vhost. Review them in its Nginx section.`,
    }),
    'avisos.vhost_manual_descartado': (d) => ({
      titulo: 'Hand-written vhost not used',
      cuerpo: `The hand-written vhost of ${limpio(d['fuente'], 'a site')} no longer passes the check (its folder, domains or ports changed): the generated one is used. Review it in its Nginx section.`,
    }),
    'avisos.rustup_entrada_ajena': () => ({
      titulo: 'Rustup was already installed elsewhere',
      cuerpo:
        'The WolfCore Dev Rust was installed in its own folder. Windows already had a rustup uninstall entry that points to another installation: it was left untouched.',
    }),
    'avisos.version_nueva': (d) => ({
      titulo: `A new version of ${limpio(d['servicio'], 'a service')} is available`,
      cuerpo: `${limpio(d['nueva'], 'A new version')} has been published (you have ${limpio(d['actual'], 'another one')}). Open Services → Versions to update; nothing is installed automatically.`,
      accion: 'Update',
    }),
    'avisos.version_nueva_sin_huella': (d) => ({
      titulo: `A new version of ${limpio(d['servicio'], 'a service')} is available`,
      cuerpo: `${limpio(d['nueva'], 'A new version')} has been published (you have ${limpio(d['actual'], 'another one')}), with no published checksum: the download cannot be verified. Review it in Services → Versions; installing it asks for your confirmation.`,
    }),
    'avisos.rama_nueva_sin_huella': (d) => ({
      titulo: `New major version of ${limpio(d['servicio'], 'service')}`,
      cuerpo: `${limpio(d['nueva'], 'A new major version')} is newer than the one you use (${limpio(d['actual'], '?')}), with no published checksum: the download cannot be verified. Review it in Services → Versions; installing it asks for your confirmation.`,
    }),
    'avisos.rama_nueva': (d) => ({
      titulo: `New major version of ${limpio(d['servicio'], 'service')}`,
      cuerpo: `${limpio(d['nueva'], 'A new major version')} is newer than the one you use (${limpio(d['actual'], '?')}). It installs side by side, without touching your data.`,
      accion: 'Update',
    }),
    'doctor.hallazgos': (d) => ({
      titulo: 'The Doctor found errors in the environment',
      cuerpo: esUno(d['errores'])
        ? 'One problem may keep the environment from working. Open the Doctor to see how to fix it.'
        : `${limpio(d['errores'], 'Several')} problems may keep the environment from working. Open the Doctor to see how to fix them.`,
    }),
  },
  porTipo: {
    'servicio-caido': { titulo: 'A service stopped', cuerpo: 'Open Services for details.' },
    'puerto-ocupado': { titulo: 'Port in use', cuerpo: 'Open Services for details.' },
    'certificado-por-vencer': {
      titulo: 'A certificate expires soon',
      cuerpo: 'You will find the details in the matching section.',
    },
    'tunel-caido': {
      titulo: 'A tunnel went down',
      cuerpo: 'You will find the details in the matching section.',
    },
    'proceso-error': {
      titulo: 'A process ended with an error',
      cuerpo: 'You will find the details in the matching section.',
    },
    'proceso-terminado': {
      titulo: 'A process finished',
      cuerpo: 'You will find the details in the matching section.',
    },
    'receta-terminada': {
      titulo: 'A recipe finished',
      cuerpo: 'You will find the details in the matching section.',
    },
    doctor: {
      titulo: 'The Doctor found problems',
      cuerpo: 'Open the Doctor to see how to fix them.',
    },
    'contenedor-detenido': {
      titulo: 'A container stopped',
      cuerpo: 'You will find the details in the matching section.',
    },
    'salud-disco': {
      titulo: 'The health of a disk got worse',
      cuerpo: 'Review the disk health and make a backup.',
    },
    'copia-seguridad': {
      titulo: 'A backup failed',
      cuerpo: 'Open Settings › Backups to see why and try again.',
    },
    'version-nueva': {
      titulo: 'A new version is available',
      cuerpo: 'You can update from the matching section.',
    },
    github: {
      titulo: 'News on GitHub',
      cuerpo: 'Open the alert to see it on GitHub.',
    },
  },
};

const PT: Diccionario = {
  porCodigo: {
    ...avisosP11({
      titulo: 'Novidades no GitHub de {nombre}',
      uno: '1 novidade em {repo}: issues, pull requests ou comentários.',
      varios: '{n} novidades em {repo}: issues, pull requests ou comentários.',
    }),
    ...avisosP4({
      remotoTitulo: 'Commits novos em {nombre}',
      remotoUno: '1 commit novo em {rama}.',
      remotoVarios: '{n} commits novos em {rama}.',
      versionTitulo: 'WolfCore Dev {version} disponível',
      versionCuerpo: 'Pode instalá-la em Ajustes › Atualizações.',
    }),
    ...avisosGithub([
      'Novidades em um pull request',
      'Novidades em um issue',
      'Novo comentário ou menção',
      'Pediram a sua revisão de um pull request',
      'Novidades em uma discussão',
      'Novidades em um commit',
    ]),
    'avisos.copia_fallida': (d) => ({
      titulo:
        d['origen'] === 'programada'
          ? 'A cópia de segurança programada falhou'
          : 'A cópia de segurança falhou',
      cuerpo: 'Abra Ajustes › Cópias de segurança para ver o motivo e tentar de novo.',
    }),
    'avisos.disco_salud': (d) => ({
      titulo:
        d['estado'] === 'critico'
          ? 'Um disco está em estado crítico'
          : 'Um disco precisa de atenção',
      cuerpo: `${limpio(d['modelo'], 'Um disco')}: Confira a saúde dos discos e faça um backup.`,
    }),
    'avisos.disco_temperatura': (d) => ({
      titulo: 'Um disco está muito quente',
      cuerpo: `${limpio(d['modelo'], 'Um disco')}: ${limpio(d['temperatura'], '?')} °C (aviso a partir de ${limpio(d['limite'], '?')} °C). Verifique a ventilação e a Saúde dos discos; se continuar assim, faça um backup.`,
    }),
    'avisos.servicio_caido': (d) => ({
      titulo: 'Um serviço parou com um erro',
      cuerpo: `${limpio(d['nombre'], 'Um serviço')} parou de funcionar. Abra Serviços para ver os detalhes.`,
    }),
    'avisos.iniciar_todo_fallos': (d) => ({
      titulo: 'Iniciar tudo não conseguiu ligar tudo',
      cuerpo: `Não iniciou: ${limpio(d['nombres'], 'algum serviço')}. Abra Serviços para ver os detalhes.`,
    }),
    'avisos.workspace_fallos': (d) => ({
      titulo: 'Um workspace não conseguiu ligar tudo',
      cuerpo: `${limpio(d['nombre'], 'O workspace')}: não iniciou ${limpio(d['nombres'], 'algum item')}. Abra Início para ver o que ficou ligado.`,
    }),
    'avisos.workspace_fallos_detener': (d) => ({
      titulo: 'Um workspace não conseguiu desligar tudo',
      cuerpo: `${limpio(d['nombre'], 'O workspace')}: não desligou ${limpio(d['nombres'], 'algum item')}. Abra Início para ver o que continua ligado.`,
    }),
    'avisos.tarea_fallo': (d) => ({
      titulo:
        d['motivo'] === 'tiempo'
          ? 'Uma tarefa agendada demorou demais'
          : 'Uma tarefa agendada falhou',
      cuerpo: `${limpio(d['nombre'], 'Uma tarefa')} (${limpio(d['sitio'], 'um projeto')}) ${d['motivo'] === 'tiempo' ? 'excedeu o tempo máximo e foi interrompida' : 'terminou com um erro'}. Abra o projeto para ver o registro.`,
    }),
    'avisos.tarea_bloqueada': (d) => ({
      titulo: 'Uma tarefa agendada não foi executada',
      cuerpo: `${limpio(d['nombre'], 'Uma tarefa')} (${limpio(d['sitio'], 'um projeto')}): ${
        {
          aislado: 'a pasta de dados é de teste e não foi permitido executar tarefas',
          no_confiado: 'o projeto não está marcado como confiável',
          receta_cambio: 'a receita do projeto mudou desde que você confiou nele',
          sin_confirmar: 'falta confirmar o comando',
          comando_invalido: 'o comando não é permitido',
          cron_invalida: 'o horário não é válido',
          carpeta: 'a pasta do projeto não existe',
        }[String(d['motivo'])] ?? 'as condições não são cumpridas'
      }.`,
    }),
    'avisos.php_cambio_no_recuperado': (d) => ({
      titulo: 'Uma mudança do PHP ficou a meio e não foi possível recuperá-la',
      cuerpo: `PHP ${limpio(d['rama'], '?')}: não foi possível concluir nem desfazer uma mudança de versão interrompida. Abra Serviços e verifique o PHP: a versão anterior continua guardada na pasta de patches.`,
    }),
    'avisos.php_cambio_recuperado': (d) => ({
      titulo: 'Foi recuperada uma mudança do PHP interrompida',
      cuerpo:
        d['accion'] === 'terminado'
          ? `PHP ${limpio(d['rama'], '?')}: a mudança já estava feita e foi aceite. Abra Serviços para verificar que tudo funciona.`
          : `PHP ${limpio(d['rama'], '?')}: a mudança não tinha terminado e voltou-se à versão anterior. Abra Serviços para verificar que tudo funciona.`,
    }),
    'avisos.puerto_cambiado': (d) => ({
      titulo: `${limpio(d['servicio'], '?')} usará a porta ${limpio(d['puerto'], '?')}`,
      cuerpo: `${limpio(d['programa'], 'outro programa')} já usa a porta ${limpio(d['anterior'], '?')}. Não foi alterado: ${limpio(d['servicio'], '?')} ficou na ${limpio(d['puerto'], '?')} e os projetos novos a usam automaticamente.`,
    }),
    'avisos.puerto_ocupado': (d) => ({
      titulo: 'Porta ocupada',
      cuerpo: `A porta ${limpio(d['puerto'], '?')} está sendo usada por ${limpio(d['nombre'], 'outro programa')}: não foi possível iniciar o serviço.`,
    }),
    'avisos.proceso_error': (d) => ({
      titulo: 'Um processo de projeto terminou com um erro',
      cuerpo: `${limpio(d['nombre'], 'Um processo')} parou de funcionar. Confira os registros dele.`,
    }),
    'avisos.proceso_terminado': (d) => ({
      titulo: 'Um processo terminou',
      cuerpo: `${limpio(d['nombre'], 'Um processo')} terminou sem erros.`,
    }),
    'avisos.proceso_sin_codigo': (d) => ({
      titulo: 'Um processo terminou',
      cuerpo: `${limpio(d['nombre'], 'Um processo')} terminou (código desconhecido). Não foi possível saber se correu bem: confira os registros dele.`,
    }),
    'avisos.proceso_fallo': (d) => ({
      titulo: 'Um processo falhou',
      cuerpo: `${limpio(d['nombre'], 'Um processo')} terminou com um erro${d['codigoSalida'] !== undefined ? ` (código ${limpio(d['codigoSalida'], '?')})` : ''}. Confira os registros dele.`,
    }),
    'avisos.receta_terminada': (d) => ({
      titulo: 'Uma receita terminou',
      cuerpo: `A receita de ${limpio(d['sitio'], 'um projeto')} terminou sem erros.`,
    }),
    'avisos.receta_fallo': (d) => ({
      titulo: 'Uma receita falhou',
      cuerpo: `A receita de ${limpio(d['sitio'], 'um projeto')} parou com um erro. Abra o projeto para ver a etapa.`,
    }),
    'avisos.tunel_caido': (d) => ({
      titulo: 'Um túnel caiu',
      cuerpo: `O túnel de ${limpio(d['fuente'], 'um projeto')} parou de funcionar.`,
    }),
    'avisos.contenedor_detenido': (d) => ({
      titulo: 'Um contêiner parou',
      cuerpo: `${limpio(d['nombre'], 'Um contêiner')} (${limpio(d['motor'], 'Docker')}) parou sem que você pedisse${d['codigoSalida'] !== undefined ? ` (código ${limpio(d['codigoSalida'], '?')})` : ''}.`,
    }),
    'avisos.ca_por_vencer': (d) => ({
      titulo: 'A autoridade certificadora vence em breve',
      cuerpo: `Ela vence em ${limpio(d['dias'], '?')} dias. Gere-a de novo e volte a confiar nela.`,
    }),
    'avisos.certificado_por_vencer': (d) => ({
      titulo: 'Um certificado vence em breve',
      cuerpo: `O certificado de ${limpio(d['fuente'], 'um site')} vence em ${limpio(d['dias'], '?')} dias.`,
    }),
    'avisos.certificado_vence_pronto': (d) => ({
      titulo: 'Um certificado vence muito em breve',
      cuerpo: `O certificado de ${limpio(d['fuente'], 'um site')} vence em ${limpio(d['dias'], '?')} dias: renove-o já.`,
    }),
    'avisos.certificado_vencido': (d) => ({
      titulo: 'Um certificado venceu',
      cuerpo: `O certificado de ${limpio(d['fuente'], 'um site')} não é mais válido. Gere-o de novo.`,
    }),
    'avisos.credenciales_sin_proteccion': () => ({
      titulo: 'As chaves guardadas não ficaram protegidas',
      cuerpo:
        'Não foi possível deixar o arquivo de chaves do WolfCore Dev legível apenas para o seu usuário do Windows. Os dados estão a salvo, mas confira as permissões da pasta de dados.',
    }),
    'avisos.php_sitio_fallo': (d) => ({
      titulo: 'O PHP próprio de um site não iniciou',
      cuerpo: `O PHP de ${limpio(d['fuente'], 'um site')} não iniciou (talvez outro programa esteja usando a porta dele). Confira a seção PHP do cartão dele.`,
    }),
    'avisos.php_sitio_sin_puertos': (d) => ({
      titulo: 'Sem portas para o PHP de um site',
      cuerpo: `${limpio(d['fuente'], 'Um site')} usa o PHP compartilhado da sua versão, sem as configurações próprias: não há mais portas livres para o PHP dele.`,
    }),
    'avisos.php_sitio_descartados': (d) => ({
      titulo: 'Configurações do PHP descartadas',
      cuerpo: `Algumas configurações do PHP de ${limpio(d['fuente'], 'um site')} não são válidas e não foram aplicadas: ${limpio(d['claves'], 'confira a seção PHP')}.`,
    }),
    'avisos.lan_red_cambio': (d) => ({
      titulo: 'O compartilhamento na rede local parou',
      cuerpo: `A rede mudou: parou de compartilhar ${limpio(d['fuente'], 'um site')}.`,
    }),
    'avisos.https_quitado': (d) => ({
      titulo: 'Sites sem HTTPS',
      cuerpo: `Sem HTTPS: ${limpio(d['fuente'], 'Alguns sites')}. A porta ${limpio(d['puerto'], '443')} está ocupada por ${limpio(d['ocupadoPor'], 'outro programa')}. Feche-o ou mude a porta HTTPS em Configurações e o HTTPS volta ao aplicar.`,
    }),
    'avisos.vhost_reglas_descartadas': (d) => ({
      titulo: 'Regras do Nginx descartadas',
      cuerpo: `As regras próprias de ${limpio(d['fuente'], 'um site')} não passam mais na verificação (a pasta, os domínios ou as portas mudaram) e ficaram fora do vhost dele. Revise-as na seção Nginx.`,
    }),
    'avisos.vhost_manual_descartado': (d) => ({
      titulo: 'Vhost escrito à mão não usado',
      cuerpo: `O vhost escrito à mão de ${limpio(d['fuente'], 'um site')} não passa mais na verificação (a pasta, os domínios ou as portas mudaram): o gerado automaticamente é usado. Revise-o na seção Nginx.`,
    }),
    'avisos.rustup_entrada_ajena': () => ({
      titulo: 'O rustup já estava instalado em outro lugar',
      cuerpo:
        'O Rust do WolfCore Dev foi instalado na sua própria pasta. O Windows já tinha uma entrada de desinstalação do rustup que aponta para outra instalação: ela não foi alterada.',
    }),
    'avisos.version_nueva': (d) => ({
      titulo: `Há uma nova versão de ${limpio(d['servicio'], 'um serviço')}`,
      cuerpo: `${limpio(d['nueva'], 'Uma nova versão')} já foi publicada (você tem ${limpio(d['actual'], 'outra')}). Abra Serviços → Versões para atualizar; nada é instalado sozinho.`,
      accion: 'Atualizar',
    }),
    'avisos.version_nueva_sin_huella': (d) => ({
      titulo: `Há uma nova versão de ${limpio(d['servicio'], 'um serviço')}`,
      cuerpo: `${limpio(d['nueva'], 'Uma nova versão')} já foi publicada (você tem ${limpio(d['actual'], 'outra')}), sem checksum publicado: não é possível verificar o download. Confira em Serviços → Versões; instalar pede a sua confirmação.`,
    }),
    'avisos.rama_nueva_sin_huella': (d) => ({
      titulo: `Nova linha de ${limpio(d['servicio'], 'um serviço')}`,
      cuerpo: `${limpio(d['nueva'], 'Uma nova linha')} é mais recente que a que você usa (${limpio(d['actual'], '?')}), sem checksum publicado: não é possível verificar o download. Confira em Serviços → Versões; instalar pede a sua confirmação.`,
    }),
    'avisos.rama_nueva': (d) => ({
      titulo: `Nova linha de ${limpio(d['servicio'], 'um serviço')}`,
      cuerpo: `${limpio(d['nueva'], 'Uma nova linha')} é mais recente que a que você usa (${limpio(d['actual'], '?')}). Ela é instalada em paralelo, sem tocar nos seus dados.`,
      accion: 'Atualizar',
    }),
    'doctor.hallazgos': (d) => ({
      titulo: 'O Doctor encontrou erros no ambiente',
      cuerpo: esUno(d['errores'])
        ? 'Há 1 problema que pode impedir o ambiente de funcionar. Abra o Doctor para ver como corrigi-lo.'
        : `Há ${limpio(d['errores'], 'vários')} problemas que podem impedir o ambiente de funcionar. Abra o Doctor para ver como corrigi-los.`,
    }),
  },
  porTipo: {
    'servicio-caido': {
      titulo: 'Um serviço parou',
      cuerpo: 'Abra Serviços para ver os detalhes.',
    },
    'puerto-ocupado': {
      titulo: 'Porta ocupada',
      cuerpo: 'Abra Serviços para ver os detalhes.',
    },
    'certificado-por-vencer': {
      titulo: 'Um certificado vence em breve',
      cuerpo: 'Os detalhes estão na seção correspondente.',
    },
    'tunel-caido': {
      titulo: 'Um túnel caiu',
      cuerpo: 'Os detalhes estão na seção correspondente.',
    },
    'proceso-error': {
      titulo: 'Um processo terminou com um erro',
      cuerpo: 'Os detalhes estão na seção correspondente.',
    },
    'proceso-terminado': {
      titulo: 'Um processo terminou',
      cuerpo: 'Os detalhes estão na seção correspondente.',
    },
    'receta-terminada': {
      titulo: 'Uma receita terminou',
      cuerpo: 'Os detalhes estão na seção correspondente.',
    },
    doctor: {
      titulo: 'O Doctor encontrou problemas',
      cuerpo: 'Abra o Doctor para ver como corrigi-los.',
    },
    'contenedor-detenido': {
      titulo: 'Um contêiner parou',
      cuerpo: 'Os detalhes estão na seção correspondente.',
    },
    'salud-disco': {
      titulo: 'A saúde de um disco piorou',
      cuerpo: 'Confira a saúde dos discos e faça um backup.',
    },
    'copia-seguridad': {
      titulo: 'Uma cópia de segurança falhou',
      cuerpo: 'Abra Ajustes › Cópias de segurança para ver o motivo e tentar de novo.',
    },
    'version-nueva': {
      titulo: 'Há uma nova versão',
      cuerpo: 'Pode atualizar na seção correspondente.',
    },
    github: {
      titulo: 'Novidades no GitHub',
      cuerpo: 'Abra o aviso para vê-lo no GitHub.',
    },
  },
};

const FR: Diccionario = {
  porCodigo: {
    ...avisosP11({
      titulo: 'Nouveautés GitHub de {nombre}',
      uno: '1 nouveauté dans {repo} : issues, pull requests ou commentaires.',
      varios: '{n} nouveautés dans {repo} : issues, pull requests ou commentaires.',
    }),
    ...avisosP4({
      remotoTitulo: 'Nouveaux commits dans {nombre}',
      remotoUno: '1 nouveau commit sur {rama}.',
      remotoVarios: '{n} nouveaux commits sur {rama}.',
      versionTitulo: 'WolfCore Dev {version} est disponible',
      versionCuerpo: 'Vous pouvez l’installer depuis Réglages › Mises à jour.',
    }),
    ...avisosGithub([
      'Nouveautés sur une pull request',
      'Nouveautés sur une issue',
      'Nouveau commentaire ou mention',
      'On vous demande de relire une pull request',
      'Nouveautés sur une discussion',
      'Nouveautés sur un commit',
    ]),
    'avisos.copia_fallida': (d) => ({
      titulo:
        d['origen'] === 'programada'
          ? 'La sauvegarde programmée a échoué'
          : 'La sauvegarde a échoué',
      cuerpo: 'Ouvrez Réglages › Sauvegardes pour voir la cause et réessayer.',
    }),
    'avisos.disco_salud': (d) => ({
      titulo:
        d['estado'] === 'critico'
          ? 'Un disque est dans un état critique'
          : 'Un disque demande de l’attention',
      cuerpo: `${limpio(d['modelo'], 'Un disque')}: Consultez la santé des disques et faites une sauvegarde.`,
    }),
    'avisos.disco_temperatura': (d) => ({
      titulo: 'Un disque est très chaud',
      cuerpo: `${limpio(d['modelo'], 'Un disque')} : ${limpio(d['temperatura'], '?')} °C (alerte à partir de ${limpio(d['limite'], '?')} °C). Vérifiez la ventilation et la Santé des disques ; si cela continue, faites une sauvegarde.`,
    }),
    'avisos.servicio_caido': (d) => ({
      titulo: 'Un service s’est arrêté sur une erreur',
      cuerpo: `${limpio(d['nombre'], 'Un service')} a cessé de fonctionner. Ouvrez Services pour voir le détail.`,
    }),
    'avisos.iniciar_todo_fallos': (d) => ({
      titulo: 'Tout démarrer n’a pas pu tout allumer',
      cuerpo: `N’a pas démarré : ${limpio(d['nombres'], 'un service')}. Ouvrez Services pour voir le détail.`,
    }),
    'avisos.workspace_fallos': (d) => ({
      titulo: 'Un workspace n’a pas pu tout allumer',
      cuerpo: `${limpio(d['nombre'], 'Le workspace')} : ${limpio(d['nombres'], 'un élément')} n’a pas démarré. Ouvrez Accueil pour voir ce qui tourne.`,
    }),
    'avisos.workspace_fallos_detener': (d) => ({
      titulo: 'Un workspace n’a pas pu tout éteindre',
      cuerpo: `${limpio(d['nombre'], 'Le workspace')} : ${limpio(d['nombres'], 'un élément')} ne s’est pas arrêté. Ouvrez Accueil pour voir ce qui tourne encore.`,
    }),
    'avisos.tarea_fallo': (d) => ({
      titulo:
        d['motivo'] === 'tiempo'
          ? 'Une tâche planifiée a pris trop de temps'
          : 'Une tâche planifiée a échoué',
      cuerpo: `${limpio(d['nombre'], 'Une tâche')} (${limpio(d['sitio'], 'un projet')}) ${d['motivo'] === 'tiempo' ? 'a dépassé sa durée maximale et a été arrêtée' : 's’est terminée avec une erreur'}. Ouvrez le projet pour voir son journal.`,
    }),
    'avisos.tarea_bloqueada': (d) => ({
      titulo: 'Une tâche planifiée ne s’est pas exécutée',
      cuerpo: `${limpio(d['nombre'], 'Une tâche')} (${limpio(d['sitio'], 'un projet')}) : ${
        {
          aislado:
            'le dossier de données est un dossier de test et les tâches n’ont pas été autorisées',
          no_confiado: 'le projet n’est pas marqué comme de confiance',
          receta_cambio: 'la recette du projet a changé depuis que vous lui avez fait confiance',
          sin_confirmar: 'sa commande doit être confirmée',
          comando_invalido: 'sa commande n’est pas autorisée',
          cron_invalida: 'son horaire n’est pas valide',
          carpeta: 'le dossier du projet n’existe pas',
        }[String(d['motivo'])] ?? 'les conditions ne sont pas remplies'
      }.`,
    }),
    'avisos.php_cambio_no_recuperado': (d) => ({
      titulo: 'Un changement de PHP est resté inachevé et n’a pas pu être récupéré',
      cuerpo: `PHP ${limpio(d['rama'], '?')}: un changement de version interrompu n’a pu être ni terminé ni annulé. Ouvrez Services et vérifiez PHP : la version précédente reste conservée dans le dossier des correctifs.`,
    }),
    'avisos.php_cambio_recuperado': (d) => ({
      titulo: 'Un changement de PHP interrompu a été récupéré',
      cuerpo:
        d['accion'] === 'terminado'
          ? `PHP ${limpio(d['rama'], '?')}: le changement était déjà fait et a été conservé. Ouvrez Services pour vérifier que tout fonctionne.`
          : `PHP ${limpio(d['rama'], '?')}: le changement n’était pas terminé et la version précédente a été rétablie. Ouvrez Services pour vérifier que tout fonctionne.`,
    }),
    'avisos.puerto_cambiado': (d) => ({
      titulo: `${limpio(d['servicio'], '?')} utilisera le port ${limpio(d['puerto'], '?')}`,
      cuerpo: `${limpio(d['programa'], 'un autre programme')} utilise déjà le port ${limpio(d['anterior'], '?')}. Il n’a pas été modifié : ${limpio(d['servicio'], '?')} est passé au ${limpio(d['puerto'], '?')} et les nouveaux projets l’utilisent automatiquement.`,
    }),
    'avisos.puerto_ocupado': (d) => ({
      titulo: 'Port occupé',
      cuerpo: `Le port ${limpio(d['puerto'], '?')} est utilisé par ${limpio(d['nombre'], 'un autre programme')} : le service n’a pas pu démarrer.`,
    }),
    'avisos.proceso_error': (d) => ({
      titulo: 'Un processus de projet s’est terminé sur une erreur',
      cuerpo: `${limpio(d['nombre'], 'Un processus')} a cessé de fonctionner. Consultez ses journaux.`,
    }),
    'avisos.proceso_terminado': (d) => ({
      titulo: 'Un processus s’est terminé',
      cuerpo: `${limpio(d['nombre'], 'Un processus')} s’est terminé sans erreur.`,
    }),
    'avisos.proceso_sin_codigo': (d) => ({
      titulo: 'Un processus s’est terminé',
      cuerpo: `${limpio(d['nombre'], 'Un processus')} s’est terminé (code inconnu). Impossible de savoir si tout s’est bien passé : consultez ses journaux.`,
    }),
    'avisos.proceso_fallo': (d) => ({
      titulo: 'Un processus a échoué',
      cuerpo: `${limpio(d['nombre'], 'Un processus')} s’est terminé sur une erreur${d['codigoSalida'] !== undefined ? ` (code ${limpio(d['codigoSalida'], '?')})` : ''}. Consultez ses journaux.`,
    }),
    'avisos.receta_terminada': (d) => ({
      titulo: 'Une recette est terminée',
      cuerpo: `La recette de ${limpio(d['sitio'], 'un projet')} s’est terminée sans erreur.`,
    }),
    'avisos.receta_fallo': (d) => ({
      titulo: 'Une recette a échoué',
      cuerpo: `La recette de ${limpio(d['sitio'], 'un projet')} s’est arrêtée sur une erreur. Ouvrez le projet pour voir l’étape.`,
    }),
    'avisos.tunel_caido': (d) => ({
      titulo: 'Un tunnel est tombé',
      cuerpo: `Le tunnel de ${limpio(d['fuente'], 'un projet')} a cessé de fonctionner.`,
    }),
    'avisos.contenedor_detenido': (d) => ({
      titulo: 'Un conteneur s’est arrêté',
      cuerpo: `${limpio(d['nombre'], 'Un conteneur')} (${limpio(d['motor'], 'Docker')}) s’est arrêté sans que vous l’ayez demandé${d['codigoSalida'] !== undefined ? ` (code ${limpio(d['codigoSalida'], '?')})` : ''}.`,
    }),
    'avisos.ca_por_vencer': (d) => ({
      titulo: 'L’autorité de certification expire bientôt',
      cuerpo: `Elle expire dans ${limpio(d['dias'], '?')} jours. Régénérez-la et accordez-lui de nouveau votre confiance.`,
    }),
    'avisos.certificado_por_vencer': (d) => ({
      titulo: 'Un certificat expire bientôt',
      cuerpo: `Le certificat de ${limpio(d['fuente'], 'un site')} expire dans ${limpio(d['dias'], '?')} jours.`,
    }),
    'avisos.certificado_vence_pronto': (d) => ({
      titulo: 'Un certificat expire très bientôt',
      cuerpo: `Le certificat de ${limpio(d['fuente'], 'un site')} expire dans ${limpio(d['dias'], '?')} jours : renouvelez-le maintenant.`,
    }),
    'avisos.certificado_vencido': (d) => ({
      titulo: 'Un certificat a expiré',
      cuerpo: `Le certificat de ${limpio(d['fuente'], 'un site')} n’est plus valide. Régénérez-le.`,
    }),
    'avisos.credenciales_sin_proteccion': () => ({
      titulo: 'Les clés enregistrées ne sont pas protégées',
      cuerpo:
        'WolfCore Dev n’a pas pu rendre son fichier de clés lisible uniquement par votre utilisateur Windows. Vos données sont en sécurité, mais vérifiez les autorisations du dossier de données.',
    }),
    'avisos.php_sitio_fallo': (d) => ({
      titulo: 'Le PHP propre d’un site n’a pas démarré',
      cuerpo: `Le PHP de ${limpio(d['fuente'], 'un site')} n’a pas démarré (un autre programme utilise peut-être son port). Consultez la section PHP de sa carte.`,
    }),
    'avisos.php_sitio_sin_puertos': (d) => ({
      titulo: 'Plus de ports pour le PHP d’un site',
      cuerpo: `${limpio(d['fuente'], 'Un site')} utilise le PHP partagé de sa version, sans ses réglages : il ne reste aucun port libre pour son PHP propre.`,
    }),
    'avisos.php_sitio_descartados': (d) => ({
      titulo: 'Réglages PHP ignorés',
      cuerpo: `Certains réglages PHP de ${limpio(d['fuente'], 'un site')} ne sont pas valides et n’ont pas été appliqués : ${limpio(d['claves'], 'consultez la section PHP')}.`,
    }),
    'avisos.lan_red_cambio': (d) => ({
      titulo: 'Le partage sur le réseau local s’est arrêté',
      cuerpo: `Le réseau a changé : le partage de ${limpio(d['fuente'], 'un site')} a été arrêté.`,
    }),
    'avisos.https_quitado': (d) => ({
      titulo: 'Sites sans HTTPS',
      cuerpo: `Sans HTTPS : ${limpio(d['fuente'], 'Certains sites')}. Le port ${limpio(d['puerto'], '443')} est utilisé par ${limpio(d['ocupadoPor'], 'un autre programme')}. Fermez-le ou changez le port HTTPS dans les Réglages et le HTTPS reviendra à la prochaine application.`,
    }),
    'avisos.vhost_reglas_descartadas': (d) => ({
      titulo: 'Règles Nginx ignorées',
      cuerpo: `Les règles personnalisées de ${limpio(d['fuente'], 'un site')} ne passent plus la vérification (son dossier, ses domaines ou ses ports ont changé) et ont été exclues de son vhost. Revoyez-les dans sa section Nginx.`,
    }),
    'avisos.vhost_manual_descartado': (d) => ({
      titulo: 'Vhost écrit à la main non utilisé',
      cuerpo: `Le vhost écrit à la main de ${limpio(d['fuente'], 'un site')} ne passe plus la vérification (son dossier, ses domaines ou ses ports ont changé) : le vhost généré est utilisé. Revoyez-le dans sa section Nginx.`,
    }),
    'avisos.rustup_entrada_ajena': () => ({
      titulo: 'Rustup était déjà installé ailleurs',
      cuerpo:
        'Le Rust de WolfCore Dev a été installé dans son propre dossier. Windows avait déjà une entrée de désinstallation de rustup pointant vers une autre installation : elle n’a pas été modifiée.',
    }),
    'avisos.version_nueva': (d) => ({
      titulo: `Une nouvelle version de ${limpio(d['servicio'], 'un service')} est disponible`,
      cuerpo: `${limpio(d['nueva'], 'Une nouvelle version')} est publiée (vous avez ${limpio(d['actual'], 'une autre')}). Ouvrez Services → Versions pour mettre à jour ; rien ne s’installe tout seul.`,
      accion: 'Mettre à jour',
    }),
    'avisos.version_nueva_sin_huella': (d) => ({
      titulo: `Une nouvelle version de ${limpio(d['servicio'], 'un service')} est disponible`,
      cuerpo: `${limpio(d['nueva'], 'Une nouvelle version')} est publiée (vous avez ${limpio(d['actual'], 'une autre')}), sans empreinte publiée : le téléchargement ne peut pas être vérifié. Consultez-la dans Services → Versions ; l’installer demande votre confirmation.`,
    }),
    'avisos.rama_nueva_sin_huella': (d) => ({
      titulo: `Nouvelle version majeure de ${limpio(d['servicio'], 'un service')}`,
      cuerpo: `${limpio(d['nueva'], 'Une nouvelle version majeure')} est plus récente que celle que vous utilisez (${limpio(d['actual'], '?')}), sans empreinte publiée : le téléchargement ne peut pas être vérifié. Consultez-la dans Services → Versions ; l’installer demande votre confirmation.`,
    }),
    'avisos.rama_nueva': (d) => ({
      titulo: `Nouvelle version majeure de ${limpio(d['servicio'], 'un service')}`,
      cuerpo: `${limpio(d['nueva'], 'Une nouvelle version majeure')} est plus récente que celle que vous utilisez (${limpio(d['actual'], '?')}). Elle s’installe à côté, sans toucher à vos données.`,
      accion: 'Mettre à jour',
    }),
    'doctor.hallazgos': (d) => ({
      titulo: 'Le Doctor a trouvé des erreurs dans l’environnement',
      cuerpo: esUno(d['errores'])
        ? '1 problème peut empêcher l’environnement de fonctionner. Ouvrez le Doctor pour voir comment le corriger.'
        : `${limpio(d['errores'], 'Plusieurs')} problèmes peuvent empêcher l’environnement de fonctionner. Ouvrez le Doctor pour voir comment les corriger.`,
    }),
  },
  porTipo: {
    'servicio-caido': {
      titulo: 'Un service s’est arrêté',
      cuerpo: 'Ouvrez Services pour voir le détail.',
    },
    'puerto-ocupado': {
      titulo: 'Port occupé',
      cuerpo: 'Ouvrez Services pour voir le détail.',
    },
    'certificado-por-vencer': {
      titulo: 'Un certificat expire bientôt',
      cuerpo: 'Le détail se trouve dans la section correspondante.',
    },
    'tunel-caido': {
      titulo: 'Un tunnel est tombé',
      cuerpo: 'Le détail se trouve dans la section correspondante.',
    },
    'proceso-error': {
      titulo: 'Un processus s’est terminé sur une erreur',
      cuerpo: 'Le détail se trouve dans la section correspondante.',
    },
    'proceso-terminado': {
      titulo: 'Un processus s’est terminé',
      cuerpo: 'Le détail se trouve dans la section correspondante.',
    },
    'receta-terminada': {
      titulo: 'Une recette est terminée',
      cuerpo: 'Le détail se trouve dans la section correspondante.',
    },
    doctor: {
      titulo: 'Le Doctor a trouvé des problèmes',
      cuerpo: 'Ouvrez le Doctor pour voir comment les corriger.',
    },
    'contenedor-detenido': {
      titulo: 'Un conteneur s’est arrêté',
      cuerpo: 'Le détail se trouve dans la section correspondante.',
    },
    'salud-disco': {
      titulo: 'La santé d’un disque s’est dégradée',
      cuerpo: 'Consultez la santé des disques et faites une sauvegarde.',
    },
    'copia-seguridad': {
      titulo: 'Une sauvegarde a échoué',
      cuerpo: 'Ouvrez Réglages › Sauvegardes pour voir la cause et réessayer.',
    },
    'version-nueva': {
      titulo: 'Une nouvelle version est disponible',
      cuerpo: 'Vous pouvez mettre à jour depuis la section correspondante.',
    },
    github: {
      titulo: 'Nouveautés sur GitHub',
      cuerpo: 'Ouvrez l’alerte pour la voir sur GitHub.',
    },
  },
};

const DE: Diccionario = {
  porCodigo: {
    ...avisosP11({
      titulo: 'Neues auf GitHub in {nombre}',
      uno: '1 Neuigkeit in {repo}: Issues, Pull Requests oder Kommentare.',
      varios: '{n} Neuigkeiten in {repo}: Issues, Pull Requests oder Kommentare.',
    }),
    ...avisosP4({
      remotoTitulo: 'Neue Commits in {nombre}',
      remotoUno: '1 neuer Commit auf {rama}.',
      remotoVarios: '{n} neue Commits auf {rama}.',
      versionTitulo: 'WolfCore Dev {version} ist verfügbar',
      versionCuerpo: 'Sie können sie unter Einstellungen › Updates installieren.',
    }),
    ...avisosGithub([
      'Neuigkeiten zu einem Pull Request',
      'Neuigkeiten zu einem Issue',
      'Neuer Kommentar oder neue Erwähnung',
      'Ihr Review für einen Pull Request wird angefragt',
      'Neuigkeiten zu einer Diskussion',
      'Neuigkeiten zu einem Commit',
    ]),
    'avisos.copia_fallida': (d) => ({
      titulo:
        d['origen'] === 'programada'
          ? 'Die geplante Datensicherung ist fehlgeschlagen'
          : 'Die Datensicherung ist fehlgeschlagen',
      cuerpo:
        'Öffnen Sie Einstellungen › Datensicherungen, um den Grund zu sehen und es erneut zu versuchen.',
    }),
    'avisos.disco_salud': (d) => ({
      titulo:
        d['estado'] === 'critico'
          ? 'Ein Laufwerk ist in einem kritischen Zustand'
          : 'Ein Laufwerk benötigt Aufmerksamkeit',
      cuerpo: `${limpio(d['modelo'], 'Ein Laufwerk')}: Prüfen Sie den Zustand der Laufwerke und erstellen Sie eine Sicherung.`,
    }),
    'avisos.disco_temperatura': (d) => ({
      titulo: 'Ein Laufwerk ist sehr heiß',
      cuerpo: `${limpio(d['modelo'], 'Ein Laufwerk')}: ${limpio(d['temperatura'], '?')} °C (Warnung ab ${limpio(d['limite'], '?')} °C). Prüfen Sie die Belüftung und den Laufwerkszustand; bleibt es so, erstellen Sie eine Sicherung.`,
    }),
    'avisos.servicio_caido': (d) => ({
      titulo: 'Ein Dienst wurde mit einem Fehler beendet',
      cuerpo: `${limpio(d['nombre'], 'Ein Dienst')} funktioniert nicht mehr. Öffnen Sie Dienste für Details.`,
    }),
    'avisos.iniciar_todo_fallos': (d) => ({
      titulo: 'Alle starten konnte nicht alles starten',
      cuerpo: `Nicht gestartet: ${limpio(d['nombres'], 'ein Dienst')}. Öffnen Sie Dienste für Details.`,
    }),
    'avisos.workspace_fallos': (d) => ({
      titulo: 'Ein Workspace konnte nicht alles starten',
      cuerpo: `${limpio(d['nombre'], 'Der Workspace')}: ${limpio(d['nombres'], 'ein Element')} startete nicht. Öffnen Sie Start, um den Status zu prüfen.`,
    }),
    'avisos.workspace_fallos_detener': (d) => ({
      titulo: 'Ein Workspace konnte nicht alles stoppen',
      cuerpo: `${limpio(d['nombre'], 'Der Workspace')}: ${limpio(d['nombres'], 'ein Element')} wurde nicht gestoppt. Öffnen Sie Start, um aktive Elemente zu prüfen.`,
    }),
    'avisos.tarea_fallo': (d) => ({
      titulo:
        d['motivo'] === 'tiempo'
          ? 'Eine geplante Aufgabe dauerte zu lange'
          : 'Eine geplante Aufgabe ist fehlgeschlagen',
      cuerpo: `${limpio(d['nombre'], 'Eine Aufgabe')} (${limpio(d['sitio'], 'ein Projekt')}) ${d['motivo'] === 'tiempo' ? 'überschritt das Zeitlimit und wurde gestoppt' : 'endete mit einem Fehler'}. Öffnen Sie das Projekt für das Protokoll.`,
    }),
    'avisos.tarea_bloqueada': (d) => ({
      titulo: 'Eine geplante Aufgabe wurde nicht ausgeführt',
      cuerpo: `${limpio(d['nombre'], 'Eine Aufgabe')} (${limpio(d['sitio'], 'ein Projekt')}): ${
        {
          aislado: 'der Datenordner ist ein Testordner und Aufgaben wurden nicht erlaubt',
          no_confiado: 'das Projekt ist nicht als vertrauenswürdig markiert',
          receta_cambio: 'das Projektrezept hat sich seit Ihrem Vertrauen geändert',
          sin_confirmar: 'der Befehl muss noch bestätigt werden',
          comando_invalido: 'der Befehl ist nicht zulässig',
          cron_invalida: 'der Zeitplan ist ungültig',
          carpeta: 'der Projektordner existiert nicht',
        }[String(d['motivo'])] ?? 'die Bedingungen sind nicht erfüllt'
      }.`,
    }),
    'avisos.php_cambio_no_recuperado': (d) => ({
      titulo: 'Eine PHP-Änderung blieb unvollständig und konnte nicht behoben werden',
      cuerpo: `PHP ${limpio(d['rama'], '?')}: eine unterbrochene Versionsänderung konnte weder abgeschlossen noch rückgängig gemacht werden. Öffnen Sie Dienste und prüfen Sie PHP: Die vorherige Version bleibt im Patch-Ordner gespeichert.`,
    }),
    'avisos.php_cambio_recuperado': (d) => ({
      titulo: 'Eine unterbrochene PHP-Änderung wurde behoben',
      cuerpo:
        d['accion'] === 'terminado'
          ? `PHP ${limpio(d['rama'], '?')}: die Änderung war bereits abgeschlossen und wurde beibehalten. Öffnen Sie Dienste, um zu prüfen, ob alles funktioniert.`
          : `PHP ${limpio(d['rama'], '?')}: die Änderung war nicht abgeschlossen und die vorherige Version wurde wiederhergestellt. Öffnen Sie Dienste, um zu prüfen, ob alles funktioniert.`,
    }),
    'avisos.puerto_cambiado': (d) => ({
      titulo: `${limpio(d['servicio'], '?')} verwendet Port ${limpio(d['puerto'], '?')}`,
      cuerpo: `${limpio(d['programa'], 'einem anderen Programm')} verwendet bereits Port ${limpio(d['anterior'], '?')}. Daran wurde nichts geändert: ${limpio(d['servicio'], '?')} nutzt jetzt ${limpio(d['puerto'], '?')}, neue Projekte übernehmen ihn automatisch.`,
    }),
    'avisos.puerto_ocupado': (d) => ({
      titulo: 'Port belegt',
      cuerpo: `Port ${limpio(d['puerto'], '?')} wird von ${limpio(d['nombre'], 'einem anderen Programm')} verwendet: Der Dienst konnte nicht starten.`,
    }),
    'avisos.proceso_error': (d) => ({
      titulo: 'Ein Projektprozess endete mit einem Fehler',
      cuerpo: `${limpio(d['nombre'], 'Ein Prozess')} wurde beendet. Prüfen Sie seine Protokolle.`,
    }),
    'avisos.proceso_terminado': (d) => ({
      titulo: 'Ein Prozess wurde beendet',
      cuerpo: `${limpio(d['nombre'], 'Ein Prozess')} endete ohne Fehler.`,
    }),
    'avisos.proceso_fallo': (d) => ({
      titulo: 'Ein Prozess ist fehlgeschlagen',
      cuerpo: `${limpio(d['nombre'], 'Ein Prozess')} endete mit einem Fehler${d['codigoSalida'] !== undefined ? ` (Code ${limpio(d['codigoSalida'], '?')})` : ''}. Prüfen Sie seine Protokolle.`,
    }),
    'avisos.receta_terminada': (d) => ({
      titulo: 'Ein Rezept wurde abgeschlossen',
      cuerpo: `Das Rezept für ${limpio(d['sitio'], 'ein Projekt')} endete ohne Fehler.`,
    }),
    'avisos.receta_fallo': (d) => ({
      titulo: 'Ein Rezept ist fehlgeschlagen',
      cuerpo: `Das Rezept für ${limpio(d['sitio'], 'ein Projekt')} stoppte mit einem Fehler. Öffnen Sie das Projekt, um den Schritt zu sehen.`,
    }),
    'avisos.tunel_caido': (d) => ({
      titulo: 'Ein Tunnel wurde unterbrochen',
      cuerpo: `Der Tunnel für ${limpio(d['fuente'], 'ein Projekt')} funktioniert nicht mehr.`,
    }),
    'avisos.contenedor_detenido': (d) => ({
      titulo: 'Ein Container wurde gestoppt',
      cuerpo: `${limpio(d['nombre'], 'Ein Container')} (${limpio(d['motor'], 'Docker')}) wurde unerwartet gestoppt${d['codigoSalida'] !== undefined ? ` (Code ${limpio(d['codigoSalida'], '?')})` : ''}.`,
    }),
    'avisos.ca_por_vencer': (d) => ({
      titulo: 'Die Zertifizierungsstelle läuft bald ab',
      cuerpo: `Sie läuft in ${limpio(d['dias'], '?')} Tagen ab. Erzeugen Sie sie neu und vertrauen Sie ihr erneut.`,
    }),
    'avisos.certificado_por_vencer': (d) => ({
      titulo: 'Ein Zertifikat läuft bald ab',
      cuerpo: `Das Zertifikat für ${limpio(d['fuente'], 'eine Website')} läuft in ${limpio(d['dias'], '?')} Tagen ab.`,
    }),
    'avisos.certificado_vence_pronto': (d) => ({
      titulo: 'Ein Zertifikat läuft sehr bald ab',
      cuerpo: `Das Zertifikat von ${limpio(d['fuente'], 'einer Website')} läuft in ${limpio(d['dias'], '?')} Tagen ab: jetzt erneuern.`,
    }),
    'avisos.certificado_vencido': (d) => ({
      titulo: 'Ein Zertifikat ist abgelaufen',
      cuerpo: `Das Zertifikat für ${limpio(d['fuente'], 'eine Website')} ist nicht mehr gültig. Erzeugen Sie es neu.`,
    }),
    'avisos.php_sitio_fallo': (d) => ({
      titulo: 'Eigenes PHP einer Website startete nicht',
      cuerpo: `Das PHP von ${limpio(d['fuente'], 'einer Website')} startete nicht (möglicherweise ist der Port belegt). Prüfen Sie den PHP-Bereich der Karte.`,
    }),
    'avisos.php_sitio_sin_puertos': (d) => ({
      titulo: 'Keine Ports für eigenes Website-PHP',
      cuerpo: `${limpio(d['fuente'], 'Eine Website')} nutzt das gemeinsame PHP ihrer Version ohne eigene Einstellungen: Keine freien Ports für eigenes PHP.`,
    }),
    'avisos.php_sitio_descartados': (d) => ({
      titulo: 'PHP-Einstellungen verworfen',
      cuerpo: `Einige PHP-Einstellungen von ${limpio(d['fuente'], 'einer Website')} sind ungültig und wurden nicht angewendet: ${limpio(d['claves'], 'prüfen Sie den PHP-Bereich')}.`,
    }),
    'avisos.lan_red_cambio': (d) => ({
      titulo: 'Freigabe im lokalen Netzwerk beendet',
      cuerpo: `Das Netzwerk hat sich geändert: Die Freigabe von ${limpio(d['fuente'], 'einer Website')} wurde beendet.`,
    }),
    'avisos.vhost_reglas_descartadas': (d) => ({
      titulo: 'Nginx-Regeln verworfen',
      cuerpo: `Die eigenen Regeln von ${limpio(d['fuente'], 'einer Website')} bestehen die Prüfung nicht mehr (Ordner, Domains oder Ports geändert) und wurden aus dem vhost ausgeschlossen. Prüfen Sie sie im Nginx-Bereich.`,
    }),
    'avisos.vhost_manual_descartado': (d) => ({
      titulo: 'Manueller vhost nicht verwendet',
      cuerpo: `Der manuelle vhost von ${limpio(d['fuente'], 'einer Website')} besteht die Prüfung nicht mehr (Ordner, Domains oder Ports geändert): Der generierte vhost wird verwendet. Prüfen Sie ihn im Nginx-Bereich.`,
    }),
    'avisos.rustup_entrada_ajena': () => ({
      titulo: 'Rustup war bereits anderswo installiert',
      cuerpo:
        'Das Rust von WolfCore Dev wurde im eigenen Ordner installiert. Windows hatte bereits einen rustup-Deinstallationseintrag für eine andere Installation: Er blieb unverändert.',
    }),
    'avisos.version_nueva': (d) => ({
      titulo: `Neue Version von ${limpio(d['servicio'], 'einem Dienst')} verfügbar`,
      cuerpo: `${limpio(d['nueva'], 'Eine neue Version')} wurde veröffentlicht (installiert: ${limpio(d['actual'], 'andere')}). Öffnen Sie Dienste → Versionen zum Aktualisieren; nichts wird automatisch installiert.`,
      accion: 'Aktualisieren',
    }),
    'avisos.version_nueva_sin_huella': (d) => ({
      titulo: `Neue Version von ${limpio(d['servicio'], 'einem Dienst')} verfügbar`,
      cuerpo: `${limpio(d['nueva'], 'Eine neue Version')} wurde veröffentlicht (installiert: ${limpio(d['actual'], 'andere')}), ohne veröffentlichte Prüfsumme: Der Download kann nicht geprüft werden. Prüfen Sie sie unter Dienste → Versionen; die Installation verlangt Ihre Bestätigung.`,
    }),
    'avisos.rama_nueva_sin_huella': (d) => ({
      titulo: `Neue Hauptversion von ${limpio(d['servicio'], 'einem Dienst')}`,
      cuerpo: `${limpio(d['nueva'], 'Eine neue Hauptversion')} ist neuer als Ihre aktuelle (${limpio(d['actual'], '?')}), ohne veröffentlichte Prüfsumme: Der Download kann nicht geprüft werden. Prüfen Sie sie unter Dienste → Versionen; die Installation verlangt Ihre Bestätigung.`,
    }),
    'avisos.rama_nueva': (d) => ({
      titulo: `Neue Hauptversion von ${limpio(d['servicio'], 'einem Dienst')}`,
      cuerpo: `${limpio(d['nueva'], 'Eine neue Hauptversion')} ist neuer als Ihre aktuelle (${limpio(d['actual'], '?')}). Sie wird parallel installiert, ohne Ihre Daten zu berühren.`,
      accion: 'Aktualisieren',
    }),
    'doctor.hallazgos': (d) => ({
      titulo: 'Doctor hat Fehler in der Umgebung gefunden',
      cuerpo: esUno(d['errores'])
        ? 'Ein Problem kann die Umgebung beeinträchtigen. Öffnen Sie Doctor, um es zu beheben.'
        : `${limpio(d['errores'], 'Mehrere')} Probleme können die Umgebung beeinträchtigen. Öffnen Sie Doctor, um sie zu beheben.`,
    }),
    'avisos.proceso_sin_codigo': (d) => ({
      titulo: 'Ein Prozess wurde beendet',
      cuerpo: `${limpio(d['nombre'], 'Ein Prozess')} wurde beendet (Exit-Code unbekannt). Ob es gut verlief, ließ sich nicht feststellen: Prüfen Sie die Protokolle.`,
    }),
    'avisos.credenciales_sin_proteccion': () => ({
      titulo: 'Die gespeicherten Schlüssel waren nicht geschützt',
      cuerpo:
        'WolfCore Dev konnte die Schlüsseldatei nicht nur für Ihren Windows-Benutzer lesbar machen. Ihre Daten sind sicher, aber prüfen Sie bitte die Berechtigungen des Datenordners.',
    }),
    'avisos.https_quitado': (d) => ({
      titulo: 'Websites ohne HTTPS',
      cuerpo: `Ohne HTTPS: ${limpio(d['fuente'], 'Einige Websites')}. Port ${limpio(d['puerto'], '443')} wird von ${limpio(d['ocupadoPor'], 'einem anderen Programm')} verwendet. Schließen Sie es oder ändern Sie den HTTPS-Port in den Einstellungen, dann kehrt HTTPS beim nächsten Anwenden zurück.`,
    }),
  },
  porTipo: {
    'servicio-caido': {
      titulo: 'Ein Dienst wurde gestoppt',
      cuerpo: 'Öffnen Sie Dienste für Details.',
    },
    'puerto-ocupado': {
      titulo: 'Port belegt',
      cuerpo: 'Öffnen Sie Dienste für Details.',
    },
    'certificado-por-vencer': {
      titulo: 'Ein Zertifikat läuft bald ab',
      cuerpo: 'Details finden Sie im entsprechenden Bereich.',
    },
    'tunel-caido': {
      titulo: 'Ein Tunnel wurde unterbrochen',
      cuerpo: 'Details finden Sie im entsprechenden Bereich.',
    },
    'proceso-error': {
      titulo: 'Ein Prozess endete mit einem Fehler',
      cuerpo: 'Details finden Sie im entsprechenden Bereich.',
    },
    'proceso-terminado': {
      titulo: 'Ein Prozess wurde beendet',
      cuerpo: 'Details finden Sie im entsprechenden Bereich.',
    },
    'receta-terminada': {
      titulo: 'Ein Rezept wurde abgeschlossen',
      cuerpo: 'Details finden Sie im entsprechenden Bereich.',
    },
    doctor: {
      titulo: 'Doctor hat Probleme gefunden',
      cuerpo: 'Öffnen Sie Doctor, um sie zu beheben.',
    },
    'contenedor-detenido': {
      titulo: 'Ein Container wurde gestoppt',
      cuerpo: 'Details finden Sie im entsprechenden Bereich.',
    },
    'salud-disco': {
      titulo: 'Der Zustand eines Laufwerks hat sich verschlechtert',
      cuerpo: 'Prüfen Sie den Zustand der Laufwerke und erstellen Sie eine Sicherung.',
    },
    'copia-seguridad': {
      titulo: 'Eine Datensicherung ist fehlgeschlagen',
      cuerpo:
        'Öffnen Sie Einstellungen › Datensicherungen, um den Grund zu sehen und es erneut zu versuchen.',
    },
    'version-nueva': {
      titulo: 'Eine neue Version ist verfügbar',
      cuerpo: 'Sie können im entsprechenden Bereich aktualisieren.',
    },
    github: {
      titulo: 'Neuigkeiten auf GitHub',
      cuerpo: 'Öffnen Sie den Hinweis, um ihn auf GitHub zu sehen.',
    },
  },
};

const IT: Diccionario = {
  porCodigo: {
    ...avisosP11({
      titulo: 'Novità su GitHub di {nombre}',
      uno: '1 novità in {repo}: issue, pull request o commenti.',
      varios: '{n} novità in {repo}: issue, pull request o commenti.',
    }),
    ...avisosP4({
      remotoTitulo: 'Nuovi commit in {nombre}',
      remotoUno: '1 nuovo commit su {rama}.',
      remotoVarios: '{n} nuovi commit su {rama}.',
      versionTitulo: 'WolfCore Dev {version} è disponibile',
      versionCuerpo: 'Può installarla da Impostazioni › Aggiornamenti.',
    }),
    ...avisosGithub([
      'Novità su una pull request',
      'Novità su una issue',
      'Nuovo commento o menzione',
      'Le chiedono di rivedere una pull request',
      'Novità su una discussione',
      'Novità su un commit',
    ]),
    'avisos.copia_fallida': (d) => ({
      titulo:
        d['origen'] === 'programada'
          ? 'Il backup programmato non è riuscito'
          : 'Il backup non è riuscito',
      cuerpo: 'Apri Impostazioni › Backup per vedere il motivo e riprovare.',
    }),
    'avisos.disco_salud': (d) => ({
      titulo:
        d['estado'] === 'critico' ? 'Un disco è in stato critico' : 'Un disco richiede attenzione',
      cuerpo: `${limpio(d['modelo'], 'Un disco')}: Controlli lo stato dei dischi e faccia una copia di sicurezza.`,
    }),
    'avisos.disco_temperatura': (d) => ({
      titulo: 'Un disco è molto caldo',
      cuerpo: `${limpio(d['modelo'], 'Un disco')}: ${limpio(d['temperatura'], '?')} °C (avviso da ${limpio(d['limite'], '?')} °C). Controlla la ventilazione e la Salute dei dischi; se continua così, fai un backup.`,
    }),
    'avisos.servicio_caido': (d) => ({
      titulo: 'Un servizio si è fermato con un errore',
      cuerpo: `${limpio(d['nombre'], 'Un servizio')} ha smesso di funzionare. Apra Servizi per i dettagli.`,
    }),
    'avisos.iniciar_todo_fallos': (d) => ({
      titulo: 'Avvia tutto non ha potuto avviare tutto',
      cuerpo: `Non avviato: ${limpio(d['nombres'], 'un servizio')}. Apra Servizi per i dettagli.`,
    }),
    'avisos.workspace_fallos': (d) => ({
      titulo: 'Un workspace non ha potuto avviare tutto',
      cuerpo: `${limpio(d['nombre'], 'Il workspace')}: non avviato ${limpio(d['nombres'], 'un elemento')}. Apra Inizio per vedere cosa è attivo.`,
    }),
    'avisos.workspace_fallos_detener': (d) => ({
      titulo: 'Un workspace non ha potuto fermare tutto',
      cuerpo: `${limpio(d['nombre'], 'Il workspace')}: non fermato ${limpio(d['nombres'], 'un elemento')}. Apra Inizio per vedere cosa è ancora attivo.`,
    }),
    'avisos.tarea_fallo': (d) => ({
      titulo:
        d['motivo'] === 'tiempo'
          ? 'Un’attività pianificata ha impiegato troppo tempo'
          : 'Un’attività pianificata è fallita',
      cuerpo: `${limpio(d['nombre'], 'Un’attività')} (${limpio(d['sitio'], 'un progetto')}) ${d['motivo'] === 'tiempo' ? 'ha superato il tempo massimo ed è stata fermata' : 'è terminata con un errore'}. Apra il progetto per vedere il registro.`,
    }),
    'avisos.tarea_bloqueada': (d) => ({
      titulo: 'Un’attività pianificata non è stata eseguita',
      cuerpo: `${limpio(d['nombre'], 'Un’attività')} (${limpio(d['sitio'], 'un progetto')}): ${
        {
          aislado: 'la cartella dati è di test e non è stato consentito eseguire attività',
          no_confiado: 'il progetto non è contrassegnato come attendibile',
          receta_cambio: 'la ricetta del progetto è cambiata da quando si è fidato',
          sin_confirmar: 'manca la conferma del comando',
          comando_invalido: 'il comando non è consentito',
          cron_invalida: 'la pianificazione non è valida',
          carpeta: 'la cartella del progetto non esiste',
        }[String(d['motivo'])] ?? 'le condizioni non sono soddisfatte'
      }.`,
    }),
    'avisos.php_cambio_no_recuperado': (d) => ({
      titulo: 'Un cambio di PHP è rimasto a metà e non è stato possibile ripristinarlo',
      cuerpo: `PHP ${limpio(d['rama'], '?')}: un cambio di versione interrotto non si è potuto né completare né annullare. Apra Servizi e controlli PHP: la versione precedente resta conservata nella cartella delle patch.`,
    }),
    'avisos.php_cambio_recuperado': (d) => ({
      titulo: 'È stato ripristinato un cambio di PHP interrotto',
      cuerpo:
        d['accion'] === 'terminado'
          ? `PHP ${limpio(d['rama'], '?')}: il cambio era già completo ed è stato mantenuto. Apra Servizi per verificare che tutto funzioni.`
          : `PHP ${limpio(d['rama'], '?')}: il cambio non era terminato ed è stata ripristinata la versione precedente. Apra Servizi per verificare che tutto funzioni.`,
    }),
    'avisos.puerto_cambiado': (d) => ({
      titulo: `${limpio(d['servicio'], '?')} userà la porta ${limpio(d['puerto'], '?')}`,
      cuerpo: `${limpio(d['programa'], 'un altro programma')} usa già la porta ${limpio(d['anterior'], '?')}. Non è stato modificato: ${limpio(d['servicio'], '?')} ora usa la ${limpio(d['puerto'], '?')} e i nuovi progetti la prendono da soli.`,
    }),
    'avisos.puerto_ocupado': (d) => ({
      titulo: 'Porta occupata',
      cuerpo: `La porta ${limpio(d['puerto'], '?')} è usata da ${limpio(d['nombre'], 'un altro programma')}: impossibile avviare il servizio.`,
    }),
    'avisos.proceso_error': (d) => ({
      titulo: 'Un processo di progetto è terminato con un errore',
      cuerpo: `${limpio(d['nombre'], 'Un processo')} ha smesso di funzionare. Controlli i suoi registri.`,
    }),
    'avisos.proceso_terminado': (d) => ({
      titulo: 'Un processo è terminato',
      cuerpo: `${limpio(d['nombre'], 'Un processo')} è terminato senza errori.`,
    }),
    'avisos.proceso_fallo': (d) => ({
      titulo: 'Un processo è fallito',
      cuerpo: `${limpio(d['nombre'], 'Un processo')} è terminato con un errore${d['codigoSalida'] !== undefined ? ` (codice ${limpio(d['codigoSalida'], '?')})` : ''}. Controlli i suoi registri.`,
    }),
    'avisos.receta_terminada': (d) => ({
      titulo: 'Una ricetta è terminata',
      cuerpo: `La ricetta di ${limpio(d['sitio'], 'un progetto')} è terminata senza errori.`,
    }),
    'avisos.receta_fallo': (d) => ({
      titulo: 'Una ricetta è fallita',
      cuerpo: `La ricetta di ${limpio(d['sitio'], 'un progetto')} si è fermata con un errore. Apra il progetto per vedere il passaggio.`,
    }),
    'avisos.tunel_caido': (d) => ({
      titulo: 'Un tunnel è caduto',
      cuerpo: `Il tunnel di ${limpio(d['fuente'], 'un progetto')} ha smesso di funzionare.`,
    }),
    'avisos.contenedor_detenido': (d) => ({
      titulo: 'Un container si è fermato',
      cuerpo: `${limpio(d['nombre'], 'Un container')} (${limpio(d['motor'], 'Docker')}) si è fermato inaspettatamente${d['codigoSalida'] !== undefined ? ` (codice ${limpio(d['codigoSalida'], '?')})` : ''}.`,
    }),
    'avisos.ca_por_vencer': (d) => ({
      titulo: 'L’autorità di certificazione scade presto',
      cuerpo: `Scade tra ${limpio(d['dias'], '?')} giorni. La rigeneri e le ridia fiducia.`,
    }),
    'avisos.certificado_por_vencer': (d) => ({
      titulo: 'Un certificato scade presto',
      cuerpo: `Il certificato di ${limpio(d['fuente'], 'un sito')} scade tra ${limpio(d['dias'], '?')} giorni.`,
    }),
    'avisos.certificado_vence_pronto': (d) => ({
      titulo: 'Un certificato scade molto presto',
      cuerpo: `Il certificato di ${limpio(d['fuente'], 'un sito')} scade tra ${limpio(d['dias'], '?')} giorni: rinnovalo subito.`,
    }),
    'avisos.certificado_vencido': (d) => ({
      titulo: 'Un certificato è scaduto',
      cuerpo: `Il certificato di ${limpio(d['fuente'], 'un sito')} non è più valido. Lo rigeneri.`,
    }),
    'avisos.php_sitio_fallo': (d) => ({
      titulo: 'Il PHP dedicato di un sito non si è avviato',
      cuerpo: `Il PHP di ${limpio(d['fuente'], 'un sito')} non si è avviato (la sua porta potrebbe essere occupata). Controlli la sezione PHP della scheda.`,
    }),
    'avisos.php_sitio_sin_puertos': (d) => ({
      titulo: 'Nessuna porta per il PHP di un sito',
      cuerpo: `${limpio(d['fuente'], 'Un sito')} usa il PHP condiviso della propria versione senza le sue impostazioni: non ci sono porte libere per un PHP dedicato.`,
    }),
    'avisos.php_sitio_descartados': (d) => ({
      titulo: 'Impostazioni PHP scartate',
      cuerpo: `Alcune impostazioni PHP di ${limpio(d['fuente'], 'un sito')} non sono valide e non sono state applicate: ${limpio(d['claves'], 'controlli la sezione PHP')}.`,
    }),
    'avisos.lan_red_cambio': (d) => ({
      titulo: 'Condivisione in rete locale interrotta',
      cuerpo: `La rete è cambiata: interrotta la condivisione di ${limpio(d['fuente'], 'un sito')}.`,
    }),
    'avisos.vhost_reglas_descartadas': (d) => ({
      titulo: 'Regole Nginx scartate',
      cuerpo: `Le regole personalizzate di ${limpio(d['fuente'], 'un sito')} non superano più la verifica (cartella, domini o porte cambiati) e sono state escluse dal vhost. Le riveda nella sezione Nginx.`,
    }),
    'avisos.vhost_manual_descartado': (d) => ({
      titulo: 'Vhost manuale non usato',
      cuerpo: `Il vhost scritto a mano di ${limpio(d['fuente'], 'un sito')} non supera più la verifica (cartella, domini o porte cambiati): viene usato quello generato. Lo riveda nella sezione Nginx.`,
    }),
    'avisos.rustup_entrada_ajena': () => ({
      titulo: 'Rustup era già installato altrove',
      cuerpo:
        'Il Rust di WolfCore Dev è stato installato nella propria cartella. Windows aveva già una voce di disinstallazione di rustup verso un’altra installazione: non è stata toccata.',
    }),
    'avisos.version_nueva': (d) => ({
      titulo: `Nuova versione di ${limpio(d['servicio'], 'un servizio')} disponibile`,
      cuerpo: `${limpio(d['nueva'], 'Una nuova versione')} è disponibile (ha ${limpio(d['actual'], 'un’altra')}). Apra Servizi → Versioni per aggiornare; nulla viene installato da solo.`,
      accion: 'Aggiorna',
    }),
    'avisos.version_nueva_sin_huella': (d) => ({
      titulo: `Nuova versione di ${limpio(d['servicio'], 'un servizio')} disponibile`,
      cuerpo: `${limpio(d['nueva'], 'Una nuova versione')} è disponibile (ha ${limpio(d['actual'], 'un’altra')}), senza impronta pubblicata: impossibile verificare il download. La controlli in Servizi → Versioni; l’installazione chiede conferma.`,
    }),
    'avisos.rama_nueva_sin_huella': (d) => ({
      titulo: `Nuova versione principale di ${limpio(d['servicio'], 'un servizio')}`,
      cuerpo: `${limpio(d['nueva'], 'Una nuova versione principale')} è più recente di quella in uso (${limpio(d['actual'], '?')}), senza impronta pubblicata: impossibile verificare il download. La controlli in Servizi → Versioni; l’installazione chiede conferma.`,
    }),
    'avisos.rama_nueva': (d) => ({
      titulo: `Nuova versione principale di ${limpio(d['servicio'], 'un servizio')}`,
      cuerpo: `${limpio(d['nueva'], 'Una nuova versione principale')} è più recente di quella in uso (${limpio(d['actual'], '?')}). Si installa separatamente, senza toccare i suoi dati.`,
      accion: 'Aggiorna',
    }),
    'doctor.hallazgos': (d) => ({
      titulo: 'Doctor ha rilevato errori nell’ambiente',
      cuerpo: esUno(d['errores'])
        ? 'C’è 1 problema che può impedire il funzionamento dell’ambiente. Apra Doctor per vedere come risolverlo.'
        : `Ci sono ${limpio(d['errores'], 'diversi')} problemi che possono impedire il funzionamento dell’ambiente. Apra Doctor per vedere come risolverli.`,
    }),
    'avisos.proceso_sin_codigo': (d) => ({
      titulo: 'Un processo è terminato',
      cuerpo: `${limpio(d['nombre'], 'Un processo')} è terminato (codice di uscita sconosciuto). Non è stato possibile stabilire se sia andato a buon fine: controlli i suoi log.`,
    }),
    'avisos.credenciales_sin_proteccion': () => ({
      titulo: 'Le chiavi salvate non erano protette',
      cuerpo:
        'WolfCore Dev non è riuscito a rendere il file delle chiavi leggibile solo dal suo utente Windows. I suoi dati sono al sicuro, ma controlli i permessi della cartella dei dati.',
    }),
    'avisos.https_quitado': (d) => ({
      titulo: 'Siti senza HTTPS',
      cuerpo: `Senza HTTPS: ${limpio(d['fuente'], 'Alcuni siti')}. La porta ${limpio(d['puerto'], '443')} è usata da ${limpio(d['ocupadoPor'], 'un altro programma')}. Lo chiuda o cambi la porta HTTPS in Impostazioni e HTTPS tornerà alla prossima applicazione.`,
    }),
  },
  porTipo: {
    'servicio-caido': {
      titulo: 'Un servizio si è fermato',
      cuerpo: 'Apra Servizi per i dettagli.',
    },
    'puerto-ocupado': {
      titulo: 'Porta occupata',
      cuerpo: 'Apra Servizi per i dettagli.',
    },
    'certificado-por-vencer': {
      titulo: 'Un certificato scade presto',
      cuerpo: 'Trova i dettagli nella sezione corrispondente.',
    },
    'tunel-caido': {
      titulo: 'Un tunnel è caduto',
      cuerpo: 'Trova i dettagli nella sezione corrispondente.',
    },
    'proceso-error': {
      titulo: 'Un processo è terminato con un errore',
      cuerpo: 'Trova i dettagli nella sezione corrispondente.',
    },
    'proceso-terminado': {
      titulo: 'Un processo è terminato',
      cuerpo: 'Trova i dettagli nella sezione corrispondente.',
    },
    'receta-terminada': {
      titulo: 'Una ricetta è terminata',
      cuerpo: 'Trova i dettagli nella sezione corrispondente.',
    },
    doctor: {
      titulo: 'Doctor ha rilevato problemi',
      cuerpo: 'Apra Doctor per vedere come risolverli.',
    },
    'contenedor-detenido': {
      titulo: 'Un container si è fermato',
      cuerpo: 'Trova i dettagli nella sezione corrispondente.',
    },
    'salud-disco': {
      titulo: 'La salute di un disco è peggiorata',
      cuerpo: 'Controlli lo stato dei dischi e faccia una copia di sicurezza.',
    },
    'copia-seguridad': {
      titulo: 'Un backup non è riuscito',
      cuerpo: 'Apri Impostazioni › Backup per vedere il motivo e riprovare.',
    },
    'version-nueva': {
      titulo: 'Nuova versione disponibile',
      cuerpo: 'Può aggiornare dalla sezione corrispondente.',
    },
    github: {
      titulo: 'Novità su GitHub',
      cuerpo: 'Apra l’avviso per vederlo su GitHub.',
    },
  },
};

const RU: Diccionario = {
  porCodigo: {
    ...avisosP11({
      titulo: 'Новое на GitHub в {nombre}',
      uno: 'Новое в {repo}: 1 (issues, pull requests или комментарии).',
      varios: 'Новое в {repo}: {n} (issues, pull requests или комментарии).',
    }),
    ...avisosP4({
      remotoTitulo: 'Новые коммиты в {nombre}',
      remotoUno: 'Новых коммитов в {rama}: 1.',
      remotoVarios: 'Новых коммитов в {rama}: {n}.',
      versionTitulo: 'Доступна версия WolfCore Dev {version}',
      versionCuerpo: 'Её можно установить в разделе «Настройки › Обновления».',
    }),
    ...avisosGithub([
      'Новости по pull request',
      'Новости по issue',
      'Новый комментарий или упоминание',
      'Вас просят проверить pull request',
      'Новости по обсуждению',
      'Новости по коммиту',
    ]),
    'avisos.copia_fallida': (d) => ({
      titulo:
        d['origen'] === 'programada'
          ? 'Плановая резервная копия не создана'
          : 'Резервная копия не создана',
      cuerpo: 'Откройте «Настройки › Резервные копии», чтобы увидеть причину и повторить.',
    }),
    'avisos.disco_salud': (d) => ({
      titulo: d['estado'] === 'critico' ? 'Диск в критическом состоянии' : 'Диск требует внимания',
      cuerpo: `${limpio(d['modelo'], 'Диск')}: Проверьте состояние дисков и сделайте резервную копию.`,
    }),
    'avisos.disco_temperatura': (d) => ({
      titulo: 'Диск сильно нагрелся',
      cuerpo: `${limpio(d['modelo'], 'Диск')}: ${limpio(d['temperatura'], '?')} °C (предупреждение с ${limpio(d['limite'], '?')} °C). Проверьте охлаждение и «Состояние дисков»; если так и останется, сделайте резервную копию.`,
    }),
    'avisos.servicio_caido': (d) => ({
      titulo: 'Служба остановилась с ошибкой',
      cuerpo: `${limpio(d['nombre'], 'Служба')} перестала работать. Откройте Службы для подробностей.`,
    }),
    'avisos.iniciar_todo_fallos': (d) => ({
      titulo: 'Команда «Запустить всё» не смогла запустить всё',
      cuerpo: `Не запустилось: ${limpio(d['nombres'], 'некоторые службы')}. Откройте Службы для подробностей.`,
    }),
    'avisos.workspace_fallos': (d) => ({
      titulo: 'Workspace не смог запустить всё',
      cuerpo: `${limpio(d['nombre'], 'Workspace')}: не запустилось ${limpio(d['nombres'], 'часть элементов')}. Откройте Главную, чтобы проверить состояние.`,
    }),
    'avisos.workspace_fallos_detener': (d) => ({
      titulo: 'Workspace не смог остановить всё',
      cuerpo: `${limpio(d['nombre'], 'Workspace')}: не остановилось ${limpio(d['nombres'], 'часть элементов')}. Откройте Главную, чтобы увидеть работающие службы.`,
    }),
    'avisos.tarea_fallo': (d) => ({
      titulo:
        d['motivo'] === 'tiempo'
          ? 'Запланированная задача выполнялась слишком долго'
          : 'Запланированная задача завершилась ошибкой',
      cuerpo: `${limpio(d['nombre'], 'Задача')} (${limpio(d['sitio'], 'проект')}) ${d['motivo'] === 'tiempo' ? 'превысила лимит времени и была остановлена' : 'завершилась с ошибкой'}. Откройте проект для просмотра журнала.`,
    }),
    'avisos.tarea_bloqueada': (d) => ({
      titulo: 'Запланированная задача не выполнена',
      cuerpo: `${limpio(d['nombre'], 'Задача')} (${limpio(d['sitio'], 'проект')}): ${
        {
          aislado: 'это тестовая папка данных, и запуск задач не разрешён',
          no_confiado: 'проект не отмечен как доверенный',
          receta_cambio: 'рецепт проекта изменился после подтверждения доверия',
          sin_confirmar: 'необходимо подтвердить команду',
          comando_invalido: 'команда не разрешена',
          cron_invalida: 'расписание недействительно',
          carpeta: 'папка проекта не существует',
        }[String(d['motivo'])] ?? 'условия не выполнены'
      }.`,
    }),
    'avisos.php_cambio_no_recuperado': (d) => ({
      titulo: 'Смена PHP осталась незавершённой и не была восстановлена',
      cuerpo: `PHP ${limpio(d['rama'], '?')}: прерванную смену версии не удалось ни завершить, ни отменить. Откройте «Службы» и проверьте PHP: предыдущая версия сохранена в папке исправлений.`,
    }),
    'avisos.php_cambio_recuperado': (d) => ({
      titulo: 'Восстановлена прерванная смена PHP',
      cuerpo:
        d['accion'] === 'terminado'
          ? `PHP ${limpio(d['rama'], '?')}: смена уже была выполнена и принята. Откройте «Службы», чтобы убедиться, что всё работает.`
          : `PHP ${limpio(d['rama'], '?')}: смена не завершилась, и возвращена предыдущая версия. Откройте «Службы», чтобы убедиться, что всё работает.`,
    }),
    'avisos.puerto_cambiado': (d) => ({
      titulo: `${limpio(d['servicio'], '?')} будет использовать порт ${limpio(d['puerto'], '?')}`,
      cuerpo: `${limpio(d['programa'], 'другой программой')} уже использует порт ${limpio(d['anterior'], '?')}. Его не трогали: ${limpio(d['servicio'], '?')} теперь на порту ${limpio(d['puerto'], '?')}, новые проекты подхватят его сами.`,
    }),
    'avisos.puerto_ocupado': (d) => ({
      titulo: 'Порт занят',
      cuerpo: `Порт ${limpio(d['puerto'], '?')} используется ${limpio(d['nombre'], 'другой программой')}: не удалось запустить службу.`,
    }),
    'avisos.proceso_error': (d) => ({
      titulo: 'Процесс проекта завершился с ошибкой',
      cuerpo: `${limpio(d['nombre'], 'Процесс')} перестал работать. Проверьте его журналы.`,
    }),
    'avisos.proceso_terminado': (d) => ({
      titulo: 'Процесс завершён',
      cuerpo: `${limpio(d['nombre'], 'Процесс')} завершился без ошибок.`,
    }),
    'avisos.proceso_fallo': (d) => ({
      titulo: 'Сбой процесса',
      cuerpo: `${limpio(d['nombre'], 'Процесс')} завершился с ошибкой${d['codigoSalida'] !== undefined ? ` (код ${limpio(d['codigoSalida'], '?')})` : ''}. Проверьте его журналы.`,
    }),
    'avisos.receta_terminada': (d) => ({
      titulo: 'Рецепт завершён',
      cuerpo: `Рецепт для ${limpio(d['sitio'], 'проекта')} завершился без ошибок.`,
    }),
    'avisos.receta_fallo': (d) => ({
      titulo: 'Сбой рецепта',
      cuerpo: `Рецепт для ${limpio(d['sitio'], 'проекта')} остановился с ошибкой. Откройте проект, чтобы увидеть шаг.`,
    }),
    'avisos.tunel_caido': (d) => ({
      titulo: 'Туннель оборвался',
      cuerpo: `Туннель для ${limpio(d['fuente'], 'проекта')} перестал работать.`,
    }),
    'avisos.contenedor_detenido': (d) => ({
      titulo: 'Контейнер остановлен',
      cuerpo: `${limpio(d['nombre'], 'Контейнер')} (${limpio(d['motor'], 'Docker')}) неожиданно остановился${d['codigoSalida'] !== undefined ? ` (код ${limpio(d['codigoSalida'], '?')})` : ''}.`,
    }),
    'avisos.ca_por_vencer': (d) => ({
      titulo: 'Срок действия центра сертификации скоро истечёт',
      cuerpo: `Истекает через ${limpio(d['dias'], '?')} дн. Пересоздайте его и снова подтвердите доверие.`,
    }),
    'avisos.certificado_por_vencer': (d) => ({
      titulo: 'Срок действия сертификата скоро истечёт',
      cuerpo: `Сертификат для ${limpio(d['fuente'], 'сайта')} истекает через ${limpio(d['dias'], '?')} дн.`,
    }),
    'avisos.certificado_vence_pronto': (d) => ({
      titulo: 'Сертификат истекает очень скоро',
      cuerpo: `Сертификат ${limpio(d['fuente'], 'сайта')} истекает через ${limpio(d['dias'], '?')} дн.: обновите его сейчас.`,
    }),
    'avisos.certificado_vencido': (d) => ({
      titulo: 'Срок действия сертификата истёк',
      cuerpo: `Сертификат для ${limpio(d['fuente'], 'сайта')} больше недействителен. Пересоздайте его.`,
    }),
    'avisos.php_sitio_fallo': (d) => ({
      titulo: 'Собственный PHP сайта не запустился',
      cuerpo: `PHP сайта ${limpio(d['fuente'], 'сайта')} не запустился (возможно, порт занят). Проверьте раздел PHP на его карточке.`,
    }),
    'avisos.php_sitio_sin_puertos': (d) => ({
      titulo: 'Нет портов для PHP сайта',
      cuerpo: `${limpio(d['fuente'], 'Сайт')} использует общий PHP своей версии без собственных настроек: нет свободных портов для отдельного PHP.`,
    }),
    'avisos.php_sitio_descartados': (d) => ({
      titulo: 'Настройки PHP отклонены',
      cuerpo: `Некоторые настройки PHP сайта ${limpio(d['fuente'], 'сайта')} недопустимы и не применены: ${limpio(d['claves'], 'проверьте раздел PHP')}.`,
    }),
    'avisos.lan_red_cambio': (d) => ({
      titulo: 'Доступ в локальной сети прекращён',
      cuerpo: `Сеть изменилась: доступ к ${limpio(d['fuente'], 'сайту')} закрыт.`,
    }),
    'avisos.vhost_reglas_descartadas': (d) => ({
      titulo: 'Правила Nginx отклонены',
      cuerpo: `Собственные правила ${limpio(d['fuente'], 'сайта')} больше не проходят проверку (изменились папка, домены или порты) и исключены из vhost. Проверьте их в разделе Nginx.`,
    }),
    'avisos.vhost_manual_descartado': (d) => ({
      titulo: 'Ручной vhost не используется',
      cuerpo: `Написанный вручную vhost для ${limpio(d['fuente'], 'сайта')} больше не проходит проверку (изменились папка, домены или порты): используется сгенерированный. Проверьте его в разделе Nginx.`,
    }),
    'avisos.rustup_entrada_ajena': () => ({
      titulo: 'Rustup уже установлен в другом месте',
      cuerpo:
        'Rust из WolfCore Dev установлен в свою папку. В Windows уже была запись удаления rustup для другой установки: она не изменена.',
    }),
    'avisos.version_nueva': (d) => ({
      titulo: `Доступна новая версия ${limpio(d['servicio'], 'службы')}`,
      cuerpo: `Опубликована версия ${limpio(d['nueva'], 'новая версия')} (установлена ${limpio(d['actual'], 'другая')}). Откройте Службы → Версии для обновления; автоматически ничего не устанавливается.`,
      accion: 'Обновить',
    }),
    'avisos.version_nueva_sin_huella': (d) => ({
      titulo: `Доступна новая версия ${limpio(d['servicio'], 'службы')}`,
      cuerpo: `Опубликована версия ${limpio(d['nueva'], 'новая версия')} (установлена ${limpio(d['actual'], 'другая')}), без опубликованного хэша: загрузку нельзя проверить. Проверьте в Службы → Версии; установка запросит подтверждение.`,
    }),
    'avisos.rama_nueva_sin_huella': (d) => ({
      titulo: `Новая основная версия ${limpio(d['servicio'], 'службы')}`,
      cuerpo: `${limpio(d['nueva'], 'Новая версия')} новее вашей текущей (${limpio(d['actual'], '?')}), без опубликованного хэша: загрузку нельзя проверить. Проверьте в Службы → Версии; установка запросит подтверждение.`,
    }),
    'avisos.rama_nueva': (d) => ({
      titulo: `Новая основная версия ${limpio(d['servicio'], 'службы')}`,
      cuerpo: `${limpio(d['nueva'], 'Новая версия')} новее вашей текущей (${limpio(d['actual'], '?')}). Устанавливается отдельно, не затрагивая ваши данные.`,
      accion: 'Обновить',
    }),
    'doctor.hallazgos': (d) => ({
      titulo: 'Doctor обнаружил ошибки в среде',
      cuerpo: `Проблем, мешающих работе среды: ${limpio(d['errores'], 'несколько')}. Откройте Doctor, чтобы узнать, как их исправить.`,
    }),
    'avisos.proceso_sin_codigo': (d) => ({
      titulo: 'Процесс завершён',
      cuerpo: `${limpio(d['nombre'], 'Процесс')} завершился (код выхода неизвестен). Определить, успешно ли он прошёл, не удалось: проверьте его журналы.`,
    }),
    'avisos.credenciales_sin_proteccion': () => ({
      titulo: 'Сохранённые ключи не были защищены',
      cuerpo:
        'WolfCore Dev не удалось сделать файл ключей доступным для чтения только вашему пользователю Windows. Ваши данные в безопасности, но проверьте права доступа к папке данных.',
    }),
    'avisos.https_quitado': (d) => ({
      titulo: 'Сайты без HTTPS',
      cuerpo: `Без HTTPS: ${limpio(d['fuente'], 'Некоторые сайты')}. Порт ${limpio(d['puerto'], '443')} занят программой ${limpio(d['ocupadoPor'], 'другая программа')}. Закройте её или измените порт HTTPS в настройках, и HTTPS вернётся при следующем применении.`,
    }),
  },
  porTipo: {
    'servicio-caido': {
      titulo: 'Служба остановлена',
      cuerpo: 'Откройте Службы для подробностей.',
    },
    'puerto-ocupado': {
      titulo: 'Порт занят',
      cuerpo: 'Откройте Службы для подробностей.',
    },
    'certificado-por-vencer': {
      titulo: 'Сертификат скоро истечёт',
      cuerpo: 'Подробности — в соответствующем разделе.',
    },
    'tunel-caido': {
      titulo: 'Туннель оборвался',
      cuerpo: 'Подробности — в соответствующем разделе.',
    },
    'proceso-error': {
      titulo: 'Процесс завершился с ошибкой',
      cuerpo: 'Подробности — в соответствующем разделе.',
    },
    'proceso-terminado': {
      titulo: 'Процесс завершён',
      cuerpo: 'Подробности — в соответствующем разделе.',
    },
    'receta-terminada': {
      titulo: 'Рецепт завершён',
      cuerpo: 'Подробности — в соответствующем разделе.',
    },
    doctor: {
      titulo: 'Doctor обнаружил проблемы',
      cuerpo: 'Откройте Doctor, чтобы узнать, как их исправить.',
    },
    'contenedor-detenido': {
      titulo: 'Контейнер остановлен',
      cuerpo: 'Подробности — в соответствующем разделе.',
    },
    'salud-disco': {
      titulo: 'Состояние диска ухудшилось',
      cuerpo: 'Проверьте состояние дисков и сделайте резервную копию.',
    },
    'copia-seguridad': {
      titulo: 'Резервная копия не создана',
      cuerpo: 'Откройте «Настройки › Резервные копии», чтобы увидеть причину и повторить.',
    },
    'version-nueva': {
      titulo: 'Доступна новая версия',
      cuerpo: 'Обновить можно в соответствующем разделе.',
    },
    github: {
      titulo: 'Новости на GitHub',
      cuerpo: 'Откройте уведомление, чтобы увидеть его на GitHub.',
    },
  },
};

const ZH: Diccionario = {
  porCodigo: {
    ...avisosP11({
      titulo: '{nombre} 的 GitHub 动态',
      uno: '{repo} 有 1 条新动态：议题、拉取请求或评论。',
      varios: '{repo} 有 {n} 条新动态：议题、拉取请求或评论。',
    }),
    ...avisosP4({
      remotoTitulo: '{nombre} 有新提交',
      remotoUno: '{rama} 上有 1 个新提交。',
      remotoVarios: '{rama} 上有 {n} 个新提交。',
      versionTitulo: 'WolfCore Dev {version} 可用',
      versionCuerpo: '可在“设置 › 更新”中安装。',
    }),
    ...avisosGithub([
      'Pull request 有新动态',
      'Issue 有新动态',
      '新评论或提及',
      '有人请您审查 pull request',
      '讨论有新动态',
      'Commit 有新动态',
    ]),
    'avisos.copia_fallida': (d) => ({
      titulo: d['origen'] === 'programada' ? '计划备份失败' : '备份失败',
      cuerpo: '请打开“设置 › 备份”查看原因并重试。',
    }),
    'avisos.disco_salud': (d) => ({
      titulo: d['estado'] === 'critico' ? '有磁盘处于严重状态' : '有磁盘需要注意',
      cuerpo: `${limpio(d['modelo'], '一个磁盘')}: 请查看磁盘健康状况并进行备份。`,
    }),
    'avisos.disco_temperatura': (d) => ({
      titulo: '有磁盘温度过高',
      cuerpo: `${limpio(d['modelo'], '某个磁盘')}：${limpio(d['temperatura'], '?')} °C（${limpio(d['limite'], '?')} °C 起提醒）。请检查散热和“磁盘健康”；如果持续如此，请做好备份。`,
    }),
    'avisos.servicio_caido': (d) => ({
      titulo: '某项服务因错误停止',
      cuerpo: `${limpio(d['nombre'], '某项服务')} 已停止运行。请打开“服务”查看详情。`,
    }),
    'avisos.iniciar_todo_fallos': (d) => ({
      titulo: '全部启动未能启动所有服务',
      cuerpo: `未能启动：${limpio(d['nombres'], '部分服务')}。请打开“服务”查看详情。`,
    }),
    'avisos.workspace_fallos': (d) => ({
      titulo: '工作区未能启动全部项目',
      cuerpo: `${limpio(d['nombre'], '工作区')}：未能启动 ${limpio(d['nombres'], '部分项目')}。请打开“首页”查看运行状态。`,
    }),
    'avisos.workspace_fallos_detener': (d) => ({
      titulo: '工作区未能停止全部项目',
      cuerpo: `${limpio(d['nombre'], '工作区')}：未能停止 ${limpio(d['nombres'], '部分项目')}。请打开“首页”查看仍在运行的项目。`,
    }),
    'avisos.tarea_fallo': (d) => ({
      titulo: d['motivo'] === 'tiempo' ? '定时任务运行超时' : '定时任务执行失败',
      cuerpo: `${limpio(d['nombre'], '某项任务')}（${limpio(d['sitio'], '某个项目')}）${d['motivo'] === 'tiempo' ? '超过最长运行时间并已停止' : '以错误结束'}。请打开项目查看日志。`,
    }),
    'avisos.tarea_bloqueada': (d) => ({
      titulo: '定时任务未执行',
      cuerpo: `${limpio(d['nombre'], '某项任务')}（${limpio(d['sitio'], '某个项目')}）：${
        {
          aislado: '当前为测试数据文件夹，未允许执行任务',
          no_confiado: '项目未标记为受信任',
          receta_cambio: '自您信任以来项目安装方案已变更',
          sin_confirmar: '尚未确认其命令',
          comando_invalido: '其命令不被允许',
          cron_invalida: '其计划时间无效',
          carpeta: '项目文件夹不存在',
        }[String(d['motivo'])] ?? '不满足执行条件'
      }。`,
    }),
    'avisos.php_cambio_no_recuperado': (d) => ({
      titulo: 'PHP 切换中途中断，无法自动恢复',
      cuerpo: `PHP ${limpio(d['rama'], '?')}：被中断的版本切换既无法完成也无法撤销。请打开“服务”检查 PHP：旧版本仍保存在补丁文件夹中。`,
    }),
    'avisos.php_cambio_recuperado': (d) => ({
      titulo: '已恢复被中断的 PHP 切换',
      cuerpo:
        d['accion'] === 'terminado'
          ? `PHP ${limpio(d['rama'], '?')}：切换已完成并予以保留. 请打开“服务”确认一切正常。`
          : `PHP ${limpio(d['rama'], '?')}：切换未完成，已还原为之前的版本. 请打开“服务”确认一切正常。`,
    }),
    'avisos.puerto_cambiado': (d) => ({
      titulo: `${limpio(d['servicio'], '?')} 将使用端口 ${limpio(d['puerto'], '?')}`,
      cuerpo: `${limpio(d['programa'], '其他程序')} 已占用端口 ${limpio(d['anterior'], '?')}，未作改动。${limpio(d['servicio'], '?')} 改用 ${limpio(d['puerto'], '?')}，新项目会自动使用它。`,
    }),
    'avisos.puerto_ocupado': (d) => ({
      titulo: '端口被占用',
      cuerpo: `端口 ${limpio(d['puerto'], '?')} 正被 ${limpio(d['nombre'], '其他程序')} 占用：无法启动服务。`,
    }),
    'avisos.proceso_error': (d) => ({
      titulo: '项目进程因错误终止',
      cuerpo: `${limpio(d['nombre'], '某个进程')} 已停止运行。请检查其日志。`,
    }),
    'avisos.proceso_terminado': (d) => ({
      titulo: '进程已结束',
      cuerpo: `${limpio(d['nombre'], '某个进程')} 已无错误结束。`,
    }),
    'avisos.proceso_fallo': (d) => ({
      titulo: '进程失败',
      cuerpo: `${limpio(d['nombre'], '某个进程')} 以错误结束${d['codigoSalida'] !== undefined ? `（代码 ${limpio(d['codigoSalida'], '?')}）` : ''}。请检查其日志。`,
    }),
    'avisos.receta_terminada': (d) => ({
      titulo: '安装方案已完成',
      cuerpo: `${limpio(d['sitio'], '某个项目')} 的安装方案已无错误完成。`,
    }),
    'avisos.receta_fallo': (d) => ({
      titulo: '安装方案失败',
      cuerpo: `${limpio(d['sitio'], '某个项目')} 的安装方案因错误停止。请打开项目查看具体步骤。`,
    }),
    'avisos.tunel_caido': (d) => ({
      titulo: '隧道已断开',
      cuerpo: `${limpio(d['fuente'], '某个项目')} 的隧道已停止工作。`,
    }),
    'avisos.contenedor_detenido': (d) => ({
      titulo: '容器已停止',
      cuerpo: `${limpio(d['nombre'], '某个容器')}（${limpio(d['motor'], 'Docker')}）意外停止${d['codigoSalida'] !== undefined ? `（代码 ${limpio(d['codigoSalida'], '?')}）` : ''}。`,
    }),
    'avisos.ca_por_vencer': (d) => ({
      titulo: '证书颁发机构即将过期',
      cuerpo: `将在 ${limpio(d['dias'], '?')} 天后过期。请重新生成并再次信任。`,
    }),
    'avisos.certificado_por_vencer': (d) => ({
      titulo: '证书即将过期',
      cuerpo: `${limpio(d['fuente'], '某个站点')} 的证书将在 ${limpio(d['dias'], '?')} 天后过期。`,
    }),
    'avisos.certificado_vence_pronto': (d) => ({
      titulo: '证书即将到期',
      cuerpo: `${limpio(d['fuente'], '某个站点')} 的证书将在 ${limpio(d['dias'], '?')} 天后到期：请立即续期。`,
    }),
    'avisos.certificado_vencido': (d) => ({
      titulo: '证书已过期',
      cuerpo: `${limpio(d['fuente'], '某个站点')} 的证书已失效。请重新生成。`,
    }),
    'avisos.php_sitio_fallo': (d) => ({
      titulo: '站点专用 PHP 未能启动',
      cuerpo: `${limpio(d['fuente'], '某个站点')} 的 PHP 未能启动（可能端口被占用）。请检查站点卡片的 PHP 区域。`,
    }),
    'avisos.php_sitio_sin_puertos': (d) => ({
      titulo: '站点 PHP 无可用端口',
      cuerpo: `${limpio(d['fuente'], '某个站点')} 现使用该版本的共享 PHP（不含自定义设置）：没有空闲端口供专用 PHP 使用。`,
    }),
    'avisos.php_sitio_descartados': (d) => ({
      titulo: 'PHP 设置已忽略',
      cuerpo: `${limpio(d['fuente'], '某个站点')} 的部分 PHP 设置无效且未应用：${limpio(d['claves'], '请检查 PHP 区域')}。`,
    }),
    'avisos.lan_red_cambio': (d) => ({
      titulo: '已停止局域网共享',
      cuerpo: `网络发生变化：已停止共享 ${limpio(d['fuente'], '某个站点')}。`,
    }),
    'avisos.vhost_reglas_descartadas': (d) => ({
      titulo: 'Nginx 规则已忽略',
      cuerpo: `${limpio(d['fuente'], '某个站点')} 的自定义规则未通过校验（目录、域名或端口已变），已从 vhost 中排除。请在 Nginx 区域检查。`,
    }),
    'avisos.vhost_manual_descartado': (d) => ({
      titulo: '手写 vhost 未生效',
      cuerpo: `${limpio(d['fuente'], '某个站点')} 的手写 vhost 未通过校验（目录、域名或端口已变）：已改用自动生成配置。请在 Nginx 区域检查。`,
    }),
    'avisos.rustup_entrada_ajena': () => ({
      titulo: 'Rustup 已安装于其他位置',
      cuerpo:
        'WolfCore Dev 的 Rust 已安装至自有文件夹。Windows 已存在指向另一安装的 rustup 卸载项：未做修改。',
    }),
    'avisos.version_nueva': (d) => ({
      titulo: `${limpio(d['servicio'], '某项服务')} 有新版本可用`,
      cuerpo: `${limpio(d['nueva'], '新版本')} 已发布（当前为 ${limpio(d['actual'], '其他版本')}）。请前往“服务 → 版本”更新；不会自动安装。`,
      accion: '更新',
    }),
    'avisos.version_nueva_sin_huella': (d) => ({
      titulo: `${limpio(d['servicio'], '某项服务')} 有新版本可用`,
      cuerpo: `${limpio(d['nueva'], '新版本')} 已发布（当前为 ${limpio(d['actual'], '其他版本')}），无公布校验和：无法验证下载。请在“服务 → 版本”查看；安装时需您确认。`,
    }),
    'avisos.rama_nueva_sin_huella': (d) => ({
      titulo: `${limpio(d['servicio'], '某项服务')} 有新的主版本`,
      cuerpo: `${limpio(d['nueva'], '新主版本')} 比您当前使用的版本（${limpio(d['actual'], '?')}）更新，无公布校验和：无法验证下载。请在“服务 → 版本”查看；安装时需您确认。`,
    }),
    'avisos.rama_nueva': (d) => ({
      titulo: `${limpio(d['servicio'], '某项服务')} 有新的主版本`,
      cuerpo: `${limpio(d['nueva'], '新主版本')} 比您当前使用的版本（${limpio(d['actual'], '?')}）更新。将并行安装，不影响您的数据。`,
      accion: '更新',
    }),
    'doctor.hallazgos': (d) => ({
      titulo: 'Doctor 在环境中发现了错误',
      cuerpo: `共有 ${limpio(d['errores'], '多项')} 问题可能影响环境运行。请打开 Doctor 查看修复方式。`,
    }),
    'avisos.proceso_sin_codigo': (d) => ({
      titulo: '进程已结束',
      cuerpo: `${limpio(d['nombre'], '某个进程')} 已结束（退出码未知）。无法确定其是否运行正常：请查看其日志。`,
    }),
    'avisos.credenciales_sin_proteccion': () => ({
      titulo: '已保存的密钥未受保护',
      cuerpo:
        'WolfCore Dev 无法将其密钥文件设置为仅限您的 Windows 用户读取。您的数据是安全的，但请检查数据文件夹的权限。',
    }),
    'avisos.https_quitado': (d) => ({
      titulo: '站点未启用 HTTPS',
      cuerpo: `未启用 HTTPS：${limpio(d['fuente'], '部分站点')}。端口 ${limpio(d['puerto'], '443')} 被 ${limpio(d['ocupadoPor'], '其他程序')} 占用。请关闭该程序，或在设置中更改 HTTPS 端口，下次应用时 HTTPS 将恢复。`,
    }),
  },
  porTipo: {
    'servicio-caido': {
      titulo: '某项服务已停止',
      cuerpo: '请打开“服务”查看详情。',
    },
    'puerto-ocupado': {
      titulo: '端口被占用',
      cuerpo: '请打开“服务”查看详情。',
    },
    'certificado-por-vencer': {
      titulo: '证书即将过期',
      cuerpo: '详情请见对应的部分。',
    },
    'tunel-caido': {
      titulo: '隧道已断开',
      cuerpo: '详情请见对应的部分。',
    },
    'proceso-error': {
      titulo: '进程因错误结束',
      cuerpo: '详情请见对应的部分。',
    },
    'proceso-terminado': {
      titulo: '进程已结束',
      cuerpo: '详情请见对应的部分。',
    },
    'receta-terminada': {
      titulo: '安装方案已完成',
      cuerpo: '详情请见对应的部分。',
    },
    doctor: {
      titulo: 'Doctor 发现了问题',
      cuerpo: '请打开 Doctor 查看修复方式。',
    },
    'contenedor-detenido': {
      titulo: '容器已停止',
      cuerpo: '详情请见对应的部分。',
    },
    'salud-disco': {
      titulo: '有磁盘的健康状况变差',
      cuerpo: '请查看磁盘健康状况并进行备份。',
    },
    'copia-seguridad': {
      titulo: '备份失败',
      cuerpo: '请打开“设置 › 备份”查看原因并重试。',
    },
    'version-nueva': {
      titulo: '有新版本可用',
      cuerpo: '可在对应的部分进行更新。',
    },
    github: {
      titulo: 'GitHub 上有新动态',
      cuerpo: '打开此提醒即可在 GitHub 上查看。',
    },
  },
};

const JA: Diccionario = {
  porCodigo: {
    ...avisosP11({
      titulo: '{nombre} の GitHub の新着',
      uno: '{repo} に新着 1 件: Issue、プルリクエスト、コメント。',
      varios: '{repo} に新着 {n} 件: Issue、プルリクエスト、コメント。',
    }),
    ...avisosP4({
      remotoTitulo: '{nombre} に新しいコミット',
      remotoUno: '{rama} に新しいコミットが 1 件あります。',
      remotoVarios: '{rama} に新しいコミットが {n} 件あります。',
      versionTitulo: 'WolfCore Dev {version} を利用できます',
      versionCuerpo: '「設定 › 更新」からインストールできます。',
    }),
    ...avisosGithub([
      'pull request の新着情報',
      'issue の新着情報',
      '新しいコメントまたはメンション',
      'pull request のレビューが依頼されています',
      'ディスカッションの新着情報',
      'コミットの新着情報',
    ]),
    'avisos.copia_fallida': (d) => ({
      titulo:
        d['origen'] === 'programada'
          ? 'スケジュールされたバックアップに失敗しました'
          : 'バックアップに失敗しました',
      cuerpo: '「設定 › バックアップ」を開いて原因を確認し、もう一度お試しください。',
    }),
    'avisos.disco_salud': (d) => ({
      titulo: d['estado'] === 'critico' ? 'ディスクが危険な状態です' : 'ディスクに注意が必要です',
      cuerpo: `${limpio(d['modelo'], 'ディスク')}: ディスクの健全性を確認してバックアップを取ってください。`,
    }),
    'avisos.disco_temperatura': (d) => ({
      titulo: 'ディスクがかなり高温です',
      cuerpo: `${limpio(d['modelo'], 'ディスク')}: ${limpio(d['temperatura'], '?')} °C（${limpio(d['limite'], '?')} °C から通知）。冷却と「ディスクの健康状態」を確認し、続くようならバックアップを取ってください。`,
    }),
    'avisos.servicio_caido': (d) => ({
      titulo: 'サービスがエラーで停止しました',
      cuerpo: `${limpio(d['nombre'], 'サービス')} が停止しました。詳細は「サービス」を確認してください。`,
    }),
    'avisos.iniciar_todo_fallos': (d) => ({
      titulo: '「すべて起動」で一部起動できませんでした',
      cuerpo: `起動できなかった項目: ${limpio(d['nombres'], '一部のサービス')}。詳細は「サービス」を確認してください。`,
    }),
    'avisos.workspace_fallos': (d) => ({
      titulo: 'ワークスペースの一部を起動できませんでした',
      cuerpo: `${limpio(d['nombre'], 'ワークスペース')}: ${limpio(d['nombres'], '一部の項目')} を起動できませんでした。「ホーム」で状態を確認してください。`,
    }),
    'avisos.workspace_fallos_detener': (d) => ({
      titulo: 'ワークスペースの一部を停止できませんでした',
      cuerpo: `${limpio(d['nombre'], 'ワークスペース')}: ${limpio(d['nombres'], '一部の項目')} を停止できませんでした。「ホーム」で起動中の項目を確認してください。`,
    }),
    'avisos.tarea_fallo': (d) => ({
      titulo:
        d['motivo'] === 'tiempo'
          ? 'スケジュールタスクがタイムアウトしました'
          : 'スケジュールタスクが失敗しました',
      cuerpo: `${limpio(d['nombre'], 'タスク')}（${limpio(d['sitio'], 'プロジェクト')}）は${d['motivo'] === 'tiempo' ? '最大実行時間を超えたため停止されました' : 'エラーで終了しました'}。プロジェクトを開いてログを確認してください。`,
    }),
    'avisos.tarea_bloqueada': (d) => ({
      titulo: 'スケジュールタスクは実行されませんでした',
      cuerpo: `${limpio(d['nombre'], 'タスク')}（${limpio(d['sitio'], 'プロジェクト')}）: ${
        {
          aislado: 'テスト用データフォルダのためタスク実行が許可されていません',
          no_confiado: 'プロジェクトが信頼済みとしてマークされていません',
          receta_cambio: '信頼後にプロジェクトのレシピが変更されました',
          sin_confirmar: 'コマンドがまだ確認されていません',
          comando_invalido: '許可されていないコマンドです',
          cron_invalida: 'スケジュール指定が無効です',
          carpeta: 'プロジェクトフォルダが存在しません',
        }[String(d['motivo'])] ?? '実行条件を満たしていません'
      }。`,
    }),
    'avisos.php_cambio_no_recuperado': (d) => ({
      titulo: 'PHP の切り替えが途中で止まり、復旧できませんでした',
      cuerpo: `PHP ${limpio(d['rama'], '?')}：中断されたバージョンの切り替えを完了することも元に戻すこともできませんでした。サービスを開いて PHP をご確認ください。以前のバージョンはパッチ用フォルダーに残っています。`,
    }),
    'avisos.php_cambio_recuperado': (d) => ({
      titulo: '中断された PHP の切り替えを復旧しました',
      cuerpo:
        d['accion'] === 'terminado'
          ? `PHP ${limpio(d['rama'], '?')}：切り替えはすでに完了しており、そのまま採用しました. サービスを開いて、すべて正常に動作しているかご確認ください。`
          : `PHP ${limpio(d['rama'], '?')}：切り替えが完了していなかったため、以前のバージョンに戻しました. サービスを開いて、すべて正常に動作しているかご確認ください。`,
    }),
    'avisos.puerto_cambiado': (d) => ({
      titulo: `${limpio(d['servicio'], '?')} はポート ${limpio(d['puerto'], '?')} を使います`,
      cuerpo: `${limpio(d['programa'], '別のプログラム')} がすでにポート ${limpio(d['anterior'], '?')} を使っています。そちらは変更していません。${limpio(d['servicio'], '?')} は ${limpio(d['puerto'], '?')} を使い、新しいプロジェクトにも自動で反映されます。`,
    }),
    'avisos.puerto_ocupado': (d) => ({
      titulo: 'ポートが使用中です',
      cuerpo: `ポート ${limpio(d['puerto'], '?')} は ${limpio(d['nombre'], '別のプログラム')} が使用しているため、サービスを起動できませんでした。`,
    }),
    'avisos.proceso_error': (d) => ({
      titulo: 'プロジェクトプロセスがエラーで終了しました',
      cuerpo: `${limpio(d['nombre'], 'プロセス')} が停止しました。ログを確認してください。`,
    }),
    'avisos.proceso_terminado': (d) => ({
      titulo: 'プロセスが終了しました',
      cuerpo: `${limpio(d['nombre'], 'プロセス')} はエラーなしで終了しました。`,
    }),
    'avisos.proceso_fallo': (d) => ({
      titulo: 'プロセスが失敗しました',
      cuerpo: `${limpio(d['nombre'], 'プロセス')} がエラーで終了しました${d['codigoSalida'] !== undefined ? `（コード ${limpio(d['codigoSalida'], '?')}）` : ''}。ログを確認してください。`,
    }),
    'avisos.receta_terminada': (d) => ({
      titulo: 'レシピが完了しました',
      cuerpo: `${limpio(d['sitio'], 'プロジェクト')} のレシピがエラーなしで完了しました。`,
    }),
    'avisos.receta_fallo': (d) => ({
      titulo: 'レシピが失敗しました',
      cuerpo: `${limpio(d['sitio'], 'プロジェクト')} のレシピがエラーで停止しました。プロジェクトを開いて手順を確認してください。`,
    }),
    'avisos.tunel_caido': (d) => ({
      titulo: 'トンネルが切断されました',
      cuerpo: `${limpio(d['fuente'], 'プロジェクト')} のトンネルが停止しました。`,
    }),
    'avisos.contenedor_detenido': (d) => ({
      titulo: 'コンテナが停止しました',
      cuerpo: `${limpio(d['nombre'], 'コンテナ')}（${limpio(d['motor'], 'Docker')}）が予期せず停止しました${d['codigoSalida'] !== undefined ? `（コード ${limpio(d['codigoSalida'], '?')}）` : ''}。`,
    }),
    'avisos.ca_por_vencer': (d) => ({
      titulo: '認証局の有効期限が近づいています',
      cuerpo: `あと ${limpio(d['dias'], '?')} 日で期限切れになります。再生成して再度信頼してください。`,
    }),
    'avisos.certificado_por_vencer': (d) => ({
      titulo: '証明書の有効期限が近づいています',
      cuerpo: `${limpio(d['fuente'], 'サイト')} の証明書はあと ${limpio(d['dias'], '?')} 日で期限切れになります。`,
    }),
    'avisos.certificado_vence_pronto': (d) => ({
      titulo: '証明書がまもなく失効します',
      cuerpo: `${limpio(d['fuente'], 'あるサイト')} の証明書はあと ${limpio(d['dias'], '?')} 日で失効します。今すぐ更新してください。`,
    }),
    'avisos.certificado_vencido': (d) => ({
      titulo: '証明書の有効期限が切れました',
      cuerpo: `${limpio(d['fuente'], 'サイト')} の証明書は無効になりました。再生成してください。`,
    }),
    'avisos.php_sitio_fallo': (d) => ({
      titulo: 'サイト専用の PHP が起動しませんでした',
      cuerpo: `${limpio(d['fuente'], 'サイト')} の PHP が起動しませんでした（ポート競合の可能性があります）。カードの PHP セクションを確認してください。`,
    }),
    'avisos.php_sitio_sin_puertos': (d) => ({
      titulo: 'サイト専用 PHP 用のポートが不足しています',
      cuerpo: `${limpio(d['fuente'], 'サイト')} は専用設定なしで共有 PHP を使用しています（専用 PHP 用の空きポートがありません）。`,
    }),
    'avisos.php_sitio_descartados': (d) => ({
      titulo: 'PHP 設定が破棄されました',
      cuerpo: `${limpio(d['fuente'], 'サイト')} の一部 PHP 設定が無効なため適用されませんでした: ${limpio(d['claves'], 'PHP セクションを確認してください')}。`,
    }),
    'avisos.lan_red_cambio': (d) => ({
      titulo: 'ローカルネットワーク共有を停止しました',
      cuerpo: `ネットワークが変更されたため、${limpio(d['fuente'], 'サイト')} の共有を停止しました。`,
    }),
    'avisos.vhost_reglas_descartadas': (d) => ({
      titulo: 'Nginx ルールが破棄されました',
      cuerpo: `${limpio(d['fuente'], 'サイト')} のカスタムルールが検証を通らなくなったため（フォルダ・ドメイン・ポート変更）、vhost から除外されました。Nginx セクションを確認してください。`,
    }),
    'avisos.vhost_manual_descartado': (d) => ({
      titulo: '手動 vhost が使用されていません',
      cuerpo: `${limpio(d['fuente'], 'サイト')} の手動 vhost が検証を通らないため自動生成版を使用しています。Nginx セクションを確認してください。`,
    }),
    'avisos.rustup_entrada_ajena': () => ({
      titulo: 'Rustup は既に別の場所にインストールされています',
      cuerpo:
        'WolfCore Dev 用の Rust は専用フォルダにインストールされました。別環境を指す既存の Windows の rustup アンインストール項目は変更していません。',
    }),
    'avisos.version_nueva': (d) => ({
      titulo: `${limpio(d['servicio'], 'サービス')} の新バージョンがあります`,
      cuerpo: `${limpio(d['nueva'], '新バージョン')} が公開されました（現在: ${limpio(d['actual'], '別バージョン')}）。「サービス → バージョン」から更新できます（自動インストールはされません）。`,
      accion: '更新',
    }),
    'avisos.version_nueva_sin_huella': (d) => ({
      titulo: `${limpio(d['servicio'], 'サービス')} の新バージョンがあります`,
      cuerpo: `${limpio(d['nueva'], '新バージョン')} が公開されました（現在: ${limpio(d['actual'], '別バージョン')}）が、公開チェックサムがなく検証できません。「サービス → バージョン」で確認してください。`,
    }),
    'avisos.rama_nueva_sin_huella': (d) => ({
      titulo: `${limpio(d['servicio'], 'サービス')} の新しいメジャーバージョン`,
      cuerpo: `${limpio(d['nueva'], '新バージョン')} は使用中（${limpio(d['actual'], '?')}）より新しいバージョンですが、公開チェックサムがなく検証できません。「サービス → バージョン」で確認してください。`,
    }),
    'avisos.rama_nueva': (d) => ({
      titulo: `${limpio(d['servicio'], 'サービス')} の新しいメジャーバージョン`,
      cuerpo: `${limpio(d['nueva'], '新バージョン')} は使用中（${limpio(d['actual'], '?')}）より新しいバージョンです。既存データに触れず別枠でインストールされます。`,
      accion: '更新',
    }),
    'doctor.hallazgos': (d) => ({
      titulo: 'Doctor が環境のエラーを検出しました',
      cuerpo: `環境の動作を妨げる問題が ${limpio(d['errores'], '複数')} 件あります。Doctor を開いて修復方法を確認してください。`,
    }),
    'avisos.proceso_sin_codigo': (d) => ({
      titulo: 'プロセスが終了しました',
      cuerpo: `${limpio(d['nombre'], 'プロセス')} が終了しました（終了コードは不明）。正常に完了したかどうか判断できませんでした。ログを確認してください。`,
    }),
    'avisos.credenciales_sin_proteccion': () => ({
      titulo: '保存されたキーが保護されていませんでした',
      cuerpo:
        'WolfCore Dev はキーのファイルを Windows ユーザーのみが読み取れる状態にできませんでした。データは安全ですが、データフォルダーのアクセス許可を確認してください。',
    }),
    'avisos.https_quitado': (d) => ({
      titulo: 'HTTPS が使えないサイト',
      cuerpo: `HTTPS なし: ${limpio(d['fuente'], '一部のサイト')}。ポート ${limpio(d['puerto'], '443')} は ${limpio(d['ocupadoPor'], '別のプログラム')} が使用しています。そのプログラムを閉じるか、設定で HTTPS のポートを変更すると、次回の適用時に HTTPS が戻ります。`,
    }),
  },
  porTipo: {
    'servicio-caido': {
      titulo: 'サービスが停止しました',
      cuerpo: '詳細は「サービス」を確認してください。',
    },
    'puerto-ocupado': {
      titulo: 'ポートが使用中です',
      cuerpo: '詳細は「サービス」を確認してください。',
    },
    'certificado-por-vencer': {
      titulo: '証明書の有効期限が近づいています',
      cuerpo: '詳細は該当するセクションで確認できます。',
    },
    'tunel-caido': {
      titulo: 'トンネルが切断されました',
      cuerpo: '詳細は該当するセクションで確認できます。',
    },
    'proceso-error': {
      titulo: 'プロセスがエラーで終了しました',
      cuerpo: '詳細は該当するセクションで確認できます。',
    },
    'proceso-terminado': {
      titulo: 'プロセスが終了しました',
      cuerpo: '詳細は該当するセクションで確認できます。',
    },
    'receta-terminada': {
      titulo: 'レシピが完了しました',
      cuerpo: '詳細は該当するセクションで確認できます。',
    },
    doctor: {
      titulo: 'Doctor が問題を検出しました',
      cuerpo: 'Doctor を開いて修復方法を確認してください。',
    },
    'contenedor-detenido': {
      titulo: 'コンテナが停止しました',
      cuerpo: '詳細は該当するセクションで確認できます。',
    },
    'salud-disco': {
      titulo: 'ディスクの健全性が悪化しました',
      cuerpo: 'ディスクの健全性を確認してバックアップを取ってください。',
    },
    'copia-seguridad': {
      titulo: 'バックアップに失敗しました',
      cuerpo: '「設定 › バックアップ」を開いて原因を確認し、もう一度お試しください。',
    },
    'version-nueva': {
      titulo: '新しいバージョンがあります',
      cuerpo: '該当するセクションから更新できます。',
    },
    github: {
      titulo: 'GitHub の新着情報',
      cuerpo: '通知を開くと GitHub で確認できます。',
    },
  },
};

const KO: Diccionario = {
  porCodigo: {
    ...avisosP11({
      titulo: '{nombre}의 GitHub 새 소식',
      uno: '{repo}에 새 소식 1건: 이슈, 풀 리퀘스트 또는 댓글.',
      varios: '{repo}에 새 소식 {n}건: 이슈, 풀 리퀘스트 또는 댓글.',
    }),
    ...avisosP4({
      remotoTitulo: '{nombre}에 새 커밋',
      remotoUno: '{rama}에 새 커밋 1개가 있습니다.',
      remotoVarios: '{rama}에 새 커밋 {n}개가 있습니다.',
      versionTitulo: 'WolfCore Dev {version} 사용 가능',
      versionCuerpo: '설정 › 업데이트에서 설치할 수 있습니다.',
    }),
    ...avisosGithub([
      'pull request 새 소식',
      'issue 새 소식',
      '새 댓글 또는 멘션',
      'pull request 리뷰 요청이 있습니다',
      '토론 새 소식',
      '커밋 새 소식',
    ]),
    'avisos.copia_fallida': (d) => ({
      titulo: d['origen'] === 'programada' ? '예약된 백업에 실패했습니다' : '백업에 실패했습니다',
      cuerpo: '설정 › 백업을 열어 원인을 확인하고 다시 시도하세요.',
    }),
    'avisos.disco_salud': (d) => ({
      titulo:
        d['estado'] === 'critico' ? '디스크가 위험한 상태입니다' : '디스크에 주의가 필요합니다',
      cuerpo: `${limpio(d['modelo'], '디스크')}: 디스크 상태를 확인하고 백업하십시오.`,
    }),
    'avisos.disco_temperatura': (d) => ({
      titulo: '디스크 온도가 매우 높습니다',
      cuerpo: `${limpio(d['modelo'], '디스크')}: ${limpio(d['temperatura'], '?')} °C(${limpio(d['limite'], '?')} °C부터 알림). 통풍과 디스크 상태를 확인하고, 계속되면 백업하세요.`,
    }),
    'avisos.servicio_caido': (d) => ({
      titulo: '서비스가 오류로 중지되었습니다',
      cuerpo: `${limpio(d['nombre'], '서비스')}의 작동이 중지되었습니다. 자세한 내용을 보려면 서비스를 여십시오.`,
    }),
    'avisos.iniciar_todo_fallos': (d) => ({
      titulo: '모두 시작에서 일부 서비스를 시작하지 못했습니다',
      cuerpo: `시작하지 못함: ${limpio(d['nombres'], '일부 서비스')}. 자세한 내용을 보려면 서비스를 여십시오.`,
    }),
    'avisos.workspace_fallos': (d) => ({
      titulo: '워크스페이스의 일부 항목을 시작하지 못했습니다',
      cuerpo: `${limpio(d['nombre'], '워크스페이스')}: ${limpio(d['nombres'], '일부 항목')}을(를) 시작하지 못했습니다. 시작된 항목을 보려면 홈을 여십시오.`,
    }),
    'avisos.workspace_fallos_detener': (d) => ({
      titulo: '워크스페이스의 일부 항목을 중지하지 못했습니다',
      cuerpo: `${limpio(d['nombre'], '워크스페이스')}: ${limpio(d['nombres'], '일부 항목')}을(를) 중지하지 못했습니다. 계속 실행 중인 항목을 보려면 홈을 여십시오.`,
    }),
    'avisos.tarea_fallo': (d) => ({
      titulo:
        d['motivo'] === 'tiempo'
          ? '예약된 작업의 실행 시간이 초과되었습니다'
          : '예약된 작업이 실패했습니다',
      cuerpo: `${limpio(d['nombre'], '작업')}(${limpio(d['sitio'], '프로젝트')})이(가) ${d['motivo'] === 'tiempo' ? '최대 실행 시간을 초과하여 중지되었습니다' : '오류로 종료되었습니다'}. 로그를 보려면 프로젝트를 여십시오.`,
    }),
    'avisos.tarea_bloqueada': (d) => ({
      titulo: '예약된 작업이 실행되지 않았습니다',
      cuerpo: `${limpio(d['nombre'], '작업')}(${limpio(d['sitio'], '프로젝트')}): ${
        {
          aislado: '테스트 데이터 폴더에서는 작업 실행이 허용되지 않았습니다',
          no_confiado: '프로젝트가 신뢰됨으로 표시되지 않았습니다',
          receta_cambio: '신뢰한 이후 프로젝트 레시피가 변경되었습니다',
          sin_confirmar: '명령 확인이 필요합니다',
          comando_invalido: '허용되지 않는 명령입니다',
          cron_invalida: '일정 표현식이 올바르지 않습니다',
          carpeta: '프로젝트 폴더가 존재하지 않습니다',
        }[String(d['motivo'])] ?? '조건을 충족하지 않습니다'
      }.`,
    }),
    'avisos.php_cambio_no_recuperado': (d) => ({
      titulo: 'PHP 전환이 중간에 멈췄고 복구하지 못했습니다',
      cuerpo: `PHP ${limpio(d['rama'], '?')}: 중단된 버전 전환을 끝내지도 되돌리지도 못했습니다. 서비스를 열어 PHP를 확인해 주세요. 이전 버전은 패치 폴더에 그대로 보관되어 있습니다.`,
    }),
    'avisos.php_cambio_recuperado': (d) => ({
      titulo: '중단된 PHP 전환을 복구했습니다',
      cuerpo:
        d['accion'] === 'terminado'
          ? `PHP ${limpio(d['rama'], '?')}: 전환이 이미 끝나 있어 그대로 유지했습니다. 서비스를 열어 모든 것이 정상인지 확인해 주세요.`
          : `PHP ${limpio(d['rama'], '?')}: 전환이 끝나지 않아 이전 버전으로 되돌렸습니다. 서비스를 열어 모든 것이 정상인지 확인해 주세요.`,
    }),
    'avisos.puerto_cambiado': (d) => ({
      titulo: `${limpio(d['servicio'], '?')}에서 포트 ${limpio(d['puerto'], '?')} 사용`,
      cuerpo: `${limpio(d['programa'], '다른 프로그램')}에서 이미 포트 ${limpio(d['anterior'], '?')}을(를) 사용 중이며 변경하지 않았습니다. ${limpio(d['servicio'], '?')}은(는) ${limpio(d['puerto'], '?')}을(를) 사용하고 새 프로젝트에도 자동으로 적용됩니다.`,
    }),
    'avisos.puerto_ocupado': (d) => ({
      titulo: '포트가 사용 중입니다',
      cuerpo: `${limpio(d['puerto'], '?')} 포트를 ${limpio(d['nombre'], '다른 프로그램')}에서 사용 중이어서 서비스를 시작할 수 없습니다.`,
    }),
    'avisos.proceso_error': (d) => ({
      titulo: '프로젝트 프로세스가 오류로 종료되었습니다',
      cuerpo: `${limpio(d['nombre'], '프로세스')}의 작동이 중지되었습니다. 로그를 확인하십시오.`,
    }),
    'avisos.proceso_terminado': (d) => ({
      titulo: '프로세스가 종료되었습니다',
      cuerpo: `${limpio(d['nombre'], '프로세스')}이(가) 오류 없이 종료되었습니다.`,
    }),
    'avisos.proceso_fallo': (d) => ({
      titulo: '프로세스가 실패했습니다',
      cuerpo: `${limpio(d['nombre'], '프로세스')}이(가) 오류로 종료되었습니다${d['codigoSalida'] !== undefined ? ` (코드 ${limpio(d['codigoSalida'], '?')})` : ''}. 로그를 확인하십시오.`,
    }),
    'avisos.receta_terminada': (d) => ({
      titulo: '레시피가 완료되었습니다',
      cuerpo: `${limpio(d['sitio'], '프로젝트')}의 레시피가 오류 없이 완료되었습니다.`,
    }),
    'avisos.receta_fallo': (d) => ({
      titulo: '레시피가 실패했습니다',
      cuerpo: `${limpio(d['sitio'], '프로젝트')}의 레시피가 오류로 중단되었습니다. 해당 단계를 보려면 프로젝트를 여십시오.`,
    }),
    'avisos.tunel_caido': (d) => ({
      titulo: '터널 연결이 끊어졌습니다',
      cuerpo: `${limpio(d['fuente'], '프로젝트')}의 터널 작동이 중지되었습니다.`,
    }),
    'avisos.contenedor_detenido': (d) => ({
      titulo: '컨테이너가 중지되었습니다',
      cuerpo: `${limpio(d['nombre'], '컨테이너')}(${limpio(d['motor'], 'Docker')})가 요청 없이 중지되었습니다${d['codigoSalida'] !== undefined ? ` (코드 ${limpio(d['codigoSalida'], '?')})` : ''}.`,
    }),
    'avisos.ca_por_vencer': (d) => ({
      titulo: '인증 기관(CA)의 만료가 임박했습니다',
      cuerpo: `${limpio(d['dias'], '?')}일 후 만료됩니다. 다시 생성하고 신뢰 설정을 다시 적용하십시오.`,
    }),
    'avisos.certificado_por_vencer': (d) => ({
      titulo: '인증서의 만료가 임박했습니다',
      cuerpo: `${limpio(d['fuente'], '사이트')}의 인증서가 ${limpio(d['dias'], '?')}일 후 만료됩니다.`,
    }),
    'avisos.certificado_vence_pronto': (d) => ({
      titulo: '인증서가 곧 만료됩니다',
      cuerpo: `${limpio(d['fuente'], '어떤 사이트')}의 인증서가 ${limpio(d['dias'], '?')}일 후 만료됩니다: 지금 갱신하세요.`,
    }),
    'avisos.certificado_vencido': (d) => ({
      titulo: '인증서가 만료되었습니다',
      cuerpo: `${limpio(d['fuente'], '사이트')}의 인증서가 더 이상 유효하지 않습니다. 다시 생성하십시오.`,
    }),
    'avisos.php_sitio_fallo': (d) => ({
      titulo: '사이트 전용 PHP를 시작하지 못했습니다',
      cuerpo: `${limpio(d['fuente'], '사이트')}의 PHP를 시작하지 못했습니다(포트가 다른 프로그램에서 사용 중일 수 있습니다). 사이트 카드의 PHP 섹션을 확인하십시오.`,
    }),
    'avisos.php_sitio_sin_puertos': (d) => ({
      titulo: '사이트 전용 PHP에 사용할 포트가 없습니다',
      cuerpo: `${limpio(d['fuente'], '사이트')}가 자체 설정 없이 해당 버전의 공유 PHP를 사용합니다. 전용 PHP에 사용할 빈 포트가 없습니다.`,
    }),
    'avisos.php_sitio_descartados': (d) => ({
      titulo: 'PHP 설정이 무시되었습니다',
      cuerpo: `${limpio(d['fuente'], '사이트')}의 일부 PHP 설정이 유효하지 않아 적용되지 않았습니다: ${limpio(d['claves'], 'PHP 섹션을 확인하십시오')}.`,
    }),
    'avisos.lan_red_cambio': (d) => ({
      titulo: '로컬 네트워크 공유가 중지되었습니다',
      cuerpo: `네트워크가 변경되어 ${limpio(d['fuente'], '사이트')}의 공유가 중지되었습니다.`,
    }),
    'avisos.vhost_reglas_descartadas': (d) => ({
      titulo: 'Nginx 규칙이 무시되었습니다',
      cuerpo: `${limpio(d['fuente'], '사이트')}의 사용자 정의 규칙이 검증을 통과하지 못해(폴더, 도메인 또는 포트 변경) vhost에서 제외되었습니다. Nginx 섹션에서 확인하십시오.`,
    }),
    'avisos.vhost_manual_descartado': (d) => ({
      titulo: '직접 작성한 vhost가 사용되지 않습니다',
      cuerpo: `${limpio(d['fuente'], '사이트')}의 직접 작성한 vhost가 검증을 통과하지 못해(폴더, 도메인 또는 포트 변경) 자동 생성된 vhost를 사용합니다. Nginx 섹션에서 확인하십시오.`,
    }),
    'avisos.rustup_entrada_ajena': () => ({
      titulo: 'rustup이 이미 다른 위치에 설치되어 있습니다',
      cuerpo:
        'WolfCore Dev의 Rust를 자체 폴더에 설치했습니다. Windows에 이미 다른 설치를 가리키는 rustup 제거 항목이 있어 변경하지 않았습니다.',
    }),
    'avisos.version_nueva': (d) => ({
      titulo: `${limpio(d['servicio'], '서비스')}의 새 버전이 있습니다`,
      cuerpo: `${limpio(d['nueva'], '새 버전')}이(가) 출시되었습니다(현재 ${limpio(d['actual'], '다른 버전')}). 업데이트하려면 서비스 → 버전에서 여십시오. 자동으로 설치되지 않습니다.`,
      accion: '업데이트',
    }),
    'avisos.version_nueva_sin_huella': (d) => ({
      titulo: `${limpio(d['servicio'], '서비스')}의 새 버전이 있습니다`,
      cuerpo: `${limpio(d['nueva'], '새 버전')}이(가) 출시되었지만(현재 ${limpio(d['actual'], '다른 버전')}) 공개된 해시가 없어 다운로드를 검증할 수 없습니다. 서비스 → 버전에서 확인하십시오. 설치 시 확인이 필요합니다.`,
    }),
    'avisos.rama_nueva_sin_huella': (d) => ({
      titulo: `${limpio(d['servicio'], '서비스')}의 새 주요 버전`,
      cuerpo: `${limpio(d['nueva'], '새 주요 버전')}은(는) 현재 사용 중인 버전(${limpio(d['actual'], '?')})보다 최신이지만 공개된 해시가 없어 다운로드를 검증할 수 없습니다. 서비스 → 버전에서 확인하십시오. 설치 시 확인이 필요합니다.`,
    }),
    'avisos.rama_nueva': (d) => ({
      titulo: `${limpio(d['servicio'], '서비스')}의 새 주요 버전`,
      cuerpo: `${limpio(d['nueva'], '새 주요 버전')}은(는) 현재 사용 중인 버전(${limpio(d['actual'], '?')})보다 최신입니다. 데이터를 건드리지 않고 별도로 설치됩니다.`,
      accion: '업데이트',
    }),
    'doctor.hallazgos': (d) => ({
      titulo: 'Doctor가 환경에서 오류를 발견했습니다',
      cuerpo: `환경 작동을 방해할 수 있는 ${limpio(d['errores'], '여러')}개의 문제가 있습니다. 해결 방법을 보려면 Doctor를 여십시오.`,
    }),
    'avisos.proceso_sin_codigo': (d) => ({
      titulo: '프로세스가 종료되었습니다',
      cuerpo: `${limpio(d['nombre'], '프로세스')}이(가) 종료되었습니다(종료 코드를 알 수 없음). 정상적으로 끝났는지 확인할 수 없었습니다. 로그를 확인하세요.`,
    }),
    'avisos.credenciales_sin_proteccion': () => ({
      titulo: '저장된 키가 보호되지 않았습니다',
      cuerpo:
        'WolfCore Dev가 키 파일을 Windows 사용자만 읽을 수 있도록 설정하지 못했습니다. 데이터는 안전하지만 데이터 폴더의 권한을 확인해 주세요.',
    }),
    'avisos.https_quitado': (d) => ({
      titulo: 'HTTPS를 사용하지 않는 사이트',
      cuerpo: `HTTPS 없음: ${limpio(d['fuente'], '일부 사이트')}. 포트 ${limpio(d['puerto'], '443')}을(를) ${limpio(d['ocupadoPor'], '다른 프로그램')}이(가) 사용 중입니다. 해당 프로그램을 닫거나 설정에서 HTTPS 포트를 변경하면 다음 적용 시 HTTPS가 복구됩니다.`,
    }),
  },
  porTipo: {
    'servicio-caido': {
      titulo: '서비스가 중지되었습니다',
      cuerpo: '자세한 내용을 보려면 서비스를 여십시오.',
    },
    'puerto-ocupado': {
      titulo: '포트가 사용 중입니다',
      cuerpo: '자세한 내용을 보려면 서비스를 여십시오.',
    },
    'certificado-por-vencer': {
      titulo: '인증서의 만료가 임박했습니다',
      cuerpo: '자세한 내용은 해당 섹션에서 확인할 수 있습니다.',
    },
    'tunel-caido': {
      titulo: '터널 연결이 끊어졌습니다',
      cuerpo: '자세한 내용은 해당 섹션에서 확인할 수 있습니다.',
    },
    'proceso-error': {
      titulo: '프로세스가 오류로 종료되었습니다',
      cuerpo: '자세한 내용은 해당 섹션에서 확인할 수 있습니다.',
    },
    'proceso-terminado': {
      titulo: '프로세스가 종료되었습니다',
      cuerpo: '자세한 내용은 해당 섹션에서 확인할 수 있습니다.',
    },
    'receta-terminada': {
      titulo: '레시피가 완료되었습니다',
      cuerpo: '자세한 내용은 해당 섹션에서 확인할 수 있습니다.',
    },
    doctor: {
      titulo: 'Doctor가 문제를 발견했습니다',
      cuerpo: '해결 방법을 보려면 Doctor를 여십시오.',
    },
    'contenedor-detenido': {
      titulo: '컨테이너가 중지되었습니다',
      cuerpo: '자세한 내용은 해당 섹션에서 확인할 수 있습니다.',
    },
    'salud-disco': {
      titulo: '디스크 상태가 나빠졌습니다',
      cuerpo: '디스크 상태를 확인하고 백업하십시오.',
    },
    'copia-seguridad': {
      titulo: '백업에 실패했습니다',
      cuerpo: '설정 › 백업을 열어 원인을 확인하고 다시 시도하세요.',
    },
    'version-nueva': {
      titulo: '새 버전이 있습니다',
      cuerpo: '해당 섹션에서 업데이트할 수 있습니다.',
    },
    github: {
      titulo: 'GitHub 새 소식',
      cuerpo: '알림을 열면 GitHub에서 확인할 수 있습니다.',
    },
  },
};

const HI: Diccionario = {
  porCodigo: {
    ...avisosP11({
      titulo: '{nombre} में GitHub की नई गतिविधि',
      uno: '{repo} में 1 नई गतिविधि: issues, pull requests या टिप्पणियाँ।',
      varios: '{repo} में {n} नई गतिविधियाँ: issues, pull requests या टिप्पणियाँ।',
    }),
    ...avisosP4({
      remotoTitulo: '{nombre} में नए कमिट',
      remotoUno: '{rama} पर 1 नया कमिट।',
      remotoVarios: '{rama} पर {n} नए कमिट।',
      versionTitulo: 'WolfCore Dev {version} उपलब्ध है',
      versionCuerpo: 'इसे सेटिंग्स › अपडेट से इंस्टॉल किया जा सकता है।',
    }),
    ...avisosGithub([
      'pull request पर नई जानकारी',
      'issue पर नई जानकारी',
      'नई टिप्पणी या उल्लेख',
      'आपसे pull request की समीक्षा माँगी गई है',
      'चर्चा पर नई जानकारी',
      'कमिट पर नई जानकारी',
    ]),
    'avisos.copia_fallida': (d) => ({
      titulo: d['origen'] === 'programada' ? 'निर्धारित बैकअप विफल रहा' : 'बैकअप विफल रहा',
      cuerpo: 'कारण देखने और फिर से कोशिश करने के लिए सेटिंग्स › बैकअप खोलें।',
    }),
    'avisos.disco_salud': (d) => ({
      titulo: d['estado'] === 'critico' ? 'एक डिस्क गंभीर स्थिति में है' : 'एक डिस्क पर ध्यान देने की ज़रूरत है',
      cuerpo: `${limpio(d['modelo'], 'एक डिस्क')}: डिस्क की सेहत देखें और बैकअप लें।`,
    }),
    'avisos.disco_temperatura': (d) => ({
      titulo: 'एक डिस्क बहुत गर्म है',
      cuerpo: `${limpio(d['modelo'], 'एक डिस्क')}: ${limpio(d['temperatura'], '?')} °C (${limpio(d['limite'], '?')} °C से चेतावनी)। हवा का प्रवाह और डिस्क स्वास्थ्य जाँचें; ऐसा ही रहे तो बैकअप लें।`,
    }),
    'avisos.servicio_caido': (d) => ({
      titulo: 'एक सेवा त्रुटि के साथ बंद हो गई',
      cuerpo: `${limpio(d['nombre'], 'एक सेवा')} ने काम करना बंद कर दिया है। विवरण देखने के लिए सेवाएँ खोलें।`,
    }),
    'avisos.iniciar_todo_fallos': (d) => ({
      titulo: 'सभी शुरू करें सभी सेवाओं को चालू नहीं कर सका',
      cuerpo: `शुरू नहीं हो सका: ${limpio(d['nombres'], 'कोई सेवा')}। विवरण देखने के लिए सेवाएँ खोलें।`,
    }),
    'avisos.workspace_fallos': (d) => ({
      titulo: 'एक वर्कस्पेस सब कुछ शुरू नहीं कर सका',
      cuerpo: `${limpio(d['nombre'], 'वर्कस्पेस')}: ${limpio(d['nombres'], 'कोई आइटम')} शुरू नहीं हो सका। क्या चालू है यह देखने के लिए होम खोलें।`,
    }),
    'avisos.workspace_fallos_detener': (d) => ({
      titulo: 'एक वर्कस्पेस सब कुछ बंद नहीं कर सका',
      cuerpo: `${limpio(d['nombre'], 'वर्कस्पेस')}: ${limpio(d['nombres'], 'कोई आइटम')} बंद नहीं हो सका। क्या अभी भी चालू है यह देखने के लिए होम खोलें।`,
    }),
    'avisos.tarea_fallo': (d) => ({
      titulo:
        d['motivo'] === 'tiempo'
          ? 'एक निर्धारित कार्य में बहुत अधिक समय लगा'
          : 'एक निर्धारित कार्य विफल हो गया',
      cuerpo: `${limpio(d['nombre'], 'एक कार्य')} (${limpio(d['sitio'], 'एक प्रोजेक्ट')}) ${d['motivo'] === 'tiempo' ? 'ने अपनी अधिकतम समय सीमा पार कर ली और बंद हो गया' : 'त्रुटि के साथ समाप्त हो गया'}। इसका लॉग देखने के लिए प्रोजेक्ट खोलें।`,
    }),
    'avisos.tarea_bloqueada': (d) => ({
      titulo: 'एक निर्धारित कार्य नहीं चलाया गया',
      cuerpo: `${limpio(d['nombre'], 'एक कार्य')} (${limpio(d['sitio'], 'एक प्रोजेक्ट')}): ${
        {
          aislado: 'डेटा फ़ोल्डर परीक्षण के लिए है और कार्य चलाने की अनुमति नहीं दी गई',
          no_confiado: 'प्रोजेक्ट को विश्वसनीय के रूप में चिह्नित नहीं किया गया है',
          receta_cambio: 'आपके द्वारा विश्वास करने के बाद से प्रोजेक्ट की रेसिपी बदल गई है',
          sin_confirmar: 'इसके कमांड की पुष्टि करना बाकी है',
          comando_invalido: 'इसका कमांड अनुमत नहीं है',
          cron_invalida: 'इसकी समय-सारणी मान्य नहीं है',
          carpeta: 'प्रोजेक्ट का फ़ोल्डर मौजूद नहीं है',
        }[String(d['motivo'])] ?? 'शर्तें पूरी नहीं हुई हैं'
      }।`,
    }),
    'avisos.php_cambio_no_recuperado': (d) => ({
      titulo: 'PHP का बदलाव अधूरा रह गया और सुधारा नहीं जा सका',
      cuerpo: `PHP ${limpio(d['rama'], '?')}: रुके हुए संस्करण-बदलाव को न पूरा किया जा सका और न पूर्ववत। सेवाएँ खोलकर PHP जाँचें: पिछला संस्करण पैच फ़ोल्डर में सुरक्षित है।`,
    }),
    'avisos.php_cambio_recuperado': (d) => ({
      titulo: 'रुके हुए PHP बदलाव को सुधारा गया',
      cuerpo:
        d['accion'] === 'terminado'
          ? `PHP ${limpio(d['rama'], '?')}: बदलाव पहले ही हो चुका था और उसे रखा गया. सब कुछ ठीक चल रहा है यह देखने के लिए सेवाएँ खोलें।`
          : `PHP ${limpio(d['rama'], '?')}: बदलाव पूरा नहीं हुआ था और पिछला संस्करण बहाल किया गया. सब कुछ ठीक चल रहा है यह देखने के लिए सेवाएँ खोलें।`,
    }),
    'avisos.puerto_cambiado': (d) => ({
      titulo: `${limpio(d['servicio'], '?')} पोर्ट ${limpio(d['puerto'], '?')} का उपयोग करेगा`,
      cuerpo: `${limpio(d['programa'], 'किसी अन्य प्रोग्राम')} पहले से पोर्ट ${limpio(d['anterior'], '?')} का उपयोग कर रहा है। उसे नहीं बदला गया: ${limpio(d['servicio'], '?')} अब ${limpio(d['puerto'], '?')} पर है और नए प्रोजेक्ट इसे अपने आप लेते हैं।`,
    }),
    'avisos.puerto_ocupado': (d) => ({
      titulo: 'पोर्ट व्यस्त है',
      cuerpo: `पोर्ट ${limpio(d['puerto'], '?')} का उपयोग ${limpio(d['nombre'], 'किसी अन्य प्रोग्राम')} द्वारा किया जा रहा है: सेवा शुरू नहीं हो सकी।`,
    }),
    'avisos.proceso_error': (d) => ({
      titulo: 'एक प्रोजेक्ट प्रक्रिया त्रुटि के साथ समाप्त हो गई',
      cuerpo: `${limpio(d['nombre'], 'एक प्रक्रिया')} ने काम करना बंद कर दिया है। इसके लॉग जांचें।`,
    }),
    'avisos.proceso_terminado': (d) => ({
      titulo: 'एक प्रक्रिया समाप्त हो गई',
      cuerpo: `${limpio(d['nombre'], 'एक प्रक्रिया')} बिना किसी त्रुटि के समाप्त हो गई।`,
    }),
    'avisos.proceso_fallo': (d) => ({
      titulo: 'एक प्रक्रिया विफल हो गई',
      cuerpo: `${limpio(d['nombre'], 'एक प्रक्रिया')} त्रुटि के साथ समाप्त हो गई${d['codigoSalida'] !== undefined ? ` (कोड ${limpio(d['codigoSalida'], '?')})` : ''}। इसके लॉग जांचें।`,
    }),
    'avisos.receta_terminada': (d) => ({
      titulo: 'एक रेसिपी समाप्त हो गई',
      cuerpo: `${limpio(d['sitio'], 'एक प्रोजेक्ट')} की रेसिपी बिना किसी त्रुटि के समाप्त हो गई।`,
    }),
    'avisos.receta_fallo': (d) => ({
      titulo: 'एक रेसिपी विफल हो गई',
      cuerpo: `${limpio(d['sitio'], 'एक प्रोजेक्ट')} की रेसिपी त्रुटि के साथ रुक गई। चरण देखने के लिए प्रोजेक्ट खोलें।`,
    }),
    'avisos.tunel_caido': (d) => ({
      titulo: 'एक टनल बंद हो गई',
      cuerpo: `${limpio(d['fuente'], 'एक प्रोजेक्ट')} की टनल ने काम करना बंद कर दिया है।`,
    }),
    'avisos.contenedor_detenido': (d) => ({
      titulo: 'एक कंटेनर बंद हो गया',
      cuerpo: `${limpio(d['nombre'], 'एक कंटेनर')} (${limpio(d['motor'], 'Docker')}) आपके अनुरोध के बिना बंद हो गया${d['codigoSalida'] !== undefined ? ` (कोड ${limpio(d['codigoSalida'], '?')})` : ''}।`,
    }),
    'avisos.ca_por_vencer': (d) => ({
      titulo: 'प्रमाणपत्र प्राधिकरण जल्द समाप्त होने वाला है',
      cuerpo: `यह ${limpio(d['dias'], '?')} दिनों में समाप्त हो जाएगा। इसे पुनः जनरेट करें और इस पर फिर से विश्वास करें।`,
    }),
    'avisos.certificado_por_vencer': (d) => ({
      titulo: 'एक प्रमाणपत्र जल्द समाप्त होने वाला है',
      cuerpo: `${limpio(d['fuente'], 'एक साइट')} का प्रमाणपत्र ${limpio(d['dias'], '?')} दिनों में समाप्त हो जाएगा।`,
    }),
    'avisos.certificado_vence_pronto': (d) => ({
      titulo: 'एक प्रमाणपत्र बहुत जल्द समाप्त होगा',
      cuerpo: `${limpio(d['fuente'], 'किसी साइट')} का प्रमाणपत्र ${limpio(d['dias'], '?')} दिनों में समाप्त होगा: इसे अभी नवीनीकृत करें।`,
    }),
    'avisos.certificado_vencido': (d) => ({
      titulo: 'एक प्रमाणपत्र समाप्त हो गया है',
      cuerpo: `${limpio(d['fuente'], 'एक साइट')} का प्रमाणपत्र अब मान्य नहीं है। इसे पुनः जनरेट करें।`,
    }),
    'avisos.php_sitio_fallo': (d) => ({
      titulo: 'एक साइट का अपना PHP शुरू नहीं हो सका',
      cuerpo: `${limpio(d['fuente'], 'एक साइट')} का PHP शुरू नहीं हो सका (हो सकता है कि इसका पोर्ट किसी अन्य प्रोग्राम द्वारा उपयोग किया जा रहा हो)। इसके कार्ड के PHP अनुभाग की जांच करें।`,
    }),
    'avisos.php_sitio_sin_puertos': (d) => ({
      titulo: 'साइट के PHP के लिए कोई पोर्ट उपलब्ध नहीं है',
      cuerpo: `${limpio(d['fuente'], 'एक साइट')} अपनी सेटिंग्स के बिना अपने संस्करण का साझा PHP उपयोग कर रही है: इसके अपने PHP के लिए कोई खाली पोर्ट नहीं बचा है।`,
    }),
    'avisos.php_sitio_descartados': (d) => ({
      titulo: 'PHP सेटिंग्स अस्वीकार कर दी गईं',
      cuerpo: `${limpio(d['fuente'], 'एक साइट')} की कुछ PHP सेटिंग्स मान्य नहीं हैं और लागू नहीं की गईं: ${limpio(d['claves'], 'PHP अनुभाग जांचें')}।`,
    }),
    'avisos.lan_red_cambio': (d) => ({
      titulo: 'स्थानीय नेटवर्क पर साझा करना बंद हो गया',
      cuerpo: `नेटवर्क बदल गया: ${limpio(d['fuente'], 'एक साइट')} को साझा करना बंद कर दिया गया है।`,
    }),
    'avisos.vhost_reglas_descartadas': (d) => ({
      titulo: 'Nginx नियम अस्वीकार कर दिए गए',
      cuerpo: `${limpio(d['fuente'], 'एक साइट')} के कस्टम नियम अब जांच में पास नहीं होते (इसका फ़ोल्डर, डोमेन या पोर्ट बदल गए हैं) और उन्हें इसके vhost से हटा दिया गया है। इन्हें इसके Nginx अनुभाग में जांचें।`,
    }),
    'avisos.vhost_manual_descartado': (d) => ({
      titulo: 'मैन्युअल vhost का उपयोग नहीं किया गया',
      cuerpo: `${limpio(d['fuente'], 'एक साइट')} का मैन्युअल रूप से लिखा गया vhost अब जांच में पास नहीं होता (इसका फ़ोल्डर, डोमेन या पोर्ट बदल गए हैं): स्वचालित रूप से जनरेट किए गए vhost का उपयोग किया जा रहा है। इसे इसके Nginx अनुभाग में जांचें।`,
    }),
    'avisos.rustup_entrada_ajena': () => ({
      titulo: 'rustup पहले से किसी अन्य स्थान पर इंस्टॉल था',
      cuerpo:
        'WolfCore Dev का Rust अपने स्वयं के फ़ोल्डर में इंस्टॉल किया गया है। Windows में पहले से ही एक rustup अनइंस्टॉल प्रविष्टि थी जो किसी अन्य इंस्टॉलेशन की ओर संकेत करती है: उसमें कोई बदलाव नहीं किया गया।',
    }),
    'avisos.version_nueva': (d) => ({
      titulo: `${limpio(d['servicio'], 'एक सेवा')} का नया संस्करण उपलब्ध है`,
      cuerpo: `${limpio(d['nueva'], 'एक नया संस्करण')} अब उपलब्ध है (आपके पास ${limpio(d['actual'], 'अन्य संस्करण')} है)। अपडेट करने के लिए इसे सेवाएँ → संस्करण में खोलें; कुछ भी अपने आप इंस्टॉल नहीं होता है।`,
      accion: 'अपडेट करें',
    }),
    'avisos.version_nueva_sin_huella': (d) => ({
      titulo: `${limpio(d['servicio'], 'एक सेवा')} का नया संस्करण उपलब्ध है`,
      cuerpo: `${limpio(d['nueva'], 'एक नया संस्करण')} अब उपलब्ध है (आपके पास ${limpio(d['actual'], 'अन्य संस्करण')} है), लेकिन इसका चेकसम प्रकाशित नहीं है: डाउनलोड को सत्यापित नहीं किया जा सकता। इसे सेवाएँ → संस्करण में जांचें; इसे इंस्टॉल करने के लिए आपकी पुष्टि आवश्यक होगी।`,
    }),
    'avisos.rama_nueva_sin_huella': (d) => ({
      titulo: `${limpio(d['servicio'], 'एक सेवा')} का नया प्रमुख संस्करण`,
      cuerpo: `${limpio(d['nueva'], 'एक नया प्रमुख संस्करण')} आपके द्वारा उपयोग किए जा रहे संस्करण (${limpio(d['actual'], '?')}) से नया है, लेकिन इसका चेकसम प्रकाशित नहीं है: डाउनलोड को सत्यापित नहीं किया जा सकता। इसे सेवाएँ → संस्करण में जांचें; इसे इंस्टॉल करने के लिए आपकी पुष्टि आवश्यक होगी।`,
    }),
    'avisos.rama_nueva': (d) => ({
      titulo: `${limpio(d['servicio'], 'एक सेवा')} का नया प्रमुख संस्करण`,
      cuerpo: `${limpio(d['nueva'], 'एक नया प्रमुख संस्करण')} आपके द्वारा उपयोग किए जा रहे संस्करण (${limpio(d['actual'], '?')}) से नया है। यह आपके डेटा को छुए बिना अलग से इंस्टॉल होता है।`,
      accion: 'अपडेट करें',
    }),
    'doctor.hallazgos': (d) => ({
      titulo: 'Doctor को परिवेश में त्रुटियाँ मिलीं',
      cuerpo: `${limpio(d['errores'], 'कई')} समस्याएँ हैं जो परिवेश के काम करने में बाधा डाल सकती हैं। इन्हें ठीक करने का तरीका देखने के लिए Doctor खोलें।`,
    }),
    'avisos.proceso_sin_codigo': (d) => ({
      titulo: 'एक प्रक्रिया समाप्त हो गई',
      cuerpo: `${limpio(d['nombre'], 'एक प्रक्रिया')} समाप्त हो गई (एग्ज़िट कोड अज्ञात)। यह तय नहीं हो सका कि वह सही ढंग से चली या नहीं: उसके लॉग जाँचें।`,
    }),
    'avisos.credenciales_sin_proteccion': () => ({
      titulo: 'सहेजी गई कुंजियाँ सुरक्षित नहीं थीं',
      cuerpo:
        'WolfCore Dev अपनी कुंजियों की फ़ाइल को केवल आपके Windows उपयोगकर्ता के लिए पढ़ने योग्य नहीं बना सका। आपका डेटा सुरक्षित है, लेकिन कृपया डेटा फ़ोल्डर की अनुमतियाँ जाँच लें।',
    }),
    'avisos.https_quitado': (d) => ({
      titulo: 'बिना HTTPS वाली साइटें',
      cuerpo: `HTTPS के बिना: ${limpio(d['fuente'], 'कुछ साइटें')}। पोर्ट ${limpio(d['puerto'], '443')} का उपयोग ${limpio(d['ocupadoPor'], 'कोई अन्य प्रोग्राम')} कर रहा है। उसे बंद करें या सेटिंग्स में HTTPS पोर्ट बदलें, तो अगली बार लागू करने पर HTTPS वापस आ जाएगा।`,
    }),
  },
  porTipo: {
    'servicio-caido': {
      titulo: 'एक सेवा बंद हो गई',
      cuerpo: 'विवरण देखने के लिए सेवाएँ खोलें।',
    },
    'puerto-ocupado': {
      titulo: 'पोर्ट व्यस्त है',
      cuerpo: 'विवरण देखने के लिए सेवाएँ खोलें।',
    },
    'certificado-por-vencer': {
      titulo: 'एक प्रमाणपत्र जल्द समाप्त होने वाला है',
      cuerpo: 'विवरण संबंधित अनुभाग में मिलेगा।',
    },
    'tunel-caido': {
      titulo: 'एक टनल बंद हो गई',
      cuerpo: 'विवरण संबंधित अनुभाग में मिलेगा।',
    },
    'proceso-error': {
      titulo: 'एक प्रक्रिया त्रुटि के साथ समाप्त हो गई',
      cuerpo: 'विवरण संबंधित अनुभाग में मिलेगा।',
    },
    'proceso-terminado': {
      titulo: 'एक प्रक्रिया समाप्त हो गई',
      cuerpo: 'विवरण संबंधित अनुभाग में मिलेगा।',
    },
    'receta-terminada': {
      titulo: 'एक रेसिपी समाप्त हो गई',
      cuerpo: 'विवरण संबंधित अनुभाग में मिलेगा।',
    },
    doctor: {
      titulo: 'Doctor को समस्याएँ मिलीं',
      cuerpo: 'इन्हें ठीक करने का तरीका देखने के लिए Doctor खोलें।',
    },
    'contenedor-detenido': {
      titulo: 'एक कंटेनर बंद हो गया',
      cuerpo: 'विवरण संबंधित अनुभाग में मिलेगा।',
    },
    'salud-disco': {
      titulo: 'एक डिस्क की सेहत बिगड़ गई',
      cuerpo: 'डिस्क की सेहत देखें और बैकअप लें।',
    },
    'copia-seguridad': {
      titulo: 'एक बैकअप विफल रहा',
      cuerpo: 'कारण देखने और फिर से कोशिश करने के लिए सेटिंग्स › बैकअप खोलें।',
    },
    'version-nueva': {
      titulo: 'एक नया संस्करण उपलब्ध है',
      cuerpo: 'आप संबंधित अनुभाग से अपडेट कर सकते हैं।',
    },
    github: {
      titulo: 'GitHub पर नई जानकारी',
      cuerpo: 'GitHub पर देखने के लिए सूचना खोलें।',
    },
  },
};

const TR: Diccionario = {
  porCodigo: {
    ...avisosP11({
      titulo: '{nombre} için GitHub yenilikleri',
      uno: '{repo} içinde 1 yenilik: issue, pull request veya yorum.',
      varios: '{repo} içinde {n} yenilik: issue, pull request veya yorum.',
    }),
    ...avisosP4({
      remotoTitulo: '{nombre} içinde yeni commit’ler',
      remotoUno: '{rama} üzerinde 1 yeni commit.',
      remotoVarios: '{rama} üzerinde {n} yeni commit.',
      versionTitulo: 'WolfCore Dev {version} kullanılabilir',
      versionCuerpo: 'Ayarlar › Güncellemeler bölümünden kurabilirsiniz.',
    }),
    ...avisosGithub([
      'Bir pull request’te gelişme var',
      'Bir issue’da gelişme var',
      'Yeni yorum veya bahsetme',
      'Bir pull request için incelemeniz isteniyor',
      'Bir tartışmada gelişme var',
      'Bir commit’te gelişme var',
    ]),
    'avisos.copia_fallida': (d) => ({
      titulo:
        d['origen'] === 'programada'
          ? 'Zamanlanmış yedekleme başarısız oldu'
          : 'Yedekleme başarısız oldu',
      cuerpo: 'Nedenini görmek ve yeniden denemek için Ayarlar › Yedekler’i açın.',
    }),
    'avisos.disco_salud': (d) => ({
      titulo:
        d['estado'] === 'critico' ? 'Bir disk kritik durumda' : 'Bir disk dikkat gerektiriyor',
      cuerpo: `${limpio(d['modelo'], 'Bir disk')}: Disk sağlığını inceleyin ve yedek alın.`,
    }),
    'avisos.disco_temperatura': (d) => ({
      titulo: 'Bir disk çok ısındı',
      cuerpo: `${limpio(d['modelo'], 'Bir disk')}: ${limpio(d['temperatura'], '?')} °C (${limpio(d['limite'], '?')} °C’den itibaren uyarı). Havalandırmayı ve Disk sağlığını denetleyin; böyle sürerse yedek alın.`,
    }),
    'avisos.servicio_caido': (d) => ({
      titulo: 'Bir hizmet hatayla durdu',
      cuerpo: `${limpio(d['nombre'], 'Bir hizmet')} çalışmayı durdurdu. Ayrıntılar için Hizmetler bölümünü açın.`,
    }),
    'avisos.iniciar_todo_fallos': (d) => ({
      titulo: 'Tümünü başlat her şeyi başlatamadı',
      cuerpo: `Başlatılamadı: ${limpio(d['nombres'], 'bazı hizmetler')}. Ayrıntılar için Hizmetler bölümünü açın.`,
    }),
    'avisos.workspace_fallos': (d) => ({
      titulo: 'Bir çalışma alanı her şeyi başlatamadı',
      cuerpo: `${limpio(d['nombre'], 'Çalışma alanı')}: ${limpio(d['nombres'], 'bazı öğeler')} başlatılamadı. Durumu görmek için Başlangıç ekranını açın.`,
    }),
    'avisos.workspace_fallos_detener': (d) => ({
      titulo: 'Bir çalışma alanı her şeyi durduramadı',
      cuerpo: `${limpio(d['nombre'], 'Çalışma alanı')}: ${limpio(d['nombres'], 'bazı öğeler')} durdurulamadı. Çalışanları görmek için Başlangıç ekranını açın.`,
    }),
    'avisos.tarea_fallo': (d) => ({
      titulo:
        d['motivo'] === 'tiempo'
          ? 'Zamanlanmış bir görev çok uzun sürdü'
          : 'Zamanlanmış bir görev başarısız oldu',
      cuerpo: `${limpio(d['nombre'], 'Bir görev')} (${limpio(d['sitio'], 'bir proje')}) ${d['motivo'] === 'tiempo' ? 'en fazla çalışma süresini aştı ve durduruldu' : 'hatayla sonlandı'}. Kaydı görmek için projeyi açın.`,
    }),
    'avisos.tarea_bloqueada': (d) => ({
      titulo: 'Zamanlanmış bir görev çalıştırılmadı',
      cuerpo: `${limpio(d['nombre'], 'Bir görev')} (${limpio(d['sitio'], 'bir proje')}): ${
        {
          aislado: 'test veri klasörü kullanılıyor ve görevlere izin verilmedi',
          no_confiado: 'proje güvenilir olarak işaretlenmemiş',
          receta_cambio: 'proje reçetesi güvendiğinizden beri değişti',
          sin_confirmar: 'komutu henüz onaylanmadı',
          comando_invalido: 'komutuna izin verilmiyor',
          cron_invalida: 'zamanlaması geçerli değil',
          carpeta: 'proje klasörü mevcut değil',
        }[String(d['motivo'])] ?? 'koşullar sağlanmadı'
      }.`,
    }),
    'avisos.php_cambio_no_recuperado': (d) => ({
      titulo: 'Bir PHP değişikliği yarım kaldı ve kurtarılamadı',
      cuerpo: `PHP ${limpio(d['rama'], '?')}: yarıda kalan bir sürüm değişikliği ne tamamlanabildi ne de geri alınabildi. Hizmetler’i açıp PHP’yi denetleyin: önceki sürüm yama klasöründe saklanıyor.`,
    }),
    'avisos.php_cambio_recuperado': (d) => ({
      titulo: 'Yarıda kalan bir PHP değişikliği düzeltildi',
      cuerpo:
        d['accion'] === 'terminado'
          ? `PHP ${limpio(d['rama'], '?')}: değişiklik zaten tamamlanmıştı ve korundu. Her şeyin çalıştığını denetlemek için Hizmetler’i açın.`
          : `PHP ${limpio(d['rama'], '?')}: değişiklik tamamlanmamıştı ve önceki sürüm geri yüklendi. Her şeyin çalıştığını denetlemek için Hizmetler’i açın.`,
    }),
    'avisos.puerto_cambiado': (d) => ({
      titulo: `${limpio(d['servicio'], '?')} ${limpio(d['puerto'], '?')} bağlantı noktasını kullanacak`,
      cuerpo: `${limpio(d['programa'], 'başka bir program')} zaten ${limpio(d['anterior'], '?')} bağlantı noktasını kullanıyor. Ona dokunulmadı: ${limpio(d['servicio'], '?')} artık ${limpio(d['puerto'], '?')} kullanıyor ve yeni projeler bunu kendiliğinden alır.`,
    }),
    'avisos.puerto_ocupado': (d) => ({
      titulo: 'Bağlantı noktası kullanımda',
      cuerpo: `${limpio(d['puerto'], '?')} bağlantı noktasını ${limpio(d['nombre'], 'başka bir program')} kullanıyor: hizmet başlatılamadı.`,
    }),
    'avisos.proceso_error': (d) => ({
      titulo: 'Bir proje işlemi hatayla sonlandı',
      cuerpo: `${limpio(d['nombre'], 'Bir işlem')} çalışmayı durdurdu. Kayıtlarını inceleyin.`,
    }),
    'avisos.proceso_terminado': (d) => ({
      titulo: 'Bir işlem tamamlandı',
      cuerpo: `${limpio(d['nombre'], 'Bir işlem')} hatasız tamamlandı.`,
    }),
    'avisos.proceso_fallo': (d) => ({
      titulo: 'Bir işlem başarısız oldu',
      cuerpo: `${limpio(d['nombre'], 'Bir işlem')} hatayla sonlandı${d['codigoSalida'] !== undefined ? ` (kod ${limpio(d['codigoSalida'], '?')})` : ''}. Kayıtlarını inceleyin.`,
    }),
    'avisos.receta_terminada': (d) => ({
      titulo: 'Bir reçete tamamlandı',
      cuerpo: `${limpio(d['sitio'], 'Bir projenin')} reçetesi hatasız tamamlandı.`,
    }),
    'avisos.receta_fallo': (d) => ({
      titulo: 'Bir reçete başarısız oldu',
      cuerpo: `${limpio(d['sitio'], 'Bir projenin')} reçetesi hatayla durdu. Adımı görmek için projeyi açın.`,
    }),
    'avisos.tunel_caido': (d) => ({
      titulo: 'Bir tünel kesildi',
      cuerpo: `${limpio(d['fuente'], 'Bir projenin')} tüneli çalışmayı durdurdu.`,
    }),
    'avisos.contenedor_detenido': (d) => ({
      titulo: 'Bir konteyner durdu',
      cuerpo: `${limpio(d['nombre'], 'Bir konteyner')} (${limpio(d['motor'], 'Docker')}) beklenmedik şekilde durdu${d['codigoSalida'] !== undefined ? ` (kod ${limpio(d['codigoSalida'], '?')})` : ''}.`,
    }),
    'avisos.ca_por_vencer': (d) => ({
      titulo: 'Sertifika otoritesinin süresi yakında doluyor',
      cuerpo: `${limpio(d['dias'], '?')} gün içinde sona eriyor. Yeniden oluşturup tekrar güvenin.`,
    }),
    'avisos.certificado_por_vencer': (d) => ({
      titulo: 'Bir sertifikanın süresi yakında doluyor',
      cuerpo: `${limpio(d['fuente'], 'Bir sitenin')} sertifikası ${limpio(d['dias'], '?')} gün içinde sona eriyor.`,
    }),
    'avisos.certificado_vence_pronto': (d) => ({
      titulo: 'Bir sertifikanın süresi çok yakında doluyor',
      cuerpo: `${limpio(d['fuente'], 'bir site')} sertifikasının süresi ${limpio(d['dias'], '?')} gün içinde doluyor: şimdi yenileyin.`,
    }),
    'avisos.certificado_vencido': (d) => ({
      titulo: 'Bir sertifikanın süresi doldu',
      cuerpo: `${limpio(d['fuente'], 'Bir sitenin')} sertifikası artık geçerli değil. Yeniden oluşturun.`,
    }),
    'avisos.php_sitio_fallo': (d) => ({
      titulo: 'Bir sitenin özel PHP’si başlatılamadı',
      cuerpo: `${limpio(d['fuente'], 'Bir sitenin')} PHP’si başlatılamadı (bağlantı noktası başka bir programca kullanılıyor olabilir). Kartındaki PHP bölümünü inceleyin.`,
    }),
    'avisos.php_sitio_sin_puertos': (d) => ({
      titulo: 'Bir sitenin PHP’si için boş bağlantı noktası yok',
      cuerpo: `${limpio(d['fuente'], 'Bir site')} özel ayarları olmadan sürümünün paylaşılan PHP’sini kullanıyor: özel PHP için boş bağlantı noktası kalmadı.`,
    }),
    'avisos.php_sitio_descartados': (d) => ({
      titulo: 'PHP ayarları yok sayıldı',
      cuerpo: `${limpio(d['fuente'], 'Bir sitenin')} bazı PHP ayarları geçersiz olduğundan uygulanmadı: ${limpio(d['claves'], 'PHP bölümünü inceleyin')}.`,
    }),
    'avisos.lan_red_cambio': (d) => ({
      titulo: 'Yerel ağ paylaşımı durduruldu',
      cuerpo: `Ağ değişti: ${limpio(d['fuente'], 'bir sitenin')} paylaşımı durduruldu.`,
    }),
    'avisos.vhost_reglas_descartadas': (d) => ({
      titulo: 'Nginx kuralları yok sayıldı',
      cuerpo: `${limpio(d['fuente'], 'Bir sitenin')} özel kuralları artık doğrulamadan geçmiyor (klasör, alan adı veya bağlantı noktaları değişti) ve vhost dışında bırakıldı. Nginx bölümünde inceleyin.`,
    }),
    'avisos.vhost_manual_descartado': (d) => ({
      titulo: 'Elle yazılan vhost kullanılmıyor',
      cuerpo: `${limpio(d['fuente'], 'Bir sitenin')} elle yazılan vhost dosyası artık doğrulamadan geçmiyor: otomatik oluşturulan kullanılıyor. Nginx bölümünde inceleyin.`,
    }),
    'avisos.rustup_entrada_ajena': () => ({
      titulo: 'Rustup zaten başka bir konumda yüklüydü',
      cuerpo:
        'WolfCore Dev Rust kendi klasörüne yüklendi. Windows’ta başka bir kuruluma işaret eden mevcut rustup kaldırma girdisine dokunulmadı.',
    }),
    'avisos.version_nueva': (d) => ({
      titulo: `${limpio(d['servicio'], 'Bir hizmet')} için yeni sürüm mevcut`,
      cuerpo: `${limpio(d['nueva'], 'Yeni bir sürüm')} yayınlandı (sizde ${limpio(d['actual'], 'başka bir sürüm')} var). Güncellemek için Hizmetler → Sürümler bölümünü açın; hiçbir şey otomatik yüklenmez.`,
      accion: 'Güncelle',
    }),
    'avisos.version_nueva_sin_huella': (d) => ({
      titulo: `${limpio(d['servicio'], 'Bir hizmet')} için yeni sürüm mevcut`,
      cuerpo: `${limpio(d['nueva'], 'Yeni bir sürüm')} yayınlandı (sizde ${limpio(d['actual'], 'başka bir sürüm')} var), ancak yayınlanmış özet yok: indirme doğrulanamaz. Hizmetler → Sürümler bölümünden inceleyin; yükleme onayınızı ister.`,
    }),
    'avisos.rama_nueva_sin_huella': (d) => ({
      titulo: `${limpio(d['servicio'], 'Bir hizmet')} için yeni ana sürüm`,
      cuerpo: `${limpio(d['nueva'], 'Yeni bir ana sürüm')} kullandığınızdan (${limpio(d['actual'], '?')}) daha yeni, ancak yayınlanmış özet yok: indirme doğrulanamaz. Hizmetler → Sürümler bölümünden inceleyin.`,
    }),
    'avisos.rama_nueva': (d) => ({
      titulo: `${limpio(d['servicio'], 'Bir hizmet')} için yeni ana sürüm`,
      cuerpo: `${limpio(d['nueva'], 'Yeni bir ana sürüm')} kullandığınızdan (${limpio(d['actual'], '?')}) daha yeni. Verilerinize dokunulmadan ayrı olarak yüklenir.`,
      accion: 'Güncelle',
    }),
    'doctor.hallazgos': (d) => ({
      titulo: 'Doctor ortamda hatalar buldu',
      cuerpo: `Ortamın çalışmasını engelleyebilecek ${limpio(d['errores'], 'birkaç')} sorun var. Nasıl onaracağınızı görmek için Doctor bölümünü açın.`,
    }),
    'avisos.proceso_sin_codigo': (d) => ({
      titulo: 'Bir işlem tamamlandı',
      cuerpo: `${limpio(d['nombre'], 'Bir işlem')} tamamlandı (çıkış kodu bilinmiyor). İyi gidip gitmediği belirlenemedi: kayıtlarını kontrol edin.`,
    }),
    'avisos.credenciales_sin_proteccion': () => ({
      titulo: 'Kaydedilen anahtarlar korunmuyordu',
      cuerpo:
        'WolfCore Dev, anahtar dosyasını yalnızca Windows kullanıcınızın okuyabileceği hale getiremedi. Verileriniz güvende, ancak lütfen veri klasörünün izinlerini kontrol edin.',
    }),
    'avisos.https_quitado': (d) => ({
      titulo: 'HTTPS’siz siteler',
      cuerpo: `HTTPS yok: ${limpio(d['fuente'], 'Bazı siteler')}. ${limpio(d['puerto'], '443')} numaralı bağlantı noktası ${limpio(d['ocupadoPor'], 'başka bir program')} tarafından kullanılıyor. Onu kapatın veya Ayarlar’dan HTTPS bağlantı noktasını değiştirin; bir sonraki uygulamada HTTPS geri gelir.`,
    }),
  },
  porTipo: {
    'servicio-caido': {
      titulo: 'Bir hizmet durdu',
      cuerpo: 'Ayrıntılar için Hizmetler bölümünü açın.',
    },
    'puerto-ocupado': {
      titulo: 'Bağlantı noktası kullanımda',
      cuerpo: 'Ayrıntılar için Hizmetler bölümünü açın.',
    },
    'certificado-por-vencer': {
      titulo: 'Bir sertifikanın süresi yakında doluyor',
      cuerpo: 'Ayrıntıları ilgili bölümde bulabilirsiniz.',
    },
    'tunel-caido': {
      titulo: 'Bir tünel kesildi',
      cuerpo: 'Ayrıntıları ilgili bölümde bulabilirsiniz.',
    },
    'proceso-error': {
      titulo: 'Bir işlem hatayla sonlandı',
      cuerpo: 'Ayrıntıları ilgili bölümde bulabilirsiniz.',
    },
    'proceso-terminado': {
      titulo: 'Bir işlem tamamlandı',
      cuerpo: 'Ayrıntıları ilgili bölümde bulabilirsiniz.',
    },
    'receta-terminada': {
      titulo: 'Bir reçete tamamlandı',
      cuerpo: 'Ayrıntıları ilgili bölümde bulabilirsiniz.',
    },
    doctor: {
      titulo: 'Doctor sorunlar buldu',
      cuerpo: 'Nasıl onaracağınızı görmek için Doctor bölümünü açın.',
    },
    'contenedor-detenido': {
      titulo: 'Bir konteyner durdu',
      cuerpo: 'Ayrıntıları ilgili bölümde bulabilirsiniz.',
    },
    'salud-disco': {
      titulo: 'Bir diskin sağlığı kötüleşti',
      cuerpo: 'Disk sağlığını inceleyin ve yedek alın.',
    },
    'copia-seguridad': {
      titulo: 'Bir yedekleme başarısız oldu',
      cuerpo: 'Nedenini görmek ve yeniden denemek için Ayarlar › Yedekler’i açın.',
    },
    'version-nueva': {
      titulo: 'Yeni bir sürüm mevcut',
      cuerpo: 'İlgili bölümden güncelleyebilirsiniz.',
    },
    github: {
      titulo: 'GitHub’da gelişmeler var',
      cuerpo: 'GitHub’da görmek için bildirimi açın.',
    },
  },
};

const ID: Diccionario = {
  porCodigo: {
    ...avisosP11({
      titulo: 'Kabar baru GitHub di {nombre}',
      uno: '1 kabar baru di {repo}: issue, pull request, atau komentar.',
      varios: '{n} kabar baru di {repo}: issue, pull request, atau komentar.',
    }),
    ...avisosP4({
      remotoTitulo: 'Commit baru di {nombre}',
      remotoUno: '1 commit baru di {rama}.',
      remotoVarios: '{n} commit baru di {rama}.',
      versionTitulo: 'WolfCore Dev {version} tersedia',
      versionCuerpo: 'Anda dapat memasangnya dari Pengaturan › Pembaruan.',
    }),
    ...avisosGithub([
      'Kabar terbaru pada pull request',
      'Kabar terbaru pada issue',
      'Komentar atau sebutan baru',
      'Tinjauan Anda diminta pada sebuah pull request',
      'Kabar terbaru pada diskusi',
      'Kabar terbaru pada commit',
    ]),
    'avisos.copia_fallida': (d) => ({
      titulo: d['origen'] === 'programada' ? 'Pencadangan terjadwal gagal' : 'Pencadangan gagal',
      cuerpo: 'Buka Pengaturan › Cadangan untuk melihat penyebabnya dan coba lagi.',
    }),
    'avisos.disco_salud': (d) => ({
      titulo:
        d['estado'] === 'critico'
          ? 'Sebuah disk dalam kondisi kritis'
          : 'Sebuah disk perlu perhatian',
      cuerpo: `${limpio(d['modelo'], 'Sebuah disk')}: Periksa kesehatan disk, lalu buat cadangan.`,
    }),
    'avisos.disco_temperatura': (d) => ({
      titulo: 'Sebuah disk sangat panas',
      cuerpo: `${limpio(d['modelo'], 'Sebuah disk')}: ${limpio(d['temperatura'], '?')} °C (peringatan mulai ${limpio(d['limite'], '?')} °C). Periksa aliran udara dan Kesehatan disk; jika terus begini, buat cadangan.`,
    }),
    'avisos.servicio_caido': (d) => ({
      titulo: 'Layanan berhenti karena kesalahan',
      cuerpo: `${limpio(d['nombre'], 'Sebuah layanan')} berhenti bekerja. Buka Layanan untuk melihat detailnya.`,
    }),
    'avisos.iniciar_todo_fallos': (d) => ({
      titulo: 'Mulai semua tidak dapat menyalakan semua layanan',
      cuerpo: `Gagal berjalan: ${limpio(d['nombres'], 'beberapa layanan')}. Buka Layanan untuk melihat detailnya.`,
    }),
    'avisos.workspace_fallos': (d) => ({
      titulo: 'Workspace tidak dapat menyalakan semua elemen',
      cuerpo: `${limpio(d['nombre'], 'Workspace')}: gagal menyalakan ${limpio(d['nombres'], 'beberapa elemen')}. Buka Beranda untuk melihat apa yang berjalan.`,
    }),
    'avisos.workspace_fallos_detener': (d) => ({
      titulo: 'Workspace tidak dapat mematikan semua elemen',
      cuerpo: `${limpio(d['nombre'], 'Workspace')}: gagal mematikan ${limpio(d['nombres'], 'beberapa elemen')}. Buka Beranda untuk melihat apa yang masih berjalan.`,
    }),
    'avisos.tarea_fallo': (d) => ({
      titulo:
        d['motivo'] === 'tiempo'
          ? 'Tugas terjadwal memakan waktu terlalu lama'
          : 'Tugas terjadwal gagal',
      cuerpo: `${limpio(d['nombre'], 'Sebuah tugas')} (${limpio(d['sitio'], 'sebuah proyek')}) ${d['motivo'] === 'tiempo' ? 'melebihi batas waktu maksimumnya dan dihentikan' : 'berakhir dengan kesalahan'}. Buka proyek untuk melihat log-nya.`,
    }),
    'avisos.tarea_bloqueada': (d) => ({
      titulo: 'Tugas terjadwal tidak dijalankan',
      cuerpo: `${limpio(d['nombre'], 'Sebuah tugas')} (${limpio(d['sitio'], 'sebuah proyek')}): ${
        {
          aislado: 'folder data adalah mode uji coba dan eksekusi tugas belum diizinkan',
          no_confiado: 'proyek belum ditandai sebagai tepercaya',
          receta_cambio: 'resep proyek berubah sejak Anda memercayainya',
          sin_confirmar: 'perintahnya belum dikonfirmasi',
          comando_invalido: 'perintahnya tidak diizinkan',
          cron_invalida: 'jadwalnya tidak valid',
          carpeta: 'folder proyek tidak ada',
        }[String(d['motivo'])] ?? 'ketentuan tidak terpenuhi'
      }.`,
    }),
    'avisos.php_cambio_no_recuperado': (d) => ({
      titulo: 'Perubahan PHP terhenti di tengah jalan dan tidak dapat dipulihkan',
      cuerpo: `PHP ${limpio(d['rama'], '?')}: perubahan versi yang terhenti tidak dapat diselesaikan maupun dibatalkan. Buka Layanan dan periksa PHP: versi sebelumnya masih tersimpan di folder patch.`,
    }),
    'avisos.php_cambio_recuperado': (d) => ({
      titulo: 'Perubahan PHP yang terhenti telah dipulihkan',
      cuerpo:
        d['accion'] === 'terminado'
          ? `PHP ${limpio(d['rama'], '?')}: perubahan sudah selesai dan dipertahankan. Buka Layanan untuk memastikan semuanya berfungsi.`
          : `PHP ${limpio(d['rama'], '?')}: perubahan belum selesai dan versi sebelumnya dipulihkan. Buka Layanan untuk memastikan semuanya berfungsi.`,
    }),
    'avisos.puerto_cambiado': (d) => ({
      titulo: `${limpio(d['servicio'], '?')} akan memakai port ${limpio(d['puerto'], '?')}`,
      cuerpo: `${limpio(d['programa'], 'program lain')} sudah memakai port ${limpio(d['anterior'], '?')}. Itu tidak diubah: ${limpio(d['servicio'], '?')} kini memakai ${limpio(d['puerto'], '?')} dan proyek baru mengambilnya otomatis.`,
    }),
    'avisos.puerto_ocupado': (d) => ({
      titulo: 'Port sedang digunakan',
      cuerpo: `Port ${limpio(d['puerto'], '?')} digunakan oleh ${limpio(d['nombre'], 'program lain')}: layanan tidak dapat dimulai.`,
    }),
    'avisos.proceso_error': (d) => ({
      titulo: 'Proses proyek berakhir dengan kesalahan',
      cuerpo: `${limpio(d['nombre'], 'Sebuah proses')} berhenti bekerja. Periksa log-nya.`,
    }),
    'avisos.proceso_terminado': (d) => ({
      titulo: 'Proses telah selesai',
      cuerpo: `${limpio(d['nombre'], 'Sebuah proses')} selesai tanpa kesalahan.`,
    }),
    'avisos.proceso_fallo': (d) => ({
      titulo: 'Proses gagal',
      cuerpo: `${limpio(d['nombre'], 'Sebuah proses')} berakhir dengan kesalahan${d['codigoSalida'] !== undefined ? ` (kode ${limpio(d['codigoSalida'], '?')})` : ''}. Periksa log-nya.`,
    }),
    'avisos.receta_terminada': (d) => ({
      titulo: 'Resep selesai',
      cuerpo: `Resep untuk ${limpio(d['sitio'], 'sebuah proyek')} selesai tanpa kesalahan.`,
    }),
    'avisos.receta_fallo': (d) => ({
      titulo: 'Resep gagal',
      cuerpo: `Resep untuk ${limpio(d['sitio'], 'sebuah proyek')} berhenti karena kesalahan. Buka proyek untuk melihat langkahnya.`,
    }),
    'avisos.tunel_caido': (d) => ({
      titulo: 'Terowongan terputus',
      cuerpo: `Terowongan untuk ${limpio(d['fuente'], 'sebuah proyek')} berhenti bekerja.`,
    }),
    'avisos.contenedor_detenido': (d) => ({
      titulo: 'Kontainer berhenti',
      cuerpo: `${limpio(d['nombre'], 'Sebuah kontainer')} (${limpio(d['motor'], 'Docker')}) berhenti tanpa diminta${d['codigoSalida'] !== undefined ? ` (kode ${limpio(d['codigoSalida'], '?')})` : ''}.`,
    }),
    'avisos.ca_por_vencer': (d) => ({
      titulo: 'Otoritas sertifikat (CA) segera kedaluwarsa',
      cuerpo: `Kedaluwarsa dalam ${limpio(d['dias'], '?')} hari. Buat ulang dan percayai kembali.`,
    }),
    'avisos.certificado_por_vencer': (d) => ({
      titulo: 'Sertifikat segera kedaluwarsa',
      cuerpo: `Sertifikat untuk ${limpio(d['fuente'], 'sebuah situs')} kedaluwarsa dalam ${limpio(d['dias'], '?')} hari.`,
    }),
    'avisos.certificado_vence_pronto': (d) => ({
      titulo: 'Sebuah sertifikat segera kedaluwarsa',
      cuerpo: `Sertifikat ${limpio(d['fuente'], 'sebuah situs')} kedaluwarsa dalam ${limpio(d['dias'], '?')} hari: perbarui sekarang.`,
    }),
    'avisos.certificado_vencido': (d) => ({
      titulo: 'Sertifikat telah kedaluwarsa',
      cuerpo: `Sertifikat untuk ${limpio(d['fuente'], 'sebuah situs')} tidak lagi valid. Buat ulang.`,
    }),
    'avisos.php_sitio_fallo': (d) => ({
      titulo: 'PHP khusus situs gagal dimulai',
      cuerpo: `PHP untuk ${limpio(d['fuente'], 'sebuah situs')} gagal dimulai (port-nya mungkin dipakai program lain). Periksa bagian PHP pada kartunya.`,
    }),
    'avisos.php_sitio_sin_puertos': (d) => ({
      titulo: 'Tidak ada port kosong untuk PHP situs',
      cuerpo: `${limpio(d['fuente'], 'Sebuah situs')} menggunakan PHP bersama untuk versinya tanpa pengaturan khusus: tidak tersisa port kosong untuk PHP sendiri.`,
    }),
    'avisos.php_sitio_descartados': (d) => ({
      titulo: 'Pengaturan PHP diabaikan',
      cuerpo: `Beberapa pengaturan PHP untuk ${limpio(d['fuente'], 'sebuah situs')} tidak valid dan tidak diterapkan: ${limpio(d['claves'], 'periksa bagian PHP')}.`,
    }),
    'avisos.lan_red_cambio': (d) => ({
      titulo: 'Berbagi di jaringan lokal dihentikan',
      cuerpo: `Jaringan berubah: berbagi untuk ${limpio(d['fuente'], 'sebuah situs')} dihentikan.`,
    }),
    'avisos.vhost_reglas_descartadas': (d) => ({
      titulo: 'Aturan Nginx diabaikan',
      cuerpo: `Aturan khusus untuk ${limpio(d['fuente'], 'sebuah situs')} tidak lagi lolos pemeriksaan (folder, domain, atau port berubah) dan dikeluarkan dari vhost. Periksa di bagian Nginx.`,
    }),
    'avisos.vhost_manual_descartado': (d) => ({
      titulo: 'Vhost manual tidak digunakan',
      cuerpo: `Vhost manual untuk ${limpio(d['fuente'], 'sebuah situs')} tidak lagi lolos pemeriksaan (folder, domain, atau port berubah): menggunakan vhost yang dihasilkan otomatis. Periksa di bagian Nginx.`,
    }),
    'avisos.rustup_entrada_ajena': () => ({
      titulo: 'rustup sudah terpasang di lokasi lain',
      cuerpo:
        'Rust milik WolfCore Dev dipasang di foldernya sendiri. Windows sudah memiliki entri penghapusan rustup yang mengarah ke pemasangan lain: entri tersebut tidak diubah.',
    }),
    'avisos.version_nueva': (d) => ({
      titulo: `Tersedia versi baru untuk ${limpio(d['servicio'], 'sebuah layanan')}`,
      cuerpo: `${limpio(d['nueva'], 'Versi baru')} telah dirilis (Anda menggunakan ${limpio(d['actual'], 'versi lain')}). Buka di Layanan → Versi untuk memperbarui; tidak ada yang dipasang otomatis.`,
      accion: 'Perbarui',
    }),
    'avisos.version_nueva_sin_huella': (d) => ({
      titulo: `Tersedia versi baru untuk ${limpio(d['servicio'], 'sebuah layanan')}`,
      cuerpo: `${limpio(d['nueva'], 'Versi baru')} telah dirilis (Anda menggunakan ${limpio(d['actual'], 'versi lain')}), tanpa hash resmi: unduhan tidak dapat diverifikasi. Periksa di Layanan → Versi; pemasangan memerlukan konfirmasi Anda.`,
    }),
    'avisos.rama_nueva_sin_huella': (d) => ({
      titulo: `Versi utama baru untuk ${limpio(d['servicio'], 'sebuah layanan')}`,
      cuerpo: `${limpio(d['nueva'], 'Versi utama baru')} lebih baru dari yang Anda gunakan (${limpio(d['actual'], '?')}), tanpa hash resmi: unduhan tidak dapat diverifikasi. Periksa di Layanan → Versi; pemasangan memerlukan konfirmasi Anda.`,
    }),
    'avisos.rama_nueva': (d) => ({
      titulo: `Versi utama baru untuk ${limpio(d['servicio'], 'sebuah layanan')}`,
      cuerpo: `${limpio(d['nueva'], 'Versi utama baru')} lebih baru dari yang Anda gunakan (${limpio(d['actual'], '?')}). Dipasang secara terpisah tanpa menyentuh data Anda.`,
      accion: 'Perbarui',
    }),
    'doctor.hallazgos': (d) => ({
      titulo: 'Doctor menemukan kesalahan pada lingkungan',
      cuerpo: `Ada ${limpio(d['errores'], 'beberapa')} masalah yang dapat menghambat kerja lingkungan. Buka Doctor untuk melihat cara memperbaikinya.`,
    }),
    'avisos.proceso_sin_codigo': (d) => ({
      titulo: 'Proses telah selesai',
      cuerpo: `${limpio(d['nombre'], 'Sebuah proses')} selesai (kode keluar tidak diketahui). Tidak dapat ditentukan apakah berjalan dengan baik: periksa lognya.`,
    }),
    'avisos.credenciales_sin_proteccion': () => ({
      titulo: 'Kunci yang tersimpan tidak terlindungi',
      cuerpo:
        'WolfCore Dev tidak dapat membuat berkas kuncinya hanya dapat dibaca oleh pengguna Windows Anda. Data Anda aman, tetapi mohon periksa izin folder data.',
    }),
    'avisos.https_quitado': (d) => ({
      titulo: 'Situs tanpa HTTPS',
      cuerpo: `Tanpa HTTPS: ${limpio(d['fuente'], 'Beberapa situs')}. Port ${limpio(d['puerto'], '443')} dipakai oleh ${limpio(d['ocupadoPor'], 'program lain')}. Tutup program tersebut atau ubah port HTTPS di Pengaturan, dan HTTPS akan kembali pada penerapan berikutnya.`,
    }),
  },
  porTipo: {
    'servicio-caido': {
      titulo: 'Sebuah layanan berhenti',
      cuerpo: 'Buka Layanan untuk melihat detailnya.',
    },
    'puerto-ocupado': {
      titulo: 'Port sedang digunakan',
      cuerpo: 'Buka Layanan untuk melihat detailnya.',
    },
    'certificado-por-vencer': {
      titulo: 'Sertifikat segera kedaluwarsa',
      cuerpo: 'Detailnya ada di bagian terkait.',
    },
    'tunel-caido': {
      titulo: 'Terowongan terputus',
      cuerpo: 'Detailnya ada di bagian terkait.',
    },
    'proceso-error': {
      titulo: 'Proses berakhir dengan kesalahan',
      cuerpo: 'Detailnya ada di bagian terkait.',
    },
    'proceso-terminado': {
      titulo: 'Proses selesai',
      cuerpo: 'Detailnya ada di bagian terkait.',
    },
    'receta-terminada': {
      titulo: 'Resep selesai',
      cuerpo: 'Detailnya ada di bagian terkait.',
    },
    doctor: {
      titulo: 'Doctor menemukan masalah',
      cuerpo: 'Buka Doctor untuk melihat cara memperbaikinya.',
    },
    'contenedor-detenido': {
      titulo: 'Kontainer berhenti',
      cuerpo: 'Detailnya ada di bagian terkait.',
    },
    'salud-disco': {
      titulo: 'Kesehatan sebuah disk memburuk',
      cuerpo: 'Periksa kesehatan disk, lalu buat cadangan.',
    },
    'copia-seguridad': {
      titulo: 'Sebuah pencadangan gagal',
      cuerpo: 'Buka Pengaturan › Cadangan untuk melihat penyebabnya dan coba lagi.',
    },
    'version-nueva': {
      titulo: 'Tersedia versi baru',
      cuerpo: 'Anda dapat memperbarui dari bagian terkait.',
    },
    github: {
      titulo: 'Kabar terbaru di GitHub',
      cuerpo: 'Buka pemberitahuan untuk melihatnya di GitHub.',
    },
  },
};

const PL: Diccionario = {
  porCodigo: {
    ...avisosP11({
      titulo: 'Nowości z GitHuba w {nombre}',
      uno: 'Nowości w {repo}: 1 (zgłoszenia, pull requesty lub komentarze).',
      varios: 'Nowości w {repo}: {n} (zgłoszenia, pull requesty lub komentarze).',
    }),
    ...avisosP4({
      remotoTitulo: 'Nowe commity w {nombre}',
      remotoUno: 'Nowe commity w {rama}: 1.',
      remotoVarios: 'Nowe commity w {rama}: {n}.',
      versionTitulo: 'Dostępna jest wersja WolfCore Dev {version}',
      versionCuerpo: 'Można ją zainstalować w Ustawieniach › Aktualizacje.',
    }),
    ...avisosGithub([
      'Nowości w pull requeście',
      'Nowości w issue',
      'Nowy komentarz lub wzmianka',
      'Poproszono o Twoją recenzję pull requestu',
      'Nowości w dyskusji',
      'Nowości w commicie',
    ]),
    'avisos.copia_fallida': (d) => ({
      titulo:
        d['origen'] === 'programada'
          ? 'Zaplanowana kopia zapasowa nie powiodła się'
          : 'Kopia zapasowa nie powiodła się',
      cuerpo: 'Otwórz Ustawienia › Kopie zapasowe, aby zobaczyć przyczynę i spróbować ponownie.',
    }),
    'avisos.disco_salud': (d) => ({
      titulo: d['estado'] === 'critico' ? 'Dysk jest w stanie krytycznym' : 'Dysk wymaga uwagi',
      cuerpo: `${limpio(d['modelo'], 'Dysk')}: Proszę sprawdzić kondycję dysków i wykonać kopię zapasową.`,
    }),
    'avisos.disco_temperatura': (d) => ({
      titulo: 'Dysk jest bardzo gorący',
      cuerpo: `${limpio(d['modelo'], 'Dysk')}: ${limpio(d['temperatura'], '?')} °C (ostrzeżenie od ${limpio(d['limite'], '?')} °C). Sprawdź chłodzenie i Stan dysków; jeśli tak zostanie, zrób kopię zapasową.`,
    }),
    'avisos.servicio_caido': (d) => ({
      titulo: 'Usługa zatrzymała się z błędem',
      cuerpo: `${limpio(d['nombre'], 'Usługa')} przestała działać. Szczegóły w sekcji Usługi.`,
    }),
    'avisos.iniciar_todo_fallos': (d) => ({
      titulo: 'Nie udało się uruchomić wszystkich usług',
      cuerpo: `Nie uruchomiono: ${limpio(d['nombres'], 'niektórych usług')}. Szczegóły w sekcji Usługi.`,
    }),
    'avisos.workspace_fallos': (d) => ({
      titulo: 'Przestrzeń robocza nie mogła uruchomić wszystkich elementów',
      cuerpo: `${limpio(d['nombre'], 'Przestrzeń robocza')}: nie uruchomiono ${limpio(d['nombres'], 'niektórych elementów')}. Stan w sekcji Start.`,
    }),
    'avisos.workspace_fallos_detener': (d) => ({
      titulo: 'Przestrzeń robocza nie mogła zatrzymać wszystkich elementów',
      cuerpo: `${limpio(d['nombre'], 'Przestrzeń robocza')}: nie zatrzymano ${limpio(d['nombres'], 'niektórych elementów')}. Stan w sekcji Start.`,
    }),
    'avisos.tarea_fallo': (d) => ({
      titulo:
        d['motivo'] === 'tiempo'
          ? 'Zaplanowane zadanie trwało zbyt długo'
          : 'Zaplanowane zadanie zakończyło się niepowodzeniem',
      cuerpo: `${limpio(d['nombre'], 'Zadanie')} (${limpio(d['sitio'], 'projekt')}) ${d['motivo'] === 'tiempo' ? 'przekroczyło maksymalny czas wykonania i zostało zatrzymane' : 'zakończyło się błędem'}. Dziennik w projekcie.`,
    }),
    'avisos.tarea_bloqueada': (d) => ({
      titulo: 'Zaplanowane zadanie nie zostało wykonane',
      cuerpo: `${limpio(d['nombre'], 'Zadanie')} (${limpio(d['sitio'], 'projekt')}): ${
        {
          aislado: 'folder danych jest w trybie testowym i wykonywanie zadań nie jest dozwolone',
          no_confiado: 'projekt nie jest oznaczony jako zaufany',
          receta_cambio: 'przepis projektu zmienił się od czasu nadania zaufania',
          sin_confirmar: 'brakuje potwierdzenia polecenia',
          comando_invalido: 'polecenie nie jest dozwolone',
          cron_invalida: 'harmonogram jest nieprawidłowy',
          carpeta: 'folder projektu nie istnieje',
        }[String(d['motivo'])] ?? 'warunki nie zostały spełnione'
      }.`,
    }),
    'avisos.php_cambio_no_recuperado': (d) => ({
      titulo: 'Zmiana PHP została przerwana w połowie i nie udało się jej odzyskać',
      cuerpo: `PHP ${limpio(d['rama'], '?')}: przerwanej zmiany wersji nie dało się ani dokończyć, ani cofnąć. Proszę otworzyć Usługi i sprawdzić PHP: poprzednia wersja nadal jest przechowywana w folderze poprawek.`,
    }),
    'avisos.php_cambio_recuperado': (d) => ({
      titulo: 'Odzyskano przerwaną zmianę PHP',
      cuerpo:
        d['accion'] === 'terminado'
          ? `PHP ${limpio(d['rama'], '?')}: zmiana była już wykonana i została zachowana. Proszę otworzyć Usługi, aby sprawdzić, czy wszystko działa.`
          : `PHP ${limpio(d['rama'], '?')}: zmiana nie została ukończona i przywrócono poprzednią wersję. Proszę otworzyć Usługi, aby sprawdzić, czy wszystko działa.`,
    }),
    'avisos.puerto_cambiado': (d) => ({
      titulo: `${limpio(d['servicio'], '?')} użyje portu ${limpio(d['puerto'], '?')}`,
      cuerpo: `${limpio(d['programa'], 'inny program')} używa już portu ${limpio(d['anterior'], '?')}. Nic w nim nie zmieniono: ${limpio(d['servicio'], '?')} działa teraz na ${limpio(d['puerto'], '?')}, a nowe projekty przejmą go same.`,
    }),
    'avisos.puerto_ocupado': (d) => ({
      titulo: 'Port jest zajęty',
      cuerpo: `Port ${limpio(d['puerto'], '?')} jest używany przez ${limpio(d['nombre'], 'inny program')}: nie udało się uruchomić usługi.`,
    }),
    'avisos.proceso_error': (d) => ({
      titulo: 'Proces projektu zakończył się błędem',
      cuerpo: `${limpio(d['nombre'], 'Proces')} przestał działać. Szczegóły w jego dziennikach.`,
    }),
    'avisos.proceso_terminado': (d) => ({
      titulo: 'Proces zakończył działanie',
      cuerpo: `${limpio(d['nombre'], 'Proces')} zakończył się bez błędów.`,
    }),
    'avisos.proceso_fallo': (d) => ({
      titulo: 'Proces zakończył się niepowodzeniem',
      cuerpo: `${limpio(d['nombre'], 'Proces')} zakończył się błędem${d['codigoSalida'] !== undefined ? ` (kod ${limpio(d['codigoSalida'], '?')})` : ''}. Szczegóły w jego dziennikach.`,
    }),
    'avisos.receta_terminada': (d) => ({
      titulo: 'Przepis zakończony',
      cuerpo: `Przepis projektu ${limpio(d['sitio'], 'projekt')} zakończył się bez błędów.`,
    }),
    'avisos.receta_fallo': (d) => ({
      titulo: 'Przepis zakończył się niepowodzeniem',
      cuerpo: `Przepis projektu ${limpio(d['sitio'], 'projekt')} zatrzymał się z błędem. Szczegóły kroku w projekcie.`,
    }),
    'avisos.tunel_caido': (d) => ({
      titulo: 'Tunel został przerwany',
      cuerpo: `Tunel dla ${limpio(d['fuente'], 'projektu')} przestał działać.`,
    }),
    'avisos.contenedor_detenido': (d) => ({
      titulo: 'Kontener zatrzymał się',
      cuerpo: `${limpio(d['nombre'], 'Kontener')} (${limpio(d['motor'], 'Docker')}) zatrzymał się bez polecenia${d['codigoSalida'] !== undefined ? ` (kod ${limpio(d['codigoSalida'], '?')})` : ''}.`,
    }),
    'avisos.ca_por_vencer': (d) => ({
      titulo: 'Urząd certyfikacji (CA) wkrótce wygaśnie',
      cuerpo: `Wygaśnie za ${limpio(d['dias'], '?')} dni. Wygeneruj go ponownie i zaufaj mu jeszcze raz.`,
    }),
    'avisos.certificado_por_vencer': (d) => ({
      titulo: 'Certyfikat wkrótce wygaśnie',
      cuerpo: `Certyfikat dla ${limpio(d['fuente'], 'strony')} wygaśnie za ${limpio(d['dias'], '?')} dni.`,
    }),
    'avisos.certificado_vence_pronto': (d) => ({
      titulo: 'Certyfikat wygasa już wkrótce',
      cuerpo: `Certyfikat ${limpio(d['fuente'], 'witryny')} wygasa za ${limpio(d['dias'], '?')} dni: odnów go teraz.`,
    }),
    'avisos.certificado_vencido': (d) => ({
      titulo: 'Certyfikat wygasł',
      cuerpo: `Certyfikat dla ${limpio(d['fuente'], 'strony')} nie jest już ważny. Wygeneruj go ponownie.`,
    }),
    'avisos.php_sitio_fallo': (d) => ({
      titulo: 'Dedykowane PHP strony nie uruchomiło się',
      cuerpo: `PHP dla ${limpio(d['fuente'], 'strony')} nie uruchomiło się (port może być używany przez inny program). Szczegóły w sekcji PHP na karcie strony.`,
    }),
    'avisos.php_sitio_sin_puertos': (d) => ({
      titulo: 'Brak wolnych portów dla PHP strony',
      cuerpo: `${limpio(d['fuente'], 'Strona')} korzysta ze współdzielonego PHP tej wersji bez własnych ustawień: zabrakło wolnych portów dla dedykowanego PHP.`,
    }),
    'avisos.php_sitio_descartados': (d) => ({
      titulo: 'Odrzucono ustawienia PHP',
      cuerpo: `Niektóre ustawienia PHP dla ${limpio(d['fuente'], 'strony')} są nieprawidłowe i nie zostały zastosowane: ${limpio(d['claves'], 'sprawdź sekcję PHP')}.`,
    }),
    'avisos.lan_red_cambio': (d) => ({
      titulo: 'Zakończono udostępnianie w sieci lokalnej',
      cuerpo: `Sieć uległa zmianie: zakończono udostępnianie ${limpio(d['fuente'], 'strony')}.`,
    }),
    'avisos.vhost_reglas_descartadas': (d) => ({
      titulo: 'Odrzucono reguły Nginx',
      cuerpo: `Własne reguły dla ${limpio(d['fuente'], 'strony')} nie przechodzą już weryfikacji (zmienił się folder, domeny lub porty) i zostały pominięte w pliku vhost. Szczegóły w sekcji Nginx.`,
    }),
    'avisos.vhost_manual_descartado': (d) => ({
      titulo: 'Ręczny plik vhost nie jest używany',
      cuerpo: `Ręczny plik vhost dla ${limpio(d['fuente'], 'strony')} nie przechodzi już weryfikacji (zmienił się folder, domeny lub porty): używany jest wygenerowany plik vhost. Szczegóły w sekcji Nginx.`,
    }),
    'avisos.rustup_entrada_ajena': () => ({
      titulo: 'Program rustup był już zainstalowany w innym miejscu',
      cuerpo:
        'Zainstalowano Rust w folderze WolfCore Dev. System Windows zawierał już wpis deinstalacji rustup wskazujący na inną instalację — nie został on zmieniony.',
    }),
    'avisos.version_nueva': (d) => ({
      titulo: `Dostępna jest nowa wersja usługi ${limpio(d['servicio'], 'usługi')}`,
      cuerpo: `Opublikowano wersję ${limpio(d['nueva'], 'nową wersję')} (zainstalowana: ${limpio(d['actual'], 'inna')}). Aktualizacja w Usługi → Wersje; nic nie instaluje się automatycznie.`,
      accion: 'Aktualizuj',
    }),
    'avisos.version_nueva_sin_huella': (d) => ({
      titulo: `Dostępna jest nowa wersja usługi ${limpio(d['servicio'], 'usługi')}`,
      cuerpo: `Opublikowano wersję ${limpio(d['nueva'], 'nową wersję')} (zainstalowana: ${limpio(d['actual'], 'inna')}), bez opublikowanej sumy kontrolnej: nie można zweryfikować pobierania. Szczegóły w Usługi → Wersje; instalacja wymaga potwierdzenia.`,
    }),
    'avisos.rama_nueva_sin_huella': (d) => ({
      titulo: `Nowa główna wersja usługi ${limpio(d['servicio'], 'usługi')}`,
      cuerpo: `Wersja ${limpio(d['nueva'], 'nowa główna wersja')} jest nowsza od używanej (${limpio(d['actual'], '?')}), bez opublikowanej sumy kontrolnej: nie można zweryfikować pobierania. Szczegóły w Usługi → Wersje; instalacja wymaga potwierdzenia.`,
    }),
    'avisos.rama_nueva': (d) => ({
      titulo: `Nowa główna wersja usługi ${limpio(d['servicio'], 'usługi')}`,
      cuerpo: `Wersja ${limpio(d['nueva'], 'nowa główna wersja')} jest nowsza od używanej (${limpio(d['actual'], '?')}). Instaluje się osobno, bez naruszania danych.`,
      accion: 'Aktualizuj',
    }),
    'doctor.hallazgos': (d) => ({
      titulo: 'Doctor wykrył błędy w środowisku',
      cuerpo: `Problemy, które mogą uniemożliwić działanie środowiska: ${limpio(d['errores'], 'kilka')}. Sposoby naprawy w Doctor.`,
    }),
    'avisos.proceso_sin_codigo': (d) => ({
      titulo: 'Proces zakończył działanie',
      cuerpo: `${limpio(d['nombre'], 'Proces')} zakończył działanie (kod wyjścia nieznany). Nie udało się ustalić, czy poszło dobrze: sprawdź jego logi.`,
    }),
    'avisos.credenciales_sin_proteccion': () => ({
      titulo: 'Zapisane klucze nie były chronione',
      cuerpo:
        'WolfCore Dev nie mógł sprawić, aby plik z kluczami był czytelny tylko dla bieżącego użytkownika Windows. Dane są bezpieczne, ale należy sprawdzić uprawnienia folderu danych.',
    }),
    'avisos.https_quitado': (d) => ({
      titulo: 'Strony bez HTTPS',
      cuerpo: `Bez HTTPS: ${limpio(d['fuente'], 'Niektóre strony')}. Port ${limpio(d['puerto'], '443')} jest używany przez ${limpio(d['ocupadoPor'], 'inny program')}. Należy go zamknąć lub zmienić port HTTPS w Ustawieniach, a HTTPS wróci przy następnym zastosowaniu.`,
    }),
  },
  porTipo: {
    'servicio-caido': {
      titulo: 'Usługa zatrzymała się',
      cuerpo: 'Szczegóły w sekcji Usługi.',
    },
    'puerto-ocupado': {
      titulo: 'Port jest zajęty',
      cuerpo: 'Szczegóły w sekcji Usługi.',
    },
    'certificado-por-vencer': {
      titulo: 'Certyfikat wkrótce wygaśnie',
      cuerpo: 'Szczegóły znajdują się w odpowiedniej sekcji.',
    },
    'tunel-caido': {
      titulo: 'Tunel został przerwany',
      cuerpo: 'Szczegóły znajdują się w odpowiedniej sekcji.',
    },
    'proceso-error': {
      titulo: 'Proces zakończył się błędem',
      cuerpo: 'Szczegóły znajdują się w odpowiedniej sekcji.',
    },
    'proceso-terminado': {
      titulo: 'Proces zakończył działanie',
      cuerpo: 'Szczegóły znajdują się w odpowiedniej sekcji.',
    },
    'receta-terminada': {
      titulo: 'Przepis zakończony',
      cuerpo: 'Szczegóły znajdują się w odpowiedniej sekcji.',
    },
    doctor: {
      titulo: 'Doctor wykrył problemy',
      cuerpo: 'Sposoby naprawy w Doctor.',
    },
    'contenedor-detenido': {
      titulo: 'Kontener zatrzymał się',
      cuerpo: 'Szczegóły znajdują się w odpowiedniej sekcji.',
    },
    'salud-disco': {
      titulo: 'Kondycja dysku się pogorszyła',
      cuerpo: 'Proszę sprawdzić kondycję dysków i wykonać kopię zapasową.',
    },
    'copia-seguridad': {
      titulo: 'Kopia zapasowa nie powiodła się',
      cuerpo: 'Otwórz Ustawienia › Kopie zapasowe, aby zobaczyć przyczynę i spróbować ponownie.',
    },
    'version-nueva': {
      titulo: 'Dostępna jest nowa wersja',
      cuerpo: 'Aktualizację można wykonać w odpowiedniej sekcji.',
    },
    github: {
      titulo: 'Nowości w GitHub',
      cuerpo: 'Otwórz powiadomienie, aby zobaczyć je w GitHub.',
    },
  },
};

const NL: Diccionario = {
  porCodigo: {
    ...avisosP11({
      titulo: 'Nieuws op GitHub in {nombre}',
      uno: '1 nieuw item in {repo}: issues, pull requests of reacties.',
      varios: '{n} nieuwe items in {repo}: issues, pull requests of reacties.',
    }),
    ...avisosP4({
      remotoTitulo: 'Nieuwe commits in {nombre}',
      remotoUno: '1 nieuwe commit op {rama}.',
      remotoVarios: '{n} nieuwe commits op {rama}.',
      versionTitulo: 'WolfCore Dev {version} is beschikbaar',
      versionCuerpo: 'U kunt deze installeren via Instellingen › Updates.',
    }),
    ...avisosGithub([
      'Nieuws over een pull request',
      'Nieuws over een issue',
      'Nieuwe opmerking of vermelding',
      'Uw review wordt gevraagd voor een pull request',
      'Nieuws over een discussie',
      'Nieuws over een commit',
    ]),
    'avisos.copia_fallida': (d) => ({
      titulo:
        d['origen'] === 'programada' ? 'De geplande back-up is mislukt' : 'De back-up is mislukt',
      cuerpo: 'Open Instellingen › Back-ups om de oorzaak te zien en het opnieuw te proberen.',
    }),
    'avisos.disco_salud': (d) => ({
      titulo:
        d['estado'] === 'critico'
          ? 'Een schijf verkeert in een kritieke staat'
          : 'Een schijf heeft aandacht nodig',
      cuerpo: `${limpio(d['modelo'], 'Een schijf')}: Controleer de gezondheid van de schijven en maak een back-up.`,
    }),
    'avisos.disco_temperatura': (d) => ({
      titulo: 'Een schijf is erg heet',
      cuerpo: `${limpio(d['modelo'], 'Een schijf')}: ${limpio(d['temperatura'], '?')} °C (waarschuwing vanaf ${limpio(d['limite'], '?')} °C). Controleer de ventilatie en de schijfgezondheid; blijft het zo, maak dan een back-up.`,
    }),
    'avisos.servicio_caido': (d) => ({
      titulo: 'Een dienst is gestopt met een fout',
      cuerpo: `${limpio(d['nombre'], 'Een dienst')} werkt niet meer. Open Diensten voor meer details.`,
    }),
    'avisos.iniciar_todo_fallos': (d) => ({
      titulo: 'Alles starten kon niet alles opstarten',
      cuerpo: `Niet gestart: ${limpio(d['nombres'], 'een dienst')}. Open Diensten voor meer details.`,
    }),
    'avisos.workspace_fallos': (d) => ({
      titulo: 'Een workspace kon niet alles starten',
      cuerpo: `${limpio(d['nombre'], 'De workspace')}: ${limpio(d['nombres'], 'een onderdeel')} kon niet worden gestart. Open Start om te zien wat actief is.`,
    }),
    'avisos.workspace_fallos_detener': (d) => ({
      titulo: 'Een workspace kon niet alles stoppen',
      cuerpo: `${limpio(d['nombre'], 'De workspace')}: ${limpio(d['nombres'], 'een onderdeel')} kon niet worden gestopt. Open Start om te zien wat nog actief is.`,
    }),
    'avisos.tarea_fallo': (d) => ({
      titulo:
        d['motivo'] === 'tiempo'
          ? 'Een geplande taak duurde te lang'
          : 'Een geplande taak is mislukt',
      cuerpo: `${limpio(d['nombre'], 'Een taak')} (${limpio(d['sitio'], 'een project')}) ${d['motivo'] === 'tiempo' ? 'heeft de maximale tijd overschreden en is gestopt' : 'is gestopt met een fout'}. Open het project om het logboek te bekijken.`,
    }),
    'avisos.tarea_bloqueada': (d) => ({
      titulo: 'Een geplande taak is niet uitgevoerd',
      cuerpo: `${limpio(d['nombre'], 'Een taak')} (${limpio(d['sitio'], 'een project')}): ${
        {
          aislado: 'de gegevensmap is een testmap en het uitvoeren van taken is niet toegestaan',
          no_confiado: 'het project is niet als vertrouwd gemarkeerd',
          receta_cambio: 'het recept van het project is gewijzigd sinds u het vertrouwde',
          sin_confirmar: 'de opdracht moet nog worden bevestigd',
          comando_invalido: 'de opdracht is niet toegestaan',
          cron_invalida: 'het tijdschema is niet geldig',
          carpeta: 'de projectmap bestaat niet',
        }[String(d['motivo'])] ?? 'er wordt niet aan de voorwaarden voldaan'
      }.`,
    }),
    'avisos.php_cambio_no_recuperado': (d) => ({
      titulo: 'Een PHP-wijziging bleef half af en kon niet worden hersteld',
      cuerpo: `PHP ${limpio(d['rama'], '?')}: een onderbroken versiewijziging kon niet worden voltooid of ongedaan gemaakt. Open Services en controleer PHP: de vorige versie blijft bewaard in de patchmap.`,
    }),
    'avisos.php_cambio_recuperado': (d) => ({
      titulo: 'Een onderbroken PHP-wijziging is hersteld',
      cuerpo:
        d['accion'] === 'terminado'
          ? `PHP ${limpio(d['rama'], '?')}: de wijziging was al klaar en is behouden. Open Services om te controleren of alles werkt.`
          : `PHP ${limpio(d['rama'], '?')}: de wijziging was niet voltooid en de vorige versie is hersteld. Open Services om te controleren of alles werkt.`,
    }),
    'avisos.puerto_cambiado': (d) => ({
      titulo: `${limpio(d['servicio'], '?')} gebruikt poort ${limpio(d['puerto'], '?')}`,
      cuerpo: `${limpio(d['programa'], 'een ander programma')} gebruikt poort ${limpio(d['anterior'], '?')} al. Daar is niets aan veranderd: ${limpio(d['servicio'], '?')} gebruikt nu ${limpio(d['puerto'], '?')} en nieuwe projecten nemen dat vanzelf over.`,
    }),
    'avisos.puerto_ocupado': (d) => ({
      titulo: 'Poort in gebruik',
      cuerpo: `Poort ${limpio(d['puerto'], '?')} wordt gebruikt door ${limpio(d['nombre'], 'een ander programma')}: de dienst kon niet worden gestart.`,
    }),
    'avisos.proceso_error': (d) => ({
      titulo: 'Een projectproces is gestopt met een fout',
      cuerpo: `${limpio(d['nombre'], 'Een proces')} werkt niet meer. Controleer de logboeken.`,
    }),
    'avisos.proceso_terminado': (d) => ({
      titulo: 'Een proces is voltooid',
      cuerpo: `${limpio(d['nombre'], 'Een proces')} is zonder fouten voltooid.`,
    }),
    'avisos.proceso_fallo': (d) => ({
      titulo: 'Een proces is mislukt',
      cuerpo: `${limpio(d['nombre'], 'Een proces')} is gestopt met een fout${d['codigoSalida'] !== undefined ? ` (code ${limpio(d['codigoSalida'], '?')})` : ''}. Controleer de logboeken.`,
    }),
    'avisos.receta_terminada': (d) => ({
      titulo: 'Een recept is voltooid',
      cuerpo: `Het recept van ${limpio(d['sitio'], 'een project')} is zonder fouten voltooid.`,
    }),
    'avisos.receta_fallo': (d) => ({
      titulo: 'Een recept is mislukt',
      cuerpo: `Het recept van ${limpio(d['sitio'], 'een project')} is gestopt met een fout. Open het project om de stap te bekijken.`,
    }),
    'avisos.tunel_caido': (d) => ({
      titulo: 'Een tunnel is verbroken',
      cuerpo: `De tunnel van ${limpio(d['fuente'], 'een project')} werkt niet meer.`,
    }),
    'avisos.contenedor_detenido': (d) => ({
      titulo: 'Een container is gestopt',
      cuerpo: `${limpio(d['nombre'], 'Een container')} (${limpio(d['motor'], 'Docker')}) is onverwacht gestopt${d['codigoSalida'] !== undefined ? ` (code ${limpio(d['codigoSalida'], '?')})` : ''}.`,
    }),
    'avisos.ca_por_vencer': (d) => ({
      titulo: 'De certificeringsinstantie verloopt binnenkort',
      cuerpo: `Verloopt over ${limpio(d['dias'], '?')} dagen. Genereer deze opnieuw en vertrouw deze opnieuw.`,
    }),
    'avisos.certificado_por_vencer': (d) => ({
      titulo: 'Een certificaat verloopt binnenkort',
      cuerpo: `Het certificaat van ${limpio(d['fuente'], 'een site')} verloopt over ${limpio(d['dias'], '?')} dagen.`,
    }),
    'avisos.certificado_vence_pronto': (d) => ({
      titulo: 'Een certificaat verloopt zeer binnenkort',
      cuerpo: `Het certificaat van ${limpio(d['fuente'], 'een site')} verloopt over ${limpio(d['dias'], '?')} dagen: vernieuw het nu.`,
    }),
    'avisos.certificado_vencido': (d) => ({
      titulo: 'Een certificaat is verlopen',
      cuerpo: `Het certificaat van ${limpio(d['fuente'], 'een site')} is niet meer geldig. Genereer het opnieuw.`,
    }),
    'avisos.php_sitio_fallo': (d) => ({
      titulo: 'De eigen PHP van een site is niet gestart',
      cuerpo: `De PHP van ${limpio(d['fuente'], 'een site')} is niet gestart (mogelijk wordt de poort gebruikt door een ander programma). Controleer de sectie PHP op de bijbehorende kaart.`,
    }),
    'avisos.php_sitio_sin_puertos': (d) => ({
      titulo: 'Geen poorten beschikbaar voor de PHP van een site',
      cuerpo: `${limpio(d['fuente'], 'Een site')} gebruikt de gedeelde PHP van deze versie, zonder eigen instellingen: er zijn geen vrije poorten meer voor een eigen PHP.`,
    }),
    'avisos.php_sitio_descartados': (d) => ({
      titulo: 'PHP-instellingen genegeerd',
      cuerpo: `Enkele PHP-instellingen van ${limpio(d['fuente'], 'een site')} zijn ongeldig en niet toegepast: ${limpio(d['claves'], 'controleer de sectie PHP')}.`,
    }),
    'avisos.lan_red_cambio': (d) => ({
      titulo: 'Delen op het lokale netwerk is gestopt',
      cuerpo: `Het netwerk is gewijzigd: het delen van ${limpio(d['fuente'], 'een site')} is gestopt.`,
    }),
    'avisos.vhost_reglas_descartadas': (d) => ({
      titulo: 'Nginx-regels genegeerd',
      cuerpo: `De eigen regels van ${limpio(d['fuente'], 'een site')} komen niet meer door de controle (de map, domeinen of poorten zijn gewijzigd) en zijn uit het vhost weggelaten. Controleer ze in de sectie Nginx.`,
    }),
    'avisos.vhost_manual_descartado': (d) => ({
      titulo: 'Handmatig vhost niet in gebruik',
      cuerpo: `Het handmatig geschreven vhost van ${limpio(d['fuente'], 'een site')} komt niet meer door de controle (de map, domeinen of poorten zijn gewijzigd): het gegenereerde vhost wordt gebruikt. Controleer het in de sectie Nginx.`,
    }),
    'avisos.rustup_entrada_ajena': () => ({
      titulo: 'Rustup was al op een andere locatie geïnstalleerd',
      cuerpo:
        'De Rust-installatie van WolfCore Dev is in een eigen map geplaatst. Windows had al een verwijderingsvermelding voor rustup die naar een andere installatie verwijst: deze is ongemoeid gelaten.',
    }),
    'avisos.version_nueva': (d) => ({
      titulo: `Er is een nieuwe versie van ${limpio(d['servicio'], 'een dienst')}`,
      cuerpo: `${limpio(d['nueva'], 'Een nieuwe versie')} is nu beschikbaar (u gebruikt ${limpio(d['actual'], 'een andere')}). Open Diensten → Versies om bij te werken; niets wordt automatisch geïnstalleerd.`,
      accion: 'Bijwerken',
    }),
    'avisos.version_nueva_sin_huella': (d) => ({
      titulo: `Er is een nieuwe versie van ${limpio(d['servicio'], 'een dienst')}`,
      cuerpo: `${limpio(d['nueva'], 'Een nieuwe versie')} is nu beschikbaar (u gebruikt ${limpio(d['actual'], 'een andere')}), zonder gepubliceerde vingerafdruk: de download kan niet worden geverifieerd. Controleer dit in Diensten → Versies; voor installatie wordt om uw bevestiging gevraagd.`,
    }),
    'avisos.rama_nueva_sin_huella': (d) => ({
      titulo: `Nieuwe hoofdversie van ${limpio(d['servicio'], 'een dienst')}`,
      cuerpo: `${limpio(d['nueva'], 'Een nieuwe hoofdversie')} is nieuwer dan de versie die u gebruikt (${limpio(d['actual'], '?')}), zonder gepubliceerde vingerafdruk: de download kan niet worden geverifieerd. Controleer dit in Diensten → Versies; voor installatie wordt om uw bevestiging gevraagd.`,
    }),
    'avisos.rama_nueva': (d) => ({
      titulo: `Nieuwe hoofdversie van ${limpio(d['servicio'], 'een dienst')}`,
      cuerpo: `${limpio(d['nueva'], 'Een nieuwe hoofdversie')} is nieuwer dan de versie die u gebruikt (${limpio(d['actual'], '?')}). Deze wordt afzonderlijk geïnstalleerd, zonder uw gegevens aan te raken.`,
      accion: 'Bijwerken',
    }),
    'doctor.hallazgos': (d) => ({
      titulo: 'Doctor heeft fouten in de omgeving gevonden',
      cuerpo: esUno(d['errores'])
        ? 'Er is 1 probleem dat kan verhinderen dat de omgeving werkt. Open Doctor om te zien hoe u het kunt oplossen.'
        : `Er zijn ${limpio(d['errores'], 'meerdere')} problemen die kunnen verhinderen dat de omgeving werkt. Open Doctor om te zien hoe u deze kunt oplossen.`,
    }),
    'avisos.proceso_sin_codigo': (d) => ({
      titulo: 'Een proces is voltooid',
      cuerpo: `${limpio(d['nombre'], 'Een proces')} is voltooid (exitcode onbekend). Of het goed is gegaan, kon niet worden vastgesteld: controleer de logboeken.`,
    }),
    'avisos.credenciales_sin_proteccion': () => ({
      titulo: 'De opgeslagen sleutels waren niet beschermd',
      cuerpo:
        'WolfCore Dev kon het sleutelbestand niet alleen leesbaar maken voor uw Windows-gebruiker. Uw gegevens zijn veilig, maar controleer de rechten van de gegevensmap.',
    }),
    'avisos.https_quitado': (d) => ({
      titulo: 'Sites zonder HTTPS',
      cuerpo: `Zonder HTTPS: ${limpio(d['fuente'], 'Sommige sites')}. Poort ${limpio(d['puerto'], '443')} wordt gebruikt door ${limpio(d['ocupadoPor'], 'een ander programma')}. Sluit dat af of wijzig de HTTPS-poort bij Instellingen, en HTTPS keert terug bij de volgende toepassing.`,
    }),
  },
  porTipo: {
    'servicio-caido': {
      titulo: 'Een dienst is gestopt',
      cuerpo: 'Open Diensten voor meer details.',
    },
    'puerto-ocupado': {
      titulo: 'Poort in gebruik',
      cuerpo: 'Open Diensten voor meer details.',
    },
    'certificado-por-vencer': {
      titulo: 'Een certificaat verloopt binnenkort',
      cuerpo: 'De details staan in het bijbehorende onderdeel.',
    },
    'tunel-caido': {
      titulo: 'Een tunnel is verbroken',
      cuerpo: 'De details staan in het bijbehorende onderdeel.',
    },
    'proceso-error': {
      titulo: 'Een proces is gestopt met een fout',
      cuerpo: 'De details staan in het bijbehorende onderdeel.',
    },
    'proceso-terminado': {
      titulo: 'Een proces is voltooid',
      cuerpo: 'De details staan in het bijbehorende onderdeel.',
    },
    'receta-terminada': {
      titulo: 'Een recept is voltooid',
      cuerpo: 'De details staan in het bijbehorende onderdeel.',
    },
    doctor: {
      titulo: 'Doctor heeft problemen gevonden',
      cuerpo: 'Open Doctor om te zien hoe u deze kunt oplossen.',
    },
    'contenedor-detenido': {
      titulo: 'Een container is gestopt',
      cuerpo: 'De details staan in het bijbehorende onderdeel.',
    },
    'salud-disco': {
      titulo: 'De gezondheid van een schijf is verslechterd',
      cuerpo: 'Controleer de gezondheid van de schijven en maak een back-up.',
    },
    'copia-seguridad': {
      titulo: 'Een back-up is mislukt',
      cuerpo: 'Open Instellingen › Back-ups om de oorzaak te zien en het opnieuw te proberen.',
    },
    'version-nueva': {
      titulo: 'Er is een nieuwe versie',
      cuerpo: 'U kunt bijwerken via het bijbehorende onderdeel.',
    },
    github: {
      titulo: 'Nieuws op GitHub',
      cuerpo: 'Open de melding om deze op GitHub te zien.',
    },
  },
};

const UK: Diccionario = {
  porCodigo: {
    ...avisosP11({
      titulo: 'Нове на GitHub у {nombre}',
      uno: 'Нове в {repo}: 1 (issues, pull requests або коментарі).',
      varios: 'Нове в {repo}: {n} (issues, pull requests або коментарі).',
    }),
    ...avisosP4({
      remotoTitulo: 'Нові коміти в {nombre}',
      remotoUno: 'Нових комітів у {rama}: 1.',
      remotoVarios: 'Нових комітів у {rama}: {n}.',
      versionTitulo: 'Доступна версія WolfCore Dev {version}',
      versionCuerpo: 'Її можна встановити в розділі «Налаштування › Оновлення».',
    }),
    ...avisosGithub([
      'Новини щодо pull request',
      'Новини щодо issue',
      'Новий коментар або згадка',
      'Вас просять переглянути pull request',
      'Новини щодо обговорення',
      'Новини щодо коміту',
    ]),
    'avisos.copia_fallida': (d) => ({
      titulo:
        d['origen'] === 'programada'
          ? 'Планову резервну копію не створено'
          : 'Резервну копію не створено',
      cuerpo: 'Відкрийте «Налаштування › Резервні копії», щоб побачити причину й повторити.',
    }),
    'avisos.disco_salud': (d) => ({
      titulo: d['estado'] === 'critico' ? 'Диск у критичному стані' : 'Диск потребує уваги',
      cuerpo: `${limpio(d['modelo'], 'Диск')}: Перевірте стан дисків і зробіть резервну копію.`,
    }),
    'avisos.disco_temperatura': (d) => ({
      titulo: 'Диск дуже нагрівся',
      cuerpo: `${limpio(d['modelo'], 'Диск')}: ${limpio(d['temperatura'], '?')} °C (попередження з ${limpio(d['limite'], '?')} °C). Перевірте охолодження й «Стан дисків»; якщо так і залишиться, зробіть резервну копію.`,
    }),
    'avisos.servicio_caido': (d) => ({
      titulo: 'Служба зупинилася з помилкою',
      cuerpo: `${limpio(d['nombre'], 'Служба')}: роботу припинено. Відкрийте «Служби», щоб переглянути подробиці.`,
    }),
    'avisos.iniciar_todo_fallos': (d) => ({
      titulo: 'Не вдалося запустити всі служби',
      cuerpo: `Не вдалося запустити: ${limpio(d['nombres'], 'деяку службу')}. Відкрийте «Служби», щоб переглянути подробиці.`,
    }),
    'avisos.workspace_fallos': (d) => ({
      titulo: 'Робочий простір не зміг запустити все',
      cuerpo: `${limpio(d['nombre'], 'Робочий простір')}: не вдалося запустити ${limpio(d['nombres'], 'деякий елемент')}. Відкрийте «Головна», щоб побачити, що запущено.`,
    }),
    'avisos.workspace_fallos_detener': (d) => ({
      titulo: 'Робочий простір не зміг зупинити все',
      cuerpo: `${limpio(d['nombre'], 'Робочий простір')}: не вдалося зупинити ${limpio(d['nombres'], 'деякий елемент')}. Відкрийте «Головна», щоб побачити, що досі запущено.`,
    }),
    'avisos.tarea_fallo': (d) => ({
      titulo:
        d['motivo'] === 'tiempo'
          ? 'Заплановане завдання виконувалося занадто довго'
          : 'Заплановане завдання завершилося з помилкою',
      cuerpo: `${limpio(d['nombre'], 'Завдання')} (${limpio(d['sitio'], 'проєкт')}): ${d['motivo'] === 'tiempo' ? 'перевищено максимальний час виконання, завдання зупинено' : 'завершено з помилкою'}. Відкрийте проєкт, щоб переглянути журнал.`,
    }),
    'avisos.tarea_bloqueada': (d) => ({
      titulo: 'Заплановане завдання не виконалося',
      cuerpo: `${limpio(d['nombre'], 'Завдання')} (${limpio(d['sitio'], 'проєкт')}): ${
        {
          aislado: 'папка даних є тестовою, тому виконання завдань заборонено',
          no_confiado: 'проєкт не позначено як довірений',
          receta_cambio: 'рецепт проєкту змінився відтоді, як ви йому довірили',
          sin_confirmar: 'команду ще не підтверджено',
          comando_invalido: 'команду заборонено',
          cron_invalida: 'розклад недійсний',
          carpeta: 'папка проєкту не існує',
        }[String(d['motivo'])] ?? 'умови не виконано'
      }.`,
    }),
    'avisos.php_cambio_no_recuperado': (d) => ({
      titulo: 'Зміна PHP залишилася незавершеною й не була відновлена',
      cuerpo: `PHP ${limpio(d['rama'], '?')}: перервану зміну версії не вдалося ні завершити, ні скасувати. Відкрийте «Служби» й перевірте PHP: попередня версія збережена в папці виправлень.`,
    }),
    'avisos.php_cambio_recuperado': (d) => ({
      titulo: 'Відновлено перервану зміну PHP',
      cuerpo:
        d['accion'] === 'terminado'
          ? `PHP ${limpio(d['rama'], '?')}: зміну вже було виконано, і її збережено. Відкрийте «Служби», щоб переконатися, що все працює.`
          : `PHP ${limpio(d['rama'], '?')}: зміну не було завершено, і повернуто попередню версію. Відкрийте «Служби», щоб переконатися, що все працює.`,
    }),
    'avisos.puerto_cambiado': (d) => ({
      titulo: `${limpio(d['servicio'], '?')} використовуватиме порт ${limpio(d['puerto'], '?')}`,
      cuerpo: `${limpio(d['programa'], 'інша програма')} уже використовує порт ${limpio(d['anterior'], '?')}. Його не змінювали: ${limpio(d['servicio'], '?')} тепер на порту ${limpio(d['puerto'], '?')}, нові проєкти підхоплять його самі.`,
    }),
    'avisos.puerto_ocupado': (d) => ({
      titulo: 'Порт зайнято',
      cuerpo: `Порт ${limpio(d['puerto'], '?')} використовує ${limpio(d['nombre'], 'інша програма')}: не вдалося запустити службу.`,
    }),
    'avisos.proceso_error': (d) => ({
      titulo: 'Процес проєкту завершився з помилкою',
      cuerpo: `${limpio(d['nombre'], 'Процес')}: роботу припинено. Перевірте його журнали.`,
    }),
    'avisos.proceso_terminado': (d) => ({
      titulo: 'Процес завершився',
      cuerpo: `${limpio(d['nombre'], 'Процес')}: завершено без помилок.`,
    }),
    'avisos.proceso_fallo': (d) => ({
      titulo: 'Процес завершився з помилкою',
      cuerpo: `${limpio(d['nombre'], 'Процес')}: завершено з помилкою${d['codigoSalida'] !== undefined ? ` (код ${limpio(d['codigoSalida'], '?')})` : ''}. Перевірте його журнали.`,
    }),
    'avisos.receta_terminada': (d) => ({
      titulo: 'Рецепт виконано',
      cuerpo: `Рецепт для ${limpio(d['sitio'], 'проєкту')} завершився без помилок.`,
    }),
    'avisos.receta_fallo': (d) => ({
      titulo: 'Помилка виконання рецепта',
      cuerpo: `Рецепт для ${limpio(d['sitio'], 'проєкту')} зупинився з помилкою. Відкрийте проєкт, щоб переглянути крок.`,
    }),
    'avisos.tunel_caido': (d) => ({
      titulo: 'Тунель перестав працювати',
      cuerpo: `Тунель для ${limpio(d['fuente'], 'проєкту')} припинив роботу.`,
    }),
    'avisos.contenedor_detenido': (d) => ({
      titulo: 'Контейнер зупинився',
      cuerpo: `${limpio(d['nombre'], 'Контейнер')} (${limpio(d['motor'], 'Docker')}) зупинився без вашого запиту${d['codigoSalida'] !== undefined ? ` (код ${limpio(d['codigoSalida'], '?')})` : ''}.`,
    }),
    'avisos.ca_por_vencer': (d) => ({
      titulo: 'Термін дії центру сертифікації скоро спливає',
      cuerpo: `Термін дії спливає через ${limpio(d['dias'], '?')} дн. Перегенеруйте його та додайте до довірених знову.`,
    }),
    'avisos.certificado_por_vencer': (d) => ({
      titulo: 'Термін дії сертифіката скоро спливає',
      cuerpo: `Термін дії сертифіката для ${limpio(d['fuente'], 'сайту')} спливає через ${limpio(d['dias'], '?')} дн.`,
    }),
    'avisos.certificado_vence_pronto': (d) => ({
      titulo: 'Сертифікат спливає дуже скоро',
      cuerpo: `Сертифікат ${limpio(d['fuente'], 'сайту')} спливає через ${limpio(d['dias'], '?')} дн.: оновіть його зараз.`,
    }),
    'avisos.certificado_vencido': (d) => ({
      titulo: 'Термін дії сертифіката сплив',
      cuerpo: `Сертифікат для ${limpio(d['fuente'], 'сайту')} більше не дійсний. Перегенеруйте його.`,
    }),
    'avisos.php_sitio_fallo': (d) => ({
      titulo: 'Власний PHP сайту не запустився',
      cuerpo: `PHP для ${limpio(d['fuente'], 'сайту')} не запустився (можливо, його порт зайнятий іншою програмою). Перевірте розділ PHP у його картці.`,
    }),
    'avisos.php_sitio_sin_puertos': (d) => ({
      titulo: 'Немає вільних портів для PHP сайту',
      cuerpo: `${limpio(d['fuente'], 'Сайт')} використовує спільний PHP своєї версії без власних налаштувань: не залишилося вільних портів для окремого PHP.`,
    }),
    'avisos.php_sitio_descartados': (d) => ({
      titulo: 'Налаштування PHP відхилено',
      cuerpo: `Деякі налаштування PHP для ${limpio(d['fuente'], 'сайту')} недійсні та не були застосовані: ${limpio(d['claves'], 'перевірте розділ PHP')}.`,
    }),
    'avisos.lan_red_cambio': (d) => ({
      titulo: 'Спільний доступ у локальній мережі припинено',
      cuerpo: `Мережа змінилася: спільний доступ до ${limpio(d['fuente'], 'сайту')} припинено.`,
    }),
    'avisos.vhost_reglas_descartadas': (d) => ({
      titulo: 'Правила Nginx відхилено',
      cuerpo: `Власні правила для ${limpio(d['fuente'], 'сайту')} більше не проходять перевірку (змінилися папка, домени або порти) і були виключені з його vhost. Перевірте їх у розділі Nginx.`,
    }),
    'avisos.vhost_manual_descartado': (d) => ({
      titulo: 'Вручну написаний vhost не використовується',
      cuerpo: `Вручну написаний vhost для ${limpio(d['fuente'], 'сайту')} більше не проходить перевірку (змінилися папка, домени або порти): використовується згенерований. Перевірте його у розділі Nginx.`,
    }),
    'avisos.rustup_entrada_ajena': () => ({
      titulo: 'Rustup уже було встановлено в іншому місці',
      cuerpo:
        'Rust від WolfCore Dev встановлено у власну папку. У Windows уже був запис видалення для rustup, який вказує на іншу інсталяцію: його не змінювали.',
    }),
    'avisos.version_nueva': (d) => ({
      titulo: `Доступна нова версія ${limpio(d['servicio'], 'служби')}`,
      cuerpo: `${limpio(d['nueva'], 'Нова версія')} уже опублікована (у вас ${limpio(d['actual'], 'інша')}). Відкрийте «Служби → Версії», щоб оновити; нічого не встановлюється автоматично.`,
      accion: 'Оновити',
    }),
    'avisos.version_nueva_sin_huella': (d) => ({
      titulo: `Доступна нова версія ${limpio(d['servicio'], 'служби')}`,
      cuerpo: `${limpio(d['nueva'], 'Нова версія')} уже опублікована (у вас ${limpio(d['actual'], 'інша')}), але без опублікованого відбитка: завантаження неможливо перевірити. Перегляньте її в «Служби → Версії»; встановлення потребуватиме вашого підтвердження.`,
    }),
    'avisos.rama_nueva_sin_huella': (d) => ({
      titulo: `Нова основна версія ${limpio(d['servicio'], 'служби')}`,
      cuerpo: `${limpio(d['nueva'], 'Нова основна версія')} новіша за ту, яку ви використовуєте (${limpio(d['actual'], '?')}), але без опублікованого відбитка: завантаження неможливо перевірити. Перегляньте її в «Служби → Версії»; встановлення потребуватиме вашого підтвердження.`,
    }),
    'avisos.rama_nueva': (d) => ({
      titulo: `Нова основна версія ${limpio(d['servicio'], 'служби')}`,
      cuerpo: `${limpio(d['nueva'], 'Нова основна версія')} новіша за ту, яку ви використовуєте (${limpio(d['actual'], '?')}). Встановлюється окремо, не зачіпаючи ваші дані.`,
      accion: 'Оновити',
    }),
    'doctor.hallazgos': (d) => ({
      titulo: 'Doctor виявив помилки в середовищі',
      cuerpo: `Виявлено проблем: ${limpio(d['errores'], 'кілька')}, які можуть завадити роботі середовища. Відкрийте Doctor, щоб дізнатися, як їх виправити.`,
    }),
    'avisos.proceso_sin_codigo': (d) => ({
      titulo: 'Процес завершився',
      cuerpo: `${limpio(d['nombre'], 'Процес')}: завершено (код виходу невідомий). Визначити, чи все минуло успішно, не вдалося: перевірте його журнали.`,
    }),
    'avisos.credenciales_sin_proteccion': () => ({
      titulo: 'Збережені ключі не були захищені',
      cuerpo:
        'WolfCore Dev не вдалося зробити файл ключів доступним для читання лише вашому користувачу Windows. Ваші дані в безпеці, але перевірте, будь ласка, права доступу до папки даних.',
    }),
    'avisos.https_quitado': (d) => ({
      titulo: 'Сайти без HTTPS',
      cuerpo: `Без HTTPS: ${limpio(d['fuente'], 'Деякі сайти')}. Порт ${limpio(d['puerto'], '443')} використовує ${limpio(d['ocupadoPor'], 'інша програма')}. Закрийте цю програму або змініть порт HTTPS у налаштуваннях, і HTTPS повернеться під час наступного застосування.`,
    }),
  },
  porTipo: {
    'servicio-caido': {
      titulo: 'Служба зупинилася',
      cuerpo: 'Відкрийте «Служби», щоб переглянути подробиці.',
    },
    'puerto-ocupado': {
      titulo: 'Порт зайнято',
      cuerpo: 'Відкрийте «Служби», щоб переглянути подробиці.',
    },
    'certificado-por-vencer': {
      titulo: 'Термін дії сертифіката скоро спливає',
      cuerpo: 'Подробиці — у відповідному розділі.',
    },
    'tunel-caido': {
      titulo: 'Тунель перестав працювати',
      cuerpo: 'Подробиці — у відповідному розділі.',
    },
    'proceso-error': {
      titulo: 'Процес завершився з помилкою',
      cuerpo: 'Подробиці — у відповідному розділі.',
    },
    'proceso-terminado': {
      titulo: 'Процес завершився',
      cuerpo: 'Подробиці — у відповідному розділі.',
    },
    'receta-terminada': {
      titulo: 'Рецепт виконано',
      cuerpo: 'Подробиці — у відповідному розділі.',
    },
    doctor: {
      titulo: 'Doctor виявив проблеми',
      cuerpo: 'Відкрийте Doctor, щоб дізнатися, як їх виправити.',
    },
    'contenedor-detenido': {
      titulo: 'Контейнер зупинився',
      cuerpo: 'Подробиці — у відповідному розділі.',
    },
    'salud-disco': {
      titulo: 'Стан диска погіршився',
      cuerpo: 'Перевірте стан дисків і зробіть резервну копію.',
    },
    'copia-seguridad': {
      titulo: 'Резервну копію не створено',
      cuerpo: 'Відкрийте «Налаштування › Резервні копії», щоб побачити причину й повторити.',
    },
    'version-nueva': {
      titulo: 'Доступна нова версія',
      cuerpo: 'Оновити можна у відповідному розділі.',
    },
    github: {
      titulo: 'Новини на GitHub',
      cuerpo: 'Відкрийте сповіщення, щоб побачити його на GitHub.',
    },
  },
};

const DICCIONARIOS = {
  es: ES,
  en: EN,
  pt: PT,
  fr: FR,
  de: DE,
  it: IT,
  ru: RU,
  zh: ZH,
  ja: JA,
  ko: KO,
  hi: HI,
  tr: TR,
  id: ID,
  pl: PL,
  nl: NL,
  uk: UK,
  vi: { porCodigo: {}, porTipo: AVISOS_POR_TIPO_NUEVOS.vi },
  th: { porCodigo: {}, porTipo: AVISOS_POR_TIPO_NUEVOS.th },
  sv: { porCodigo: {}, porTipo: AVISOS_POR_TIPO_NUEVOS.sv },
  cs: { porCodigo: {}, porTipo: AVISOS_POR_TIPO_NUEVOS.cs },
  ro: { porCodigo: {}, porTipo: AVISOS_POR_TIPO_NUEVOS.ro },
  el: { porCodigo: {}, porTipo: AVISOS_POR_TIPO_NUEVOS.el },
} satisfies Record<IdiomaUi, Diccionario>;

export const CODIGOS_AVISO = Object.keys(ES.porCodigo);

/** Códigos con texto propio en cada idioma (una prueba exige que sean los mismos). */
export const CODIGOS_AVISO_POR_IDIOMA: Record<IdiomaUi, string[]> = {
  es: Object.keys(ES.porCodigo),
  en: Object.keys(EN.porCodigo),
  pt: Object.keys(PT.porCodigo),
  fr: Object.keys(FR.porCodigo),
  de: Object.keys(DE.porCodigo),
  it: Object.keys(IT.porCodigo),
  ru: Object.keys(RU.porCodigo),
  zh: Object.keys(ZH.porCodigo),
  ja: Object.keys(JA.porCodigo),
  ko: Object.keys(KO.porCodigo),
  hi: Object.keys(HI.porCodigo),
  tr: Object.keys(TR.porCodigo),
  id: Object.keys(ID.porCodigo),
  pl: Object.keys(PL.porCodigo),
  nl: Object.keys(NL.porCodigo),
  uk: Object.keys(UK.porCodigo),
  vi: [],
  th: [],
  sv: [],
  cs: [],
  ro: [],
  el: [],
};

export function textoAviso(
  idioma: IdiomaUi | null,
  a: Pick<Aviso, 'tipo' | 'codigo' | 'datos'>,
): TextoAviso {
  const dic: Diccionario = DICCIONARIOS[idioma ?? 'es'];
  // Avisos de los refuerzos de seguridad: tabla propia en los 16 idiomas (en inglés en los demás).
  const propio = (AVISOS_P11C[idioma ?? 'es'] ?? AVISOS_P11C['en'])?.[a.codigo];
  if (propio) {
    // Copia incompleta: el motivo de lo primero que faltó, con el consejo para resolverlo.
    const motivos = MOTIVOS_FALTANTE_P11C[idioma ?? 'es'] ?? MOTIVOS_FALTANTE_P11C['en'];
    const motivo = (motivos?.[String(a.datos['motivo'] ?? '')] ?? '').replace(
      '{nombre}',
      limpio(a.datos['primero'], ''),
    );
    return {
      ...propio,
      cuerpo: propio.cuerpo
        .replace('{n}', limpio(a.datos['n'], '?'))
        .replace('{lista}', limpio(a.datos['lista'], '—'))
        .replace('{motivo}', motivo)
        // Con función: el carácter puede ser `$`, que en un reemplazo de texto es especial.
        .replace('{caracter}', () => limpio(a.datos['caracter'], '?'))
        .trim(),
    };
  }
  // Un aviso sin texto en ese idioma sale en inglés (los idiomas que no son es, en, pt ni fr pueden ir incompletos).
  const plantilla = dic.porCodigo[a.codigo] ?? EN.porCodigo[a.codigo];
  if (plantilla) return plantilla(a.datos);
  return dic.porTipo[a.tipo] ?? { titulo: 'WolfCore Dev', cuerpo: '' };
}
