import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import {
  cabeceraCodigo,
  nombreArchivoChat,
  nombreArchivoLibre,
  tablasACsv,
} from '../src/chat/archivos';
import { docxDeMarkdown } from '../src/conversor/docxDeMarkdown';
import { sinMarcasAccion } from '../src/lobo/acciones';
import { entenderFrase } from '../src/lobo/parecidas';
import { montar, ollamaTexto, usarCarpetaTemporal } from './chat-montaje';

usarCarpetaTemporal();

describe('Archivos del Chat', () => {
  it('un nombre solo puede quedar dentro de la carpeta elegida', () => {
    expect(nombreArchivoChat('index.html')).toBe('index.html');
    expect(nombreArchivoChat('src\\app.js')).toBe('src/app.js');
    expect(nombreArchivoChat('./año/menú (2).md')).toBe('año/menú (2).md');
    for (const malo of [
      '../fuera.txt',
      'a/../../b.txt',
      '/etc/passwd',
      'C:\\Windows\\x.dll',
      'a.txt:oculto',
      'CON',
      'nul.txt',
      'src/aux.js',
      '.git/hooks/pre-commit',
      '.ssh/config',
      'a.',
      'a /b',
      'x<y>.txt',
      'a\u0000.txt',
      'a\u202Egpj.exe',
      '',
      42,
      'x'.repeat(200),
    ])
      expect(nombreArchivoChat(malo), String(malo)).toBeNull();
  });

  it('lee el nombre de la cabecera del bloque', () => {
    expect(cabeceraCodigo('html index.html')).toEqual({ lenguaje: 'html', archivo: 'index.html' });
    expect(cabeceraCodigo('js:src/app.js').archivo).toBe('src/app.js');
    expect(cabeceraCodigo('py title="mi app.py"').archivo).toBe('mi app.py');
    expect(cabeceraCodigo('docker Dockerfile').archivo).toBe('Dockerfile');
    expect(cabeceraCodigo('js')).toEqual({ lenguaje: 'js', archivo: null });
    expect(cabeceraCodigo('js {1,3}').archivo).toBeNull();
    expect(cabeceraCodigo('sh ../../x.sh').archivo).toBeNull();
    expect(cabeceraCodigo('')).toEqual({ lenguaje: '', archivo: null });
  });

  it('no pisa lo que ya hay', () => {
    const hay = new Set(['a/index.html', 'a/index (2).html']);
    expect(nombreArchivoLibre('a/index.html', (n) => hay.has(n))).toBe('a/index (3).html');
    expect(nombreArchivoLibre('.env', (n) => n === '.env')).toBe('.env (2)');
  });

  it('saca las tablas como CSV', () => {
    const md = 'Hola\n\n| A | B |\n|---|:-:|\n| 1 | **dos, 2** |\n| "x" | y \\| z |\n\nfin';
    expect(tablasACsv(md)).toBe('A,B\r\n1,"dos, 2"\r\n"""x""",y | z\r\n');
    expect(tablasACsv('sin tablas | aquí')).toBeNull();
  });

  it('hace un Word válido con el texto escapado', async () => {
    const bytes = await docxDeMarkdown(
      '# Título & <b>\n\nHola **fuerte** y `x<y`\n\n- uno\n- dos\n\n1. a\n\n| A | B |\n|--|--|\n| 1 | 2 |\n\n```js\nlet a = 1 < 2;\n```\n\u0007fin',
    );
    const zip = await JSZip.loadAsync(bytes);
    const doc = await zip.file('word/document.xml')!.async('string');
    expect(doc).toContain('Título &amp; &lt;b&gt;');
    expect(doc).toContain('<w:pStyle w:val="Heading1"/>');
    expect(doc).toContain('let a = 1 &lt; 2;');
    expect(doc.match(/<w:gridCol\/>/g)).toHaveLength(2);
    expect(doc).not.toContain('\u0007');
    for (const e of ['w:p', 'w:r', 'w:tbl', 'w:tr', 'w:tc'])
      expect((doc.match(new RegExp(`<${e}[ >]`, 'g')) ?? []).length, e).toBe(
        (doc.match(new RegExp(`</${e}>`, 'g')) ?? []).length,
      );
  });
});

describe('Herramientas desde el Chat', () => {
  const ahora = new Date(2026, 11, 17, 10, 0).getTime();
  const zona = Intl.DateTimeFormat().resolvedOptions().timeZone;

  it('entiende lo que se le pide sin modelo y deja pasar lo demás', () => {
    expect(entenderFrase('recuérdame llamar a Ana mañana a las 5', ahora, zona).accion?.tipo).toBe(
      'recordatorio',
    );
    expect(entenderFrase('¿qué recordatorios tengo?', ahora, zona).consulta?.tipo).toBe(
      'recordatorio',
    );
    expect(entenderFrase('¿cómo está hecho WolfCore Dev por dentro?', ahora, zona)).toEqual({
      accion: null,
      consulta: null,
      reservado: true,
      imagen: null,
    });
    for (const libre of [
      'escribe una nota de agradecimiento para mi jefe',
      'explícame qué es un closure',
      'hazme una página web con un formulario',
    ])
      expect(entenderFrase(libre, ahora, zona), libre).toEqual({
        accion: null,
        consulta: null,
        reservado: false,
        imagen: null,
      });
  });

  it('reconoce que se pide crear una imagen en los 16 idiomas y saca solo la descripción', () => {
    const casos: [string, string, string][] = [
      ['es', 'créame una imagen de un zorro con gafas', 'un zorro con gafas'],
      ['es', 'dibuja un gato naranja', 'gato naranja'],
      ['en', 'draw a picture of a fox wearing glasses', 'a fox wearing glasses'],
      ['en', 'create an image of a sunset over mountains', 'a sunset over mountains'],
      ['pt', 'cria uma imagem de um gato astronauta', 'um gato astronauta'],
      ['pt', 'desenha um cão azul', 'cão azul'],
      ['fr', 'dessine un chat noir', 'chat noir'],
      ['de', 'erstelle ein bild von einer katze', 'einer katze'],
      ['de', 'zeichne einen hund', 'hund'],
      ['it', 'crea un’immagine di un gatto', 'un gatto'],
      ['nl', 'maak een afbeelding van een vos', 'een vos'],
      ['pl', 'stwórz obrazek kota', 'kota'],
      ['ru', 'создай изображение кота', 'кота'],
      ['uk', 'створи зображення кота', 'кота'],
      ['tr', 'bir tilki resmi oluştur', 'bir tilki'],
      ['tr', 'turuncu bir kedi çiz', 'turuncu bir kedi'],
      ['id', 'buat gambar rubah lucu', 'rubah lucu'],
      ['hi', 'एक लोमड़ी की छवि बनाओ', 'एक लोमड़ी'],
      ['ja', '犬の画像を作成して', '犬'],
      ['ko', '고양이 이미지를 만들어 줘', '고양이'],
      ['zh', '画一张狐狸的图片', '狐狸'],
      ['zh', '生成一只猫的图像', '猫'],
    ];
    for (const [lng, frase, esperado] of casos) {
      expect(entenderFrase(frase, ahora, zona).imagen, `${lng}: ${frase}`).toBe(esperado);
    }
    // Sin descripción o sin verbo de crear: no es una petición de imagen.
    expect(entenderFrase('¿puedes generar imágenes?', ahora, zona).imagen).toBeNull();
    expect(entenderFrase('enséñame una foto de gatos', ahora, zona).imagen).toBeNull();
    expect(entenderFrase('what is an image?', ahora, zona).imagen).toBeNull();
    // Una petición de imagen no deja además una consulta a las herramientas.
    expect(entenderFrase('créame una imagen de un zorro', ahora, zona).consulta).toBeNull();
  });

  it('una marca a medias no llega a verse mientras escribe', () => {
    expect(sinMarcasAccion('Listo [[acc')).toBe('Listo ');
    expect(sinMarcasAccion('Listo [[accion:recordatorio|x')).toBe('Listo ');
    expect(sinMarcasAccion('lista[0')).toBe('lista[0');
  });

  it('la instrucción enseña a crear archivos y a proponer, y la propuesta vuelve aparte', async () => {
    const m = montar();
    const r = await m.enviar({ texto: 'explícame qué es un closure' });
    expect(r.acciones).toBeUndefined();
    const sistema = JSON.stringify(m.vistos[0]!.cuerpo);
    expect(sistema).toContain('CREAR ARCHIVOS');
    expect(sistema).toContain('[[accion:');
    // El modelo propone una nota y, sin permiso, parar un servicio: solo vuelve la nota.
    m.responder = () =>
      ollamaTexto(
        'La dejo lista. [[acc',
        'ion:{"tipo":"nota","titulo":"Compra","cuerpo":"leche"}]]',
        '[[accion:{"tipo":"servicio","operacion":"detener","id":"mysql"}]]',
      );
    const otra = await m.enviar({ texto: 'eso mismo, por favor' });
    expect(otra.acciones).toEqual([{ tipo: 'nota', titulo: 'Compra', cuerpo: 'leche' }]);
    expect(otra.conversacion.mensajes.at(-1)!.texto).toBe('La dejo lista.');
    expect(JSON.stringify(m.eventos)).not.toContain('[[');
  });
});
