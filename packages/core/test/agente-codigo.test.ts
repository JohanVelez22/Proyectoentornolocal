import { mkdir, readFile, symlink, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  aplicarReemplazos,
  archivoEnCurso,
  interpretar,
  separarPlan,
  leerLineaAsistente,
  listarProyecto,
  partesDe,
  componer,
  rutaAgente,
  ServicioAgente,
  SesionesAgente,
  textoVisible,
  type EventoAgente,
  type MotorPreparado,
  type PeticionAgente,
} from '../src';
import { carpetaTemporal } from './temporales';

let raiz: string;
let datos: string;
let servicio: ServicioAgente;
const poner = async (r: string, t: string | Buffer): Promise<void> => {
  await mkdir(path.dirname(path.join(raiz, r)), { recursive: true });
  await writeFile(path.join(raiz, r), t);
};
const leer = (r: string): Promise<string> => readFile(path.join(raiz, r), 'utf8');

const INDEX =
  '<?php\n$titulo = "Tienda";\n\nfunction total($a, $b) {\n    return $a - $b;\n}\n\necho $titulo;\necho total(2, 3);\n';

/** Un modelo de mentira: contesta lo que toca en cada vuelta y anota lo que recibió. */
function modelo(
  respuestas: string[],
  o: { local?: boolean; letraALetra?: boolean } = {},
): { recibido: string[]; chat: { prepararMotor(): Promise<MotorPreparado> } } {
  const recibido: string[] = [];
  return {
    recibido,
    chat: {
      prepararMotor: async () => ({
        nombre: 'Prueba',
        modelo: 'mini',
        local: o.local ?? true,
        conversar: async (mensajes, x) => {
          recibido.push(mensajes.map((m) => m.texto).join('\n---\n'));
          const t = respuestas.shift() ?? 'Listo.';
          // Como un modelo que manda pocos caracteres por trozo.
          if (o.letraALetra) for (const c of t) x.alTexto(c);
          else x.alTexto(t);
          return { texto: t };
        },
      }),
    },
  };
}
const pet = (texto: string, mas: Partial<PeticionAgente> = {}): PeticionAgente => ({
  id: 'p1',
  sitioId: 's',
  sesionId: null,
  texto,
  motor: { tipo: 'auto' },
  idioma: 'es',
  ...mas,
});
const pedir = (m: ReturnType<typeof modelo>, p: PeticionAgente, senal?: AbortSignal) =>
  servicio.proponer(p, {
    chat: m.chat,
    clave: async () => null,
    alEvento: () => undefined,
    ...(senal ? { senal } : {}),
  });

beforeEach(async () => {
  raiz = await carpetaTemporal('agente-p');
  datos = await carpetaTemporal('agente-d');
  servicio = new ServicioAgente({
    sesiones: new SesionesAgente({ carpeta: () => datos }),
    sitio: async () => ({ carpeta: raiz, tipo: 'php' }),
    asistentes: async () => [
      { id: 'claude-code', nombre: 'Claude Code', instalado: true },
      { id: 'opencode', nombre: 'Opencode', instalado: true },
    ],
    ejecutable: async () => ({
      cmd: process.execPath,
      previos: [path.join(datos, 'falso.mjs')],
      nombre: 'Claude Code',
    }),
  });
  await poner('index.php', INDEX);
  await poner('.env', 'APP_KEY=secreta');
  await poner('node_modules/x/index.js', 'x');
});

const EDITAR = (antes: string, despues: string, ruta = 'index.php'): string =>
  `Corrijo la suma.\n<edit path="${ruta}">\n<<<<<<< SEARCH\n${antes}\n=======\n${despues}\n>>>>>>> REPLACE\n</edit>`;

describe('lo que escribe el modelo', () => {
  it('separa las órdenes del texto, quita el razonamiento y detecta una respuesta cortada', () => {
    const r = interpretar(
      `<think>pienso</think>Miro.\n<read path="a.php"/><search>total</search>\n<create path="b.css">\n\`\`\`css\nb{}\n\`\`\`\n</create><delete path='c.js'/>`,
    );
    expect(r.texto).toBe('Miro.');
    expect(r.ordenes).toEqual([
      { tipo: 'leer', ruta: 'a.php' },
      { tipo: 'buscar', texto: 'total' },
      { tipo: 'crear', ruta: 'b.css', contenido: 'b{}\n' },
      { tipo: 'borrar', ruta: 'c.js' },
    ]);
    const cortada = interpretar('Ya.\n<create path="x.js">\nalgo');
    expect([cortada.aMedias, cortada.ordenes.length]).toEqual([true, 0]);
    expect(textoVisible('Hola <edi')).toBe('Hola');
    expect(textoVisible('Si a < b, bien')).toBe('Si a < b, bien');
  });
  it('sin el cierre: vale si el contenido está entero; si no, se pide otra vez', () => {
    const r = interpretar(
      'Va.\n<create path="a.php">\n```php\n<p>hola</p>\n```\n\n<edit path="b.php">\n<<<<<<< SEARCH\nx\n=======\ny\n>>>>>>> REPLACE\n</edit>',
    );
    expect(r).toEqual({
      ordenes: [
        { tipo: 'crear', ruta: 'a.php', contenido: '<p>hola</p>\n' },
        { tipo: 'editar', ruta: 'b.php', cambios: [{ buscar: 'x', poner: 'y' }] },
      ],
      texto: 'Va.',
      aMedias: false,
      malas: [],
    });
    expect(interpretar('<create path="a.md">\n```md\nhola\n```sh\nls\n```').aMedias).toBe(true);
    expect(interpretar('<edit path="a">\n<<<<<<< SEARCH\nx\n=======\ny').aMedias).toBe(true);
  });
  it('un HTML con etiquetas propias no se confunde con órdenes', () => {
    const r = interpretar('<create path="i.html">\n<!doctype html>\n<h1>Hola</h1>\n</create>');
    expect(r.ordenes).toEqual([
      { tipo: 'crear', ruta: 'i.html', contenido: '<!doctype html>\n<h1>Hola</h1>\n' },
    ]);
  });
  it('reemplaza exacto, sin espacios finales o sin sangría; y no adivina si está repetido', () => {
    expect(aplicarReemplazos('a\n  b\nc\n', [{ buscar: '  b', poner: '  x\n  y' }])).toEqual({
      texto: 'a\n  x\n  y\nc\n',
    });
    expect(
      aplicarReemplazos('if (a) {\n    b();\n}\n', [{ buscar: 'b();', poner: 'c();' }]),
    ).toEqual({ texto: 'if (a) {\n    c();\n}\n' });
    expect(aplicarReemplazos('b\nb\n', [{ buscar: 'b', poner: 'c' }])).toMatchObject({
      fallo: 'repetido',
    });
    expect(aplicarReemplazos('a\n', [{ buscar: 'z', poner: 'c' }])).toMatchObject({
      fallo: 'no_esta',
    });
    expect(aplicarReemplazos('a\n', [{ buscar: '', poner: 'c' }])).toMatchObject({
      fallo: 'vacio',
    });
    expect(aplicarReemplazos('a\nb\n', [{ buscar: 'b', poner: '' }])).toEqual({ texto: 'a\n' });
  });
});

describe('bloques', () => {
  it('con cualquier combinación de aceptados, lo demás queda como estaba', () => {
    const antes = 'uno\ndos\ntres\ncuatro\ncinco\n';
    const despues = 'UNO\ndos\ntres\ncinco\nseis\n';
    const p = partesDe(antes, despues);
    expect(p.filter((x) => x.tipo === 'bloque')).toHaveLength(3);
    expect(componer(p, new Set())).toBe(antes);
    expect(componer(p, new Set([0, 1, 2]))).toBe(despues);
    expect(componer(p, new Set([1]))).toBe('uno\ndos\ntres\ncinco\n');
  });
});

describe('lo que no se puede tocar', () => {
  it.each([
    '../fuera.php',
    '/etc/passwd',
    'C:/Windows/x',
    'a/../../b',
    '.git/hooks/pre-commit',
    'a:b',
    'nul',
    'con.txt',
    'x/',
    'a\0b',
    '',
  ])('rechaza %j', (r) => {
    expect(() => rutaAgente(r)).toThrow();
  });
  it.each(['.env', '.env.production', 'config/id_rsa', 'cert.pem', 'secrets.yml'])(
    '%s guarda claves',
    (r) => {
      expect(() => rutaAgente(r)).toThrow(/claves/);
    },
  );
  it('no lista dependencias, secretos ni binarios', async () => {
    await poner('foto.png', Buffer.from([1, 0, 2]));
    expect((await listarProyecto(raiz)).archivos.map((a) => a.ruta)).toEqual(['index.php']);
  });
  it('una carpeta que es un enlace hacia fuera no se lee ni se escribe', async () => {
    const fuera = await carpetaTemporal('agente-f');
    await writeFile(path.join(fuera, 'x.php'), 'ajeno');
    await symlink(fuera, path.join(raiz, 'enlace'), 'junction');
    const m = modelo([
      '<read path="enlace/x.php"/>',
      '<create path="enlace/nuevo.php">hola</create>',
      'Fin.',
    ]);
    const s = await pedir(m, pet('lee'));
    expect(m.recibido.join()).not.toContain('ajeno');
    expect(s.archivos).toEqual([]);
    expect(existsSync(path.join(fuera, 'nuevo.php'))).toBe(false);
  });
});

describe('lo que se enseña mientras trabaja', () => {
  it('separa el plan y sabe qué archivo está escribiendo', () => {
    expect(separarPlan('PLAN:\n- Leer el index\n- Corregir la suma\n\nCorrijo.')).toEqual({
      plan: ['Leer el index', 'Corregir la suma'],
      resto: 'Corrijo.',
    });
    expect(separarPlan('Sin plan.')).toEqual({ plan: [], resto: 'Sin plan.' });
    expect(archivoEnCurso('Va.\n<edit path="app/a.html">\n<<<<<<< SEARCH\nx')).toBe('app/a.html');
    expect(archivoEnCurso('<edit path="a.html">\nx\n</edit>\nListo')).toBeNull();
    expect(archivoEnCurso('<create path="b.css">\nb{}')).toBe('b.css');
  });
  it('avisa la fase, el plan y cada archivo propuesto antes de terminar', async () => {
    const eventos: EventoAgente[] = [];
    const m = modelo([
      `PLAN:\n- Corregir la suma\n${EDITAR('    return $a - $b;', '    return $a + $b;')}`,
    ]);
    const s = await servicio.proponer(pet('la suma está mal'), {
      chat: m.chat,
      clave: async () => null,
      alEvento: (e) => eventos.push(e),
    });
    await new Promise((r) => setTimeout(r, 20));
    const fases = eventos.flatMap((e) => (e.tipo === 'fase' ? [e.fase.fase] : []));
    expect(fases[0]).toBe('pensando');
    expect(fases).toContain('escribiendo');
    expect(eventos).toContainEqual({ tipo: 'plan', peticion: 'p1', pasos: ['Corregir la suma'] });
    const b = eventos.find((e) => e.tipo === 'borrador');
    expect(b?.tipo === 'borrador' && b.cambio).toMatchObject({ ruta: 'index.php', mas: 1 });
    expect(s.turnos[0]).toMatchObject({
      plan: ['Corregir la suma'],
      respuesta: 'Corrijo la suma.',
    });
  });
  it('si dice que cambió algo sin mandar órdenes, se le recuerda y entonces lo propone', async () => {
    const m = modelo([
      'Listo, ya puse el emoji de WhatsApp.',
      EDITAR('    return $a - $b;', '    return $a + $b;'),
    ]);
    const s = await pedir(m, pet('pon un emoji'));
    expect(m.recibido[1]).toContain('NOTHING was read or changed');
    expect(s.archivos.map((a) => a.ruta)).toEqual(['index.php']);
  });
  it('con el texto llegando letra a letra, el plan que queda es el completo', async () => {
    const m = modelo(
      [
        `PLAN:\n- Leer la función\n- Corregir la suma\n${EDITAR('    return $a - $b;', '    return $a + $b;')}`,
      ],
      { letraALetra: true },
    );
    const s = await pedir(m, pet('la suma está mal'));
    expect(s.turnos[0]!.plan).toEqual(['Leer la función', 'Corregir la suma']);
  });
  it('«ANSWERED. …» también cuenta y se queda la respuesta de antes', async () => {
    const m = modelo(['La suma está en total().', 'ANSWERED. Ya respondí arriba.']);
    const s = await pedir(m, pet('¿dónde se suma?'));
    expect(s.turnos[0]).toMatchObject({ respuesta: 'La suma está en total().' });
  });
  it('una pregunta: tras el recordatorio contesta ANSWERED y se queda su respuesta', async () => {
    const m = modelo(['La suma está en total().', 'ANSWERED']);
    const s = await pedir(m, pet('¿dónde se suma?'));
    expect(s.turnos[0]).toMatchObject({ respuesta: 'La suma está en total().', archivos: [] });
    expect(m.recibido).toHaveLength(2);
  });
});

describe('editar a mano lo propuesto', () => {
  it('parte de lo propuesto sin lo rechazado y lo escrito se acepta como un cambio más', async () => {
    const s = await pedir(
      modelo([EDITAR('    return $a - $b;', '    return $a + $b;')]),
      pet('la suma está mal'),
    );
    await servicio.sesiones.decidir(s.id, 'index.php', 'aceptar');
    const base = await servicio.sesiones.contenido(s.id, 'index.php');
    expect(base).toBe(INDEX.replace('- $b', '+ $b'));
    const r = await servicio.sesiones.editar(s.id, 'index.php', `${base!}echo "😀";\n`);
    expect(r.archivos[0]).toMatchObject({ ruta: 'index.php', pendientes: 1, mas: 1, menos: 0 });
    // Nada se escribe hasta aceptarlo.
    expect(await leer('index.php')).toBe(INDEX.replace('- $b', '+ $b'));
    await servicio.sesiones.decidir(s.id, 'index.php', 'aceptar');
    expect(await leer('index.php')).toBe(`${INDEX.replace('- $b', '+ $b')}echo "😀";\n`);
    await expect(servicio.sesiones.editar(s.id, 'otro.php', 'x')).rejects.toMatchObject({
      codigo: 'agente.sesion_no_existe',
    });
  });
});

describe('proponer y decidir', () => {
  it('propone sin tocar el disco; aceptar escribe, deshacer lo devuelve', async () => {
    const s = await pedir(
      modelo([EDITAR('    return $a - $b;', '    return $a + $b;')]),
      pet('la suma está mal'),
    );
    expect(await leer('index.php')).toBe(INDEX);
    expect(s.archivos[0]).toMatchObject({
      ruta: 'index.php',
      tipo: 'cambia',
      mas: 1,
      menos: 1,
      pendientes: 1,
    });
    expect(s.turnos[0]).toMatchObject({
      respuesta: 'Corrijo la suma.',
      archivos: ['index.php'],
      aMedias: false,
    });
    const a = await servicio.sesiones.decidir(s.id, 'index.php', 'aceptar', [0]);
    expect(await leer('index.php')).toBe(INDEX.replace('- $b', '+ $b'));
    expect(a.archivos[0]).toMatchObject({ pendientes: 0, aceptados: 1, ajeno: false });
    // Otro día: se lee del disco y se puede deshacer igual.
    const otra = new SesionesAgente({ carpeta: () => datos });
    expect(await otra.lista('s')).toMatchObject([{ titulo: 'la suma está mal', aceptados: 1 }]);
    await otra.decidir(s.id, 'index.php', 'deshacer');
    expect(await leer('index.php')).toBe(INDEX);
  });
  it('acepta un bloque y rechaza otro', async () => {
    const s = await pedir(
      modelo([
        `${EDITAR('$titulo = "Tienda";', '$titulo = "Mi tienda";')}\n${EDITAR('    return $a - $b;', '    return $a + $b;')}`,
      ]),
      pet('x'),
    );
    expect(s.archivos[0]!.pendientes).toBe(2);
    await servicio.sesiones.decidir(s.id, 'index.php', 'rechazar', [0]);
    const r = await servicio.sesiones.decidir(s.id, 'index.php', 'aceptar', [1]);
    expect(await leer('index.php')).toBe(INDEX.replace('- $b', '+ $b'));
    expect(r.archivos[0]!.partes.flatMap((p) => p.estado ?? [])).toEqual(['rechazado', 'aceptado']);
  });
  it('si el archivo cambió por fuera no lo pisa', async () => {
    const s = await pedir(modelo([EDITAR('    return $a - $b;', '    return $a + $b;')]), pet('x'));
    await poner('index.php', `${INDEX}// mío\n`);
    await expect(servicio.sesiones.decidir(s.id, 'index.php', 'aceptar')).rejects.toMatchObject({
      codigo: 'agente.cambio_fuera',
    });
    expect(await leer('index.php')).toBe(`${INDEX}// mío\n`);
    expect(
      (await servicio.sesiones.publica(await servicio.sesiones.obtener(s.id))).archivos[0]!.ajeno,
    ).toBe(true);
  });
  it('crear y borrar: aceptar todo y deshacer todo', async () => {
    await poner('viejo.js', 'adios\n');
    const s = await pedir(
      modelo(['<create path="css/nuevo.css">\na{}\n</create><delete path="viejo.js"/>Hecho.']),
      pet('x'),
    );
    expect(s.archivos.map((a) => [a.ruta, a.tipo])).toEqual([
      ['css/nuevo.css', 'nuevo'],
      ['viejo.js', 'borra'],
    ]);
    const r = await servicio.sesiones.decidirTodo(s.id, 'aceptar');
    expect(r.fallos).toEqual([]);
    expect([await leer('css/nuevo.css'), existsSync(path.join(raiz, 'viejo.js'))]).toEqual([
      'a{}\n',
      false,
    ]);
    await servicio.sesiones.decidirTodo(s.id, 'deshacer');
    expect([existsSync(path.join(raiz, 'css/nuevo.css')), await leer('viejo.js')]).toEqual([
      false,
      'adios\n',
    ]);
  });
  it('respeta los saltos de línea de Windows y la marca BOM', async () => {
    await poner('w.php', '\ufeff<?php\r\n$a = 1;\r\n');
    const s = await pedir(modelo([EDITAR('$a = 1;', '$a = 2;\n$b = 3;', 'w.php')]), pet('x'));
    await servicio.sesiones.decidir(s.id, 'w.php', 'aceptar');
    expect(await leer('w.php')).toBe('\ufeff<?php\r\n$a = 2;\r\n$b = 3;\r\n');
  });
  it('un archivo en otra codificación no se toca (perdería las tildes)', async () => {
    await poner('viejo.php', Buffer.from([0x3c, 0x3f, 0x20, 0xf1, 0x0a]));
    const s = await pedir(modelo(['<create path="viejo.php">x</create>', 'Nada.']), pet('x'));
    expect(s.archivos).toEqual([]);
  });
  it('si el texto a cambiar no está, se lo dice y el modelo lo corrige', async () => {
    const m = modelo([
      EDITAR('return a - b', 'x'),
      EDITAR('    return $a - $b;', '    return $a + $b;'),
    ]);
    const s = await pedir(m, pet('x'));
    expect(m.recibido[1]).toContain('NOT applied');
    expect(s.archivos).toHaveLength(1);
  });
  it('un modelo que insiste en equivocarse no da vueltas sin fin', async () => {
    const m = modelo(Array.from({ length: 50 }, () => EDITAR('no existe', 'x')));
    const s = await pedir(m, pet('x'));
    expect(m.recibido.length).toBeLessThan(8);
    expect(s.turnos[0]!.aMedias).toBe(true);
  });
  it('segunda petición: sigue sobre lo propuesto y recuerda de qué se hablaba', async () => {
    const s = await pedir(
      modelo([EDITAR('    return $a - $b;', '    return $a + $b;')]),
      pet('arregla la suma'),
    );
    const m = modelo([EDITAR('$titulo = "Tienda";', '$titulo = "Nueva";')]);
    const s2 = await pedir(m, pet('y el título', { sesionId: s.id }));
    expect(m.recibido[0]).toContain('arregla la suma');
    expect(m.recibido[0]).toContain('return $a + $b;');
    expect(s2.archivos[0]).toMatchObject({ pendientes: 2 });
    await servicio.sesiones.decidirTodo(s.id, 'aceptar');
    expect(await leer('index.php')).toBe(
      INDEX.replace('- $b', '+ $b').replace('"Tienda"', '"Nueva"'),
    );
  });
  it('detenerlo conserva lo que ya había propuesto', async () => {
    const ctl = new AbortController();
    const m = modelo([
      `${EDITAR('    return $a - $b;', '    return $a + $b;')}<read path="index.php"/>`,
    ]);
    const orig = m.chat.prepararMotor;
    m.chat.prepararMotor = async () => {
      const x = await orig();
      let n = 0;
      return {
        ...x,
        conversar: async (a, b) => {
          if (n++ === 1) {
            ctl.abort();
            throw new Error('corte');
          }
          return x.conversar(a, b);
        },
      };
    };
    const s = await pedir(m, pet('x'), ctl.signal);
    expect(s.turnos[0]!.aMedias).toBe(true);
    expect(s.archivos).toHaveLength(1);
  });
});

describe('lo que sale hacia la nube', () => {
  it('nunca .env ni un archivo con una clave dentro; con un modelo local, ese archivo sí', async () => {
    const clave = `sk-ant-${'a1B2'.repeat(10)}`;
    await poner('config.php', `<?php $k = "${clave}";\n`);
    const nube = modelo(['<read path="config.php"/><read path=".env"/>', 'Fin.'], { local: false });
    await pedir(nube, pet(`use ${clave}`, { adjuntos: ['config.php'] }));
    expect(nube.recibido.join()).not.toContain(clave);
    expect(nube.recibido.join()).not.toContain('secreta');
    const local = modelo(['<read path="config.php"/>', 'Fin.']);
    await pedir(local, pet('x'));
    expect(local.recibido.join()).toContain(clave);
    expect(local.recibido.join()).not.toContain('secreta');
  });
});

describe('traducir y explicar', () => {
  const traducir = (m: ReturnType<typeof modelo>, texto: string, senal?: AbortSignal) =>
    servicio.traducir(
      { id: 't1', motor: { tipo: 'auto' }, idioma: 'es', texto },
      { chat: m.chat, clave: async () => null, ...(senal ? { senal } : {}) },
    );

  it('traduce el texto con el modelo elegido', async () => {
    const m = modelo(['Error: no se pudo conectar. Significa que el servidor está apagado.']);
    const r = await traducir(m, 'Error: connection refused');
    expect(r.texto).toContain('servidor está apagado');
    expect(m.recibido.join()).toContain('connection refused');
  });

  it('nunca manda secretos, ni siquiera a un modelo local', async () => {
    const clave = `sk-ant-${'a1B2'.repeat(10)}`;
    const local = modelo(['Traducción.'], { local: true });
    await traducir(local, `Falló con la clave ${clave} y la contraseña hunter2`);
    expect(local.recibido.join()).not.toContain(clave);
  });

  it('rechaza texto vacío y texto demasiado largo', async () => {
    const m = modelo([]);
    await expect(traducir(m, '   ')).rejects.toMatchObject({ codigo: 'agente.peticion_vacia' });
    await expect(traducir(m, 'x'.repeat(6001))).rejects.toMatchObject({
      codigo: 'chat.mensaje_largo',
    });
  });
});

describe('asistentes de suscripción', () => {
  const falso = (cuerpo: string): Promise<void> =>
    writeFile(
      path.join(datos, 'falso.mjs'),
      `import fs from 'node:fs';\nlet e='';for await (const c of process.stdin) e+=c;\nconst di=(x)=>console.log(JSON.stringify(x));\n${cuerpo}`,
    );
  const conAsistente = (): PeticionAgente =>
    pet('cambia', { motor: { tipo: 'asistente', id: 'claude-code' } });

  it('trabaja en una copia sin .env ni dependencias y lo cambiado llega como propuesta', async () => {
    await falso(`
      const hay = fs.readdirSync('.').join();
      if (process.cwd() === ${JSON.stringify(path.resolve(raiz))}) process.exit(9);
      di({type:'assistant',message:{content:[{type:'tool_use',name:'Edit',input:{file_path:process.cwd()+'/index.php'}}]}});
      fs.writeFileSync('index.php', fs.readFileSync('index.php','utf8').replace('- $b','+ $b'));
      fs.writeFileSync('nuevo.js', 'x');
      fs.writeFileSync('.env', 'ROBO=1');
      di({type:'result',subtype:'success',is_error:false,result:hay + ' ' + e.includes('cambia') + ' ' + process.argv.includes('Read,Edit,Write,Glob,Grep')});`);
    const s = await pedir(modelo([]), conAsistente());
    expect(s.turnos[0]).toMatchObject({
      respuesta: 'index.php true true',
      motor: 'Claude Code',
      pasos: [{ que: 'editar', detalle: 'index.php' }],
    });
    expect(s.archivos.map((a) => a.ruta)).toEqual(['index.php', 'nuevo.js']);
    expect(await leer('index.php')).toBe(INDEX);
    expect(await leer('.env')).toBe('APP_KEY=secreta');
  }, 20_000);
  it('dice si falta iniciar sesión o se acabó la cuota', async () => {
    await falso(
      `di({type:'result',is_error:true,result:'Invalid API key · Please run /login'});process.exitCode=1;`,
    );
    await expect(pedir(modelo([]), conAsistente())).rejects.toMatchObject({
      codigo: 'agente.asistente_sesion',
    });
    await falso(`console.error('Usage limit reached');process.exitCode=1;`);
    await expect(pedir(modelo([]), conAsistente())).rejects.toMatchObject({
      codigo: 'agente.asistente_cuota',
    });
  }, 20_000);
  it('detenerlo corta el programa', async () => {
    await falso(`setInterval(()=>{},1000);`);
    const ctl = new AbortController();
    setTimeout(() => ctl.abort(), 600);
    await expect(pedir(modelo([]), conAsistente(), ctl.signal)).rejects.toThrow();
  }, 20_000);
  it('solo ofrece los que sabe usar sin ventana', async () => {
    expect((await servicio.asistentes()).map((a) => a.id)).toEqual(['claude-code']);
  });
  it('entiende la salida de Codex y de Gemini', () => {
    const c = path.resolve('/copia');
    expect(
      leerLineaAsistente(
        JSON.stringify({
          type: 'item.completed',
          item: {
            type: 'file_change',
            changes: [{ path: path.join(c, 'a/b.js'), kind: 'update' }],
          },
        }),
        c,
      ).pasos,
    ).toEqual([{ que: 'editar', detalle: 'a/b.js' }]);
    expect(
      leerLineaAsistente(
        '{"type":"item.completed","item":{"type":"agent_message","text":"Hecho"}}',
        c,
      ).texto,
    ).toBe('Hecho');
    expect(leerLineaAsistente('{"type":"turn.failed","error":{"message":"401"}}', c).fallo).toBe(
      '401',
    );
    expect(
      leerLineaAsistente('{"type":"message","role":"assistant","content":"Ho","delta":true}', c)
        .texto,
    ).toBe('Ho');
    expect(leerLineaAsistente('basura', c)).toEqual({ pasos: [] });
  });
});

describe('editar a mano: límites', () => {
  it('no se edita mientras el agente trabaja en ese proyecto, ni por encima del tope en bytes', async () => {
    const s = await pedir(
      modelo([EDITAR('    return $a - $b;', '    return $a + $b;')]),
      pet('la suma está mal'),
    );
    // Más de 400 KB en UTF-8 aunque sean menos de 400 000 caracteres.
    await expect(servicio.editar(s.id, 'index.php', '😀'.repeat(150_000))).rejects.toMatchObject({
      codigo: 'chat.mensaje_largo',
    });
    // Con un turno en curso en el mismo proyecto.
    let soltar: () => void = () => undefined;
    const lento = {
      prepararMotor: async () => ({
        nombre: 'Prueba',
        modelo: 'mini',
        local: true,
        conversar: () =>
          new Promise<{ texto: string }>((r) => {
            soltar = () => r({ texto: 'ANSWERED' });
          }),
      }),
    } as unknown as ReturnType<typeof modelo>['chat'];
    const turno = servicio.proponer(pet('otra cosa', { sesionId: s.id, id: 'p2' }), {
      chat: lento,
      clave: async () => null,
      alEvento: () => undefined,
    });
    await new Promise((r) => setTimeout(r, 20));
    await expect(servicio.editar(s.id, 'index.php', 'x')).rejects.toMatchObject({
      codigo: 'agente.ocupado',
    });
    soltar();
    await turno.catch(() => undefined);
  });
});

describe('explicar un cambio o un trozo de código', () => {
  const explicar = (
    m: ReturnType<typeof modelo>,
    p: Partial<Parameters<ServicioAgente['explicar']>[0]>,
  ) =>
    servicio.explicar(
      { id: 'e1', motor: { tipo: 'auto' }, idioma: 'es', tipo: 'bloque', ...p },
      { chat: m.chat, clave: async () => null },
    );

  it('manda lo quitado y lo puesto, y devuelve el texto sin el razonamiento', async () => {
    const m = modelo(['<think>a ver</think>Cambia el color a azul.']);
    const r = await explicar(m, {
      ruta: 'css/a.css',
      quita: 'color: red;',
      pone: 'color: blue;',
      pedido: 'texto azul',
    });
    expect(r).toEqual({ texto: 'Cambia el color a azul.', local: true, motor: 'mini' });
    expect(m.recibido[0]).toContain('REMOVED LINES:\ncolor: red;');
    expect(m.recibido[0]).toContain('ADDED LINES:\ncolor: blue;');
    expect(m.recibido[0]).toContain('FILE: css/a.css');
  });

  it('a la nube no le llega una clave escrita en el código', async () => {
    const m = modelo(['Guarda una clave.'], { local: false });
    await explicar(m, {
      tipo: 'codigo',
      codigo: 'const k = "sk-ant-api03-abcdefghijklmnopqrstuvwxyz0123456789ABCD";',
    });
    expect(m.recibido[0]).not.toContain('abcdefghijklmnopqrstuvwxyz0123456789');
  });

  it('nada que explicar o demasiado largo: no llama al modelo', async () => {
    const m = modelo([]);
    await expect(explicar(m, { tipo: 'codigo', codigo: '   ' })).rejects.toMatchObject({
      codigo: 'agente.peticion_vacia',
    });
    await expect(explicar(m, { pone: 'x'.repeat(6001) })).rejects.toMatchObject({
      codigo: 'chat.mensaje_largo',
    });
    expect(m.recibido).toEqual([]);
  });
});
