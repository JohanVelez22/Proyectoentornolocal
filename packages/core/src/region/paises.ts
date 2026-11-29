/**
 * Regiones que se pueden simular (F11, idea 21). Lista CERRADA: el idioma, la zona horaria y las
 * coordenadas salen de aquí y nunca de lo que escriba la persona. Sin imports: la ventana también
 * la usa (el nombre del país lo da `Intl.DisplayNames` en el idioma de la interfaz).
 */
export interface PaisRegion {
  /** Código ISO 3166-1 alfa-2. */
  id: string;
  /** Idioma principal (BCP 47), para `--lang` y la configuración regional del navegador. */
  idioma: string;
  /** Valor del encabezado `Accept-Language`. */
  aceptar: string;
  /** Zona horaria IANA. */
  zona: string;
  /** Coordenadas de la capital (se redondean a propósito: es una simulación, no un lugar real). */
  lat: number;
  lon: number;
}

export const PAISES_REGION: readonly PaisRegion[] = [
  {
    id: 'US',
    idioma: 'en-US',
    aceptar: 'en-US,en;q=0.9',
    zona: 'America/New_York',
    lat: 38.9,
    lon: -77.04,
  },
  {
    id: 'GB',
    idioma: 'en-GB',
    aceptar: 'en-GB,en;q=0.9',
    zona: 'Europe/London',
    lat: 51.51,
    lon: -0.13,
  },
  {
    id: 'CA',
    idioma: 'en-CA',
    aceptar: 'en-CA,en;q=0.9,fr-CA;q=0.8',
    zona: 'America/Toronto',
    lat: 45.42,
    lon: -75.7,
  },
  {
    id: 'MX',
    idioma: 'es-MX',
    aceptar: 'es-MX,es;q=0.9,en;q=0.8',
    zona: 'America/Mexico_City',
    lat: 19.43,
    lon: -99.13,
  },
  {
    id: 'AR',
    idioma: 'es-AR',
    aceptar: 'es-AR,es;q=0.9,en;q=0.8',
    zona: 'America/Argentina/Buenos_Aires',
    lat: -34.6,
    lon: -58.38,
  },
  {
    id: 'CO',
    idioma: 'es-CO',
    aceptar: 'es-CO,es;q=0.9,en;q=0.8',
    zona: 'America/Bogota',
    lat: 4.71,
    lon: -74.07,
  },
  {
    id: 'ES',
    idioma: 'es-ES',
    aceptar: 'es-ES,es;q=0.9,en;q=0.8',
    zona: 'Europe/Madrid',
    lat: 40.42,
    lon: -3.7,
  },
  {
    id: 'BR',
    idioma: 'pt-BR',
    aceptar: 'pt-BR,pt;q=0.9,en;q=0.8',
    zona: 'America/Sao_Paulo',
    lat: -15.79,
    lon: -47.88,
  },
  {
    id: 'PT',
    idioma: 'pt-PT',
    aceptar: 'pt-PT,pt;q=0.9,en;q=0.8',
    zona: 'Europe/Lisbon',
    lat: 38.72,
    lon: -9.14,
  },
  {
    id: 'FR',
    idioma: 'fr-FR',
    aceptar: 'fr-FR,fr;q=0.9,en;q=0.8',
    zona: 'Europe/Paris',
    lat: 48.86,
    lon: 2.35,
  },
  {
    id: 'DE',
    idioma: 'de-DE',
    aceptar: 'de-DE,de;q=0.9,en;q=0.8',
    zona: 'Europe/Berlin',
    lat: 52.52,
    lon: 13.4,
  },
  {
    id: 'IT',
    idioma: 'it-IT',
    aceptar: 'it-IT,it;q=0.9,en;q=0.8',
    zona: 'Europe/Rome',
    lat: 41.9,
    lon: 12.5,
  },
  {
    id: 'TR',
    idioma: 'tr-TR',
    aceptar: 'tr-TR,tr;q=0.9,en;q=0.8',
    zona: 'Europe/Istanbul',
    lat: 39.93,
    lon: 32.86,
  },
  {
    id: 'IN',
    idioma: 'hi-IN',
    aceptar: 'hi-IN,hi;q=0.9,en;q=0.8',
    zona: 'Asia/Kolkata',
    lat: 28.61,
    lon: 77.21,
  },
  {
    id: 'JP',
    idioma: 'ja-JP',
    aceptar: 'ja-JP,ja;q=0.9,en;q=0.8',
    zona: 'Asia/Tokyo',
    lat: 35.68,
    lon: 139.69,
  },
  {
    id: 'KR',
    idioma: 'ko-KR',
    aceptar: 'ko-KR,ko;q=0.9,en;q=0.8',
    zona: 'Asia/Seoul',
    lat: 37.57,
    lon: 126.98,
  },
  {
    id: 'AU',
    idioma: 'en-AU',
    aceptar: 'en-AU,en;q=0.9',
    zona: 'Australia/Sydney',
    lat: -33.87,
    lon: 151.21,
  },
];

export function paisRegion(id: unknown): PaisRegion | undefined {
  return typeof id === 'string' ? PAISES_REGION.find((p) => p.id === id) : undefined;
}
