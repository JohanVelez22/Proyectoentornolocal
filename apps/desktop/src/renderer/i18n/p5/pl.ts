import type { TextosP5 } from './es';

/** P5, perfiles de uso (pl). Misma forma que `es.ts`. */
export const p5Pl: TextosP5 = {
  titulo: 'Profil użycia',
  descripcion:
    'Wybierz, ile chcesz mieć na widoku. Profil tylko pokazuje lub ukrywa moduły menu i narzędzia: nic nie jest odinstalowywane, a wyszukiwanie (Ctrl+K) znajduje wszystko.',
  pregunta: 'Ile chcesz mieć na widoku?',
  notaAsistente:
    'Możesz to zmienić w każdej chwili w Ustawienia › Profil użycia. Nic nie jest odinstalowywane, a Ctrl+K znajduje wszystko.',
  perfiles: {
    novato: {
      nombre: 'Początkujący',
      texto: 'Dopiero zaczynam: tylko to, co potrzebne do tworzenia i otwierania moich witryn.',
    },
    intermedio: {
      nombre: 'Średniozaawansowany',
      texto: 'Tworzę już projekty: dodaje tunele, debugowanie, dzienniki i więcej narzędzi.',
    },
    experto: {
      nombre: 'Ekspert',
      texto: 'Chcę wszystko: wszystkie moduły i wszystkie narzędzia.',
    },
    personalizado: {
      nombre: 'Własny',
      texto: 'Sam decydujesz, co jest widoczne, pole po polu.',
    },
  },
  personalizar: 'Wybierz, co jest widoczne',
  resumen: (modulos: number, herramientas: number) =>
    `Widoczne moduły: ${modulos}, narzędzia: ${herramientas}`,
  modulos: 'Moduły menu',
  herramientas: 'Narzędzia',
  siempreVisible: 'Zawsze widoczne',
  motivoEsencial: 'Niezbędne do korzystania z aplikacji: nie można ukryć.',
  notaPersonalizar: 'Po zaznaczeniu lub odznaczeniu pola profil zmienia się na Własny.',
  restablecer: 'Przywróć',
  restablecerAyuda: (perfil: string) => `Wraca do profilu ${perfil} i odrzuca zmiany.`,
  mostrarOcultar: 'Pokaż lub ukryj narzędzia',
  ocultasEnPerfil: (n: number) =>
    n === 1 ? '1 narzędzie ukryte w Twoim profilu' : `Narzędzia ukryte w Twoim profilu: ${n}`,
  ocultoEnPerfil: 'Ukryte w Twoim profilu',
  mostrarEnMenu: (nombre: string) => `Pokaż „${nombre}” w menu`,
  mostrarEnHerramientas: (nombre: string) => `Pokaż „${nombre}” w Narzędziach`,
  mostrar: 'Pokaż',
  errorGuardar: 'Nie udało się zapisać profilu',
};
