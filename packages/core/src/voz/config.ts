/**
 * Configuración del dictado por voz (G4), en `config.json` → `voz`. Sin claves: la del proveedor
 * vive en el almacén de secretos del proceso principal. Aparte del servicio para que `tipos.ts`
 * la use sin cargar nada más.
 */
import { z } from 'zod';
import { IDIOMAS_TRANSCRIPCION } from '../herramientas/transcripcion';
import { ID_PROVEEDOR_IA } from '../ia/proveedores';
import { NOMBRE_VOZ_SINTESIS } from '../ia/sintesisIa';

export const VIAS_DICTADO = ['local', 'proveedor', 'ninguna'] as const;
export type ViaDictado = (typeof VIAS_DICTADO)[number];
/** Modelos de whisper.cpp del catálogo, del más ligero al más preciso. */
export const MODELOS_LOCALES_DICTADO = [
  'tiny',
  'base',
  'small',
  'medium-q5_0',
  'large-v3-turbo-q5_0',
  'large-v3-turbo',
] as const;
/** `app` = el idioma de la interfaz; `auto` = que lo detecte el modelo; o un idioma fijo. */
export const IDIOMAS_DICTADO = ['app', ...IDIOMAS_TRANSCRIPCION] as const;
export type IdiomaDictado = (typeof IDIOMAS_DICTADO)[number];

export const ConfigDictadoSchema = z
  .object({
    via: z.enum(VIAS_DICTADO).default('local').catch('local'),
    /** null = el primero instalado (base, small o tiny). */
    modeloLocal: z.enum(MODELOS_LOCALES_DICTADO).nullable().default(null).catch(null),
    proveedorId: z.string().regex(ID_PROVEEDOR_IA).nullable().default(null).catch(null),
    /** null = el sugerido para el proveedor. */
    modelo: z.string().max(200).nullable().default(null).catch(null),
    idioma: z.enum(IDIOMAS_DICTADO).default('app').catch('app'),
    /** Huella (tipo|host) del proveedor de la nube cuyo aviso se aceptó. */
    nubeAceptada: z.string().max(300).nullable().default(null).catch(null),
  })
  .prefault({});
export type ConfigDictado = z.output<typeof ConfigDictadoSchema>;

/**
 * Lectura en voz alta con un proveedor (opcional), en `config.json` → `lecturaNube`. Por omisión no
 * hay ninguno: se lee en este equipo (voces naturales o del sistema). Sin claves.
 */
export const ConfigLecturaNubeSchema = z
  .object({
    proveedorId: z.string().regex(ID_PROVEEDOR_IA).nullable().default(null).catch(null),
    /** null = el sugerido para el proveedor. */
    modelo: z.string().max(200).nullable().default(null).catch(null),
    /** null = la sugerida para el proveedor. */
    voz: z.string().regex(NOMBRE_VOZ_SINTESIS).nullable().default(null).catch(null),
    /** Huella (tipo|host) del proveedor de la nube cuyo aviso se aceptó (el texto sale). */
    nubeAceptada: z.string().max(300).nullable().default(null).catch(null),
  })
  .prefault({});
export type ConfigLecturaNube = z.output<typeof ConfigLecturaNubeSchema>;
