import { NInput, useDialog } from 'naive-ui';
import { h, ref } from 'vue';
import { textos } from '../i18n';
import { useCopias } from '../stores/copias';

/**
 * Contraseña de las copias de seguridad (G3d) para UNA copia: si las copias van cifradas y la
 * contraseña no se recordó, la pide en un diálogo y la devuelve (nunca se guarda en ningún store).
 * `undefined`: no hace falta pedirla. `null`: la persona canceló.
 */
export function useContrasenaCopias(): { pedir: () => Promise<string | null | undefined> } {
  const dialog = useDialog();
  const copias = useCopias();

  function pedir(): Promise<string | null | undefined> {
    const e = copias.estado;
    if (!e?.config.cifrar || e.contrasenaRecordada) return Promise.resolve(undefined);
    const t = textos.copias;
    const valor = ref('');
    return new Promise((resolve) => {
      let hecho = false;
      const fin = (v: string | null): void => {
        if (hecho) return;
        hecho = true;
        resolve(v);
      };
      const d = dialog.create({
        title: t.pedirTitulo,
        autoFocus: true,
        content: () =>
          h('div', { style: 'display: flex; flex-direction: column; gap: 12px' }, [
            h('p', { style: 'margin: 0' }, t.pedirTexto),
            h(NInput, {
              value: valor.value,
              type: 'password',
              showPasswordOn: 'click',
              size: 'small',
              placeholder: t.contrasena,
              'aria-label': t.contrasena,
              maxlength: 1024,
              inputProps: { autocomplete: 'off', spellcheck: false },
              'onUpdate:value': (v: string) => {
                valor.value = v;
              },
              onKeyup: (ev: KeyboardEvent) => {
                if (ev.key === 'Enter' && valor.value) {
                  fin(valor.value);
                  d.destroy();
                }
              },
            }),
          ]),
        positiveText: t.continuar,
        negativeText: textos.acciones.cancelar,
        onPositiveClick: () => {
          if (!valor.value) return false;
          fin(valor.value);
          return true;
        },
        onNegativeClick: () => fin(null),
        onClose: () => fin(null),
        onMaskClick: () => fin(null),
        onAfterLeave: () => {
          valor.value = '';
          fin(null);
        },
      });
    });
  }

  return { pedir };
}
