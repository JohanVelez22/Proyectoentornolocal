import type { TextosR18 } from './es';

export const r18Pl: TextosR18 = {
  sinInstalar: {
    ayuda:
      'To, co można dodać w razie potrzeby. „Zainstaluj najnowszą” pobiera ją tutaj i pokazuje postęp; „Wybierz wersję” prowadzi do pełnej listy.',
    ultima: 'Zainstaluj najnowszą',
    elegir: 'Wybierz wersję',
    buscando: 'Szukanie najnowszej wersji…',
    hecha: (v: string): string => `Zainstalowano wersję ${v}.`,
    sinHuella:
      'Żadna z ostatnich wersji nie ma bezpiecznej sumy kontrolnej: proszę wybrać wersję z listy.',
  },
  remoto: {
    texto:
      'Proszę odbierać powiadomienia i sterować WolfCore Dev z telefonu. Tutaj od razu widać, czy każdy kanał jest połączony; konfiguracja znajduje się na ekranie Zdalne sterowanie.',
    telegram: 'Powiadomienia i polecenia z czatu. Bezpłatnie.',
    whatsapp: 'Tylko powiadomienia, przez konto Meta firmy.',
    waActivo: 'Wysyłanie powiadomień',
    waApagado: 'Skonfigurowano, powiadomienia wyłączone',
    waSinConfigurar: 'Nie skonfigurowano',
    abrirWhatsapp: 'Otwórz WhatsApp',
  },
  edicion: {
    comparar: 'Proszę wybrać edycję, aby porównać, co zawiera każda z nich.',
    incluyeHome: 'Co zawiera Windows Home',
    teniaHome: 'Co było wcześniej, z Windows Home',
    si: 'Zawiera',
    parte: 'Tylko częściowo',
    no: 'Nie zawiera',
    home: {
      bitlocker: 'Tylko podstawowe szyfrowanie urządzenia i nie na każdym komputerze.',
      hyperv: 'Brak maszyn wirtualnych wbudowanych w Windows.',
      sandbox: 'Brak jednorazowego systemu Windows do prób.',
      remoto: 'Można łączyć się z innymi komputerami, ale nikt nie połączy się z tym.',
    },
  },
  temas: {
    ultimo: 'Musi pozostać co najmniej jeden ulubiony',
    ayuda:
      'Gwiazdką można oznaczyć do 5 motywów: pojawią się w przycisku motywu obok „Zgodnie z systemem”.',
    conteo: (n: number, max: number): string => `Ulubione: ${n} z ${max}`,
  },
  aislado: {
    nombre: 'Maszyny wirtualne',
    descripcion: 'Programy do wypróbowywania czegoś w osobnym systemie, bez ryzyka dla własnego.',
    intro:
      'Windows Sandbox istnieje tylko w systemie Windows. Na tym komputerze można zrobić to samo za pomocą maszyny wirtualnej: to osobny system, w którym można wypróbować programy, a potem go usunąć.',
    recomendado: 'Polecane',
    web: 'Oficjalna strona',
    comando: 'Aby zainstalować, proszę wkleić to polecenie w terminalu:',
    programas: {
      cajas: 'Najprostsza opcja w Linuksie: pobiera system i tworzy maszynę automatycznie.',
      virtManager: 'Graficzny menedżer QEMU i KVM, z większą kontrolą nad maszyną.',
      virtualbox: 'Bezpłatny; działa tak samo w systemach Linux, macOS i Windows.',
      utm: 'Bezpłatny i prosty; używa QEMU i wirtualizacji Apple.',
      parallels: 'Płatny; bardzo dobrze zintegrowany z macOS.',
      vmware: 'Bezpłatny; do pobrania wymaga konta Broadcom.',
    },
  },
};
