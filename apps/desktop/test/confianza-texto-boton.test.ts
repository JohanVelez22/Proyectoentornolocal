import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { IDIOMAS_BASE } from '../src/shared/idiomas';
import { diccionarios } from '../src/renderer/i18n';

/**
 * Confiar en un proyecto tiene UN nombre: el del botón de `ConfiarProyecto.vue`
 * (`p11c.confianza.confiar`, «Confiar en este proyecto»). Antes varios mensajes mandaban marcar
 * «Confío en este repositorio», una casilla que ya no existe con ese nombre. Aquí se comprueba, en
 * los 16 idiomas, que cada mensaje nombra el botón tal cual y que el texto antiguo no vuelve.
 */
const RAIZ = join(__dirname, '..', '..', '..');
const IDIOMAS_16 = [
  ...['es', 'en', 'fr', 'pt', 'de', 'hi', 'id', 'it'],
  ...['ja', 'ko', 'nl', 'pl', 'ru', 'tr', 'uk', 'zh'],
] as const;

/** El nombre antiguo de la casilla en cada idioma (lo que no debe volver). */
const ANTIGUOS = [
  'Confío en este repositorio',
  'I trust this repository',
  'Je fais confiance à ce dépôt',
  'Confio neste repositório',
  'Ich vertraue diesem Repository',
  'Saya mempercayai repositori ini',
  'Mi fido di questo repository',
  'このリポジトリを信頼',
  '이 저장소를 신뢰',
  'Ik vertrouw deze repository',
  'Ufam temu repozytorium',
  'Я доверяю этому репозиторию',
  'Bu depoya güveniyorum',
  'Я довіряю цьому репозиторію',
  '我信任此仓库',
  'रिपॉजिटरी पर भरोसा',
];

function archivos(dir: string, ext: RegExp): string[] {
  const res: string[] = [];
  for (const n of readdirSync(dir)) {
    if (n === 'node_modules' || n === 'out' || n === 'dist') continue;
    const ruta = join(dir, n);
    if (statSync(ruta).isDirectory()) res.push(...archivos(ruta, ext));
    else if (ext.test(n)) res.push(ruta);
  }
  return res;
}

describe('los mensajes de confianza nombran el botón «Confiar en este proyecto»', () => {
  it('los 16 idiomas tienen el nombre del botón', () => {
    expect(IDIOMAS_BASE.every((i) => (IDIOMAS_16 as readonly string[]).includes(i))).toBe(true);
    for (const i of IDIOMAS_16) {
      expect(diccionarios[i].p11c.confianza.confiar.length, i).toBeGreaterThan(1);
    }
    // Traducido de verdad: solo los idiomas base pueden coincidir con otro.
    const nombres = new Set(IDIOMAS_16.map((i) => diccionarios[i].p11c.confianza.confiar));
    expect(nombres.size).toBe(IDIOMAS_16.length);
  });

  it.each(IDIOMAS_16)('%s: cada mensaje lleva el texto exacto del botón', (i) => {
    const d = diccionarios[i];
    const boton = d.p11c.confianza.confiar;
    const cod = d.errores.codigos as Record<string, string>;
    const mensajes: Record<string, string> = {
      'bd.env_no_confiado': cod['bd.env_no_confiado']!,
      'tuneles.sitio_no_confiable': cod['tuneles.sitio_no_confiable']!,
      'proyectos.no_confiado': cod['proyectos.no_confiado']!,
      'reverb.no_confiado': cod['reverb.no_confiado']!,
      'tareas.sitio_no_confiado': cod['tareas.sitio_no_confiado']!,
      'tareas.receta_cambio': cod['tareas.receta_cambio']!,
      'git.config_no_confiable': cod['git.config_no_confiable']!,
      'git.submodulos_no_confiable': cod['git.submodulos_no_confiable']!,
      'tareas.motivo.no_confiado': d.tareas.motivo.no_confiado,
      'tareas.motivo.receta_cambio': d.tareas.motivo.receta_cambio,
      'tunel.sinConfianza': d.tunel.sinConfianza,
      'proyectos.asistente.confio': d.proyectos.asistente.confio,
      'proyectos.tarjeta.sinConfianza': d.proyectos.tarjeta.sinConfianza,
      'importar.confirmar.sinConfianza': d.importar.confirmar.sinConfianza,
    };
    for (const [clave, texto] of Object.entries(mensajes)) {
      expect(texto, `${i} ${clave}`).toContain(boton);
    }
    // La casilla del asistente se llama igual que el botón (y dice qué permite).
    expect(d.proyectos.asistente.confio.startsWith(boton), i).toBe(true);
    // Junto al propio botón no hace falta nombrarlo, pero sí decir qué pasa.
    expect(d.pruebasSitio.noConfiado.length, i).toBeGreaterThan(10);
  });

  it('el nombre antiguo no está en ningún diccionario, ni en el núcleo, la app o el manual', () => {
    const fuentes = [
      ...archivos(join(RAIZ, 'apps', 'desktop', 'src'), /\.(ts|vue)$/),
      ...archivos(join(RAIZ, 'packages', 'core', 'src'), /\.ts$/),
      ...archivos(join(RAIZ, 'docs', 'manual'), /\.md$/),
    ];
    expect(fuentes.length).toBeGreaterThan(500);
    const hallados: string[] = [];
    for (const f of fuentes) {
      const texto = readFileSync(f, 'utf8');
      for (const a of ANTIGUOS) if (texto.includes(a)) hallados.push(`${f}: ${a}`);
    }
    expect(hallados).toEqual([]);
  });

  it('donde hay un proyecto concreto, el botón se ofrece ahí mismo', () => {
    const comp = (n: string): string =>
      readFileSync(join(RAIZ, 'apps', 'desktop', 'src', 'renderer', 'componentes', n), 'utf8');
    for (const n of ['SeccionPruebasSitio.vue', 'SeccionTareasSitio.vue']) {
      expect(comp(n), n).toMatch(/<ConfiarProyecto\s[^>]*:sitio-id="sitio\.id"/s);
    }
  });
});
