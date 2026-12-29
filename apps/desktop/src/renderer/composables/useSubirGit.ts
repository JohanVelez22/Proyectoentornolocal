import { useDialog, useMessage } from 'naive-ui';
import type { ResultadoSubir } from '../../shared/api';
import { api } from '../api';
import { textos } from '../i18n';
import { useAccion } from './useAccion';

/**
 * Subir los commits de un proyecto (un push normal): siempre se confirma y el resultado se dice con
 * palabras. Lo comparten la tarjeta del proyecto y el panel del repositorio.
 */
export function useSubirGit(sitioId: () => string, alTerminar: (r: ResultadoSubir) => unknown) {
  const t = textos.r19.gitRepo;
  const dialogo = useDialog();
  const message = useMessage();
  const { ejecutar, ocupado } = useAccion();

  async function subir(admitidos?: string[]): Promise<void> {
    const r = await ejecutar('subir', () =>
      admitidos ? api().git.subir(sitioId(), true, admitidos) : api().git.subir(sitioId(), true),
    );
    if (!r) return;
    if (r.estado === 'subido') message.success(t.subido(r.commits, r.destino ?? ''));
    else if (r.estado === 'al_dia') message.success(t.alDia);
    else if (r.estado === 'traer_primero') message.warning(t.traerPrimero, { duration: 8000 });
    else if (r.estado === 'sin_remoto') message.warning(t.sinRemoto, { duration: 8000 });
    else if (r.estado === 'sin_commits') message.warning(t.sinCommits, { duration: 8000 });
    else if (r.estado === 'sin_rama') message.warning(textos.github.actualizar.sinRama);
    await alTerminar(r);
  }
  function pedirSubir(rama: string | null | undefined): void {
    if (!rama) return;
    dialogo.info({
      title: t.subirTitulo,
      content: t.subirTexto(rama),
      positiveText: t.subir,
      negativeText: textos.acciones.cancelar,
      onPositiveClick: () => void subir(),
    });
  }
  return { pedirSubir, subir, subiendo: () => ocupado('subir') };
}
