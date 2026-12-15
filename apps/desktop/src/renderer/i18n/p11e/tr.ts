/** Textos de la ronda de diseño del 15 dic (tr); la forma de referencia es `p11e/es.ts`. */
import type { p11eEs } from './es';

export const p11eTr: typeof p11eEs = {
  hecho: {
    configurado: 'Yapılandırıldı',
    listo: 'Hazır',
    guardado: 'Kaydedildi',
    conectado: 'Bağlı',
    pendiente: 'Bekliyor',
    sinConfigurar: 'Yapılandırılmadı',
  },
  ayuda: {
    nota: 'Hiçbir şey gönderilmez: Zen-Pas, gözden geçirebilmeniz için soru yazılmış olarak açılır.',
    ocultado: 'Anahtarlar ve kullanıcı adınız gizlendi.',
    queHacer: 'Yapabilecekleriniz',
  },
  juego: {
    descripcion:
      'Bu bilgisayarda kurulu olanlarla PHP, JavaScript, Python, SQL, Go, Java ve Bash deneyin ve pratik yapın.',
  },
  inicio: {
    avisos: 'Bu bilgisayarın bildirimleri ({n})',
    avance: '{m} adımdan {n} tanesi tamam',
    todoListo: 'Her şey hazır: {m} adımdan {n} tanesi',
    iaInvitacion:
      'Yerel yapay zekâ (isteğe bağlı): Zen-Pas internet olmadan bilgisayarınızdan yanıt verebilir.',
  },
  servicios: {
    nadaPendiente: 'Başlatılacak bir şey yok',
  },
  errores: {
    'herramientas.juego_archivo':
      'Bu dosya burada açılamaz veya kaydedilemez (en çok 256 KiB’lık .php, .js, .py, .sql, .go, .java veya .sh metin dosyası olmalı).',
  },
};
