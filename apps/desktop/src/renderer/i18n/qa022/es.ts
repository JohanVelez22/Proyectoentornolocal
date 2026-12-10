/**
 * Textos de la ronda de QA 0.2.2 (es, forma de referencia): soltar archivos en una herramienta,
 * palabras clave del buscador, avisos del Analizador de URL, motivos de la fortaleza de una
 * contraseña y los demás arreglos del informe. Cada idioma tiene su archivo hermano con la misma
 * forma; el diccionario lo incorpora en `qa022`.
 */
export const qa022Es = {
  soltar: {
    enHerramienta: 'Suelte para usarlo en «{nombre}»',
    noAdmite: '«{nombre}» no admite archivos soltados. Use su botón para elegir el archivo.',
  },
  vozATexto: {
    cargando: 'Comprobando el programa y los modelos instalados…',
    falloEstado: 'No se pudo comprobar qué hay instalado.',
  },
};

export type TextosQa022 = typeof qa022Es;
