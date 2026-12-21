/// <reference types="vite/client" />
import type { ApiVentanaAlarma } from '../shared/alarma';
import type { ApiEntorno } from '../shared/api';
import type { ApiVentanaCaptura } from '../shared/captura';
import type { ApiVentanaGrabadora, ApiVistaPrevia } from '../shared/grabacion';
import type { ApiVentanaPortapapeles } from '../shared/portapapeles';

declare global {
  interface Window {
    entorno: ApiEntorno;
    /** Solo existe en la ventana emergente de la alarma (P4b). */
    alarma: ApiVentanaAlarma;
    /** Solo existe en la ventana de captura (D35). */
    captura: ApiVentanaCaptura;
    /** Solo existe en las ventanas de la grabadora (G2g): indicador, ayudante y vista previa. */
    grabadora: ApiVentanaGrabadora & ApiVistaPrevia;
    /** Solo existe en la ventanita del portapapeles. */
    portapapeles: ApiVentanaPortapapeles;
  }
}

declare module '*.vue' {
  import type { DefineComponent } from 'vue';
  const componente: DefineComponent<object, object, unknown>;
  export default componente;
}
