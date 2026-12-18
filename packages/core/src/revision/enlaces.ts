/** Qué enlaces se siguen, cuáles solo se comprueban y cuáles no se tocan. Sin E/S. */

/**
 * Palabras de un enlace que podría CAMBIAR algo con solo abrirlo (muchos proyectos que empiezan
 * borran o cierran sesión con un enlace normal). Se comparan con los trozos de la ruta y la
 * consulta, nunca con parte de una palabra: `/importante` no es `import`.
 */
const PALABRAS_QUE_CAMBIAN = new Set(
  `logout signout logoff salir desconectar desconectarse
  delete destroy remove trash erase drop purge truncate wipe eliminar borrar suprimir quitar vaciar anular
  cancel cancelar reset restablecer reiniciar restart clear flush limpiar
  toggle activar desactivar activate deactivate enable disable habilitar deshabilitar
  approve reject aprobar rechazar accept decline confirm confirmar
  pay pagar cobrar refund reembolsar send enviar reenviar resend publish publicar unpublish
  unsubscribe subscribe like vote votar
  import importar restore restaurar backup respaldar migrate sync sincronizar run ejecutar generar generate
  update actualizar store guardar save duplicate duplicar clone clonar mark marcar
  excluir apagar sair supprimer deconnexion annuler loschen abmelden elimina esci`.split(/\s+/),
);

/** Archivos que se descargan o se ven solos: se comprueba que existan, sin abrirlos. */
const ARCHIVO =
  /\.(pdf|zip|rar|7z|gz|tar|docx?|xlsx?|pptx?|csv|txt|xml|json|rss|ics|png|jpe?g|gif|webp|svg|ico|bmp|mp[34]|webm|ogg|wav|mov|avi|apk|exe|msi|dmg|sql)$/i;

function trozos(u: URL): string[] {
  let t = `${u.pathname} ${u.search}`;
  try {
    t = decodeURIComponent(t);
  } catch {
    // Una ruta mal codificada se mira tal cual.
  }
  return t
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter(Boolean);
}

/** ¿Abrir este enlace podría borrar, enviar o cerrar algo? */
export function puedeCambiarAlgo(url: string): boolean {
  const t = trozos(new URL(url));
  if (t.some((x) => PALABRAS_QUE_CAMBIAN.has(x))) return true;
  // «log-out», «sign_out», «cerrar-sesion».
  const junto = ` ${t.join(' ')} `;
  return /\s(log (out|off)|sign out|cerrar sesion|fazer logout|se deconnecter)\s/.test(junto);
}

export const esArchivo = (url: string): boolean => ARCHIVO.test(new URL(url).pathname);

/**
 * La misma página escrita de dos formas es una sola: sin ancla (salvo `#/ruta` y `#!/ruta`, que en
 * algunas aplicaciones ES la página) y sin la barra final.
 */
export function normalizar(href: string, base: string): string | null {
  let u: URL;
  try {
    u = new URL(href, base);
  } catch {
    return null;
  }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
  if (u.username || u.password) return null;
  if (!/^#!?\//.test(u.hash)) u.hash = '';
  if (u.pathname.length > 1) u.pathname = u.pathname.replace(/\/+$/, '') || '/';
  return u.href.length > 2000 ? null : u.href;
}

/**
 * Forma de la página: `/productos/15` y `/productos/16` son la misma pantalla con otros datos. Se
 * visitan unas pocas de cada forma, para que un catálogo no se lleve toda la revisión.
 */
export function formaDe(url: string): string {
  const u = new URL(url);
  const ruta = u.pathname
    .split('/')
    .map((t) =>
      /^\d+$/.test(t) || /^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(t) || /\d{4,}/.test(t) ? '#' : t,
    )
    .join('/');
  return `${ruta}?${[...new Set(u.searchParams.keys())].sort().join('&')}${u.hash.replace(/\d+/g, '#')}`;
}

/** Lo que ve la persona: la ruta dentro del proyecto o, si es de otro sitio, la dirección entera. */
export function rutaVisible(url: string, origen: string): string {
  try {
    const u = new URL(url);
    let r = u.origin === origen ? `${u.pathname}${u.search}${u.hash}` : u.href;
    try {
      r = decodeURI(r);
    } catch {
      // Se queda como estaba.
    }
    return r;
  } catch {
    return url;
  }
}
