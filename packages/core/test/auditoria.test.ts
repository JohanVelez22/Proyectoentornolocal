import { describe, it, expect } from 'vitest';
import { analizarArchivo, envVersionado } from '../src/auditoria/estaticas';
import {
  archivosExpuestos,
  cabecerasYcookies,
  listadoDirectorios,
  sqlError,
  xssReflejado,
} from '../src/auditoria/dinamicas';
import { auditar } from '../src/auditoria/auditoria';
import type { DepsAuditoria, RespuestaSonda } from '../src/auditoria/tipos';

const sin = (t: string): string => t;
const tipos = (rel: string, cont: string): string[] =>
  analizarArchivo(rel, cont, sin).map((c) => c.tipo);

describe('auditoría: análisis estático del código', () => {
  it('inyección SQL: consulta armada con datos de fuera', () => {
    expect(tipos('x.php', '$r = $db->query("SELECT * FROM u WHERE id=".$_GET["id"]);')).toContain(
      'inyeccion_sql',
    );
    expect(tipos('x.js', 'db.query(`SELECT * FROM u WHERE n=${req.body.n}`)')).toContain(
      'inyeccion_sql',
    );
    expect(tipos('x.py', 'cursor.execute(f"SELECT * FROM u WHERE n={name}")')).toContain(
      'inyeccion_sql',
    );
    // Una consulta preparada NO se marca.
    expect(tipos('x.php', '$db->prepare("SELECT * FROM u WHERE id = ?");')).not.toContain(
      'inyeccion_sql',
    );
  });

  it('inyección de comandos', () => {
    expect(tipos('x.php', 'system("ping ".$_GET["h"]);')).toContain('inyeccion_comandos');
    expect(tipos('x.js', 'exec(`git log ${branch}`)')).toContain('inyeccion_comandos');
    expect(tipos('x.py', 'subprocess.run(cmd, shell=True)')).toContain('inyeccion_comandos');
  });

  it('XSS: salida sin escapar', () => {
    expect(tipos('x.php', 'echo $_GET["nombre"];')).toContain('xss_salida');
    expect(tipos('x.vue', '<div v-html="contenido"></div>')).toContain('xss_salida');
    expect(tipos('x.jsx', '<div dangerouslySetInnerHTML={{__html: x}} />')).toContain('xss_salida');
  });

  it('depuración activada', () => {
    expect(tipos('.env', 'APP_DEBUG=true')).toContain('depuracion_activa');
    expect(tipos('settings.py', 'DEBUG = True')).toContain('depuracion_activa');
    expect(tipos('.env', 'APP_DEBUG=false')).not.toContain('depuracion_activa');
  });

  it('secreto escrito a mano en el código, no en un .env ni de ejemplo', () => {
    expect(tipos('config.js', 'const key = "sk-abcdefghijklmno1234567890";')).toContain(
      'secreto_en_codigo',
    );
    // En un .env es el mecanismo normal: no se marca como «secreto en el código».
    expect(tipos('.env', 'OPENAI_API_KEY=sk-abcdefghijklmno1234567890')).not.toContain(
      'secreto_en_codigo',
    );
    // Un valor de ejemplo no cuenta.
    expect(tipos('config.js', 'const key = "sk-your-key-example";')).not.toContain(
      'secreto_en_codigo',
    );
  });

  it('el detalle sale sin el secreto', () => {
    const casos = analizarArchivo('c.js', 'const t = "sk-abcdefghijklmno1234567890";', (t) =>
      t.replace(/sk-[A-Za-z0-9]+/g, 'sk-***'),
    );
    const sec = casos.find((c) => c.tipo === 'secreto_en_codigo');
    expect(sec?.detalle).not.toContain('abcdefghijklmno');
  });

  it('credenciales débiles y clave de app vacía', () => {
    expect(tipos('.env', 'DB_PASSWORD=')).toContain('credencial_debil');
    expect(tipos('.env', 'DB_PASSWORD=root')).toContain('credencial_debil');
    expect(tipos('.env', 'APP_KEY=')).toContain('clave_insegura');
  });

  it('CORS abierto a cualquiera', () => {
    expect(tipos('x.php', "header('Access-Control-Allow-Origin: *');")).toContain('cors_abierto');
    expect(tipos('x.js', 'app.use(cors())')).toContain('cors_abierto');
  });

  it('.env que podría acabar en el repositorio', () => {
    expect(envVersionado(['.env', '.git/HEAD'], null)).not.toBeNull();
    expect(envVersionado(['.env', '.git/HEAD'], '.env\nnode_modules')).toBeNull();
    expect(envVersionado(['index.php'], null)).toBeNull();
  });
});

const resp = (p: Partial<RespuestaSonda>): RespuestaSonda => ({
  codigo: 200,
  cabeceras: {},
  cuerpo: '',
  fallo: null,
  ...p,
});

describe('auditoría: sondas dinámicas (solo lectura)', () => {
  const senal = new AbortController().signal;

  it('archivo expuesto: 200 con contenido que lo confirma', async () => {
    const sonda = async (ruta: string): Promise<RespuestaSonda> =>
      ruta === '/.env'
        ? resp({ cuerpo: 'APP_KEY=base64:abc\nDB_PASSWORD=x' })
        : resp({ codigo: 404 });
    const casos = await archivosExpuestos(sonda, senal);
    expect(casos.map((c) => c.donde)).toContain('/.env');
  });

  it('no marca si la portada responde a todo (SPA)', async () => {
    const sonda = async (): Promise<RespuestaSonda> =>
      resp({ cuerpo: '<!doctype html><title>App</title>' });
    expect(await archivosExpuestos(sonda, senal)).toHaveLength(0);
  });

  it('inyección SQL por error reflejado', async () => {
    const sonda = async (
      _r: string,
      o: { consulta?: Record<string, string> },
    ): Promise<RespuestaSonda> =>
      o.consulta?.['id']
        ? resp({ cuerpo: 'Warning: mysqli_query(): You have an error in your SQL syntax' })
        : resp({ cuerpo: '<html>ok</html>' });
    expect(await sqlError(sonda, senal)).toHaveLength(1);
  });

  it('XSS reflejado: la marca vuelve sin escapar', async () => {
    const sonda = async (
      _r: string,
      o: { consulta?: Record<string, string> },
    ): Promise<RespuestaSonda> => resp({ cuerpo: `<p>buscaste: ${o.consulta?.['q'] ?? ''}</p>` });
    expect(await xssReflejado(sonda, senal)).toHaveLength(1);
    // Si lo escapa, no hay hallazgo.
    const seguro = async (): Promise<RespuestaSonda> =>
      resp({ cuerpo: '<p>buscaste: &lt;audit&gt;</p>' });
    expect(await xssReflejado(seguro, senal)).toHaveLength(0);
  });

  it('listado de directorios', async () => {
    const sonda = async (ruta: string): Promise<RespuestaSonda> =>
      ruta === '/uploads/'
        ? resp({ cuerpo: '<title>Index of /uploads</title>' })
        : resp({ codigo: 404 });
    expect((await listadoDirectorios(sonda, senal)).map((c) => c.donde)).toContain('/uploads/');
  });

  it('cabeceras, cookies y versión', () => {
    const casos = cabecerasYcookies(
      resp({ cabeceras: { server: 'nginx/1.25.3', 'set-cookie': 'sid=abc; Path=/' } }),
      false,
    );
    const tt = casos.map((c) => c.tipo);
    expect(tt).toContain('sin_cabeceras');
    expect(tt).toContain('cookie_insegura');
    expect(tt).toContain('revela_version');
  });

  it('un sitio blindado no da cabeceras ni cookies flojas', () => {
    const casos = cabecerasYcookies(
      resp({
        cabeceras: {
          'x-content-type-options': 'nosniff',
          'x-frame-options': 'DENY',
          'content-security-policy': "default-src 'self'",
          'referrer-policy': 'no-referrer',
          'set-cookie': 'sid=abc; HttpOnly; SameSite=Lax',
          server: 'nginx',
        },
      }),
      false,
    );
    expect(casos).toHaveLength(0);
  });
});

describe('auditoría: orquestador', () => {
  const senal = new AbortController().signal;
  const deps = (
    archivos: Record<string, string>,
    sonda?: DepsAuditoria['sonda'],
  ): DepsAuditoria => ({
    arbol: async () => Object.keys(archivos),
    leer: async (rel) => archivos[rel] ?? null,
    sonda,
    senal,
    limpiar: (t) => t,
  });

  it('ordena por gravedad y agrupa por tipo', async () => {
    const r = await auditar(
      deps({
        'a.php': 'system("x ".$_GET["c"]);\necho $_GET["n"];',
        'b.php': 'echo $_GET["m"];',
        '.env': 'APP_DEBUG=true',
      }),
      { sondas: false, capturas: false },
    );
    expect(r.estado).toBe('lista');
    // crítico (inyeccion_comandos) va antes que alto (xss_salida/depuracion).
    expect(r.hallazgos[0]!.nivel).toBe('critico');
    const xss = r.hallazgos.find((h) => h.tipo === 'xss_salida');
    expect(xss?.total).toBe(2); // dos echo en dos archivos
    expect(r.archivosMirados).toBe(3);
  });

  it('sin sondas si no se piden', async () => {
    const r = await auditar(deps({ 'a.js': 'const x=1;' }), { sondas: true, capturas: false });
    expect(r.conSondas).toBe(false);
  });

  it('con sondas cuando la portada responde', async () => {
    const sonda: DepsAuditoria['sonda'] = async (ruta) =>
      ruta === '/' ? resp({ cabeceras: { server: 'nginx/1.2' } }) : resp({ codigo: 404 });
    const r = await auditar(deps({ 'a.js': 'const x=1;' }, sonda), {
      sondas: true,
      capturas: false,
    });
    expect(r.conSondas).toBe(true);
    expect(r.hallazgos.some((h) => h.tipo === 'revela_version')).toBe(true);
  });

  it('el resultado valida contra su esquema', async () => {
    const { ResultadoAuditoriaSeguridadSchema } = await import('../src/auditoria/tipos');
    const r = await auditar(deps({ 'a.php': 'echo $_GET["n"];' }), {
      sondas: false,
      capturas: false,
    });
    expect(ResultadoAuditoriaSeguridadSchema.safeParse(r).success).toBe(true);
  });

  it('corre las auditorías propias del proyecto (.md) en la fase dinámica', async () => {
    const sonda: DepsAuditoria['sonda'] = async (ruta) =>
      ruta === '/' ? resp({ cuerpo: 'ok' }) : resp({ cuerpo: '<h1>phpMyAdmin</h1>' });
    const d: DepsAuditoria = {
      ...deps({ 'a.js': 'const x=1;' }, sonda),
      reglasPersonalizadas: async () => [
        {
          nombre: 'admin',
          md: '# Auditoría: Panel\nNivel: alto\nPedir: /admin\nSi aparece: «phpMyAdmin»\nMensaje: Panel expuesto',
        },
        { nombre: 'rota', md: 'esto no es una auditoría válida' },
      ],
    };
    const r = await auditar(d, { sondas: true, capturas: false });
    expect(r.personalizados).toHaveLength(1); // la regla rota se salta
    expect(r.personalizados[0]!.donde).toBe('/admin');
    expect(r.personalizados[0]!.nivel).toBe('alto');
  });

  it('no carga auditorías propias sin sondas', async () => {
    const d: DepsAuditoria = {
      ...deps({ 'a.js': 'const x=1;' }),
      reglasPersonalizadas: async () => [
        { nombre: 'x', md: '# Auditoría: X\nNivel: alto\nPedir: /x\nSi responde: 200\nMensaje: m' },
      ],
    };
    const r = await auditar(d, { sondas: false, capturas: false });
    expect(r.personalizados).toEqual([]);
  });
});
