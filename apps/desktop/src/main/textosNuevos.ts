/**
 * Textos del proceso principal en los idiomas añadidos en F6 (vi, th, sv, cs, ro, el): solo la
 * bandeja y las preguntas más usadas; el resto sale en inglés (ver `textosMain`). Sin revisión
 * nativa.
 */
export const TEXTOS_NUEVOS = {
  vi: {
    abrir: 'Mở',
    iniciarTodo: 'Bật tất cả',
    detenerTodo: 'Dừng tất cả',
    salir: 'Thoát',
    preguntaApagar: 'Dừng các dịch vụ?',
    siApagar: 'Có, dừng lại',
    noApagar: 'Không, để chúng chạy',
    cancelar: 'Hủy',
  },
  th: {
    abrir: 'เปิด',
    iniciarTodo: 'เริ่มทั้งหมด',
    detenerTodo: 'หยุดทั้งหมด',
    salir: 'ออก',
    preguntaApagar: 'หยุดบริการหรือไม่',
    siApagar: 'ใช่ หยุด',
    noApagar: 'ไม่ ให้ทำงานต่อ',
    cancelar: 'ยกเลิก',
  },
  sv: {
    abrir: 'Öppna',
    iniciarTodo: 'Starta alla',
    detenerTodo: 'Stoppa alla',
    salir: 'Avsluta',
    preguntaApagar: 'Stoppa tjänsterna?',
    siApagar: 'Ja, stoppa',
    noApagar: 'Nej, låt dem köra',
    cancelar: 'Avbryt',
  },
  cs: {
    abrir: 'Otevřít',
    iniciarTodo: 'Spustit vše',
    detenerTodo: 'Zastavit vše',
    salir: 'Ukončit',
    preguntaApagar: 'Zastavit služby?',
    siApagar: 'Ano, zastavit',
    noApagar: 'Ne, nechat běžet',
    cancelar: 'Zrušit',
  },
  ro: {
    abrir: 'Deschide',
    iniciarTodo: 'Pornește tot',
    detenerTodo: 'Oprește tot',
    salir: 'Ieșire',
    preguntaApagar: 'Opriți serviciile?',
    siApagar: 'Da, oprește',
    noApagar: 'Nu, lasă-le pornite',
    cancelar: 'Anulează',
  },
  el: {
    abrir: 'Άνοιγμα',
    iniciarTodo: 'Εκκίνηση όλων',
    detenerTodo: 'Διακοπή όλων',
    salir: 'Έξοδος',
    preguntaApagar: 'Να σταματήσουν οι υπηρεσίες;',
    siApagar: 'Ναι, διακοπή',
    noApagar: 'Όχι, να συνεχίσουν',
    cancelar: 'Ακύρωση',
  },
} satisfies Record<'vi' | 'th' | 'sv' | 'cs' | 'ro' | 'el', Record<string, string>>;
