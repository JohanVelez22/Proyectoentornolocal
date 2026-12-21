/** Órdenes de proyectos por chat: /proyectos, /git, /captura, /tunel y /cerrar_tunel. */
import { describe, expect, it } from 'vitest';
import type { GitChat, ProyectoChat, TextosProyectosChat } from '../src/telegram/ordenesProyecto';
import { hasta } from './telegram-falso';
import { montar, usarCarpetaTemporal, vinculado, type Montaje } from './telegram-montaje';

usarCarpetaTemporal();

const PIN = '48151623';
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3]);
const T: TextosProyectosChat = {
  ayuda: 'AYUDA_PROYECTOS',
  titulo: 'PROYECTOS:',
  vacio: 'SIN_PROYECTOS',
  encendido: 'encendido',
  apagado: 'apagado',
  conTunel: 'con enlace',
  faltaProyecto: 'FALTA {orden}',
  desconocido: 'NO_HAY {nombre}',
  confirmarCaptura: 'CAPTURA?',
  confirmarTunel: 'TUNEL {nombre}?',
  confirmarCerrarTunel: 'CERRAR {nombre}?',
  confirmarGit: 'GIT {nombre}?',
  abriendoTunel: 'ABRIENDO',
  tunelListo: 'LISTO {nombre} {url}',
  tunelCerrado: 'CERRADO {nombre}',
  tunelSinAbrir: 'NO_ABIERTO {nombre}',
  tunelFallo: 'TUNEL_FALLO {nombre}',
  capturaLista: 'CAPTURA_LISTA',
  capturaFallo: 'CAPTURA_FALLO',
  gitTitulo: '{nombre}: {rama}',
  gitSinRama: 'sin rama',
  gitNoRepo: 'SIN_GIT {nombre}',
  gitCambios: 'cambios {n}',
  gitLimpio: 'limpio',
  gitPorSubir: 'por subir {n}',
  gitPorTraer: 'por traer {n}',
  gitCommits: 'commits:',
};

function conProyectos(): { m: Montaje; lista: ProyectoChat[]; hechos: string[] } {
  const lista: ProyectoChat[] = [
    { id: 'tienda', nombre: 'Mi tienda', dominio: 'tienda.test', encendido: true, tunel: false },
    { id: 'blog', nombre: 'Blog', dominio: 'blog.test', encendido: false, tunel: false },
  ];
  const hechos: string[] = [];
  const git: GitChat = {
    rama: 'main',
    cambios: 3,
    adelante: 1,
    atras: 0,
    commits: [{ asunto: 'feat: carrito', autor: 'Ana', fecha: '2026-12-20' }],
  };
  const m = montar({
    textosProyectos: () => T,
    proyectos: {
      lista: () => Promise.resolve(lista.map((p) => ({ ...p }))),
      git: (id) => {
        hechos.push(`git ${id}`);
        return Promise.resolve(id === 'tienda' ? git : null);
      },
      abrirTunel: (id) => {
        hechos.push(`tunel ${id}`);
        lista.find((p) => p.id === id)!.tunel = true;
        return Promise.resolve('https://ejemplo.trycloudflare.com');
      },
      cerrarTunel: (id) => {
        hechos.push(`cerrar ${id}`);
        return Promise.resolve();
      },
      captura: () => {
        hechos.push('captura');
        return Promise.resolve(PNG);
      },
    },
  });
  return { m, lista, hechos };
}

const textos = (m: Montaje): string[] => m.tg.enviados().map((e) => e.texto);
async function pedir(m: Montaje, orden: string, fin: string): Promise<void> {
  m.tg.escribir(55, orden);
  await hasta(() => textos(m).some((x) => x.startsWith('PEDIR_PIN') || x.includes(fin)));
  m.tg.escribir(55, PIN);
  await hasta(() => textos(m).some((x) => x.includes(fin)));
}

describe('proyectos por chat', () => {
  it('/proyectos es una consulta: sin PIN y sin direcciones públicas', async () => {
    const { m, lista } = conProyectos();
    lista[0]!.tunel = true;
    await vinculado(m);
    m.tg.escribir(55, '/proyectos');
    await hasta(() => textos(m).some((x) => x.startsWith('PROYECTOS:')));
    const texto = textos(m).at(-1)!;
    expect(texto).toContain('Mi tienda — tienda (encendido · con enlace)');
    expect(texto).toContain('Blog — blog (apagado)');
    expect(texto).not.toContain('https://');
    await m.svc.detener();
  });

  it('lo sensible viene apagado y, encendido, no hace nada hasta el PIN', async () => {
    const { m, hechos } = conProyectos();
    await m.svc.crearPin(PIN);
    await vinculado(m);
    for (const [orden, accion] of [
      ['/captura', 'captura'],
      ['/git tienda', 'git'],
      ['/tunel tienda', 'tunel'],
      ['/cerrar_tunel tienda', 'tunel'],
    ] as const) {
      const n = textos(m).length;
      m.tg.escribir(55, orden);
      await hasta(() => textos(m).length > n);
      expect(textos(m).at(-1)).toBe(`DESACTIVADA ${accion}`);
    }
    await m.svc.configurarAcciones({ captura: true }, PIN);
    m.tg.escribir(55, '/captura');
    await hasta(() => textos(m).includes('PEDIR_PIN CAPTURA?'));
    const n = textos(m).length;
    m.tg.escribir(55, '11112222');
    await hasta(() => textos(m).length > n);
    expect(hechos).toEqual([]);
    await m.svc.detener();
  });

  it('con el PIN: la captura llega como foto y el PIN se borra del chat', async () => {
    const { m, hechos } = conProyectos();
    await m.svc.crearPin(PIN);
    await m.svc.configurarAcciones({ captura: true }, PIN);
    await vinculado(m);
    m.tg.escribir(55, '/captura');
    await hasta(() => textos(m).includes('PEDIR_PIN CAPTURA?'));
    m.tg.escribir(55, PIN);
    await hasta(() => m.tg.llamadas.some((l) => l.metodo === 'sendPhoto'));
    const foto = m.tg.llamadas.find((l) => l.metodo === 'sendPhoto')!.cuerpo;
    expect(String(foto['chat_id'])).toBe('55');
    expect(foto['caption']).toBe('CAPTURA_LISTA');
    expect(m.tg.llamadas.some((l) => l.metodo === 'deleteMessage')).toBe(true);
    expect(hechos).toEqual(['captura']);
    await m.svc.detener();
  });

  it('con el PIN: el enlace del proyecto y sus cambios de Git', async () => {
    const { m, hechos } = conProyectos();
    await m.svc.crearPin(PIN);
    await m.svc.configurarAcciones({ tunel: true, git: true }, PIN);
    await vinculado(m);
    await pedir(m, '/tunel MI TIENDA', 'LISTO Mi tienda https://ejemplo.trycloudflare.com');
    expect(textos(m)).toContain('ABRIENDO');
    m.tg.escribir(55, '/git tienda');
    await hasta(() => textos(m).includes('PEDIR_PIN GIT Mi tienda?'));
    m.tg.escribir(55, PIN);
    await hasta(() => textos(m).some((x) => x.startsWith('Mi tienda: main')));
    expect(textos(m).at(-1)).toContain('• 2026-12-20 · Ana: feat: carrito');
    expect(hechos).toEqual(['tunel tienda', 'git tienda']);
    await m.svc.detener();
  });

  it('un proyecto que no existe o que falta no pide el PIN', async () => {
    const { m, hechos } = conProyectos();
    await m.svc.crearPin(PIN);
    await m.svc.configurarAcciones({ tunel: true }, PIN);
    await vinculado(m);
    m.tg.escribir(55, '/tunel');
    await hasta(() => textos(m).includes('FALTA tunel'));
    m.tg.escribir(55, '/tunel ../otro');
    await hasta(() => textos(m).includes('NO_HAY ../otro'));
    expect(textos(m).some((x) => x.startsWith('PEDIR_PIN'))).toBe(false);
    expect(hechos).toEqual([]);
    await m.svc.detener();
  });
});
