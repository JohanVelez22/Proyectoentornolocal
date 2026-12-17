import type { TextosP4 } from './es';

/** P4b (tr). Misma forma que `es.ts`. */
export const p4Tr: TextosP4 = {
  alarma: {
    titulo: 'Hatırlatıcı',
    mas: (n: number) => `+${n} tane daha`,
    silenciar: 'Sessize al',
    cerrar: 'Kapat',
    cerrarAyuda: 'Pencereyi kapat (hatırlatıcı Ajanda’da beklemeye devam eder)',
    nuevaHora: 'Yeni saat',
    aplazar: 'Ertele',
    volver: 'Geri',
    hecho: 'Tamam',
    posponer: (m: number) => `${m} dk ertele`,
    otraHora: 'Başka saat',
    fallo: 'İşlem yapılamadı. Ajanda’dan deneyin.',
    horaInvalida: 'İleri bir tarih ve saat seçin.',
  },
  historial: {
    titulo: 'Sohbet geçmişi',
    buscar: 'Geçmişte ara',
    sinResultados: 'Eşleşen sohbet yok.',
    borrarTitulo: 'Sohbeti sil',
    borrarTexto: (titulo: string) => `“${titulo}” silinsin mi? Bu işlem geri alınamaz.`,
    borrar: 'Sil',
    cancelar: 'İptal',
  },
  temas: {
    marcar: 'Favori olarak işaretle',
    quitar: 'Favorilerden çıkar',
    lleno: 'Zaten 5 favoriniz var: başka birini işaretlemek için birini çıkarın',
  },
  recordatorio: {
    previoTitulo: 'Yaklaşan hatırlatıcı',
    falta: (min: number): string =>
      min >= 1440 ? '1 gün kaldı' : min >= 60 ? '1 saat kaldı' : '10 dakika kaldı',
    motivo: 'Neden',
    motivoMarcador: 'Ne için olduğu (isteğe bağlı)',
    avisosPrevios: 'Önceden bildir',
    antes: (min: number): string =>
      min >= 1440 ? '1 gün önce' : min >= 60 ? '1 saat önce' : '10 dakika önce',
    tono: 'Ses',
    probarTono: 'Dene',
  },
  avisos: {
    verEnGit: 'Git’te gör',
    verActualizacion: 'Güncellemeyi gör',
  },
  telegram: {
    accionAgenda: 'Ajanda hatırlatıcıları oluşturma, değiştirme ve silme',
  },
  ajustes: {
    titulo: 'Geçmiş, depolar ve e-posta',
    descripcion:
      'Sohbetlerinizden neyin saklandığı, depolarınızdaki uzak değişikliklerin izlenip izlenmediği ve önemli bildirimlerin e-postayla da gelip gelmediği.',
    historialTitulo: 'Sohbet geçmişi',
    historial: 'Sohbet ve Zen-Pas geçmişini kaydet',
    historialAyuda:
      'Bu bilgisayara, anahtarlar ve ekler olmadan kaydedilir. Kapalıyken yeni sohbetler uygulama kapanınca unutulur; kayıtlı olanlar siz silene kadar kalır.',
    remotosTitulo: 'Depolardaki uzak değişiklikler',
    remotos: 'Uzak depodaki yeni commit’leri bildir',
    remotosAyuda:
      'Uzak deposu olan projeleri, Git’in bu bilgisayarda zaten sahip olduğu kimlik bilgileriyle sorgular (git fetch). Dosyalarınızı değiştirmez.',
    cada: 'Denetleme aralığı',
    comprobar: 'Şimdi denetle',
    nunca: 'Henüz denetlenmedi.',
    ultima: (fecha: string) => `Son denetim: ${fecha}.`,
    conCambios: (n: number) => `Yeni commit içeren projeler: ${n}.`,
    sinCambios: 'Yeni commit yok.',
    correoTitulo: 'E-posta bildirimleri',
    correoAyuda:
      'İsteğe bağlı. WolfCore Dev’in yeni sürümünü, uzak değişiklikleri ve hatırlatıcıları, Posta ekranındaki bir SMTP sağlayıcısıyla e-postayla gönderir. Parola o sağlayıcıda şifreli kalır.',
    correo: 'Bildirimleri e-postayla gönder',
    pausado:
      'Art arda birkaç hatadan sonra duraklatıldı. Sağlayıcıyı denetleyin ve bir deneme gönderin.',
    sinProveedores: 'Henüz SMTP sağlayıcısı yok. Posta ekranından bir tane ekleyin.',
    abrirCorreo: 'Posta’yı aç',
    proveedor: 'SMTP sağlayıcısı',
    faltaProveedor: 'Bir sağlayıcı seçin',
    sinClave: 'Seçilen sağlayıcının kayıtlı parolası yok. Posta ekranında kaydedin.',
    faltaPara: 'Bildirimleri alacak e-postayı yazıp kaydedin.',
    para: 'Alıcı',
    paraMarcador: 'siz@ornek.com',
    paraInvalido: 'Geçerli bir e-posta adresi yazın.',
    sinCambiosPara: 'Kaydedilecek değişiklik yok.',
    guardar: 'Kaydet',
    guardado: 'Adres kaydedildi.',
    categorias: {
      alarmas: 'Hatırlatıcılar ve alarmlar',
      version: 'WolfCore Dev’in yeni sürümü',
      repos: 'Depolardaki uzak değişiklikler',
    },
    probar: 'Deneme gönder',
    probarTitulo: 'Deneme e-postası gönder',
    probarTexto: (para: string) =>
      `Seçilen sağlayıcıyla ${para} adresine bir deneme e-postası gönderilecek.`,
    probarEnviar: 'Gönder',
    probarOk: (para: string) => `Deneme e-postası ${para} adresine gönderildi.`,
    probarFallo: 'Deneme gönderilemedi',
    errorGuardar: 'Kaydedilemedi',
  },
};
