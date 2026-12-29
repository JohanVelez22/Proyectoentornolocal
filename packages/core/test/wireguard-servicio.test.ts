import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Rutas } from '../src/rutas';
import { ServicioWireguard } from '../src/herramientas/wireguardServicio';
import { generarParDeClaves, parsearConf, type ConfWireGuard } from '../src/herramientas/wireguard';

const PUB = 'B'.repeat(43) + '=';

function confDe(privada: string): ConfWireGuard {
  return {
    interfaz: {
      privateKey: privada,
      address: ['10.0.0.2/32'],
      dns: ['1.1.1.1'],
      listenPort: 51820,
    },
    pares: [{ publicKey: PUB, allowedIPs: ['0.0.0.0/0'], endpoint: 'vpn.ejemplo.com:51820' }],
  };
}

describe('ServicioWireguard', () => {
  let base: string;
  let rutas: Rutas;
  const proteger = vi.fn(async () => undefined);

  beforeEach(async () => {
    base = await mkdtemp(path.join(tmpdir(), 'wg-'));
    rutas = new Rutas(path.join(base, 'datos'));
    proteger.mockClear();
  });
  afterEach(async () => {
    await rm(base, { recursive: true, force: true });
  });

  it('genera un par de claves válido', () => {
    const s = new ServicioWireguard({ rutas, proteger });
    const par = s.generarClaves();
    expect(par.privada).toMatch(/^[A-Za-z0-9+/]{43}=$/);
    expect(par.publica).toMatch(/^[A-Za-z0-9+/]{43}=$/);
  });

  it('guardar restringe la carpeta por ACL y escribe el .conf', async () => {
    const s = new ServicioWireguard({ rutas, proteger });
    const { privada } = generarParDeClaves();
    await s.guardar('casa', confDe(privada));
    expect(proteger).toHaveBeenCalledWith(rutas.wireguardDir());
    const texto = await readFile(rutas.wireguardConf('casa'), 'utf8');
    expect(parsearConf(texto).ok).toBe(true);
  });

  it('nunca persiste directivas de comando aunque vinieran importadas', async () => {
    const s = new ServicioWireguard({ rutas, proteger });
    const { privada } = generarParDeClaves();
    const importado = `[Interface]\nPrivateKey = ${privada}\nAddress = 10.0.0.2/32\nPostUp = rm -rf x\n[Peer]\nPublicKey = ${PUB}\nAllowedIPs = 0.0.0.0/0`;
    const r = parsearConf(importado);
    expect(r.comandos).toHaveLength(1); // se detecta
    await s.guardar('importado', r.conf as ConfWireGuard); // se guarda la versión limpia
    const texto = await readFile(rutas.wireguardConf('importado'), 'utf8');
    expect(texto).not.toContain('PostUp'); // nunca llega al disco
  });

  it('detalle enmascara la privada y expone la pública derivada', async () => {
    const s = new ServicioWireguard({ rutas, proteger });
    const { privada, publica } = generarParDeClaves();
    await s.guardar('casa', confDe(privada));
    const d = await s.detalle('casa');
    expect(d?.publica).toBe(publica);
    expect(d?.privadaEnmascarada).toBeDefined();
    expect(d?.privadaEnmascarada).not.toBe(privada);
    expect(JSON.stringify(d)).not.toContain(privada); // la privada no sale en el detalle
  });

  it('listar devuelve los túneles sin clave privada', async () => {
    const s = new ServicioWireguard({ rutas, proteger });
    const { privada } = generarParDeClaves();
    await s.guardar('casa', confDe(privada));
    await s.guardar('oficina', confDe(privada));
    const lista = await s.listar();
    expect(lista.map((t) => t.nombre)).toEqual(['casa', 'oficina']);
    expect(JSON.stringify(lista)).not.toContain(privada);
    expect(lista[0]?.tienePrivada).toBe(true);
  });

  it('borrar quita el túnel (con confirmación y a la papelera)', async () => {
    const enPapelera: string[] = [];
    const s = new ServicioWireguard({
      rutas,
      proteger,
      aPapelera: async (r) => {
        enPapelera.push(r);
        await rm(r, { force: true });
        return true;
      },
    });
    s.fijarConfirmadorBorrar(async () => true);
    const { privada } = generarParDeClaves();
    await s.guardar('casa', confDe(privada));
    await s.borrar('casa');
    expect(enPapelera).toEqual([rutas.wireguardConf('casa')]);
    expect(await s.listar()).toEqual([]);
    expect(await s.detalle('casa')).toBeNull();
  });

  it('rechaza guardar una config con un campo inyectado (salto de línea en DNS)', async () => {
    const s = new ServicioWireguard({ rutas, proteger });
    const { privada } = generarParDeClaves();
    const malo: ConfWireGuard = {
      interfaz: { privateKey: privada, address: ['10.0.0.2/32'], dns: ['1.1.1.1\nPostUp = x'] },
      pares: [{ publicKey: PUB, allowedIPs: ['0.0.0.0/0'] }],
    };
    await expect(s.guardar('inyectado', malo)).rejects.toThrow();
  });

  it('rechaza nombres de túnel no válidos', async () => {
    const s = new ServicioWireguard({ rutas, proteger });
    const { privada } = generarParDeClaves();
    await expect(s.guardar('..\\x', confDe(privada))).rejects.toThrow();
    expect(() => s.rutaConf('con espacio')).toThrow();
  });

  it('listar sin carpeta devuelve vacío', async () => {
    const s = new ServicioWireguard({ rutas, proteger });
    expect(await s.listar()).toEqual([]);
  });

  it('crear genera las claves en main y nunca devuelve la privada en claro', async () => {
    const s = new ServicioWireguard({ rutas, proteger });
    const d = await s.crear({
      nombre: 'nuevo',
      address: ['10.0.0.5/32'],
      dns: ['1.1.1.1'],
      peer: { publicKey: PUB, allowedIPs: ['0.0.0.0/0'], endpoint: 'vpn.ejemplo.com:51820' },
    });
    expect(d?.publica).toMatch(/^[A-Za-z0-9+/]{43}=$/);
    expect(d?.privadaEnmascarada).toBeDefined();
    // la privada real está en el .conf en disco, pero no en lo que vuelve al renderer
    const texto = await readFile(rutas.wireguardConf('nuevo'), 'utf8');
    const priv = parsearConf(texto).conf?.interfaz.privateKey ?? '';
    expect(priv).toMatch(/^[A-Za-z0-9+/]{43}=$/);
    expect(JSON.stringify(d)).not.toContain(priv);
  });

  it('revisarImportado no expone la privada y muestra los comandos hallados', async () => {
    const s = new ServicioWireguard({ rutas, proteger });
    const { privada } = generarParDeClaves();
    const texto = `[Interface]\nPrivateKey = ${privada}\nAddress = 10.0.0.2/32\nPostUp = rm -rf x\n[Peer]\nPublicKey = ${PUB}\nAllowedIPs = 0.0.0.0/0`;
    const r = s.revisarImportado(texto);
    expect(r.ok).toBe(true);
    expect(r.comandos).toEqual([{ clave: 'PostUp', valor: 'rm -rf x' }]);
    expect(r.resumen?.tienePrivada).toBe(true);
    expect(JSON.stringify(r)).not.toContain(privada); // la privada nunca sale en la revisión
  });

  it('importar guarda la versión limpia y rechaza texto inválido', async () => {
    const s = new ServicioWireguard({ rutas, proteger });
    const { privada } = generarParDeClaves();
    const texto = `[Interface]\nPrivateKey = ${privada}\nAddress = 10.0.0.2/32\nPostUp = rm -rf x\n[Peer]\nPublicKey = ${PUB}\nAllowedIPs = 0.0.0.0/0`;
    await s.importar('importado', texto);
    const enDisco = await readFile(rutas.wireguardConf('importado'), 'utf8');
    expect(enDisco).not.toContain('PostUp');
    await expect(s.importar('vacio', 'no es una config')).rejects.toThrow();
  });

  it('activar/desactivar usan la plataforma inyectada; sin ella, resultado de error', async () => {
    const activarPlataforma = vi.fn(async () => ({ ok: true }) as const);
    const desactivarPlataforma = vi.fn(async () => ({ ok: true }) as const);
    const estadoPlataforma = vi.fn(async () => 'activo' as const);
    const s = new ServicioWireguard({
      rutas,
      proteger,
      activarPlataforma,
      desactivarPlataforma,
      estadoPlataforma,
    });
    s.fijarConfirmadorActivar(async () => true);
    const { privada } = generarParDeClaves();
    await s.guardar('casa', confDe(privada));
    expect(await s.activar('casa')).toEqual({ ok: true });
    expect(activarPlataforma).toHaveBeenCalledWith(rutas.wireguardConf('casa'));
    expect(await s.desactivar('casa')).toEqual({ ok: true });
    expect(desactivarPlataforma).toHaveBeenCalledWith('casa');
    expect(await s.estado('casa')).toBe('activo');

    const sinPlat = new ServicioWireguard({ rutas, proteger });
    expect((await sinPlat.activar('casa')).ok).toBe(false);
    expect(await sinPlat.estado('casa')).toBe('ausente');
  });

  describe('defensa en profundidad (confirmación nativa en main)', () => {
    it('activar SIN confirmador no llama al script elevado (falla cerrado)', async () => {
      const activarPlataforma = vi.fn(async () => ({ ok: true }) as const);
      const s = new ServicioWireguard({ rutas, proteger, activarPlataforma });
      const { privada } = generarParDeClaves();
      await s.guardar('casa', confDe(privada));
      const r = await s.activar('casa');
      expect(r.ok).toBe(false);
      expect(activarPlataforma).not.toHaveBeenCalled();
    });

    it('activar con confirmador=false no llama al script elevado y queda cancelado', async () => {
      const activarPlataforma = vi.fn(async () => ({ ok: true }) as const);
      const s = new ServicioWireguard({ rutas, proteger, activarPlataforma });
      s.fijarConfirmadorActivar(async () => false);
      const { privada } = generarParDeClaves();
      await s.guardar('casa', confDe(privada));
      const r = await s.activar('casa');
      expect(r).toEqual({ ok: false, motivo: 'cancelado' });
      expect(activarPlataforma).not.toHaveBeenCalled();
    });

    it('el confirmador de activación recibe el destino leído del .conf en disco', async () => {
      const activarPlataforma = vi.fn(async () => ({ ok: true }) as const);
      const s = new ServicioWireguard({ rutas, proteger, activarPlataforma });
      let visto: { nombre: string; endpoint?: string; allowedIPs: string[] } | null = null;
      s.fijarConfirmadorActivar(async (d) => {
        visto = d;
        return true;
      });
      const { privada } = generarParDeClaves();
      await s.guardar('casa', confDe(privada));
      await s.activar('casa');
      expect(visto).toEqual({
        nombre: 'casa',
        endpoint: 'vpn.ejemplo.com:51820',
        allowedIPs: ['0.0.0.0/0'],
      });
    });

    it('borrar SIN confirmador no borra el .conf (falla cerrado)', async () => {
      const aPapelera = vi.fn(async () => true);
      const s = new ServicioWireguard({ rutas, proteger, aPapelera });
      const { privada } = generarParDeClaves();
      await s.guardar('casa', confDe(privada));
      await expect(s.borrar('casa')).rejects.toThrow();
      expect(aPapelera).not.toHaveBeenCalled();
      expect(await s.detalle('casa')).not.toBeNull();
    });

    it('borrar con confirmador=false no envía a la papelera ni borra', async () => {
      const aPapelera = vi.fn(async () => true);
      const s = new ServicioWireguard({ rutas, proteger, aPapelera });
      s.fijarConfirmadorBorrar(async () => false);
      const { privada } = generarParDeClaves();
      await s.guardar('casa', confDe(privada));
      await s.borrar('casa');
      expect(aPapelera).not.toHaveBeenCalled();
      expect(await s.detalle('casa')).not.toBeNull();
    });

    it('el confirmador de borrado sabe si el túnel está activo', async () => {
      const estadoPlataforma = vi.fn(async () => 'activo' as const);
      const s = new ServicioWireguard({
        rutas,
        proteger,
        estadoPlataforma,
        aPapelera: async () => true,
      });
      let activoVisto: boolean | null = null;
      s.fijarConfirmadorBorrar(async (d) => {
        activoVisto = d.activo;
        return false;
      });
      const { privada } = generarParDeClaves();
      await s.guardar('casa', confDe(privada));
      await s.borrar('casa');
      expect(activoVisto).toBe(true);
    });

    it('crear con un nombre ya existente no sobrescribe: lanza', async () => {
      const s = new ServicioWireguard({ rutas, proteger });
      const base = {
        nombre: 'casa',
        address: ['10.0.0.5/32'],
        peer: { publicKey: PUB, allowedIPs: ['0.0.0.0/0'], endpoint: 'vpn.ejemplo.com:51820' },
      };
      await s.crear(base);
      await expect(s.crear(base)).rejects.toThrow();
    });

    it('importar con un nombre ya existente no sobrescribe: lanza', async () => {
      const s = new ServicioWireguard({ rutas, proteger });
      const { privada } = generarParDeClaves();
      const texto = `[Interface]\nPrivateKey = ${privada}\nAddress = 10.0.0.2/32\n[Peer]\nPublicKey = ${PUB}\nAllowedIPs = 0.0.0.0/0`;
      await s.importar('casa', texto);
      await expect(s.importar('casa', texto)).rejects.toThrow();
    });
  });
});
