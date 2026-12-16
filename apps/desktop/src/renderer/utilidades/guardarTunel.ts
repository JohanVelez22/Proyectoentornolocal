import { dominioPublicoValido, nombreTunelValido, tokenTunelValido } from '@pel/core';

/** Proveedores de túnel que ofrece el diálogo de opciones. */
export type ProveedorElegido =
  'cloudflare-rapido' | 'cloudflare-nombre' | 'ngrok' | 'expose' | 'tailscale';

export interface EntradaGuardarTunel {
  elegido: ProveedorElegido;
  /** Datos del túnel con nombre (Cloudflare). */
  nombre: string;
  dominio: string;
  cuentaConectada: boolean;
  /** Token escrito en el campo (ngrok y Expose) y si ya hay uno guardado. */
  token: string;
  tokenGuardado: boolean;
}

/** Por qué el botón «Guardar» no está disponible (null = se puede guardar). */
export type MotivoNoGuardar = 'nombre' | 'dominio' | 'cuenta' | 'token' | 'token_invalido' | null;

/**
 * Valida lo mínimo para guardar el proveedor elegido con las mismas reglas que vuelve a aplicar el
 * núcleo. Una opción sin datos (túnel rápido, Tailscale) siempre se puede guardar.
 */
export function motivoNoGuardar(e: EntradaGuardarTunel): MotivoNoGuardar {
  switch (e.elegido) {
    case 'cloudflare-nombre':
      if (!e.cuentaConectada) return 'cuenta';
      if (!nombreTunelValido(e.nombre)) return 'nombre';
      if (!dominioPublicoValido(e.dominio)) return 'dominio';
      return null;
    case 'ngrok':
    case 'expose': {
      const escrito = e.token.trim();
      if (escrito) return tokenTunelValido(escrito) ? null : 'token_invalido';
      return e.tokenGuardado ? null : 'token';
    }
    default:
      return null;
  }
}
