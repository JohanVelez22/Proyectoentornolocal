/**
 * Países del selector «Idioma por país» del Cliente HTTP. Lista CERRADA: el valor de
 * `Accept-Language` sale de aquí y nunca de lo que escriba la persona. Sin imports: la ventana
 * también la usa (el nombre del país lo da `Intl.DisplayNames` en el idioma de la interfaz).
 */
export interface PaisRegion {
  /** Código ISO 3166-1 alfa-2. */
  id: string;
  /** Idioma principal (BCP 47). */
  idioma: string;
  /** Valor del encabezado `Accept-Language`. */
  aceptar: string;
  /** Zona horaria IANA. */
  zona: string;
}

export const PAISES_REGION: readonly PaisRegion[] = [
  {
    id: 'US',
    idioma: 'en-US',
    aceptar: 'en-US,en;q=0.9',
    zona: 'America/New_York',
  },
  {
    id: 'GB',
    idioma: 'en-GB',
    aceptar: 'en-GB,en;q=0.9',
    zona: 'Europe/London',
  },
  {
    id: 'CA',
    idioma: 'en-CA',
    aceptar: 'en-CA,en;q=0.9,fr-CA;q=0.8',
    zona: 'America/Toronto',
  },
  {
    id: 'MX',
    idioma: 'es-MX',
    aceptar: 'es-MX,es;q=0.9,en;q=0.8',
    zona: 'America/Mexico_City',
  },
  {
    id: 'AR',
    idioma: 'es-AR',
    aceptar: 'es-AR,es;q=0.9,en;q=0.8',
    zona: 'America/Argentina/Buenos_Aires',
  },
  {
    id: 'CO',
    idioma: 'es-CO',
    aceptar: 'es-CO,es;q=0.9,en;q=0.8',
    zona: 'America/Bogota',
  },
  {
    id: 'ES',
    idioma: 'es-ES',
    aceptar: 'es-ES,es;q=0.9,en;q=0.8',
    zona: 'Europe/Madrid',
  },
  {
    id: 'BR',
    idioma: 'pt-BR',
    aceptar: 'pt-BR,pt;q=0.9,en;q=0.8',
    zona: 'America/Sao_Paulo',
  },
  {
    id: 'PT',
    idioma: 'pt-PT',
    aceptar: 'pt-PT,pt;q=0.9,en;q=0.8',
    zona: 'Europe/Lisbon',
  },
  {
    id: 'FR',
    idioma: 'fr-FR',
    aceptar: 'fr-FR,fr;q=0.9,en;q=0.8',
    zona: 'Europe/Paris',
  },
  {
    id: 'DE',
    idioma: 'de-DE',
    aceptar: 'de-DE,de;q=0.9,en;q=0.8',
    zona: 'Europe/Berlin',
  },
  {
    id: 'IT',
    idioma: 'it-IT',
    aceptar: 'it-IT,it;q=0.9,en;q=0.8',
    zona: 'Europe/Rome',
  },
  {
    id: 'TR',
    idioma: 'tr-TR',
    aceptar: 'tr-TR,tr;q=0.9,en;q=0.8',
    zona: 'Europe/Istanbul',
  },
  {
    id: 'IN',
    idioma: 'hi-IN',
    aceptar: 'hi-IN,hi;q=0.9,en;q=0.8',
    zona: 'Asia/Kolkata',
  },
  {
    id: 'JP',
    idioma: 'ja-JP',
    aceptar: 'ja-JP,ja;q=0.9,en;q=0.8',
    zona: 'Asia/Tokyo',
  },
  {
    id: 'KR',
    idioma: 'ko-KR',
    aceptar: 'ko-KR,ko;q=0.9,en;q=0.8',
    zona: 'Asia/Seoul',
  },
  {
    id: 'AU',
    idioma: 'en-AU',
    aceptar: 'en-AU,en;q=0.9',
    zona: 'Australia/Sydney',
  },
];

export function paisRegion(id: unknown): PaisRegion | undefined {
  return typeof id === 'string' ? PAISES_REGION.find((p) => p.id === id) : undefined;
}
