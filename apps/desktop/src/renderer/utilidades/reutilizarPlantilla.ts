import { defineComponent, shallowRef, type Slot } from 'vue';

/**
 * Plantilla reutilizable dentro de un mismo componente, sin dependencias (equivale a
 * `createReusableTemplate` de VueUse). Sirve para escribir el contenido UNA vez y renderizarlo en
 * dos sitios: p. ej. envuelto en un `NModal` cuando el diálogo va suelto, o directamente dentro de
 * una pestaña cuando va embebido en el paraguas «Revisar proyecto». Evita duplicar plantillas
 * largas y, como todo vive en el mismo `<script setup>`, el contenido sigue viendo el estado local.
 *
 *   const [DefCuerpo, UsaCuerpo] = crearPlantillaReutilizable();
 *   <DefCuerpo><div>…contenido…</div></DefCuerpo>
 *   <NModal v-if="!embebido"><UsaCuerpo /></NModal>
 *   <UsaCuerpo v-else />
 */
export function crearPlantillaReutilizable(): readonly [
  ReturnType<typeof defineComponent>,
  ReturnType<typeof defineComponent>,
] {
  const plantilla = shallowRef<Slot>();
  const Definir = defineComponent({
    setup(_, { slots }) {
      return () => {
        plantilla.value = slots.default;
        return undefined;
      };
    },
  });
  const Usar = defineComponent({
    setup(_, { attrs, slots }) {
      return () => plantilla.value?.({ ...attrs, ...slots });
    },
  });
  return [Definir, Usar] as const;
}
