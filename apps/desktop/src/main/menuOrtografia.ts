/**
 * Menú del clic derecho en los campos de texto (chat con IA y demás): sugerencias del corrector de
 * ortografía, «Agregar al diccionario» y cortar/copiar/pegar. Electron subraya las palabras pero no
 * trae menú: sin él no había forma de corregirlas. Solo aparece en campos editables.
 * El corrector es el del sistema (Windows y macOS); en Linux, el de Chromium.
 */

export interface TextosMenuOrtografia {
  sinSugerencias: string;
  agregar: string;
  cortar: string;
  copiar: string;
  pegar: string;
  todo: string;
}

const T: Record<string, TextosMenuOrtografia> = {
  es: {
    sinSugerencias: 'Sin sugerencias',
    agregar: 'Agregar al diccionario',
    cortar: 'Cortar',
    copiar: 'Copiar',
    pegar: 'Pegar',
    todo: 'Seleccionar todo',
  },
  en: {
    sinSugerencias: 'No suggestions',
    agregar: 'Add to dictionary',
    cortar: 'Cut',
    copiar: 'Copy',
    pegar: 'Paste',
    todo: 'Select all',
  },
  pt: {
    sinSugerencias: 'Sem sugestões',
    agregar: 'Adicionar ao dicionário',
    cortar: 'Recortar',
    copiar: 'Copiar',
    pegar: 'Colar',
    todo: 'Selecionar tudo',
  },
  fr: {
    sinSugerencias: 'Aucune suggestion',
    agregar: 'Ajouter au dictionnaire',
    cortar: 'Couper',
    copiar: 'Copier',
    pegar: 'Coller',
    todo: 'Tout sélectionner',
  },
  de: {
    sinSugerencias: 'Keine Vorschläge',
    agregar: 'Zum Wörterbuch hinzufügen',
    cortar: 'Ausschneiden',
    copiar: 'Kopieren',
    pegar: 'Einfügen',
    todo: 'Alles auswählen',
  },
  it: {
    sinSugerencias: 'Nessun suggerimento',
    agregar: 'Aggiungi al dizionario',
    cortar: 'Taglia',
    copiar: 'Copia',
    pegar: 'Incolla',
    todo: 'Seleziona tutto',
  },
  ru: {
    sinSugerencias: 'Нет вариантов',
    agregar: 'Добавить в словарь',
    cortar: 'Вырезать',
    copiar: 'Копировать',
    pegar: 'Вставить',
    todo: 'Выделить всё',
  },
  zh: {
    sinSugerencias: '无建议',
    agregar: '添加到词典',
    cortar: '剪切',
    copiar: '复制',
    pegar: '粘贴',
    todo: '全选',
  },
  ja: {
    sinSugerencias: '候補なし',
    agregar: '辞書に追加',
    cortar: '切り取り',
    copiar: 'コピー',
    pegar: '貼り付け',
    todo: 'すべて選択',
  },
  ko: {
    sinSugerencias: '추천 없음',
    agregar: '사전에 추가',
    cortar: '잘라내기',
    copiar: '복사',
    pegar: '붙여넣기',
    todo: '모두 선택',
  },
  hi: {
    sinSugerencias: 'कोई सुझाव नहीं',
    agregar: 'शब्दकोश में जोड़ें',
    cortar: 'काटें',
    copiar: 'कॉपी करें',
    pegar: 'पेस्ट करें',
    todo: 'सब चुनें',
  },
  tr: {
    sinSugerencias: 'Öneri yok',
    agregar: 'Sözlüğe ekle',
    cortar: 'Kes',
    copiar: 'Kopyala',
    pegar: 'Yapıştır',
    todo: 'Tümünü seç',
  },
  id: {
    sinSugerencias: 'Tidak ada saran',
    agregar: 'Tambahkan ke kamus',
    cortar: 'Potong',
    copiar: 'Salin',
    pegar: 'Tempel',
    todo: 'Pilih semua',
  },
  pl: {
    sinSugerencias: 'Brak propozycji',
    agregar: 'Dodaj do słownika',
    cortar: 'Wytnij',
    copiar: 'Kopiuj',
    pegar: 'Wklej',
    todo: 'Zaznacz wszystko',
  },
  nl: {
    sinSugerencias: 'Geen suggesties',
    agregar: 'Toevoegen aan woordenboek',
    cortar: 'Knippen',
    copiar: 'Kopiëren',
    pegar: 'Plakken',
    todo: 'Alles selecteren',
  },
  uk: {
    sinSugerencias: 'Немає варіантів',
    agregar: 'Додати до словника',
    cortar: 'Вирізати',
    copiar: 'Копіювати',
    pegar: 'Вставити',
    todo: 'Виділити все',
  },
  vi: {
    sinSugerencias: 'Không có gợi ý',
    agregar: 'Thêm vào từ điển',
    cortar: 'Cắt',
    copiar: 'Sao chép',
    pegar: 'Dán',
    todo: 'Chọn tất cả',
  },
  th: {
    sinSugerencias: 'ไม่มีคำแนะนำ',
    agregar: 'เพิ่มลงในพจนานุกรม',
    cortar: 'ตัด',
    copiar: 'คัดลอก',
    pegar: 'วาง',
    todo: 'เลือกทั้งหมด',
  },
  sv: {
    sinSugerencias: 'Inga förslag',
    agregar: 'Lägg till i ordlistan',
    cortar: 'Klipp ut',
    copiar: 'Kopiera',
    pegar: 'Klistra in',
    todo: 'Markera allt',
  },
  cs: {
    sinSugerencias: 'Žádné návrhy',
    agregar: 'Přidat do slovníku',
    cortar: 'Vyjmout',
    copiar: 'Kopírovat',
    pegar: 'Vložit',
    todo: 'Vybrat vše',
  },
  ro: {
    sinSugerencias: 'Nicio sugestie',
    agregar: 'Adaugă în dicționar',
    cortar: 'Decupează',
    copiar: 'Copiază',
    pegar: 'Lipește',
    todo: 'Selectează tot',
  },
  el: {
    sinSugerencias: 'Καμία πρόταση',
    agregar: 'Προσθήκη στο λεξικό',
    cortar: 'Αποκοπή',
    copiar: 'Αντιγραφή',
    pegar: 'Επικόλληση',
    todo: 'Επιλογή όλων',
  },
};

export const textosMenuOrtografia = (idioma: string | null): TextosMenuOrtografia =>
  T[idioma ?? 'es'] ?? T['es']!;

/** Lo que Electron entrega en `context-menu` y nos importa. */
export interface DatosClicDerecho {
  isEditable: boolean;
  misspelledWord: string;
  dictionarySuggestions: string[];
  selectionText: string;
  editFlags: { canCut: boolean; canCopy: boolean; canPaste: boolean; canSelectAll: boolean };
}

export type EntradaMenu =
  | { tipo: 'sugerencia'; texto: string }
  | { tipo: 'nada'; texto: string }
  | { tipo: 'agregar'; texto: string; palabra: string }
  | { tipo: 'rol'; texto: string; rol: 'cut' | 'copy' | 'paste' | 'selectAll'; activo: boolean }
  | { tipo: 'separador' };

/** Qué mostrar (función pura: una prueba la revisa). null = ningún menú. */
export function entradasMenuOrtografia(
  d: DatosClicDerecho,
  t: TextosMenuOrtografia,
): EntradaMenu[] | null {
  if (!d.isEditable) {
    // Fuera de los campos solo se ofrece copiar lo seleccionado.
    return d.selectionText.trim()
      ? [{ tipo: 'rol', texto: t.copiar, rol: 'copy', activo: d.editFlags.canCopy }]
      : null;
  }
  const r: EntradaMenu[] = [];
  if (d.misspelledWord) {
    const sug = d.dictionarySuggestions.slice(0, 6);
    if (sug.length) for (const s of sug) r.push({ tipo: 'sugerencia', texto: s });
    else r.push({ tipo: 'nada', texto: t.sinSugerencias });
    r.push({ tipo: 'agregar', texto: t.agregar, palabra: d.misspelledWord });
    r.push({ tipo: 'separador' });
  }
  r.push(
    { tipo: 'rol', texto: t.cortar, rol: 'cut', activo: d.editFlags.canCut },
    { tipo: 'rol', texto: t.copiar, rol: 'copy', activo: d.editFlags.canCopy },
    { tipo: 'rol', texto: t.pegar, rol: 'paste', activo: d.editFlags.canPaste },
    { tipo: 'separador' },
    { tipo: 'rol', texto: t.todo, rol: 'selectAll', activo: d.editFlags.canSelectAll },
  );
  return r;
}

/** Idiomas del corrector para el idioma de la interfaz (los que el sistema tenga). */
export function idiomasCorrector(idioma: string | null, disponibles: readonly string[]): string[] {
  const base = (idioma ?? 'es').toLowerCase();
  const exacto = disponibles.filter((x) => x.toLowerCase().split('-')[0] === base);
  const ingles = disponibles.filter((x) => x.toLowerCase().startsWith('en'));
  return [...new Set([...exacto.slice(0, 2), ...(base === 'en' ? [] : ingles.slice(0, 1))])];
}
