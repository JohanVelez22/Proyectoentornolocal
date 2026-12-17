import type { TextosR18 } from './es';

export const r18De: TextosR18 = {
  sinInstalar: {
    ayuda:
      'Was Sie bei Bedarf hinzufügen können. „Neueste installieren“ lädt sie direkt hier herunter und zeigt den Fortschritt; „Version wählen“ führt Sie zur vollständigen Liste.',
    ultima: 'Neueste installieren',
    elegir: 'Version wählen',
    buscando: 'Neueste Version wird gesucht…',
    hecha: (v: string): string => `Version ${v} installiert.`,
    sinHuella:
      'Keine aktuelle Version hat eine sichere Prüfsumme: Bitte wählen Sie die Version selbst in der Liste.',
  },
  remoto: {
    texto:
      'Erhalten Sie Meldungen und steuern Sie WolfCore Dev vom Telefon aus. Hier sehen Sie auf einen Blick, ob jeder Kanal verbunden ist; eingerichtet werden sie im Bildschirm Fernsteuerung.',
    telegram: 'Meldungen und Befehle aus Ihrem Chat. Kostenlos.',
    whatsapp: 'Nur Meldungen, mit dem Meta-Konto Ihres Unternehmens.',
    waActivo: 'Meldungen werden gesendet',
    waApagado: 'Eingerichtet, Meldungen aus',
    waSinConfigurar: 'Nicht eingerichtet',
    abrirWhatsapp: 'WhatsApp öffnen',
  },
  edicion: {
    comparar: 'Wählen Sie eine Edition, um den Umfang zu vergleichen.',
    incluyeHome: 'Was Windows Home enthält',
    teniaHome: 'Was Sie vorher mit Windows Home hatten',
    si: 'Enthalten',
    parte: 'Nur teilweise',
    no: 'Nicht enthalten',
    home: {
      bitlocker: 'Nur die einfache Geräteverschlüsselung, und nicht auf jedem Computer.',
      hyperv: 'Keine in Windows integrierten virtuellen Maschinen.',
      sandbox: 'Kein Wegwerf-Windows zum Testen.',
      remoto: 'Sie können auf andere Computer zugreifen, aber niemand auf diesen.',
    },
  },
  temas: {
    ultimo: 'Mindestens ein Favorit muss bleiben',
    ayuda:
      'Markieren Sie bis zu 5 Designs mit dem Stern: Sie erscheinen in der Design-Schaltfläche neben „System folgen“.',
    conteo: (n: number, max: number): string => `Favoriten: ${n} von ${max}`,
  },
  aislado: {
    nombre: 'Virtuelle Maschinen',
    descripcion: 'Programme, um etwas in einem getrennten System ohne Risiko für Ihres zu testen.',
    intro:
      'Windows Sandbox gibt es nur unter Windows. Auf diesem Computer geht dasselbe mit einer virtuellen Maschine: ein getrenntes System, in dem Sie Programme testen und das Sie danach löschen.',
    recomendado: 'Empfohlen',
    web: 'Offizielle Website',
    comando: 'Fügen Sie zum Installieren diesen Befehl im Terminal ein:',
    programas: {
      cajas:
        'Die einfachste Option unter Linux: lädt das System herunter und erstellt die Maschine für Sie.',
      virtManager: 'Grafische Verwaltung für QEMU und KVM mit mehr Kontrolle über die Maschine.',
      virtualbox: 'Kostenlos; funktioniert unter Linux, macOS und Windows gleich.',
      utm: 'Kostenlos und einfach; nutzt QEMU und die Virtualisierung von Apple.',
      parallels: 'Kostenpflichtig; eng in macOS integriert.',
      vmware: 'Kostenlos; zum Herunterladen ist ein Broadcom-Konto nötig.',
    },
  },
};
