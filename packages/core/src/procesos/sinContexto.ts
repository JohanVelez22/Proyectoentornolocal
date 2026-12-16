import { AsyncLocalStorage } from 'node:async_hooks';

/**
 * Ejecuta `fn` en el contexto asíncrono que había al cargar este módulo (el del arranque del
 * núcleo), sin los `AsyncLocalStorage` de quien llama: la marca «versión de PHP en cambio» y el
 * cerrojo de servicio. Los temporizadores y reintentos del supervisor se crean así: un reinicio
 * que se dispara más tarde no debe heredar el pase de la guardia ni reentrar en un cerrojo que ya
 * soltó quien lo programó.
 */
export const sinContexto: <T>(fn: () => T) => T = AsyncLocalStorage.snapshot();
