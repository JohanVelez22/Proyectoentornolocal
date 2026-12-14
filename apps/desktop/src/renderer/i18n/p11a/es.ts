/**
 * Textos de P11a (es, forma de referencia): las acciones de cada resultado de Buscar y las
 * herramientas Comprimir y Descomprimir. Cada idioma tiene su archivo hermano con la misma forma;
 * el diccionario lo incorpora en `p11a`. Las marcas `{x}` se rellenan con `rellenar`.
 */
export const p11aEs = {
  buscar: {
    abrirUbicacion: 'Abrir ubicación',
    mas: 'Más acciones',
    copiarRuta: 'Copiar ruta',
    rutaCopiada: 'Ruta copiada',
    abrirTerminal: 'Abrir terminal aquí',
    comprimir: 'Comprimir…',
    descomprimir: 'Descomprimir…',
    atajos:
      '↑ ↓ para moverse; Enter abre el archivo en el editor o muestra la carpeta en el explorador; Esc cancela o vuelve al texto.',
    filtrosActivos:
      'Hay filtros activos (solo archivos o saltar además): pueden estar dejando fuera lo que busca.',
    buscarSinFiltros: 'Buscar sin filtros',
  },
};

export type TextosP11a = typeof p11aEs;
