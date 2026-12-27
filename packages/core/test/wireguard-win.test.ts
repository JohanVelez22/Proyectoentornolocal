import { describe, expect, it } from 'vitest';
import {
  SALIDA_WG,
  interpretarEstadoTunel,
  scriptActivarTunel,
  scriptDesactivarTunel,
  scriptEstadoTunel,
  scriptInstalarWireguard,
  scriptVerificarFirmaInstalador,
  validarInstaladorWg,
  validarNombreTunel,
  validarRutaConf,
} from '../src/plataforma/wireguardWin';

const CONF = 'C:\\Users\\ana\\AppData\\Local\\WolfCoreDev\\wireguard\\casa.conf';
const MSI =
  'C:\\Users\\ana\\AppData\\Local\\WolfCoreDev\\wireguard\\instalador\\wireguard-amd64-1.1.1.msi';
const LOG = 'C:\\Users\\ana\\AppData\\Local\\WolfCoreDev\\wireguard\\instalador\\instalar.log';
const SHA = '7bfed60ad61b785c914b38b61555a975488e1d3ec472dbfb2fcdf498fca75242';

describe('WireGuard Windows: validadores', () => {
  it('acepta rutas .conf y nombres correctos', () => {
    expect(() => validarRutaConf(CONF)).not.toThrow();
    expect(() => validarNombreTunel('casa')).not.toThrow();
  });
  it('rechaza rutas/nombres peligrosos', () => {
    expect(() => validarRutaConf('C:\\x\\casa.txt')).toThrow();
    expect(() => validarRutaConf('C:\\x\\..\\casa.conf')).toThrow();
    expect(() => validarNombreTunel('con espacio')).toThrow();
    expect(() => validarNombreTunel('a/b')).toThrow();
  });
});

describe('WireGuard Windows: script de activación (endurecido)', () => {
  const s = scriptActivarTunel(CONF, null);

  it('construye el exe desde Program Files (no se recibe de fuera) y lo bloquea', () => {
    expect(s).toContain("[IO.Path]::Combine($env:ProgramFiles, 'WireGuard', 'wireguard.exe')");
    expect(s).toContain('[IO.FileShare]::Read'); // candado contra swap (TOCTOU)
  });

  it('comprueba la firma a fondo: RDN exactos y raíz en LocalMachine\\Root, antes de instalar', () => {
    expect(s).toContain('Get-AuthenticodeSignature');
    expect(s).toContain("-ceq 'CN=WireGuard LLC'"); // exacto, no subcadena
    expect(s).toContain("-ceq 'O=WireGuard LLC'");
    expect(s).toContain('Cert:\\LocalMachine\\Root');
    expect(s.indexOf('CN=WireGuard LLC')).toBeLessThan(s.indexOf('/installtunnelservice'));
  });

  it('rechaza scripts peligrosos y re-valida el .conf dentro del script elevado', () => {
    expect(s).toContain('DangerousScriptExecution');
    expect(s).toContain('[IO.File]::ReadAllText($conf)');
    expect(s).toContain('PostUp|PreUp|PostDown|PreDown');
    // la re-lectura del .conf va antes de lanzar el servicio
    expect(s.indexOf('ReadAllText')).toBeLessThan(s.indexOf('/installtunnelservice'));
  });

  it('lanza sin shell, sin ventana, sin Add-Type ni %TEMP%', () => {
    expect(s).toContain('/installtunnelservice');
    expect(s).toContain('$i.UseShellExecute = $false');
    expect(s).toContain('$i.CreateNoWindow = $true');
    expect(s).not.toMatch(/Add-Type/);
    expect(s).not.toMatch(/TEMP/);
  });

  it('respeta el plazo del permiso y rechaza un conf inválido', () => {
    expect(scriptActivarTunel(CONF, 1000)).toContain('1000');
    expect(() => scriptActivarTunel('C:\\x\\malo.txt', null)).toThrow();
  });
});

describe('WireGuard Windows: desactivar y estado', () => {
  it('desactiva por nombre con /uninstalltunnelservice, con exe de Program Files y firma', () => {
    const s = scriptDesactivarTunel('casa', null);
    expect(s).toContain('/uninstalltunnelservice');
    expect(s).toContain("'WireGuard', 'wireguard.exe'");
    expect(s).toContain("-ceq 'CN=WireGuard LLC'");
    expect(() => scriptDesactivarTunel('mal nombre', null)).toThrow();
  });

  it('el estado consulta el servicio sin elevar', () => {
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

describe('WireGuard Windows: verificar firma del instalador (a fondo)', () => {
  it('exige estado Valid, RDN exactos y raíz en LocalMachine\\Root', () => {
    const s = scriptVerificarFirmaInstalador('C:\\tmp\\wireguard-installer.exe');
    expect(s).toContain("-ceq 'CN=WireGuard LLC'");
    expect(s).toContain('Cert:\\LocalMachine\\Root');
    expect(s).toContain("'valida'");
  });
  it('rechaza una ruta de instalador inválida', () => {
    expect(() => scriptVerificarFirmaInstalador('..\\x')).toThrow();
  });
});

describe('WireGuard Windows: códigos de salida distintos', () => {
  it('cada fallo tiene su propio código', () => {
    const codigos = Object.values(SALIDA_WG);
    expect(new Set(codigos).size).toBe(codigos.length);
  });
});

describe('WireGuard Windows: script de instalación elevado (dos barreras, TOCTOU)', () => {
  const s = scriptInstalarWireguard(MSI, SHA, LOG, null);

  it('bloquea el archivo contra escritura antes de comprobarlo (candado anti-swap)', () => {
    expect(s).toContain('[IO.FileShare]::Read');
    // El candado se abre ANTES de la firma y el hash, y se suelta en finally.
    expect(s.indexOf('[IO.File]::Open')).toBeLessThan(s.indexOf('Get-AuthenticodeSignature'));
    expect(s).toContain('finally { if ($lock) { $lock.Dispose() } }');
  });

  it('repite la barrera de firma de «WireGuard LLC» DENTRO del script elevado', () => {
    expect(s).toContain('Get-AuthenticodeSignature');
    expect(s).toContain("-ceq 'CN=WireGuard LLC'");
    expect(s).toContain("-ceq 'O=WireGuard LLC'");
    expect(s).toContain('Cert:\\LocalMachine\\Root');
  });

  it('repite la barrera del SHA-256 contra el pin (literal) y corta si no coincide', () => {
    expect(s).toContain('[Security.Cryptography.SHA256]::Create()');
    expect(s).toContain('ComputeHash($lock)');
    expect(s).toContain(SHA); // el pin entra como literal, no del renderer
    expect(s).toContain(`if ($h -ne $esperada) { exit ${SALIDA_WG.shaDistinto} }`);
  });

  it('lanza msiexec desde System32 con argumentos como lista, silencioso y con registro', () => {
    expect(s).toContain("[IO.Path]::Combine([Environment]::SystemDirectory, 'msiexec.exe')");
    expect(s).toContain("$i.ArgumentList.Add('/i')");
    expect(s).toContain('$i.ArgumentList.Add($exe)');
    expect(s).toContain("$i.ArgumentList.Add('/qn')");
    expect(s).toContain("$i.ArgumentList.Add('/norestart')");
    expect(s).toContain("$i.ArgumentList.Add('/l*v')");
    expect(s).toContain('$i.ArgumentList.Add($log)');
    expect(s).toContain('$i.UseShellExecute = $false');
    // La firma y el hash se comprueban ANTES de arrancar msiexec.
    expect(s.indexOf('ComputeHash($lock)')).toBeLessThan(s.indexOf('msiexec.exe'));
  });

  it('valida ruta del MSI, huella y ruta del registro', () => {
    expect(() => validarInstaladorWg(MSI, SHA, LOG)).not.toThrow();
    expect(() => validarInstaladorWg('C:\\x\\a.txt', SHA, LOG)).toThrow();
    expect(() => validarInstaladorWg('C:\\x\\..\\a.msi', SHA, LOG)).toThrow();
    expect(() => validarInstaladorWg(MSI, 'no-hex', LOG)).toThrow();
    expect(() => validarInstaladorWg(MSI, SHA, 'C:\\x\\a.txt')).toThrow();
  });
});
