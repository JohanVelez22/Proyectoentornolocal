import type { TextosParciales } from '../es';

/**
 * el: traducción parcial de lo más visible (navegación, acciones, estados, Inicio, apariencia e
 * idioma, Oh My Posh). Sin revisión nativa. Lo que falte sale en inglés (ver `completar` en
 * `i18n/index.ts`).
 */
export const elExtra: TextosParciales = {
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
      hostsFaltan: 'Χρειάζεται προσοχή',
    },
  },
  navGrupos: {
    trabajo: 'Εργασία',
    entorno: 'Περιβάλλον',
    utilidades: 'Βοηθήματα',
  },
  barra: {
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
    traduccionAutomatica: 'Αυτόματη μετάφραση, ελεγμένη',
  },
  herramientas: {
    chmod: {
      archivoPorDefecto: 'αρχείο',
      setgid:
        'setgid: εκτελείται με τα δικαιώματα της ομάδας· σε φάκελο, ό,τι δημιουργείται μέσα κληρονομεί την ομάδα',
    },
  },
};
