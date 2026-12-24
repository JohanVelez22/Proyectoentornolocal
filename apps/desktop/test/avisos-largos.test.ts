import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { diccionarios } from '../src/renderer/i18n';
import { es } from '../src/renderer/i18n/es';

const base = path.join(__dirname, '..', 'src', 'renderer');
const leer = (rel: string): string => readFileSync(path.join(base, rel), 'utf8');

/** Avisos largos que pasan a `AvisoPlegable`: archivo → [clave del cuerpo, clave del título]. */
const CONVERTIDOS: Record<string, [string, string][]> = {
  'componentes/DialogoTarea.vue': [
    ['textos.tareas.repoEjecuta', 'textos.tareas.repoEjecutaResumen'],
  ],
  // G5a: el título cubre también «Recibir archivos» (tr = t.recibir).
  'componentes/herramientas/Compartir.vue': [['t.explicacion', 't.recibir.resumen']],
  'componentes/herramientas/MiRed.vue': [['t.explicacion', 't.explicacionResumen']],
  'componentes/herramientas/UsoDisco.vue': [['t.explicacion', 't.explicacionResumen']],
  'componentes/herramientas/DiffCarpetas.vue': [['t.explicacion', 't.explicacionResumen']],
  'componentes/herramientas/Certificados.vue': [['t.explicacion', 't.explicacionResumen']],
  'componentes/herramientas/Bom.vue': [['t.explicacion', 't.explicacionResumen']],
  'componentes/herramientas/Conversor.vue': [['t.motorAyuda', 't.motorAyudaResumen']],
};

/**
 * Avisos de más de 140 caracteres que se quedan como `NAlert` a la vista, y por qué: piden una
 * decisión (confirmaciones), hablan de privacidad o seguridad, o el usuario consiente con ellos.
 * Un aviso informativo o de advertencia sin acción que pase de 140 caracteres y no esté aquí debe
 * ser un `AvisoPlegable`.
 */
const SE_QUEDAN_A_LA_VISTA: Record<string, string> = {
  'componentes/herramientas/EdicionWindows.vue|t.soloIdiomaTexto':
    'advertencia previa: Home Single Language no admite el cambio de edición y debe verse antes de intentarlo',
  'componentes/herramientas/EdicionWindows.vue|t.puntoApagada':
    'resultado de una acción: el punto de restauración no se creó y el aviso dice por qué y qué hacer; plegarlo escondería el motivo',
  'componentes/herramientas/MiRed.vue|t.carpetas.confirmar.uac': 'confirmación (UAC)',
  'componentes/herramientas/MiRed.vue|t.equipos.confirmar.limites': 'confirmación',
  'componentes/herramientas/MiRed.vue|t.velocidad.nota':
    'honestidad: el resultado no es la velocidad contratada y se aclara antes de medir, para que no se malinterprete',
  'componentes/herramientas/Wsl.vue|t.dlgUac':
    'confirmación (UAC): qué programa se ejecuta con permisos de administrador',
  'componentes/herramientas/Wsl.vue|t.virtApagada':
    'requisito: sin virtualización en el firmware WSL no funciona y no se arregla desde Windows',
  'componentes/herramientas/EdicionWindows.vue|t.aviso':
    'consentimiento: Windows queda sin activar hasta comprar una licencia; se muestra antes de cualquier acción',
  'componentes/herramientas/EditorPath.vue|t.sistemaAviso':
    'seguridad: el PATH del sistema afecta a todos los usuarios y cambiarlo pide administrador',
  'componentes/herramientas/PromptTerminal.vue|t.aviso':
    'seguridad: los comandos se ejecutan en la terminal y algunos descargan un script',
  'componentes/herramientas/QrWifi.vue|t.aviso': 'privacidad: el QR lleva la contraseña',
  'componentes/herramientas/AreaJuego.vue|t.aviso':
    'seguridad: el código se ejecuta en el equipo del usuario con sus permisos (no es un sandbox); se ve siempre, antes de ejecutar',
  'componentes/herramientas/PanelGrabacion.vue|t.privacidad':
    'privacidad: se graba todo lo que aparezca en la pantalla, y se muestra antes de empezar',
  'componentes/DialogoTarea.vue|t.advertencia': 'consentimiento: autoriza un comando',
  'componentes/herramientas/ClienteHttp.vue|t.opciones.ignorarAviso': 'seguridad: certificado',
  'componentes/herramientas/GuiaTunelesManuales.vue|t.carpetaAviso':
    'seguridad: el enlace del túnel es público para quien lo tenga',
  'componentes/herramientas/GuiaTunelesManuales.vue|t.ftpTcp':
    'honestidad: el túnel gratuito no sirve para FTP (TCP) y se avisa siempre',
  'componentes/herramientas/OhMyPosh.vue|t.politicaRebaja':
    'seguridad: se rebaja una política más estricta',
  'componentes/herramientas/CrearScripts.vue|t.exe.aviso':
    'seguridad y honestidad: el .exe no va firmado y algunos antivirus lo marcan; se ve antes de crearlo',
};

const ARCHIVOS_A_REVISAR = [
  'componentes/DialogoTarea.vue',
  'componentes/DialogoTunel.vue',
  'vistas/Herramientas.vue',
  'componentes/SeccionMcp.vue',
  'vistas/Agentes.vue',
  ...readdirSync(path.join(base, 'componentes/herramientas'))
    .filter((f) => f.endsWith('.vue'))
    .map((f) => `componentes/herramientas/${f}`),
];

function texto(obj: unknown, ruta: string): string | null {
  let v = obj;
  for (const p of ruta.split('.')) v = (v as Record<string, unknown> | undefined)?.[p];
  return typeof v === 'string' ? v : null;
}
/** Resuelve `t.clave` o `textos.a.b` contra el diccionario en español. */
function textoEs(src: string, expr: string): string | null {
  const t = /const t = textos\.([\w.]+)/.exec(src)?.[1];
  const ruta = expr.startsWith('t.') ? `${t}.${expr.slice(2)}` : expr.replace(/^textos\./, '');
  return texto(es, ruta);
}

describe('avisos largos con AvisoPlegable (F1)', () => {
  it('cada archivo convertido importa AvisoPlegable y ya no tiene un NAlert con ese texto', () => {
    for (const [archivo, claves] of Object.entries(CONVERTIDOS)) {
      const src = leer(archivo);
      expect(src, archivo).toMatch(
        /import AvisoPlegable from '\.{1,2}\/(?:\.\.\/)?(?:componentes\/)?AvisoPlegable\.vue'/,
      );
      for (const [cuerpo, titulo] of claves) {
        const alertas = [...src.matchAll(/<NAlert[^>]*>([\s\S]*?)<\/NAlert>/g)].map((m) => m[1]);
        expect(
          alertas.some(
            (c) =>
              c!.includes(`{{ ${cuerpo} }}`) || c!.replace(/\s+/g, ' ').includes(`{{ ${cuerpo} }}`),
          ),
          `${archivo} aún tiene un NAlert con ${cuerpo}`,
        ).toBe(false);
        const plegables = [...src.matchAll(/<AvisoPlegable([^>]*)>([\s\S]*?)<\/AvisoPlegable>/g)];
        // El cuerpo puede ir tal cual o partido en tramos de código (`tramosCodigo`, QA final M11).
        const uno = plegables.find((m) => {
          const c = m[2]!.replace(/\s+/g, ' ');
          return c.includes(`{{ ${cuerpo} }}`) || c.includes(`tramosCodigo(${cuerpo})`);
        });
        expect(uno, `${archivo}: ${cuerpo} dentro de un AvisoPlegable`).toBeDefined();
        expect(uno![1], archivo).toContain(`:titulo="${titulo}"`);
      }
    }
  });

  it('cada título (…Resumen) mide ≤ 90 caracteres en español y ≤ 110 en los otros 15 idiomas', () => {
    for (const [archivo, claves] of Object.entries(CONVERTIDOS)) {
      const src = leer(archivo);
      for (const [, titulo] of claves) {
        const t = textoEs(src, titulo);
        expect(t, `${archivo} ${titulo}`).not.toBeNull();
        expect(t!.length, `${archivo} ${titulo} (es)`).toBeLessThanOrEqual(90);
        const t0 = /const t = textos\.([\w.]+)/.exec(src)?.[1];
        const ruta = titulo.startsWith('t.')
          ? `${t0}.${titulo.slice(2)}`
          : titulo.replace(/^textos\./, '');
        for (const [id, d] of Object.entries(diccionarios)) {
          const x = texto(d, ruta);
          expect(x, `${id} ${ruta}`).toBeTruthy();
          expect(x!.length, `${id} ${ruta}`).toBeLessThanOrEqual(110);
        }
      }
    }
  });

  it('el cuerpo no cambia: los textos que se pliegan son los de siempre', () => {
    for (const [archivo, claves] of Object.entries(CONVERTIDOS)) {
      const src = leer(archivo);
      for (const [cuerpo] of claves) expect(textoEs(src, cuerpo)!.length).toBeGreaterThan(140);
    }
  });

  it('ningún AvisoPlegable lleva un error dentro: los errores se ven siempre', () => {
    for (const archivo of [
      ...ARCHIVOS_A_REVISAR,
      'vistas/Tuneles.vue',
      'componentes/SeccionCaptadores.vue',
    ]) {
      const src = leer(archivo);
      for (const m of src.matchAll(/<AvisoPlegable[^>]*>([\s\S]*?)<\/AvisoPlegable>/g)) {
        expect(m[1], archivo).not.toMatch(/<DetalleError|error\.value|mensajeError|type="error"/);
      }
    }
  });

  it('los avisos informativos o de advertencia de más de 140 caracteres que quedan están justificados', () => {
    const injustificados: string[] = [];
    for (const archivo of ARCHIVOS_A_REVISAR) {
      const src = leer(archivo);
      const tpl = src.slice(src.indexOf('<template>'));
      for (const m of tpl.matchAll(/<NAlert([^>]*)>([\s\S]*?)<\/NAlert>/g)) {
        if (/type="(error|success)"/.test(m[1]!)) continue;
        const expr = /\{\{\s*([\w.]+)\s*\}\}/.exec(m[2]!)?.[1];
        if (!expr) continue;
        const t = textoEs(src, expr);
        if (t === null || t.length <= 140) continue;
        if (!Object.hasOwn(SE_QUEDAN_A_LA_VISTA, `${archivo}|${expr}`)) {
          injustificados.push(`${archivo}: ${expr} (${t.length})`);
        }
      }
    }
    expect(injustificados).toEqual([]);
  });
});
