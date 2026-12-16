import type { TextosP4 } from './es';

/** P4b (pl). Misma forma que `es.ts`. */
export const p4Pl: TextosP4 = {
  alarma: {
    titulo: 'Przypomnienie',
    mas: (n: number) => `+${n} więcej`,
    silenciar: 'Wycisz',
    cerrar: 'Zamknij',
    cerrarAyuda: 'Zamknij okno (przypomnienie pozostaje w terminarzu)',
    nuevaHora: 'Nowa godzina',
    aplazar: 'Przełóż',
    volver: 'Wróć',
    hecho: 'Gotowe',
    posponer: (m: number) => `Odłóż o ${m} min`,
    otraHora: 'Inna godzina',
    fallo: 'Nie udało się. Proszę spróbować w terminarzu.',
    horaInvalida: 'Proszę wybrać przyszłą datę i godzinę.',
  },
  historial: {
    titulo: 'Historia rozmów',
    buscar: 'Szukaj w historii',
    sinResultados: 'Żadna rozmowa nie pasuje.',
    borrarTitulo: 'Usuń rozmowę',
    borrarTexto: (titulo: string) => `Usunąć „${titulo}”? Tego nie da się cofnąć.`,
    borrar: 'Usuń',
    cancelar: 'Anuluj',
  },
  temas: {
    marcar: 'Oznacz jako ulubiony',
    quitar: 'Usuń z ulubionych',
    lleno: 'Jest już 6 ulubionych: proszę usunąć jeden, aby oznaczyć inny',
  },
  recordatorio: {
    previoTitulo: 'Zbliża się przypomnienie',
    falta: (min: number): string =>
      min >= 1440 ? 'Został 1 dzień' : min >= 60 ? 'Została 1 godzina' : 'Zostało 10 minut',
    motivo: 'Powód',
    motivoMarcador: 'Do czego służy (opcjonalnie)',
    avisosPrevios: 'Powiadom wcześniej',
    antes: (min: number): string =>
      min >= 1440 ? '1 dzień wcześniej' : min >= 60 ? '1 godzinę wcześniej' : '10 minut wcześniej',
    tono: 'Dźwięk',
    probarTono: 'Wypróbuj',
  },
  avisos: {
    verEnGit: 'Zobacz w Git',
    verActualizacion: 'Zobacz aktualizację',
  },
  telegram: {
    accionAgenda: 'Tworzenie, zmienianie i usuwanie przypomnień terminarza',
  },
  ajustes: {
    titulo: 'Historia, repozytoria i e-mail',
    descripcion:
      'Co jest zapisywane z Państwa rozmów, czy śledzone są zdalne zmiany w repozytoriach i czy ważne powiadomienia przychodzą także e-mailem.',
    historialTitulo: 'Historia rozmów',
    historial: 'Zapisuj historię Czatu i Zen-Pas',
    historialAyuda:
      'Jest zapisywana na tym komputerze, bez kluczy i załączników. Po wyłączeniu nowe rozmowy są zapominane przy zamknięciu aplikacji; już zapisane pozostają do czasu ich usunięcia.',
    remotosTitulo: 'Zdalne zmiany w repozytoriach',
    remotos: 'Powiadamiaj o nowych commitach w zdalnym repozytorium',
    remotosAyuda:
      'Sprawdza (git fetch) projekty będące repozytorium ze zdalnym serwerem, używając danych logowania, które Git już ma na tym komputerze. Nie zmienia Państwa plików.',
    cada: 'Sprawdzaj co',
    comprobar: 'Sprawdź teraz',
    nunca: 'Jeszcze nie sprawdzano.',
    ultima: (fecha: string) => `Ostatnie sprawdzenie: ${fecha}.`,
    conCambios: (n: number) => `Projekty z nowymi commitami: ${n}.`,
    sinCambios: 'Brak nowych commitów.',
    correoTitulo: 'Powiadomienia e-mail',
    correoAyuda:
      'Opcjonalnie. Wysyła e-mailem nową wersję WolfCore Dev, zdalne zmiany i przypomnienia przez dostawcę SMTP z ekranu Poczta. Hasło pozostaje zaszyfrowane u tego dostawcy.',
    correo: 'Wysyłaj powiadomienia e-mailem',
    pausado: 'Wstrzymano po kilku błędach z rzędu. Proszę sprawdzić dostawcę i wysłać test.',
    sinProveedores: 'Nie ma jeszcze dostawców SMTP. Proszę dodać jednego na ekranie Poczta.',
    abrirCorreo: 'Otwórz Pocztę',
    proveedor: 'Dostawca SMTP',
    faltaProveedor: 'Proszę wybrać dostawcę',
    sinClave: 'Wybrany dostawca nie ma zapisanego hasła. Proszę zapisać je na ekranie Poczta.',
    faltaPara: 'Proszę wpisać i zapisać adres, na który będą przychodzić powiadomienia.',
    para: 'Wyślij do',
    paraMarcador: 'pan@przyklad.pl',
    paraInvalido: 'Proszę wpisać prawidłowy adres e-mail.',
    sinCambiosPara: 'Nie ma zmian do zapisania.',
    guardar: 'Zapisz',
    guardado: 'Adres zapisany.',
    categorias: {
      alarmas: 'Przypomnienia i alarmy',
      version: 'Nowa wersja WolfCore Dev',
      repos: 'Zdalne zmiany w repozytoriach',
    },
    probar: 'Wyślij test',
    probarTitulo: 'Wyślij testową wiadomość',
    probarTexto: (para: string) =>
      `Testowa wiadomość zostanie wysłana na adres ${para} przez wybranego dostawcę.`,
    probarEnviar: 'Wyślij',
    probarOk: (para: string) => `Testową wiadomość wysłano na adres ${para}.`,
    probarFallo: 'Nie udało się wysłać testu',
    errorGuardar: 'Nie udało się zapisać',
  },
};
