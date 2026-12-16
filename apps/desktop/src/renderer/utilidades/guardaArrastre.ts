/**
 * Red de seguridad de la ventana (G4, revisión M1): soltar un archivo nunca hace que la ventana
 * navegue a él (un `.html` soltado se cargaría con el puente del preload). Va en `window`, que
 * recibe el evento DESPUÉS que las zonas de adjuntar y el manejador global de `document`: solo
 * actúa si nadie lo canceló antes, y entonces rechaza el arrastre (`dropEffect = 'none'`) en vez de
 * aceptarlo. Un `<input type="file">` se deja tal cual (lo atiende el propio navegador).
 */
interface EventoGuarda {
  defaultPrevented: boolean;
  target: unknown;
  dataTransfer: { types?: ArrayLike<string>; dropEffect?: string } | null;
  preventDefault(): void;
}

export interface DestinoGuarda {
  addEventListener(tipo: string, fn: (e: EventoGuarda) => void): void;
  removeEventListener(tipo: string, fn: (e: EventoGuarda) => void): void;
}

const conArchivos = (e: EventoGuarda): boolean =>
  !!e.dataTransfer?.types && Array.from(e.dataTransfer.types).includes('Files');

const sobreEntradaArchivo = (e: EventoGuarda): boolean => {
  const t = e.target as { closest?: (s: string) => unknown } | null;
  return typeof t?.closest === 'function' && t.closest('input[type="file"]') !== null;
};

export function instalarGuardaArrastre(destino: DestinoGuarda): () => void {
  const sobre = (e: EventoGuarda): void => {
    if (e.defaultPrevented || !conArchivos(e) || sobreEntradaArchivo(e)) return;
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'none';
  };
  const soltar = (e: EventoGuarda): void => {
    if (e.defaultPrevented || !conArchivos(e) || sobreEntradaArchivo(e)) return;
    e.preventDefault();
  };
  destino.addEventListener('dragover', sobre);
  destino.addEventListener('drop', soltar);
  return () => {
    destino.removeEventListener('dragover', sobre);
    destino.removeEventListener('drop', soltar);
  };
}
