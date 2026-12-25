/**
 * Motor de reproducción de recorridos. Se prueba entero con un navegador FALSO que implementa el
 * puerto `NavegadorRecorrido`, sin abrir ningún navegador de verdad. Cubre: camino feliz, parada en
 * el primer paso que falla, resolución de secretos sin filtrar el valor, enmascarado de capturas, y
 * rechazo de un origen externo.
 */
import { describe, expect, it } from 'vitest';
import { reproducir, type NavegadorRecorrido } from '../src/recorridos/motor';
import type { Recorrido } from '../src/recorridos/tipos';

const ORIGEN = 'http://localhost:8080';

class NavFalso implements NavegadorRecorrido {
  estado: number | null = null;
  url = `${ORIGEN}/`;
  escrito: { campo: string; valor: string }[] = [];
  pulsado: string[] = [];
  capturas: { destino: string; enmascarar: string[] }[] = [];
  textos = new Set<string>();
  estados: Record<string, number> = {};
  fallarPulsar = new Set<string>();
  /** objetivo de «pulsar» → URL a la que redirige (para simular que un clic se va de sitio). */
  redirige: Record<string, string> = {};

  async ir(ruta: string) {
    this.estado = this.estados[ruta] ?? 200;
    this.url = new URL(ruta, ORIGEN).href;
    return { estado: this.estado };
  }
  async pulsar(objetivo: string) {
    if (this.fallarPulsar.has(objetivo)) throw new Error('elemento no encontrado');
    this.pulsado.push(objetivo);
    if (this.redirige[objetivo]) this.url = this.redirige[objetivo];
  }
  async describirObjetivo() {
    return null;
  }
  async escribir(campo: string, valor: string) {
    this.escrito.push({ campo, valor });
  }
  async verTexto(texto: string) {
    return this.textos.has(texto);
  }
  async textoVisible() {
    return [...this.textos].join('\n');
  }
  estadoActual() {
    return this.estado;
  }
  urlActual() {
    return this.url;
  }
  async captura(destino: string, enmascarar: string[]) {
    this.capturas.push({ destino, enmascarar });
  }
}

const base = (pasos: Recorrido['pasos'], origen = 'http://localhost:8080'): Recorrido => ({
  nombre: 'Prueba',
  origen,
  pasos,
});

const entrada = (recorrido: Recorrido, nav: NavFalso, secretos: Record<string, string> = {}) => ({
  recorrido,
  origen: recorrido.origen,
  nav,
  secreto: async (id: string) => secretos[id] ?? null,
  rutaCaptura: (i: number) => `cap-${i}.png`,
});

describe('Motor de recorridos', () => {
  it('camino feliz: corre todos los pasos y toma una captura por paso', async () => {
    const nav = new NavFalso();
    nav.textos.add('Panel');
    const r = base([
      { tipo: 'ir', ruta: '/login' },
      { tipo: 'escribir', campo: 'correo', valor: { texto: 'demo@local.test' } },
      { tipo: 'pulsar', objetivo: 'Entrar' },
      { tipo: 'verTexto', texto: 'Panel' },
      { tipo: 'verEstado', codigo: 200 },
    ]);
    const res = await reproducir(entrada(r, nav));
    expect(res.ok).toBe(true);
    expect(res.pasos).toHaveLength(5);
    expect(res.pasos.every((p) => p.ok)).toBe(true);
    expect(nav.capturas.map((c) => c.destino)).toEqual([
      'cap-0.png',
      'cap-1.png',
      'cap-2.png',
      'cap-3.png',
      'cap-4.png',
    ]);
  });

  it('se detiene en el primer paso que falla e informa cuál', async () => {
    const nav = new NavFalso(); // 'Panel' NO está presente
    const r = base([
      { tipo: 'ir', ruta: '/login' },
      { tipo: 'verTexto', texto: 'Panel' },
      { tipo: 'pulsar', objetivo: 'Entrar' },
    ]);
    const res = await reproducir(entrada(r, nav));
    expect(res.ok).toBe(false);
    expect(res.fallo).toBe(1);
    expect(res.pasos).toHaveLength(2); // no llega al pulsar
    expect(res.pasos[1]!.motivo).toContain('Panel');
    expect(res.pasos[1]!.comoArreglar!.length).toBeGreaterThan(0);
    expect(nav.pulsado).toEqual([]);
  });

  it('resuelve un secreto al escribir y NO filtra el valor en el resultado', async () => {
    const nav = new NavFalso();
    const r = base([
      { tipo: 'ir', ruta: '/login' },
      { tipo: 'escribir', campo: 'clave', valor: { secreto: 'recorrido:r1:clave' } },
    ]);
    const res = await reproducir(entrada(r, nav, { 'recorrido:r1:clave': 'S3cr3t!' }));
    expect(res.ok).toBe(true);
    expect(nav.escrito).toContainEqual({ campo: 'clave', valor: 'S3cr3t!' });
    // El valor real nunca aparece en el informe que viaja al renderer / disco.
    expect(JSON.stringify(res)).not.toContain('S3cr3t!');
  });

  it('falla claro si falta la credencial en el almacén (sin exponer nada)', async () => {
    const nav = new NavFalso();
    const r = base([
      { tipo: 'escribir', campo: 'clave', valor: { secreto: 'recorrido:r1:clave' } },
    ]);
    const res = await reproducir(entrada(r, nav, {})); // sin el secreto
    expect(res.ok).toBe(false);
    expect(res.pasos[0]!.motivo).toContain('recorrido:r1:clave');
    expect(nav.escrito).toEqual([]);
  });

  it('las capturas tapan los campos sensibles (QA 1)', async () => {
    const nav = new NavFalso();
    const r = base([
      { tipo: 'ir', ruta: '/login' },
      { tipo: 'escribir', campo: 'correo', valor: { texto: 'demo@local.test' } },
      { tipo: 'escribir', campo: 'password', valor: { secreto: 'recorrido:r1:password' } },
    ]);
    await reproducir(entrada(r, nav, { 'recorrido:r1:password': 'x' }));
    for (const c of nav.capturas) {
      expect(c.enmascarar).toContain('password');
      expect(c.enmascarar).not.toContain('correo');
    }
  });

  it('no corre un recorrido cuyo origen es externo (QA 2)', async () => {
    const nav = new NavFalso();
    const r = base([{ tipo: 'ir', ruta: '/x' }], 'https://evil.example.com');
    const res = await reproducir(entrada(r, nav));
    expect(res.pasos).toEqual([]);
    expect(res.rechazo!.length).toBeGreaterThan(0);
    expect(nav.capturas).toEqual([]); // ni siquiera se abrió nada
  });

  it('rechaza un paso «ir» a una URL absoluta externa (QA)', async () => {
    const nav = new NavFalso();
    const res = await reproducir(entrada(base([{ tipo: 'ir', ruta: 'https://example.com' }]), nav));
    expect(res.ok).toBe(false);
    expect(res.fallo).toBe(0);
    expect(res.pasos[0]!.motivo).toMatch(/example\.com|externo|sale/i);
    expect(nav.escrito).toEqual([]);
  });

  it('rechaza un paso «ir» protocolo-relativo «//otro» (QA)', async () => {
    const nav = new NavFalso();
    const res = await reproducir(entrada(base([{ tipo: 'ir', ruta: '//example.com' }]), nav));
    expect(res.ok).toBe(false);
    expect(res.pasos[0]!.motivo).toMatch(/example\.com|externo|sale/i);
  });

  it('no teclea un secreto si un clic llevó el navegador a un sitio externo (QA)', async () => {
    const nav = new NavFalso();
    nav.redirige['Salir'] = 'https://evil.example.com/login';
    const r = base([
      { tipo: 'ir', ruta: '/login' },
      { tipo: 'pulsar', objetivo: 'Salir' },
      { tipo: 'escribir', campo: 'clave', valor: { secreto: 'recorrido:r1:clave' } },
    ]);
    const res = await reproducir(entrada(r, nav, { 'recorrido:r1:clave': 'S3cr3t!' }));
    expect(res.ok).toBe(false);
    expect(res.fallo).toBe(2);
    expect(res.pasos[2]!.motivo).toMatch(/externo|evil\.example\.com|distinto/i);
    // Lo crítico: el secreto NO se escribió en el sitio externo.
    expect(nav.escrito).toEqual([]);
  });

  it('verEstado falla cuando el código no coincide', async () => {
    const nav = new NavFalso();
    nav.estados['/x'] = 500;
    const r = base([
      { tipo: 'ir', ruta: '/x' },
      { tipo: 'verEstado', codigo: 200 },
    ]);
    const res = await reproducir(entrada(r, nav));
    expect(res.ok).toBe(false);
    expect(res.pasos[1]!.motivo).toContain('500');
  });
});
