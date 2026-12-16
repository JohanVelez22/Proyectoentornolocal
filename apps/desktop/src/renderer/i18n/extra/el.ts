import type { TextosParciales } from '../es';

/**
 * el: traducción parcial de lo más visible (navegación, acciones, estados, Inicio, apariencia e
 * idioma, Oh My Posh). Sin revisión nativa. Lo que falte sale en inglés (ver `completar` en
 * `i18n/index.ts`).
 */
export const elExtra: TextosParciales = {
  clienteHttpUi: {
    respuesta: 'Απόκριση',
  },
  tarjetaProyecto: {
    detalles: 'Λεπτομέρειες',
    compartir: 'Κοινοποίηση',
  },
  guiaVideo: {
    noDisponible: 'Αυτό το βίντεο δεν είναι διαθέσιμο σε αυτήν την έκδοση.',
  },
  app: {
    lema: 'Το τοπικό σας περιβάλλον, έτοιμο για δουλειά',
  },
  nav: {
    inicio: 'Αρχική',
    proyectos: 'Έργα',
    agentes: 'Πράκτορες',
    servicios: 'Υπηρεσίες',
    basesDeDatos: 'Βάσεις δεδομένων',
    correo: 'Αλληλογραφία',
    php: 'PHP',
    ia: 'AI',
    tuneles: 'Σήραγγες',
    contenedores: 'Κοντέινερ',
    herramientas: 'Εργαλεία',
    doctor: 'Doctor',
    depuracion: 'Αποσφαλμάτωση',
    registros: 'Αρχεία καταγραφής',
    ajustes: 'Ρυθμίσεις',
    contraer: 'Σύμπτυξη μενού',
    expandir: 'Ανάπτυξη μενού',
  },
  resumenGlobal: {
    servicios: (n: number) => `${n} ${n === 1 ? 'υπηρεσία εκτελείται' : 'υπηρεσίες εκτελούνται'}`,
    tuneles: (n: number) => `${n} ${n === 1 ? 'ενεργή σήραγγα' : 'ενεργές σήραγγες'}`,
    cargando: 'Σύνδεση με τον πυρήνα…',
    sinConexion: 'Χωρίς σύνδεση με τον πυρήνα',
    cortoApagado: 'Όλα κλειστά',
    cortoEncendidos: (n: number) => `${n} ενεργά`,
    cortoCargando: 'Σύνδεση…',
    cortoSinConexion: 'Εκτός σύνδεσης',
    irAServicios: 'Άνοιγμα Υπηρεσιών',
  },
  estado: {
    encendido: 'Εκτελείται',
    apagado: 'Σταματημένο',
    iniciando: 'Εκκίνηση…',
    error: 'Σφάλμα',
    externo: 'Εξωτερικό',
    activo: 'Ενεργό',
    aviso: 'Προσοχή',
  },
  acciones: {
    ejemploPrefijo: 'π.χ.',
    encender: 'Εκκίνηση',
    apagar: 'Διακοπή',
    iniciarTodo: 'Εκκίνηση όλων',
    detenerTodo: 'Διακοπή όλων',
    abrir: 'Άνοιγμα',
    copiar: 'Αντιγραφή',
    copiado: 'Αντιγράφηκε στο πρόχειρο',
    copiarCompleto: 'Αντιγραφή ολόκληρου του κειμένου',
    guardar: 'Αποθήκευση',
    cerrar: 'Κλείσιμο',
    abrirCarpeta: 'Άνοιγμα φακέλου',
    instalar: 'Εγκατάσταση',
    reintentar: 'Επανάληψη',
    cancelar: 'Ακύρωση',
    borrar: 'Διαγραφή',
    editar: 'Επεξεργασία',
    duplicar: 'Αντίγραφο',
    renovar: 'Ανανέωση',
    masAcciones: 'Περισσότερες ενέργειες',
    actualizar: 'Ενημέρωση',
    quitar: 'Αφαίρεση',
    reinstalar: 'Επανεγκατάσταση',
  },
  inicio: {
    titulo: 'Αρχική',
    bienvenida: 'Το περιβάλλον ανάπτυξής σας με μια ματιά.',
    tiles: {
      servicios: 'Υπηρεσίες σε λειτουργία',
      serviciosDe: (total: number) => `από ${total}`,
      sitios: 'Έργα',
      tuneles: 'Ενεργές σήραγγες',
      hosts: 'Εκκρεμή hosts',
      hostsOk: 'Όλα καλά',
    },
  },
  navGrupos: {
    trabajo: 'Εργασία',
    entorno: 'Περιβάλλον',
    utilidades: 'Βοηθήματα',
  },
  barra: {
    plegarMenu: 'Σύμπτυξη μενού',
    desplegarMenu: 'Ανάπτυξη μενού',
    paleta: 'Αναζητήστε ή εκτελέστε μια εντολή',
    tema: 'Αλλαγή θέματος',
    idioma: 'Αλλαγή γλώσσας',
  },
  preferencias: {
    titulo: 'Εμφάνιση και γλώσσα',
    descripcion: 'Οι αλλαγές εφαρμόζονται αμέσως και αποθηκεύονται σε αυτόν τον υπολογιστή.',
    tema: 'Θέμα',
    temas: { sistema: 'Σύστημα', claro: 'Φωτεινό', oscuro: 'Σκούρο' },
    idioma: 'Γλώσσα',
    traduccionParcial: 'Μερική μετάφραση',
  },
  errores: {
    codigos: {
      'herramientas.ohmyposh_no_instalado':
        'Το Oh My Posh δεν έχει εγκατασταθεί: εγκαταστήστε το πρώτα.',
      'herramientas.ohmyposh_alterado':
        'Το πρόγραμμα Oh My Posh άλλαξε μετά την εγκατάσταση, γι’ αυτό το προφίλ σας δεν γράφεται. Εγκαταστήστε το ξανά.',
    },
  },

  herramientas: {
    ohMyPosh: {
      intro:
        'Το Oh My Posh εμφανίζει στο PowerShell μια έγχρωμη γραμμή εντολών με πληροφορίες Git. Το WolfCore Dev το κατεβάζει από την επίσημη έκδοση (με επαληθευμένο αποτύπωμα) και γράφει στο προφίλ σας μόνο ένα σημειωμένο μπλοκ, με προεπισκόπηση και αντίγραφο.',
      programa: 'Πρόγραμμα',
      instalado: (version: string) => `Εγκαταστάθηκε (έκδοση ${version})`,
      noInstalado: 'Δεν έχει εγκατασταθεί',
      alterado:
        'Το αρχείο άλλαξε μετά την εγκατάσταση, γι’ αυτό δεν θα χρησιμοποιηθεί. Εγκαταστήστε το ξανά.',
      instalar: 'Εγκατάσταση του Oh My Posh',
      instalando: 'Γίνεται εγκατάσταση…',
      perfil: 'Προφίλ PowerShell',
      perfilNoInstalado: 'δεν έχει εγκατασταθεί',
      vistaPrevia: 'Προεπισκόπηση του προφίλ',
      sinCambios: 'Καμία αλλαγή: το προφίλ είναι ήδη έτσι.',
      poner: 'Εγγραφή στο προφίλ',
      quitar: 'Αφαίρεση του μπλοκ',
      aplicado: 'Το προφίλ ενημερώθηκε. Ανοίξτε νέο τερματικό για να το δείτε.',
      copia: (ruta: string) => `Αντίγραφο του προηγούμενου προφίλ: ${ruta}`,
      fuente: 'Γραμματοσειρά Nerd Font',
      fuenteDetectada: 'Στον υπολογιστή αυτόν υπάρχει εγκατεστημένη μια Nerd Font.',
      fuenteNo:
        'Δεν εντοπίστηκε καμία Nerd Font: χωρίς αυτήν, τα εικονίδια του Oh My Posh εμφανίζονται ως τετράγωνα.',
      fuenteGuia:
        'Το WolfCore Dev δεν εγκαθιστά γραμματοσειρές. Εγκαταστήστε μία για τον χρήστη σας, χωρίς διαχειριστή: κατεβάστε μία (π.χ. Meslo LGM) από το nerdfonts.com, ανοίξτε το .ttf και πατήστε «Εγκατάσταση» ή εκτελέστε την παρακάτω εντολή στο PowerShell. Έπειτα επιλέξτε την στις ρυθμίσεις του τερματικού σας.',
      nota: 'Το WolfCore Dev δεν εκτελεί ποτέ το προφίλ σας: γράφει μόνο το μπλοκ ανάμεσα στους δείκτες του WolfCore Dev και όλα τα υπόλοιπα μένουν ως έχουν.',
      hayBloque: 'Αυτό το προφίλ έχει ήδη το μπλοκ του WolfCore Dev.',
    },
    lista: {
      ohMyPosh: {
        nombre: 'Oh My Posh',
        descripcion:
          'Γραμμή εντολών PowerShell με προεπισκόπηση, αντίγραφο και δικό της μπλοκ στο προφίλ σας.',
      },
    },
    chmod: {
      archivoPorDefecto: 'αρχείο',
      setgid:
        'setgid: εκτελείται με τα δικαιώματα της ομάδας· σε φάκελο, ό,τι δημιουργείται μέσα κληρονομεί την ομάδα',
    },
  },
};
