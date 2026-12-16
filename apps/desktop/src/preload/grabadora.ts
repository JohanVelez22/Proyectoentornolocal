import { contextBridge, ipcRenderer } from 'electron';
import {
  CANALES_GRABADORA,
  type ApiVentanaGrabadora,
  type ApiVistaPrevia,
} from '../shared/grabacion';

/**
 * Puente de las ventanas de la grabadora (G2g): el indicador flotante, el ayudante que lista los
 * micrófonos y la vista previa. Solo lo que necesitan, por canales propios que el proceso principal
 * atiende únicamente para cada una de esas páginas. Sin Node, sin red.
 */
const api: ApiVentanaGrabadora & ApiVistaPrevia = {
  preparar: () => ipcRenderer.invoke(CANALES_GRABADORA.preparar),
  trozo: (bytes) => ipcRenderer.invoke(CANALES_GRABADORA.trozo, bytes),
  reportar: (r) => ipcRenderer.invoke(CANALES_GRABADORA.reportar, r),
  ordenar: (o) => ipcRenderer.invoke(CANALES_GRABADORA.ordenar, o),
  dispositivos: (lista) => ipcRenderer.invoke(CANALES_GRABADORA.dispositivos, lista),
  alOrden: (fn) => {
    const oyente = (_e: unknown, o: unknown): void => {
      if (o === 'pausar' || o === 'reanudar' || o === 'detener') fn(o);
    };
    ipcRenderer.on(CANALES_GRABADORA.orden, oyente);
    return () => void ipcRenderer.removeListener(CANALES_GRABADORA.orden, oyente);
  },
  alEstado: (fn) => {
    const oyente = (_e: unknown, e: Parameters<typeof fn>[0]): void => fn(e);
    ipcRenderer.on(CANALES_GRABADORA.estado, oyente);
    return () => void ipcRenderer.removeListener(CANALES_GRABADORA.estado, oyente);
  },
  datos: () => ipcRenderer.invoke(CANALES_GRABADORA.vistaDatos),
  guardar: () => ipcRenderer.invoke(CANALES_GRABADORA.vistaGuardar),
  copiarRuta: () => ipcRenderer.invoke(CANALES_GRABADORA.vistaCopiarRuta),
  abrirCarpeta: () => ipcRenderer.invoke(CANALES_GRABADORA.vistaAbrirCarpeta),
  descartar: () => ipcRenderer.invoke(CANALES_GRABADORA.vistaDescartar),
  cerrar: () => ipcRenderer.invoke(CANALES_GRABADORA.vistaCerrar),
  recorteIniciar: (formato) => ipcRenderer.invoke(CANALES_GRABADORA.vistaRecorteIniciar, formato),
  recorteTrozo: (bytes) => ipcRenderer.invoke(CANALES_GRABADORA.vistaRecorteTrozo, bytes),
  recorteFin: (segundos) => ipcRenderer.invoke(CANALES_GRABADORA.vistaRecorteFin, segundos),
  recorteCancelar: () => ipcRenderer.invoke(CANALES_GRABADORA.vistaRecorteCancelar),
  guardarGif: (bytes) => ipcRenderer.invoke(CANALES_GRABADORA.vistaGuardarGif, bytes),
};

contextBridge.exposeInMainWorld('grabadora', api);
