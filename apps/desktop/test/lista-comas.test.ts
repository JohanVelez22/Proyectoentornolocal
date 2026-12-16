// @vitest-environment happy-dom
import { NMessageProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  convertirListaComas,
  entrecomillar,
  esNumero,
  leerEntrada,
  normalizarSaltos,
  partirLinea,
  resolverComillas,
} from '../src/renderer/utilidades/listaComas';

const copiado = vi.hoisted(() => ({ texto: '' }));
vi.mock('../src/renderer/composables/useHerramienta', () => ({
  useCopiar: () => (t: string) => {
    copiado.texto = t;
  },
}));
import ListaComas from '../src/renderer/componentes/herramientas/ListaComas.vue';

describe('Lista ↔ comas: lectura de la entrada', () => {
  it('una columna pegada de Excel (\\r\\n y salto final) es una lista', () => {
    const r = leerEntrada('101\r\n102\r\n103\r\n');
    expect(r).toEqual({ elementos: ['101', '102', '103'], forma: 'lineas', detectada: 'aComas' });
  });

  it('normaliza \\r\\n, \\r sueltos y el BOM', () => {
    expect(normalizarSaltos('\uFEFFa\r\nb\rc\n')).toBe('a\nb\nc\n');
  });

  it('una fila de Excel (tabuladores) se parte en una por línea', () => {
    expect(leerEntrada('Ana\tLuis\tEva')).toEqual({
      elementos: ['Ana', 'Luis', 'Eva'],
      forma: 'tabulador',
      detectada: 'aLista',
    });
  });

  it('varias filas y columnas de Excel: cada celda es un elemento, fila por fila', () => {
    expect(convertirListaComas('1\tAna\r\n2\tLuis\r\n').elementos).toEqual([
      '1',
      'Ana',
      '2',
      'Luis',
    ]);
  });

  it('comas, punto y coma (gana si aparece: coma decimal) y un solo elemento', () => {
    expect(leerEntrada('a, b ,c').forma).toBe('coma');
    expect(leerEntrada('a;b;c').forma).toBe('puntoComa');
    expect(leerEntrada('1,5;2,5;3,5')).toMatchObject({
      forma: 'puntoComa',
      elementos: ['1,5', '2,5', '3,5'],
    });
    expect(leerEntrada('solo')).toEqual({ elementos: ['solo'], forma: 'uno', detectada: 'aComas' });
    expect(leerEntrada('  \r\n ')).toEqual({ elementos: [], forma: 'vacio', detectada: 'aComas' });
  });

  it('no parte dentro de comillas y deshace las comillas duplicadas de SQL', () => {
    expect(partirLinea("'O''Brien, Ana', 'Luis'", ',')).toEqual(["O'Brien, Ana", 'Luis']);
    expect(partirLinea('"a,b","c""d"', ',')).toEqual(['a,b', 'c"d']);
    // Un apóstrofo suelto dentro de un valor no abre comillas.
    expect(partirLinea("O'Brien,Luis", ',')).toEqual(["O'Brien", 'Luis']);
  });

  it('el resultado de la herramienta (IN ( … ) con comillas) vuelve a ser una lista', () => {
    const r = convertirListaComas("IN ('Ana', 'O''Brien', 'Luis')");
    expect(r.direccion).toBe('aLista');
    expect(r.salida).toBe("Ana\nO'Brien\nLuis");
  });
});

describe('Lista ↔ comas: conversión', () => {
  it('lista → «a, b, c» por omisión, sin comillas', () => {
    const r = convertirListaComas('a\nb\nc');
    expect(r.salida).toBe('a,b,c');
    expect(r.comillas).toBe('ninguna');
  });

  it('separadores de salida', () => {
    const t = 'a\nb';
    expect(convertirListaComas(t, { separador: 'coma' }).salida).toBe('a,b');
    expect(convertirListaComas(t, { separador: 'puntoComa' }).salida).toBe('a;b');
    expect(convertirListaComas(t, { separador: 'tabulador' }).salida).toBe('a\tb');
    expect(convertirListaComas(t, { separador: 'saltoLinea', comillas: 'simples' }).salida).toBe(
      "'a'\n'b'",
    );
  });

  it("modo SQL: comillas simples y escape de la comilla interna (O'Brien → 'O''Brien')", () => {
    const r = convertirListaComas("Ana\r\nO'Brien\r\n", { envolverIn: true });
    expect(r.salida).toBe("IN ('Ana','O''Brien')");
    expect(convertirListaComas("O'Brien", { comillas: 'simples', escapar: false }).salida).toBe(
      "'O'Brien'",
    );
    expect(entrecomillar('di "hola"', 'dobles', true)).toBe('"di ""hola"""');
  });

  it('modo SQL con todos números: sin comillas por omisión, con ellas si se piden', () => {
    const r = convertirListaComas('101\r\n102\r\n103\r\n', { envolverIn: true });
    expect(r.todosNumeros).toBe(true);
    expect(r.salida).toBe('IN (101,102,103)');
    expect(convertirListaComas('101\n102', { envolverIn: true, comillas: 'simples' }).salida).toBe(
      "IN ('101','102')",
    );
  });

  it('H-01: «Automáticas» con una lista mixta pone comillas simples y escapa la interna', () => {
    const r = convertirListaComas("101\n102\n102\nO'Brien\n\n103");
    expect(r.comillas).toBe('simples');
    expect(r.salida).toBe("'101','102','102','O''Brien','103'");
    // Sin escapar, la comilla interna queda tal cual: la casilla sí tiene efecto.
    expect(convertirListaComas("101\nO'Brien", { escapar: false }).salida).toBe("'101','O'Brien'");
  });

  it('H-01: sin mezcla no cambia nada (todo números o todo texto, fuera de SQL)', () => {
    expect(convertirListaComas('101\n102').salida).toBe('101,102');
    expect(convertirListaComas('a\nb').salida).toBe('a,b');
    expect(convertirListaComas("Ana\nO'Brien").salida).toBe("Ana,O'Brien");
    expect(resolverComillas('auto', ['1', '2'], true)).toBe('ninguna');
    expect(resolverComillas('auto', ['1', 'x'], false)).toBe('simples');
    expect(resolverComillas('auto', ['x', 'y'], true)).toBe('simples');
    expect(resolverComillas('auto', ['x', 'y'], false)).toBe('ninguna');
    expect(resolverComillas('dobles', ['1'], false)).toBe('dobles');
    // Un código con ceros a la izquierda es texto: mezclado con números, también lleva comillas.
    expect(convertirListaComas('007\n8').salida).toBe("'007','8'");
  });

  it('un código con ceros a la izquierda no es número (perdería los ceros)', () => {
    expect(esNumero('007')).toBe(false);
    expect(esNumero('0')).toBe(true);
    expect(esNumero('0.5')).toBe(true);
    expect(esNumero('-12.5')).toBe(true);
    expect(esNumero('1e3')).toBe(true);
    expect(esNumero('1,5')).toBe(false);
    expect(esNumero('')).toBe(false);
    expect(convertirListaComas('007\n008', { envolverIn: true }).salida).toBe("IN ('007','008')");
  });

  it('vacíos, espacios y duplicados (con su recuento)', () => {
    const t = ' Ana \r\n\r\nLuis\r\nAna\r\n  \r\nEva';
    const r = convertirListaComas(t, { quitarDuplicados: true });
    expect(r.elementos).toEqual(['Ana', 'Luis', 'Eva']);
    expect(r.vaciosQuitados).toBe(2);
    expect(r.duplicadosQuitados).toBe(1);
    const sinLimpiar = convertirListaComas(t, { quitarVacios: false, recortar: false });
    expect(sinLimpiar.elementos).toEqual([' Ana ', '', 'Luis', 'Ana', '  ', 'Eva']);
  });

  it('ordenar: números de menor a mayor y textos de forma natural', () => {
    expect(convertirListaComas('10\n9\n100', { ordenar: true }).salida).toBe('9,10,100');
    expect(convertirListaComas('b2\na10\na2', { ordenar: true }).salida).toBe('a2,a10,b2');
  });

  it('separado por comas → una por línea, sin comillas', () => {
    const r = convertirListaComas('Ana, Luis,Eva');
    expect(r.direccion).toBe('aLista');
    expect(r.salida).toBe('Ana\nLuis\nEva');
  });

  it('forzar la dirección: una línea con comas se vuelve a unir con otro formato', () => {
    const r = convertirListaComas('a,b,c', { forzar: 'aComas', comillas: 'simples' });
    expect(r.detectada).toBe('aLista');
    expect(r.salida).toBe("'a','b','c'");
    // Forzar a lista un texto de varias líneas parte además cada línea por su separador.
    expect(convertirListaComas('a,b\nc', { forzar: 'aLista' }).salida).toBe('a\nb\nc');
  });

  it('sin entrada no hay salida (ni un IN vacío)', () => {
    expect(convertirListaComas('', { envolverIn: true }).salida).toBe('');
  });
});

describe('ListaComas.vue en un DOM real', () => {
  let app: App | null = null;
  afterEach(() => {
    app?.unmount();
    app = null;
    document.body.replaceChildren();
  });

  async function montar(): Promise<HTMLElement> {
    const el = document.createElement('div');
    document.body.appendChild(el);
    app = createApp({ render: () => h(NMessageProvider, null, () => h(ListaComas)) });
    app.mount(el);
    await nextTick();
    return el;
  }

  async function escribir(el: HTMLElement, valor: string): Promise<void> {
    const area = el.querySelector<HTMLTextAreaElement>('[data-testid="lista-entrada"] textarea')!;
    area.value = valor;
    area.dispatchEvent(new Event('input'));
    await nextTick();
  }

  const salida = (el: HTMLElement): string =>
    el.querySelector<HTMLTextAreaElement>('[data-testid="lista-salida"] textarea')!.value;

  it('convierte en vivo una columna de Excel, cuenta y copia', async () => {
    const el = await montar();
    expect(el.querySelector('[data-testid="lista-ejemplo"]')).not.toBeNull();
    await escribir(el, '101\r\n102\r\n103\r\n');
    expect(salida(el)).toBe('101,102,103');
    expect(el.querySelector('[data-testid="lista-contador"]')!.textContent).toContain('3');
    (el.querySelector('[data-testid="lista-copiar"]') as HTMLButtonElement).click();
    expect(copiado.texto).toBe('101,102,103');
  });

  it('modo SQL con números: sin comillas y con la línea que lo explica', async () => {
    const el = await montar();
    await escribir(el, '1\n2');
    (
      el.querySelector('[data-testid="lista-in"] input, [data-testid="lista-in"]') as HTMLElement
    ).click();
    await nextTick();
    expect(salida(el)).toBe('IN (1,2)');
    expect(el.querySelector('[data-testid="lista-numeros"]')).not.toBeNull();
  });

  it('invertir, volver a automática e intercambiar', async () => {
    const el = await montar();
    await escribir(el, 'a,b');
    expect(salida(el)).toBe('a\nb');
    (el.querySelector('[data-testid="lista-invertir"]') as HTMLButtonElement).click();
    await nextTick();
    expect(salida(el)).toBe('a,b');
    (el.querySelector('[data-testid="lista-automatica"]') as HTMLButtonElement).click();
    await nextTick();
    expect(salida(el)).toBe('a\nb');
    (el.querySelector('[data-testid="lista-intercambiar"]') as HTMLButtonElement).click();
    await nextTick();
    const entrada = el.querySelector<HTMLTextAreaElement>(
      '[data-testid="lista-entrada"] textarea',
    )!;
    expect(entrada.value).toBe('a\nb');
    expect(salida(el)).toBe('a,b');
  });

  it('H-01: «Escapar comillas internas» se apaga (con su motivo) si el resultado no lleva comillas', async () => {
    const el = await montar();
    const casilla = (): HTMLElement =>
      el.querySelector('[data-testid="lista-escapar"]') as HTMLElement;
    await escribir(el, 'a\nb');
    expect(casilla().className).toContain('n-checkbox--disabled');
    await escribir(el, "101\nO'Brien");
    expect(salida(el)).toBe("'101','O''Brien'");
    expect(casilla().className).not.toContain('n-checkbox--disabled');
  });

  it('D-04: el ejemplo va dentro del plegable «Para qué sirve» y coincide con la salida real', async () => {
    const el = await montar();
    const ejemplo = el.querySelector('[data-testid="lista-ejemplo"]')!;
    expect(ejemplo.closest('.aviso-plegable')).not.toBeNull();
    expect(ejemplo.textContent).toContain('101,102,103');
    await escribir(el, '101\n102\n103');
    expect(salida(el)).toBe('101,102,103');
  });

  it('el ejemplo rellena la entrada (con su apóstrofo y su celda vacía)', async () => {
    const el = await montar();
    (el.querySelector('[data-testid="lista-probar"]') as HTMLButtonElement).click();
    await nextTick();
    expect(salida(el)).toBe("Ana Lopez,O'Brien,Luis Perez,Ana Lopez");
  });
});

describe('Lista ↔ comas: puntos y coma seguida (ronda usuario)', () => {
  it('por omisión une seguido, sin espacio; «Coma y espacio» y «Punto» siguen disponibles', () => {
    const t = '1\n2\n3';
    expect(convertirListaComas(t).salida).toBe('1,2,3');
    expect(convertirListaComas(t, { separador: 'comaEspacio' }).salida).toBe('1, 2, 3');
    expect(convertirListaComas(t, { separador: 'punto' }).salida).toBe('1.2.3');
  });

  it('una línea separada por puntos se parte en lista', () => {
    expect(leerEntrada('1.2.3.4.5.6')).toMatchObject({
      elementos: ['1', '2', '3', '4', '5', '6'],
      forma: 'punto',
      detectada: 'aLista',
    });
    expect(convertirListaComas('rojo. verde. azul').elementos).toEqual(['rojo', 'verde', 'azul']);
  });

  it('el punto no se parte cuando es otra cosa: decimal, IP, correo, URL, ruta, hora o www', () => {
    for (const t of [
      '3.14',
      'a.b',
      '192.168.1.10',
      'ana.lopez@correo.com',
      'https://ejemplo.com/a.b',
      String.raw`C:\datos\a.b.c`,
      '10:30.5.2',
      'www.ejemplo.com',
    ]) {
      expect(leerEntrada(t).forma, t).toBe('uno');
    }
  });

  it('comas y punto y coma ganan al punto (los decimales siguen enteros)', () => {
    expect(leerEntrada('1.5,2.5,3.5').elementos).toEqual(['1.5', '2.5', '3.5']);
    expect(leerEntrada('1.5;2.5').forma).toBe('puntoComa');
  });
});
