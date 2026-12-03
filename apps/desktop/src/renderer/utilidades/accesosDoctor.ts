import type { RouteLocationRaw } from 'vue-router';
import type { Hallazgo } from '../../shared/api';
import { textos, type Textos } from '../i18n';
import { destinoServicio, destinoSitio, rutaConFoco } from './foco';
import { nombreVisibleDeId } from './nombreServicio';

/**
 * Accesos de cada hallazgo del Doctor: lo que lleva a ver o arreglar el problema en la pantalla,
 * la herramienta o el ajuste EXACTOS donde WolfCore Dev ya muestra esa información. Solo enlazan lo
 * que existe (ninguno repara nada por sí mismo: las reparaciones siguen en «Corregir», con su
 * diálogo de confirmación). Un hallazgo sin lugar propio en la aplicación (el antivirus, Visual C++,
 * el enlazador de C++…) no tiene accesos: se explica y, si hace falta, trae el comando.
 */
export type DestinoAcceso =
  /** Una herramienta de Herramientas (id de `textos.herramientas.lista`). */
  | { tipo: 'herramienta'; herramienta: string }
  /** Una pantalla (con su `?foco=` si apunta a una tarjeta). */
  | { tipo: 'ruta'; ruta: RouteLocationRaw }
  /** Otra sección de la propia pantalla del Doctor (la «Confianza de la CA»). */
  | { tipo: 'ancla'; ancla: 'confianza' };

export interface AccesoDoctor {
  /** Estable (para `data-acceso` y las pruebas): `<tipo>:<destino>`. */
  id: string;
  /** «Herramientas › Salud de discos», «Servicios › Nginx»… (sin «Ir a»). */
  ruta: string;
  destino: DestinoAcceso;
}

const SEP = ' › ';

/** Identificador del servicio de un hallazgo de puertos o de servicios (`servicios:<id>`). */
function servicioDe(h: Hallazgo): string | null {
  const dato = h.datos?.['servicio'];
  // El dato `servicio` de un hallazgo de puertos es el id propio; el de uno de servicios, el nombre.
  if (h.revision === 'servicios') return /^[^:]+:(.+)$/.exec(h.id)?.[1] ?? null;
  return typeof dato === 'string' && dato !== '' ? dato : null;
}

/** Accesos del hallazgo, en el orden en que se muestran (el más directo primero). */
export function accesosDe(h: Hallazgo, t: Textos = textos): AccesoDoctor[] {
  const nav = t.nav;
  const herr = (id: string): AccesoDoctor => {
    const lista = t.herramientas.lista as Record<string, { nombre: string }>;
    return {
      id: `herramienta:${id}`,
      ruta: `${nav.herramientas}${SEP}${lista[id]?.nombre ?? id}`,
      destino: { tipo: 'herramienta', herramienta: id },
    };
  };
  const servicio = (id: string): AccesoDoctor => ({
    id: `servicio:${id}`,
    ruta: `${nav.servicios}${SEP}${nombreVisibleDeId(id)}`,
    destino: { tipo: 'ruta', ruta: destinoServicio(id) },
  });
  const proyecto = (id: string): AccesoDoctor => ({
    id: `proyecto:${id}`,
    ruta: nav.proyectos,
    destino: { tipo: 'ruta', ruta: destinoSitio(id) },
  });
  const ajustesHttps: AccesoDoctor = {
    id: 'ajustes:https',
    ruta: `${nav.ajustes}${SEP}${t.ajustes.https.titulo}`,
    destino: { tipo: 'ruta', ruta: rutaConFoco('ajustes', 'https') },
  };
  const clave = /^[^:]+:(.+)$/.exec(h.id)?.[1] ?? '';
  const res: AccesoDoctor[] = [];
  switch (h.revision) {
    case 'puertos':
    case 'rangos-reservados': {
      res.push(herr('puertos'));
      const s = servicioDe(h);
      if (s) res.push(servicio(s));
      break;
    }
    case 'servicios':
      if (clave) res.push(servicio(clave));
      break;
    case 'ca':
      res.push(ajustesHttps);
      break;
    case 'certificados':
      if (clave) res.push(proyecto(clave));
      res.push(ajustesHttps);
      break;
    case 'confianza':
      res.push({
        id: 'ancla:confianza',
        ruta: t.doctor.confianza.titulo,
        destino: { tipo: 'ancla', ancla: 'confianza' },
      });
      res.push(ajustesHttps);
      break;
    case 'hosts':
      // Los dominios de los proyectos se registran (y su estado se ve) en Proyectos.
      res.push({
        id: 'ruta:proyectos',
        ruta: nav.proyectos,
        destino: { tipo: 'ruta', ruta: { name: 'proyectos' } },
      });
      break;
    case 'path':
      res.push(herr('entorno'));
      break;
    case 'discos':
      res.push(herr('saludDiscos'));
      res.push(herr('usoDisco'));
      break;
    case 'firewall':
      // Las reglas acotadas son las de compartir un sitio; las demás son de los servicios.
      if (h.id === 'firewall:reglas-acotadas') res.push(herr('compartir'));
      else if (h.id === 'firewall:reglas-entrada') {
        res.push({
          id: 'ruta:servicios',
          ruta: nav.servicios,
          destino: { tipo: 'ruta', ruta: { name: 'servicios' } },
        });
      }
      break;
    case 'vcredist':
      // PHP y las bases de datos no arrancan sin él: se ve en la lista de servicios.
      res.push({
        id: 'ruta:servicios',
        ruta: nav.servicios,
        destino: { tipo: 'ruta', ruta: { name: 'servicios' } },
      });
      break;
    default:
      break;
  }
  return res;
}
