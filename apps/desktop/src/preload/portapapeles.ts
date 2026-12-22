import { contextBridge, ipcRenderer } from 'electron';
import { CANALES_PORTAPAPELES, type ApiVentanaPortapapeles } from '../shared/portapapeles';

/**
 * Puente de la ventanita del portapapeles: solo ver, usar, borrar y cerrar, por canales propios que
 * el proceso principal atiende únicamente para esa ventana. Sin Node, sin red.
 */
const api: ApiVentanaPortapapeles = {
  estado: () => ipcRenderer.invoke(CANALES_PORTAPAPELES.estado),
  usar: (id) => ipcRenderer.invoke(CANALES_PORTAPAPELES.usar, id),
  borrar: (id) => ipcRenderer.invoke(CANALES_PORTAPAPELES.borrar, id),
  mover: (id, indice) => ipcRenderer.invoke(CANALES_PORTAPAPELES.mover, id, indice),
  cerrar: () => ipcRenderer.invoke(CANALES_PORTAPAPELES.cerrar),
  alCambio: (fn) => {
    const oyente = (): void => fn();
    ipcRenderer.on(CANALES_PORTAPAPELES.cambio, oyente);
    return () => void ipcRenderer.removeListener(CANALES_PORTAPAPELES.cambio, oyente);
  },
};

contextBridge.exposeInMainWorld('portapapeles', api);
