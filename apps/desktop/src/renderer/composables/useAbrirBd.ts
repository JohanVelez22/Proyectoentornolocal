import { useMessage, useNotification } from 'naive-ui';
import type { BaseProyecto, HerramientaBd } from '../../shared/api';
import { api } from '../api';
import { textos } from '../i18n';
import { textoPma } from '../utilidades/phpmyadmin';

/**
 * Abre la base de un proyecto en Adminer o phpMyAdmin, ya autenticada (la misma entrada que usa la
 * tarjeta del proyecto y la tarjeta de phpMyAdmin en Servicios). Debe llamarse dentro de una
 * acción de `useAccion` (los errores del núcleo los explica ella).
 *
 * Devuelve la base detectada del proyecto (null si no hay) para que quien llama la muestre.
 */
export function useAbrirBd(): {
  abrir: (
    sitioId: string,
    herramienta: HerramientaBd,
    base?: string,
  ) => Promise<BaseProyecto | null>;
} {
  const tp = textos.proyectos;
  const message = useMessage();
  const notification = useNotification();

  async function abrir(
    sitioId: string,
    herramienta: HerramientaBd,
    base?: string,
  ): Promise<BaseProyecto | null> {
    const r = await api().adminer.proyecto(sitioId);
    if (!r.base) {
      message.warning(tp.tarjeta.sinBase);
      return null;
    }
    // Adminer solo da un motivo; phpMyAdmin además dice si falta una extensión o PHP no encaja.
    let aviso: { titulo: string; contenido: string } | null = null;
    if (herramienta === 'adminer') {
      const d = await api().adminer.disponibilidad();
      if (!d.disponible) aviso = { titulo: tp.tarjeta.adminerNoListo, contenido: d.motivo };
    } else {
      const d = await api().phpmyadmin.disponibilidad();
      if (!d.disponible) {
        aviso = { titulo: tp.tarjeta.phpMyAdminNoListo, contenido: textoPma(d) ?? d.motivo };
      }
    }
    if (aviso) {
      notification.warning({ title: aviso.titulo, content: aviso.contenido, duration: 8000 });
      return r.base;
    }
    // El proceso principal abre el navegador con un token de un solo uso: la clave no pasa por la
    // URL, el historial ni esta ventana. Si entró como administrador (el proyecto usa root), se avisa.
    const acceso = await api().accesoBd.abrir(sitioId, herramienta, base);
    if (!acceso.propio) {
      const texto =
        acceso.motivo === 'sin_clave'
          ? tp.tarjeta.entroComoAdminSinClave
          : tp.tarjeta.entroComoAdmin;
      message.info(texto(acceso.usuario), { duration: 9000 });
    }
    return r.base;
  }

  return { abrir };
}
