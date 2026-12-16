import { crearAtencionGif, type PedidoGif, type RespuestaGif } from './gif';

/** Worker del GIF de la vista previa: codifica fuera del hilo de la ventana (sin bloquearla). */
const ambito = self as unknown as {
  postMessage(m: RespuestaGif, transferir?: Transferable[]): void;
  onmessage: ((e: MessageEvent<PedidoGif>) => void) | null;
};
const atender = crearAtencionGif((r) => {
  if (r.tipo === 'listo') ambito.postMessage(r, [r.bytes.buffer as ArrayBuffer]);
  else ambito.postMessage(r);
});
ambito.onmessage = (e) => atender(e.data);
