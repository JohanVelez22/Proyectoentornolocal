import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { abrirFtpLocal, urlFtpLocal } from '../src/renderer/utilidades/ftp';
import { urlFtpSegura } from '../src/main/validacion';

// «Abrir» del FTP de un sitio: el Explorador abría ftp://<IP de la red> con el servidor apagado y
// decía «No se pudo establecer una conexión con el servidor».
describe('FTP: Abrir en este equipo', () => {
  it('la dirección local es siempre 127.0.0.1, con el usuario codificado y sin clave, y la acepta el proceso principal', () => {
    const u = urlFtpLocal('mi-sitio', 2121);
    expect(u).toBe('ftp://mi-sitio@127.0.0.1:2121/');
    expect(urlFtpSegura(u)).toBe(u);
    expect(urlFtpLocal('a@b', 2121)).toBe('ftp://a%40b@127.0.0.1:2121/');
  });

  it('con el servidor apagado lo enciende ANTES de abrir; encendido, no lo toca', async () => {
    const orden: string[] = [];
    let encendido = false;
    const d = {
      encendido: () => encendido,
      encender: vi.fn(async () => {
        orden.push('encender');
        encendido = true;
      }),
      abrirUrl: vi.fn(async (u: string) => void orden.push(`abrir ${u}`)),
    };
    await abrirFtpLocal({ usuario: 'demo', puerto: 2121 }, d);
    expect(orden).toEqual(['encender', 'abrir ftp://demo@127.0.0.1:2121/']);
    await abrirFtpLocal({ usuario: 'demo', puerto: 2121 }, d);
    expect(d.encender).toHaveBeenCalledTimes(1);
  });

  it('si no se puede encender, no abre el Explorador (el error llega a la ventana)', async () => {
    const abrirUrl = vi.fn(async () => undefined);
    await expect(
      abrirFtpLocal(
        { usuario: 'demo', puerto: 2121 },
        {
          encendido: () => false,
          encender: async () => {
            throw new Error('El puerto 2121 ya lo usa otro programa.');
          },
          abrirUrl,
        },
      ),
    ).rejects.toThrow(/2121/);
    expect(abrirUrl).not.toHaveBeenCalled();
  });

  it('la sección del sitio abre con abrirFtpLocal (no con la URL de la red que se copia o va al QR)', () => {
    const vue = readFileSync(
      join(__dirname, '..', 'src', 'renderer', 'componentes', 'SeccionFtpSitio.vue'),
      'utf8',
    );
    const abrir = /function abrirCliente\(\)[\s\S]*?\n}\n/.exec(vue)?.[0] ?? '';
    expect(abrir).toContain('abrirFtpLocal(');
    expect(abrir).toContain("api().servicios.iniciar('ftp')");
    expect(abrir).not.toMatch(/abrirUrl\(urlFtp\.value|const u = urlFtp\.value/);
  });
});
