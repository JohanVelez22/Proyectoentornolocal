import type { TextosP10 } from './es';

/** P10 (de). Misma forma que `es.ts`. */
export const p10De: TextosP10 = {
  dominio: {
    etiqueta: 'Domain-Endung',
    etiquetas: {
      reservado: 'empfohlen, existiert nie im Internet',
      loopback: 'öffnet sich immer auf diesem Computer',
      mdns: 'lokales Netzwerk (kann langsam sein)',
      hsts: 'nur mit HTTPS, verdeckt die echte Domain',
      publico: 'echte Domain, verdeckt die Website im Internet',
    },
    avisos: {
      loopback:
        'Browser leiten .localhost immer an diesen Computer: Es funktioniert auch, wenn die hosts-Datei fehlschlägt.',
      mdns: 'Windows und macOS fragen .local zuerst im Netzwerk ab (mDNS/Bonjour): Das erste Laden kann einige Sekunden dauern oder mit einem gleichnamigen Gerät kollidieren. Wenn es langsam ist, verwenden Sie .test.',
      hsts: (dominio: string) =>
        `Browser öffnen diese Endung nur mit HTTPS (HSTS-Preload-Liste). Außerdem existiert sie im Internet: Solange die Website besteht, öffnet ${dominio} auf diesem Computer Ihre lokale Kopie.`,
      publico: (dominio: string) =>
        `Das ist eine echte Internet-Domain: Solange diese Website besteht, öffnet ${dominio} auf diesem Computer Ihre lokale Kopie statt der echten Website. Verwenden Sie sie nur, wenn Sie das möchten.`,
      https:
        'Für HTTPS fügt WolfCore Dev genau diese Domain (nie die ganze Endung) seiner Zertifizierungsstelle hinzu; Windows bittet Sie einmal um Bestätigung.',
    },
    confirmarPublico: (dominio: string) =>
      `Mir ist klar, dass ${dominio} die echte Website auf diesem Computer verdeckt, solange sie existiert.`,
    ampliarTitulo: (dominio: string) => `HTTPS für ${dominio} muss noch eingerichtet werden`,
    ampliarTexto:
      'Aus Sicherheitsgründen signiert die Zertifizierungsstelle von WolfCore Dev nur .test, .localhost und die Domains, die Sie einzeln freigeben. Bis dahin läuft die Website über HTTP. Beim Klicken wird eine neue Stelle mit dieser Domain erstellt, Windows fragt nach Ihrer Bestätigung, die Zertifikate werden neu ausgestellt und die alte wird entfernt.',
    ampliar: 'HTTPS für diese Domain einrichten',
    caAmpliada: (dominio: string) => `HTTPS für ${dominio} ist bereit.`,
    problemas: {
      vacio: 'Geben Sie eine Domain für die Website ein.',
      largo: 'Die Domain ist zu lang (maximal 253 Zeichen).',
      etiqueta:
        'Nur Buchstaben, Ziffern, Bindestriche und Punkte (ohne Akzente oder Leerzeichen); jeder Teil zwischen Punkten 1 bis 63 Zeichen lang und ohne Bindestrich am Anfang oder Ende.',
      sinSufijo: (dominio: string) => `Die Endung fehlt, zum Beispiel ${dominio}.test.`,
      sufijoNumerico: 'Die Endung darf nicht nur aus Ziffern bestehen.',
      reservado: (dominio: string) =>
        `${dominio} wird vom Computer selbst verwendet: Wählen Sie einen anderen Namen.`,
      confirmarPublico: (dominio: string) =>
        `${dominio} existiert im Internet: Setzen Sie das Häkchen unter der Endung, um sie zu verwenden.`,
    },
    ajustes: {
      titulo: 'Endung für neue Websites',
      ayuda:
        'Die beim Erstellen oder Importieren eines Projekts vorgeschlagene Endung. Jede Website kann beim Bearbeiten eine andere verwenden. Öffentliche Endungen (.com, .dev…) werden nur pro Website und mit Bestätigung gewählt.',
      guardado: (sufijo: string) => `Neue Websites verwenden .${sufijo}.`,
    },
  },
};
