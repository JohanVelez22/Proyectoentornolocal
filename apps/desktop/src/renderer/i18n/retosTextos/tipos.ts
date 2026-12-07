/** Texto traducido de un reto: la explicación y, en los de Git, la pregunta. */
export interface TextoRetoTraducido {
  explicacion: string;
  pregunta?: string;
}

/** Textos de los retos de un idioma, por id de reto. */
export type TextosRetos = Record<string, TextoRetoTraducido>;
