import { createPinia } from 'pinia';
import { createApp } from 'vue';
import { z } from 'zod';
import App from './App.vue';
import { router } from './router';
import { textos } from './i18n';
import { usePreferencias } from './stores/preferencias';
import { precargarEnReposo } from './utilidades/precargaVistas';
import { instalarGuardaArrastre } from './utilidades/guardaArrastre';
import { silenciarAvisoResizeObserver } from './utilidades/ruidoConsola';
import { vigilarAccesibilidad } from './utilidades/refuerzoAccesibilidad';
import './estilos.css';

// La CSP no admite `eval`: sin esto zod intenta `new Function` para acelerar y deja un aviso en la
// consola en cada arranque.
z.config({ jitless: true });

const PANTALLAS_A_PRECARGAR = [
  'proyectos',
  'servicios',
  'ajustes',
  'basesDeDatos',
  'ia',
  'herramientas',
  'correo',
  'tuneles',
  'telegram',
  'doctor',
  'registros',
  'ayuda',
] as const;

// Soltar un archivo fuera de una zona de adjuntar nunca navega a él (desde antes de montar la app).
instalarGuardaArrastre(window as unknown as Parameters<typeof instalarGuardaArrastre>[0]);

// El aviso benigno «ResizeObserver loop…» no llega al registro de errores (QA 0.2.2, H-06).
silenciarAvisoResizeObserver(window);

const pinia = createPinia();
const app = createApp(App).use(pinia).use(router);

// Tema e idioma antes de pintar: sin destello del tema o del idioma equivocado. Si no se pueden
// leer, la interfaz arranca igual con los valores por defecto.
void usePreferencias(pinia)
  .cargar()
  .catch(() => undefined)
  .finally(() => {
    app.mount('#app');
    // Nombres accesibles de lo que Naive UI deja sin nombre (los «+»/«−» de los campos numéricos…).
    vigilarAccesibilidad(document.body, () => ({
      aumentar: textos.acciones.aumentar,
      disminuir: textos.acciones.disminuir,
    }));
    // Las demás pantallas se bajan en los ratos libres, de una en una: la primera visita ya no
    // espera al disco ni a evaluar el trozo (Q12). Las más usadas, primero.
    precargarEnReposo(router, PANTALLAS_A_PRECARGAR);
  });
