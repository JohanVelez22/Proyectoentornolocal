import { defineStore } from 'pinia';
import { ref } from 'vue';
import { api } from '../api';

/**
 * Si la app corre en modo aislado (`WOLFCORE_DATOS`, carpeta de datos de prueba). Se lee una vez y
 * se cachea. Lo usan las pantallas que ocultan acciones que NO funcionan en modo aislado porque
 * tocarían el equipo real: instalar la autoridad de certificados se deniega (va al almacén de
 * Windows, no a la carpeta de prueba), así que ese botón solo podría fallar.
 */
export const useModoAislado = defineStore('modoAislado', () => {
  const aislado = ref(false);
  let pedido = false;

  async function cargar(): Promise<void> {
    if (pedido) return;
    pedido = true;
    try {
      aislado.value = (await api().perfiles.entorno()).aislado;
    } catch {
      pedido = false; // si falla, se reintenta la próxima vez (no es imprescindible)
    }
  }

  return { aislado, cargar };
});
