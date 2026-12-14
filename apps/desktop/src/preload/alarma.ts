import { contextBridge, ipcRenderer } from 'electron';
import { CANALES_ALARMA, type ApiVentanaAlarma, type EstadoVentanaAlarma } from '../shared/alarma';

/**
 * Puente de la ventana de la alarma (P4b): solo lo que sus botones necesitan, por canales propios
 * que el proceso principal atiende únicamente para esa ventana. Sin Node, sin red.
 */
const api: ApiVentanaAlarma = {
  estado: () => ipcRenderer.invoke(CANALES_ALARMA.estado),
  accion: (id, accion) => ipcRenderer.invoke(CANALES_ALARMA.accion, id, accion),
  alCambio: (fn) => {
    const oyente = (_e: unknown, estado: EstadoVentanaAlarma): void => fn(estado);
    ipcRenderer.on(CANALES_ALARMA.cambio, oyente);
    return () => void ipcRenderer.removeListener(CANALES_ALARMA.cambio, oyente);
  },
};

contextBridge.exposeInMainWorld('alarma', api);
