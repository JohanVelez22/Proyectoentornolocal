import { describe, expect, it } from 'vitest';
import {
  SALIDA_WG,
  interpretarEstadoTunel,
  scriptActivarTunel,
  scriptDesactivarTunel,
  scriptEstadoTunel,
  scriptVerificarFirmaInstalador,
  validarExeWireguard,
  validarNombreTunel,
  validarRutaConf,
} from '../src/plataforma/wireguardWin';

const EXE = 'C:\\Program Files\\WireGuard\\wireguard.exe';
const CONF = 'C:\\Users\\ana\\AppData\\Local\\WolfCoreDev\\wireguard\\casa.conf';

describe('WireGuard Windows: validadores', () => {
  it('acepta rutas y nombres correctos', () => {
    expect(() => validarExeWireguard(EXE)).not.toThrow();
    expect(() => validarRutaConf(CONF)).not.toThrow();
    expect(() => validarNombreTunel('casa')).not.toThrow();
  });

  it('rechaza rutas/nombres peligrosos', () => {
    expect(() => validarExeWireguard('C:\\x\\otro.exe')).toThrow();
    expect(() => validarExeWireguard('C:\\x\\..\\wireguard.exe')).toThrow();
    expect(() => validarRutaConf('C:\\x\\casa.txt')).toThrow();
    expect(() => validarRutaConf('C:\\x\\..\\casa.conf')).toThrow();
    expect(() => validarNombreTunel('con espacio')).toThrow();
    expect(() => validarNombreTunel('a/b')).toThrow();
  });
});

describe('WireGuard Windows: script de activación', () => {
  const s = scriptActivarTunel(EXE, CONF, null);

  it('verifica la firma Authenticode de WireGuard LLC antes de instalar el servicio', () => {
    expect(s).toContain('Get-AuthenticodeSignature');
    expect(s).toContain("'Valid'");
    expect(s).toContain('WireGuard LLC');
    // La verificación de firma va ANTES de lanzar el proceso.
    expect(s.indexOf('WireGuard LLC')).toBeLessThan(s.indexOf('/installtunnelservice'));
  });

  it('lanza /installtunnelservice sin shell y sin ventana', () => {
    expect(s).toContain('/installtunnelservice');
    expect(s).toContain('$i.UseShellExecute = $false');
    expect(s).toContain('$i.CreateNoWindow = $true');
    expect(s).not.toMatch(/Add-Type/);
    expect(s).not.toMatch(/TEMP/);
  });

  it('respeta el plazo del permiso si se pasa', () => {
    const conPlazo = scriptActivarTunel(EXE, CONF, 1000);
    expect(conPlazo).toContain('ToUnixTimeMilliseconds');
    expect(conPlazo).toContain('1000');
  });

  it('rechaza un exe o conf inválidos', () => {
    expect(() => scriptActivarTunel('C:\\x\\malo.exe', CONF, null)).toThrow();
    expect(() => scriptActivarTunel(EXE, 'C:\\x\\malo.txt', null)).toThrow();
  });
});

describe('WireGuard Windows: desactivar y estado', () => {
  it('desactiva por nombre con /uninstalltunnelservice', () => {
    const s = scriptDesactivarTunel(EXE, 'casa', null);
    expect(s).toContain('/uninstalltunnelservice');
    expect(s).toContain('Get-AuthenticodeSignature');
  });

  it('el script de estado consulta el servicio del túnel sin elevar', () => {
    const s = scriptEstadoTunel('casa');
    expect(s).toContain('Get-Service');
    expect(s).toContain('WireGuardTunnel$');
    expect(s).not.toContain('Start-Process');
  });

  it('interpreta la salida del estado', () => {
    expect(interpretarEstadoTunel('Running')).toBe('activo');
    expect(interpretarEstadoTunel('Stopped')).toBe('inactivo');
    expect(interpretarEstadoTunel('ausente')).toBe('ausente');
    expect(interpretarEstadoTunel('')).toBe('ausente');
  });
});

describe('WireGuard Windows: verificar firma del instalador', () => {
  it('comprueba firma válida de WireGuard LLC', () => {
    const s = scriptVerificarFirmaInstalador('C:\\tmp\\wireguard-installer.exe');
    expect(s).toContain('Get-AuthenticodeSignature');
    expect(s).toContain('WireGuard LLC');
    expect(s).toContain("'valida'");
  });
  it('rechaza una ruta de instalador inválida', () => {
    expect(() => scriptVerificarFirmaInstalador('..\\x')).toThrow();
  });
});

describe('WireGuard Windows: códigos de salida distintos', () => {
  it('cada fallo tiene su propio código', () => {
    const codigos = new Set(Object.values(SALIDA_WG));
    expect(codigos.size).toBe(Object.values(SALIDA_WG).length);
  });
});
