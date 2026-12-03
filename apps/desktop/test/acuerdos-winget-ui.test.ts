// @vitest-environment happy-dom
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { createApp, h, nextTick } from 'vue';
import { describe, expect, it } from 'vitest';
import { ACUERDOS_WINGET_GH } from '@pel/core';
import AvisoAcuerdosWinget from '../src/renderer/componentes/AvisoAcuerdosWinget.vue';
import { piezasTerminalDe } from '../src/renderer/i18n/piezasTerminal/de';
import { piezasTerminalEn } from '../src/renderer/i18n/piezasTerminal/en';
import { piezasTerminalEs } from '../src/renderer/i18n/piezasTerminal/es';
import { piezasTerminalFr } from '../src/renderer/i18n/piezasTerminal/fr';
import { piezasTerminalHi } from '../src/renderer/i18n/piezasTerminal/hi';
import { piezasTerminalId } from '../src/renderer/i18n/piezasTerminal/id';
import { piezasTerminalIt } from '../src/renderer/i18n/piezasTerminal/it';
import { piezasTerminalJa } from '../src/renderer/i18n/piezasTerminal/ja';
import { piezasTerminalKo } from '../src/renderer/i18n/piezasTerminal/ko';
import { piezasTerminalNl } from '../src/renderer/i18n/piezasTerminal/nl';
import { piezasTerminalPl } from '../src/renderer/i18n/piezasTerminal/pl';
import { piezasTerminalPt } from '../src/renderer/i18n/piezasTerminal/pt';
import { piezasTerminalRu } from '../src/renderer/i18n/piezasTerminal/ru';
import { piezasTerminalTr } from '../src/renderer/i18n/piezasTerminal/tr';
import { piezasTerminalUk } from '../src/renderer/i18n/piezasTerminal/uk';
import { piezasTerminalZh } from '../src/renderer/i18n/piezasTerminal/zh';

const IDIOMAS = {
  es: piezasTerminalEs,
  en: piezasTerminalEn,
  fr: piezasTerminalFr,
  pt: piezasTerminalPt,
  de: piezasTerminalDe,
  it: piezasTerminalIt,
  ru: piezasTerminalRu,
  zh: piezasTerminalZh,
  ja: piezasTerminalJa,
  ko: piezasTerminalKo,
  hi: piezasTerminalHi,
  tr: piezasTerminalTr,
  id: piezasTerminalId,
  pl: piezasTerminalPl,
  nl: piezasTerminalNl,
  uk: piezasTerminalUk,
};

describe('aviso de acuerdos de winget', () => {
  it('el texto exacto en español, con «usted» implícito y sin tuteo', () => {
    expect(piezasTerminalEs.ui.acuerdosWinget('GitHub CLI', 'GitHub.cli')).toBe(
      'Se aceptarán los acuerdos de licencia de GitHub CLI (GitHub.cli) y del origen winget.',
    );
  });

  it('en los 16 idiomas nombra el paquete, su id y el origen winget', () => {
    expect(Object.keys(IDIOMAS)).toHaveLength(16);
    for (const [idioma, t] of Object.entries(IDIOMAS)) {
      const s = t.ui.acuerdosWinget('Paquete X', 'Editor.Paquete');
      expect(s, idioma).toContain('Paquete X');
      expect(s, idioma).toContain('Editor.Paquete');
      expect(s, idioma).toContain('winget');
      expect(t.ui.comandoExacto.trim(), idioma).not.toBe('');
      if (idioma !== 'es')
        expect(s, idioma).not.toBe(
          piezasTerminalEs.ui.acuerdosWinget('Paquete X', 'Editor.Paquete'),
        );
    }
  });

  it('el aviso enseña el texto y el comando exacto (o solo el texto si ya se muestra)', async () => {
    const el = document.createElement('div');
    document.body.appendChild(el);
    const app = createApp({
      render: () => h(AvisoAcuerdosWinget, { acuerdos: ACUERDOS_WINGET_GH }),
    });
    app.mount(el);
    await nextTick();
    expect(el.textContent).toContain(
      'Se aceptarán los acuerdos de licencia de GitHub CLI (GitHub.cli) y del origen winget.',
    );
    expect(el.querySelector('pre')!.textContent).toBe(ACUERDOS_WINGET_GH.comando);
    expect(ACUERDOS_WINGET_GH.comando).toContain('--accept-package-agreements');
    app.unmount();
    const solo = createApp({
      render: () => h(AvisoAcuerdosWinget, { acuerdos: ACUERDOS_WINGET_GH, sinComando: true }),
    });
    solo.mount(el);
    await nextTick();
    expect(el.querySelector('pre')).toBeNull();
    solo.unmount();
    el.remove();
  });

  it('las otras instalaciones con winget (GitHub CLI, Visual C++, Build Tools) lo muestran al confirmar', async () => {
    const src = (...p: string[]) =>
      readFile(path.join(__dirname, '..', 'src', 'renderer', ...p), 'utf8');
    const gh = await src('componentes', 'AgregarProyecto.vue');
    expect(gh).toContain('acuerdos: ACUERDOS_WINGET_GH');
    expect(gh).toContain('@click="pedirInstalarGh"');
    expect(await src('componentes', 'SeccionPgvector.vue')).toContain(
      'acuerdos: ACUERDOS_WINGET_BUILDTOOLS',
    );
    const doctor = await src('vistas', 'Doctor.vue');
    expect(doctor).toContain(':acuerdos="ACUERDOS_WINGET_VCREDIST"');
    expect(doctor).toContain("pedido.reparacion.id === 'instalar-vcredist'");
  });
});
