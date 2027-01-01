import { describe, expect, it } from 'vitest';
import { SitioSchema, type Sitio } from '../src/tipos';
import { CloudflareRapido } from '../src/tuneles/cloudflareRapido';

/**
 * Túnel «Rápido» de Cloudflare: la URL de trycloudflare.com NO debe entregarse en cuanto aparece en
 * el log, sino solo cuando cloudflared ya registró la conexión con el borde. Antes de ese registro
 * el subdominio aleatorio aún no resuelve y el navegador falla con DNS_PROBE_POSSIBLE (el túnel con
 * nombre ya esperaba este mismo marcador). Regresión del arreglo 1.0.3.
 */
const sitio: Sitio = SitioSchema.parse({
  id: 'wolf',
  nombre: 'Wolf',
  dominio: 'wolf.test',
  carpeta: '.',
  tipo: 'estatico',
});

const URL = 'https://lucky-words-here.trycloudflare.com';
const BANNER = [
  '2026-11-17T10:00:01Z INF POST https://api.trycloudflare.com/tunnel',
  `2026-11-17T10:00:02Z INF |  ${URL}  |`,
].join('\n');
const REGISTRO = '2026-11-17T10:00:03Z INF Registered tunnel connection connIndex=0 location=mad01';

describe('CloudflareRapido.url espera a que la conexión esté registrada', () => {
  const rapido = new CloudflareRapido();

  it('no entrega la URL con solo el banner (el DNS del subdominio aún no resuelve)', () => {
    expect(rapido.url(sitio, BANNER)).toBeNull();
  });

  it('entrega la URL cuando cloudflared ya registró la conexión con el borde', () => {
    expect(rapido.url(sitio, `${BANNER}\n${REGISTRO}`)).toBe(URL);
  });

  it('sigue ignorando el endpoint de la API de Cloudflare aun con el registro', () => {
    const soloApi = [
      '2026-11-17T10:00:01Z INF POST https://api.trycloudflare.com/tunnel',
      REGISTRO,
    ].join('\n');
    expect(rapido.url(sitio, soloApi)).toBeNull();
  });
});
