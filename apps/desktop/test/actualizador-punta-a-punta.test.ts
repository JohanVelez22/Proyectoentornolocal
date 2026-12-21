import { createHash, generateKeyPairSync, sign, type KeyObject } from 'node:crypto';
import {
  createWriteStream,
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
} from 'node:fs';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { load } from 'js-yaml';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import type { ConfigActualizaciones } from '@pel/core';
import { ServicioActualizador } from '../src/main/actualizador';
import { crearMotorElectron, type AutoUpdaterMinimo } from '../src/main/actualizadorElectron';
import { CLAVE_PUBLICA_RELEASES } from '../src/main/claveFirma';

/**
 * Prueba de punta a punta del actualizador (G1d): el servicio real y el motor real contra un
 * servidor HTTP local de prueba (127.0.0.1, puerto aleatorio) que sirve `latest.yml`, su firma y
 * un instalador FALSO. La clave Ed25519 se genera aquí, en memoria: nunca se escribe en el
 * repositorio ni se toca la clave pública real. No se publica nada ni se ejecuta ningún instalador:
 * `quitAndInstall` es un doble que solo cuenta la llamada.
 *
 * Lo único falso es `electron-updater` (necesita el `app` de Electron): `crearUpdaterHttp` hace lo
 * mismo que él (lee `latest.yml`, descarga los archivos a una carpeta y devuelve sus rutas), sin
 * verificar nada por su cuenta, para que lo que se pruebe sea la verificación de WolfCore Dev.
 */

type Modo =
  'ok' | 'firma_alterada' | 'firma_ajena' | 'yml_alterado' | 'corte_socket' | 'corte_limpio';

const VERSION_ACTUAL = '0.1.0';
const VERSION_NUEVA = '0.1.1';
const NOMBRE = `WolfCore-Dev-Setup-${VERSION_NUEVA}.exe`;
const NOTAS = '### Novedades de 0.1.1\n\n- Corrección de prueba.';
// Instalador falso: bytes deterministas, nada ejecutable.
const INSTALADOR = Buffer.from(Array.from({ length: 200_000 }, (_, i) => (i * 31 + 7) % 251));
const SHA512 = createHash('sha512').update(INSTALADOR).digest('base64');
const YML = [
  `version: ${VERSION_NUEVA}`,
  'files:',
  `  - url: ${NOMBRE}`,
  `    sha512: ${SHA512}`,
  `    size: ${INSTALADOR.length}`,
  `path: ${NOMBRE}`,
  `sha512: ${SHA512}`,
  "releaseDate: '2026-12-01T00:00:00.000Z'",
  '',
].join('\n');

function par(): { privada: KeyObject; publica: string } {
  const { privateKey, publicKey } = generateKeyPairSync('ed25519');
  const spki = publicKey.export({ type: 'spki', format: 'der' });
  return { privada: privateKey, publica: spki.subarray(spki.length - 32).toString('base64') };
}
const PAR = par();
const PAR_AJENO = par();
const firmar = (datos: Buffer, k: KeyObject): string => sign(null, datos, k).toString('base64');

let servidor: http.Server;
let puerto = 0;
let modo: Modo = 'ok';
let pedidos: string[] = [];
const carpetas: string[] = [];

beforeAll(async () => {
  servidor = http.createServer((req, res) => {
    const ruta = req.url ?? '';
    pedidos.push(ruta);
    const base = `/v${VERSION_NUEVA}`;
    if (ruta === `${base}/latest.yml`) {
      const yml = modo === 'yml_alterado' ? YML.replace(SHA512, 'A'.repeat(86) + '==') : YML;
      res.writeHead(200, { 'Content-Type': 'text/yaml' });
      res.end(yml);
    } else if (ruta === `${base}/latest.yml.sig`) {
      let firma = Buffer.from(firmar(Buffer.from(YML), PAR.privada), 'base64');
      if (modo === 'firma_alterada') firma[10] = firma[10]! ^ 0xff;
      if (modo === 'firma_ajena')
        firma = Buffer.from(firmar(Buffer.from(YML), PAR_AJENO.privada), 'base64');
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      res.end(firma.toString('base64'));
    } else if (ruta === `${base}/${NOMBRE}`) {
      const mitad = Math.floor(INSTALADOR.length / 2);
      if (modo === 'corte_socket') {
        // Dice que manda todo y corta la conexión a la mitad.
        res.writeHead(200, { 'Content-Length': INSTALADOR.length });
        res.write(INSTALADOR.subarray(0, mitad), () => req.socket.destroy());
      } else if (modo === 'corte_limpio') {
        // Termina «bien» pero con la mitad de los bytes (sin Content-Length).
        res.writeHead(200);
        res.end(INSTALADOR.subarray(0, mitad));
      } else {
        res.writeHead(200, { 'Content-Length': INSTALADOR.length });
        res.end(INSTALADOR);
      }
    } else {
      res.writeHead(404);
      res.end();
    }
  });
  await new Promise<void>((r) => servidor.listen(0, '127.0.0.1', r));
  puerto = (servidor.address() as AddressInfo).port;
});

afterAll(async () => {
  servidor.closeAllConnections();
  await new Promise<void>((r) => servidor.close(() => r()));
  for (const c of carpetas)
    rmSync(c, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});

afterEach(() => {
  modo = 'ok';
  pedidos = [];
});

const base = (): string => `http://127.0.0.1:${puerto}/v${VERSION_NUEVA}`;

/** Lo que hace `electron-updater`, sin verificar nada: lee `latest.yml`, baja los archivos, devuelve rutas. */
function crearUpdaterHttp(carpeta: string) {
  const llamadas = { instalar: [] as [boolean | undefined, boolean | undefined][], descargas: 0 };
  const oyentes = new Set<(p: { percent: number }) => void>();
  const u: AutoUpdaterMinimo = {
    autoDownload: true,
    autoInstallOnAppQuit: true,
    allowDowngrade: true,
    allowPrerelease: true,
    disableWebInstaller: false,
    logger: null,
    setFeedURL: () => undefined,
    async checkForUpdates() {
      const doc = load(await (await fetch(`${base()}/latest.yml`)).text()) as {
        version: string;
        files: unknown;
        path: unknown;
        sha512: unknown;
      };
      return {
        updateInfo: { ...doc, tag: `v${doc.version}`, releaseNotes: NOTAS },
      };
    },
    async downloadUpdate() {
      llamadas.descargas++;
      const doc = load(await (await fetch(`${base()}/latest.yml`)).text()) as {
        files: { url: string }[];
      };
      const rutas: string[] = [];
      for (const f of doc.files) {
        const ruta = path.join(carpeta, f.url);
        const r = await fetch(`${base()}/${f.url}`);
        try {
          await pipeline(Readable.fromWeb(r.body as never), createWriteStream(ruta));
        } catch (e) {
          // Como cualquier descargador: si la conexión se corta, no deja el archivo a medias.
          rmSync(ruta, { force: true });
          throw e;
        }
        rutas.push(ruta);
      }
      for (const o of oyentes) o({ percent: 100 });
      return rutas;
    },
    quitAndInstall(silencioso, reabrir) {
      llamadas.instalar.push([silencioso, reabrir]);
    },
    on(_e, f) {
      oyentes.add(f);
    },
    off(_e, f) {
      oyentes.delete(f);
    },
  };
  return { u, llamadas };
}

function montar(clave: string = PAR.publica) {
  const carpeta = mkdtempSync(path.join(os.tmpdir(), 'pel-act-e2e-'));
  carpetas.push(carpeta);
  const { u, llamadas } = crearUpdaterHttp(carpeta);
  const orden: string[] = [];
  let cfg: ConfigActualizaciones = { buscarAlAbrir: true, omitida: null, ultimaComprobacion: null };
  const motor = crearMotorElectron(u, () => undefined, {
    indice: 'latest.yml',
    clavePublica: clave,
    fuentePruebas: {
      urlBase: () => base(),
      permitida: (x) =>
        x.protocol === 'http:' && x.hostname === '127.0.0.1' && x.port === String(puerto),
    },
  });
  const servicio = new ServicioActualizador({
    motor: {
      comprobar: () => motor.comprobar(),
      descargar: (p) => motor.descargar(p),
      instalar: () => {
        orden.push('instalar');
        return motor.instalar();
      },
    },
    versionActual: () => VERSION_ACTUAL,
    empaquetada: true,
    claveConfigurada: true,
    confirmarInstalacion: async (v) => {
      orden.push(`confirmar ${v}`);
      return true;
    },
    leer: async () => cfg,
    guardar: async (c) => {
      cfg = { ...cfg, ...c };
    },
    respaldoPrevio: async () => {
      orden.push('respaldo');
      return 'respaldo-de-prueba';
    },
    emitir: () => undefined,
    ahora: () => new Date('2026-12-01T00:00:00Z'),
  });
  return { servicio, carpeta, llamadas, orden };
}

// Servidor local, firmas y descargas reales: con toda la suite en paralelo puede pasar de los 5 s por defecto.
describe(
  'actualizador de punta a punta: 0.1.0 → 0.1.1 contra un servidor local',
  { timeout: 30_000 },
  () => {
    it('la clave de la prueba es otra, distinta de la real, y vive solo en memoria', () => {
      expect(PAR.publica).not.toBe(CLAVE_PUBLICA_RELEASES);
      expect(PAR.publica).not.toBe(PAR_AJENO.publica);
      expect(servidor.address()).toMatchObject({ address: '127.0.0.1' });
    });

    it('firma válida: se ofrece con sus notas, se descarga, verifica y llega a «lista»; instala tras confirmar y respaldar', async () => {
      const { servicio, carpeta, llamadas, orden } = montar();
      await servicio.iniciar();
      const e1 = await servicio.comprobar({ manual: true });
      expect(e1.fase).toBe('disponible');
      expect(e1.actual).toBe(VERSION_ACTUAL);
      expect(e1.nueva).toBe(VERSION_NUEVA);
      expect(e1.notas).toContain('Novedades de 0.1.1');

      const e2 = await servicio.descargar();
      expect(e2.fase).toBe('lista');
      expect(e2.progreso).toBe(100);
      expect(readFileSync(path.join(carpeta, NOMBRE)).equals(INSTALADOR)).toBe(true);
      // El instalador solo se pidió DESPUÉS de leer y comprobar la firma.
      const iSig = pedidos.indexOf(`/v${VERSION_NUEVA}/latest.yml.sig`);
      const iExe = pedidos.indexOf(`/v${VERSION_NUEVA}/${NOMBRE}`);
      expect(iSig).toBeGreaterThan(-1);
      expect(iExe).toBeGreaterThan(iSig);
      // Nada se instala solo.
      expect(llamadas.instalar).toEqual([]);

      await servicio.instalar(true);
      expect(orden).toEqual([`confirmar ${VERSION_NUEVA}`, 'respaldo', 'instalar']);
      expect(llamadas.instalar).toEqual([[true, true]]);
    });

    it.each(['firma_alterada', 'firma_ajena'] as const)(
      '%s: se rechaza antes de pedir el instalador y no se instala nada',
      async (m) => {
        modo = m;
        const { servicio, carpeta, llamadas } = montar();
        await servicio.iniciar();
        expect((await servicio.comprobar({ manual: true })).fase).toBe('disponible');
        await expect(servicio.descargar()).rejects.toMatchObject({
          codigo: 'actualizador.firma_invalida',
        });
        expect(servicio.estado().fase).toBe('error');
        expect(servicio.estado().error).toBe('actualizador.firma_invalida');
        expect(pedidos).not.toContain(`/v${VERSION_NUEVA}/${NOMBRE}`);
        expect(llamadas.descargas).toBe(0);
        expect(readdirSync(carpeta)).toEqual([]);
        await expect(servicio.instalar(true)).rejects.toMatchObject({
          codigo: 'actualizador.sin_actualizacion',
        });
        expect(llamadas.instalar).toEqual([]);
      },
    );

    it('un latest.yml cambiado después de firmar (otro sha512) también se rechaza', async () => {
      modo = 'yml_alterado';
      const { servicio, carpeta, llamadas } = montar();
      await servicio.iniciar();
      await servicio.comprobar({ manual: true });
      await expect(servicio.descargar()).rejects.toMatchObject({
        codigo: 'actualizador.firma_invalida',
      });
      expect(llamadas.descargas).toBe(0);
      expect(readdirSync(carpeta)).toEqual([]);
    });

    it('descarga cortada con la conexión (socket): error, nada queda a medias y no se instala', async () => {
      modo = 'corte_socket';
      const { servicio, carpeta, llamadas } = montar();
      await servicio.iniciar();
      await servicio.comprobar({ manual: true });
      await expect(servicio.descargar()).rejects.toBeInstanceOf(Error);
      expect(servicio.estado().fase).toBe('error');
      expect(servicio.estado().error).toMatch(/^actualizador\./);
      expect(readdirSync(carpeta)).toEqual([]);
      await expect(servicio.instalar(true)).rejects.toMatchObject({
        codigo: 'actualizador.sin_actualizacion',
      });
      expect(llamadas.instalar).toEqual([]);
    });

    it('descarga que termina «bien» pero con la mitad de los bytes: el sha512 la rechaza y se BORRA', async () => {
      modo = 'corte_limpio';
      const { servicio, carpeta, llamadas } = montar();
      await servicio.iniciar();
      await servicio.comprobar({ manual: true });
      await expect(servicio.descargar()).rejects.toMatchObject({
        codigo: 'actualizador.firma_invalida',
      });
      // Llegó a bajar el archivo (lo pidió y lo escribió) y la verificación lo borró.
      expect(llamadas.descargas).toBe(1);
      expect(pedidos).toContain(`/v${VERSION_NUEVA}/${NOMBRE}`);
      expect(existsSync(path.join(carpeta, NOMBRE))).toBe(false);
      expect(servicio.estado().fase).toBe('error');
      expect(llamadas.instalar).toEqual([]);
    });

    it('el actualizador de la app nunca recibe la fuente de pruebas (solo existe en el motor y en esta prueba)', () => {
      const dir = path.join(__dirname, '..', 'src');
      const todos = (d: string): string[] =>
        readdirSync(d, { withFileTypes: true }).flatMap((e) =>
          e.isDirectory() ? todos(path.join(d, e.name)) : [path.join(d, e.name)],
        );
      const archivos = todos(dir).filter((f) => /\.(ts|vue)$/.test(f));
      expect(archivos.length).toBeGreaterThan(100);
      const usan = archivos.filter((f) => readFileSync(f, 'utf8').includes('fuentePruebas'));
      // Toda llamada a crearMotorElectron( lleva como mucho 2 argumentos (nunca las opciones con la fuente de pruebas).
      for (const f of archivos) {
        const t = readFileSync(f, 'utf8');
        for (const m of t.matchAll(/crearMotorElectron\(/g)) {
          let prof = 1;
          let i2 = m.index! + m[0].length;
          let comas = 0;
          for (; i2 < t.length && prof > 0; i2++) {
            const c = t[i2];
            if (c === '(' || c === '[' || c === '{') prof++;
            else if (c === ')' || c === ']' || c === '}') prof--;
            else if (c === ',' && prof === 1) comas++;
          }
          const args = comas + 1 - (/,\s*\)$/.test(t.slice(m.index!, i2)) ? 1 : 0);
          if (f.endsWith('actualizadorElectron.ts')) continue;
          expect(
            args,
            `${path.basename(f)}: crearMotorElectron con ${args} argumentos`,
          ).toBeLessThanOrEqual(2);
        }
      }
      expect(usan.map((f) => path.basename(f))).toEqual(['actualizadorElectron.ts']);
    });
  },
);
