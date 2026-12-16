/** Textos de «Reportar un problema» (pl); la forma de referencia es `reporte/es.ts`. */
import type { reporteEs } from './es';

export const reportePl: typeof reporteEs = {
  boton: 'Zgłoś problem',
  esteError: 'Zgłoś ten problem',
  titulo: 'Zgłoś problem',
  intro:
    'Proszę opisać własnymi słowami, co się stało. Stąd nic nie jest wysyłane: tekst trzeba skopiować i wkleić na stronie zgłoszeń w serwisie GitHub.',
  publico:
    'Zgłoszenia są publiczne: każdy może je przeczytać. Proszę nie wpisywać haseł, kluczy ani danych klientów.',
  cuenta: 'Do opublikowania zgłoszenia potrzebne jest konto GitHub (bezpłatne).',
  hacia: 'Co było wykonywane?',
  haciaEjemplo: 'Na przykład: uruchamianie MySQL w Usługach.',
  esperaba: 'Co miało się stać?',
  esperabaEjemplo: 'Na przykład: MySQL miał pozostać włączony.',
  paso: 'Co stało się naprawdę?',
  pasoEjemplo: 'Na przykład: pojawił się komunikat o błędzie i usługa pozostała wyłączona.',
  incluir: 'Dołącz podsumowanie techniczne (zalecane)',
  incluirAyuda:
    'Zawiera wersję WolfCore Dev, wersję systemu, usługi i ostatnie błędy. Nie zawiera nazwy użytkownika, ścieżek, projektów, domen, adresów IP ani adresów e-mail.',
  vista: 'To jest wszystko, co zostanie skopiowane',
  vistaAyuda:
    'Proszę przeczytać przed skopiowaniem. To, co wyglądało na prywatne, zastąpiono już znacznikami takimi jak [ruta] lub [correo].',
  preparando: 'Przygotowywanie podsumowania technicznego…',
  sinResumen:
    'Nie udało się przygotować podsumowania technicznego. Można skopiować zgłoszenie bez niego.',
  copiarAbrir: 'Kopiuj i otwórz GitHub',
  soloCopiar: 'Tylko kopiuj',
  copiado: 'Tekst skopiowany',
  copiadoPegar: 'Proszę wkleić go na otwartej stronie (Ctrl+V) i tam opublikować.',
  faltaTexto: 'Proszę napisać przynajmniej, co się stało.',
  encabezados: {
    hacia: 'Co było wykonywane',
    esperaba: 'Czego oczekiwano',
    paso: 'Co się stało',
    sinRespuesta: '(brak odpowiedzi)',
  },
  resumen: {
    titulo: 'Podsumowanie techniczne',
    sistema: 'System',
    servicios: 'Usługi',
    sinVersion: 'bez wersji',
    encendido: 'włączone',
    apagado: 'wyłączone',
    iniciando: 'uruchamianie',
    error: 'z błędem',
    externo: 'zewnętrzne',
    errores: 'Ostatnie błędy w tej sesji',
    sinErrores: 'brak',
    sinCodigo: 'bez kodu',
  },
  errorEn: 'W {herramienta}: {error}',
  guia: {
    boton: 'Przewodnik dla początkujących',
    inicio: 'Wygodniej przeczytać krok po kroku?',
    inicioEnlace: 'Otwórz przewodnik dla początkujących',
  },
};
