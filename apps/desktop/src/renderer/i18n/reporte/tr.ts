/** Textos de «Reportar un problema» (tr); la forma de referencia es `reporte/es.ts`. */
import type { reporteEs } from './es';

export const reporteTr: typeof reporteEs = {
  boton: 'Sorun bildir',
  esteError: 'Bu sorunu bildir',
  titulo: 'Sorun bildir',
  intro:
    'Ne olduğunu kendi sözlerinizle anlatın. Buradan hiçbir şey gönderilmez: metni kopyalar ve GitHub’daki bildirim sayfasına yapıştırırsınız.',
  publico:
    'Bildirimler herkese açıktır: herkes okuyabilir. Parola, anahtar veya müşterilerinize ait veri yazmayın.',
  cuenta: 'Bildirimi yayımlamak için bir GitHub hesabı gerekir (ücretsizdir).',
  hacia: 'Ne yapıyordunuz?',
  haciaEjemplo: 'Örneğin: Hizmetler bölümünden MySQL’i başlatıyordum.',
  esperaba: 'Ne olmasını bekliyordunuz?',
  esperabaEjemplo: 'Örneğin: MySQL’in açık kalmasını.',
  paso: 'Gerçekte ne oldu?',
  pasoEjemplo: 'Örneğin: bir hata uyarısı çıktı ve kapalı kaldı.',
  incluir: 'Teknik özeti ekle (önerilir)',
  incluirAyuda:
    'WolfCore Dev sürümünü, sisteminizin sürümünü, hizmetlerinizi ve son hataları içerir. Kullanıcı adınızı, yolları, projeleri, alan adlarını, IP adreslerini ve e-postaları içermez.',
  vista: 'Kopyalanacak olan her şey bu',
  vistaAyuda:
    'Kopyalamadan önce okuyun. Özel görünenler [ruta] veya [correo] gibi işaretlerle değiştirildi.',
  preparando: 'Teknik özet hazırlanıyor…',
  sinResumen: 'Teknik özet hazırlanamadı. Bildirimi özet olmadan kopyalayabilirsiniz.',
  copiarAbrir: 'Kopyala ve GitHub’ı aç',
  soloCopiar: 'Yalnızca kopyala',
  copiado: 'Metin kopyalandı',
  copiadoPegar: 'Açılan sayfaya yapıştırın (Ctrl+V) ve orada yayımlayın.',
  faltaTexto: 'En azından ne olduğunu yazın.',
  encabezados: {
    hacia: 'Ne yapıyordum',
    esperaba: 'Ne bekliyordum',
    paso: 'Ne oldu',
    sinRespuesta: '(yanıt yok)',
  },
  resumen: {
    titulo: 'Teknik özet',
    sistema: 'Sistem',
    servicios: 'Hizmetler',
    sinVersion: 'sürüm yok',
    encendido: 'açık',
    apagado: 'kapalı',
    iniciando: 'başlatılıyor',
    error: 'hatalı',
    externo: 'harici',
    errores: 'Bu oturumdaki son hatalar',
    sinErrores: 'yok',
    sinCodigo: 'kod yok',
  },
  errorEn: '{herramienta} içinde: {error}',
  guia: {
    boton: 'Yeni başlayanlar için kılavuz',
    inicio: 'Adım adım okumayı mı tercih edersiniz?',
    inicioEnlace: 'Yeni başlayanlar için kılavuzu aç',
  },
};
