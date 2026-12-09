import type { TextosQ11 } from './es';

/** Ronda Q11 (tr): modo «Hablar», regla del Chat y guardar código. Misma forma que `es.ts`. */
export const q11Tr: TextosQ11 = {
  hablar: {
    boton: 'Konuş',
    abrir: 'Sesle konuş',
    parar: 'Durdur',
    pararAyuda: 'Sesli konuşmayı bitir (Esc)',
    region: 'Sesli konuşma',
    estados: {
      escuchando: 'Dinliyor…',
      transcribiendo: 'Yazıya dökülüyor…',
      pensando: 'Düşünüyor…',
      hablando: 'Konuşuyor…',
    },
    pistas: {
      escuchando: 'İstediğiniz zaman konuşun; sustuğunuzda gönderilir.',
      transcribiendo: 'Sesiniz yazıya dönüştürülüyor.',
      pensando: 'Yanıt hazırlanıyor. Araya girmek için konuşun.',
      hablando: 'Araya girmek için konuşun.',
    },
    manosLibres: 'Eller serbest',
    manosLibresAyuda: 'Yanıt bitince kendiliğinden yeniden dinler.',
    nivel: 'Mikrofon seviyesi',
    noEntendido: 'Anlayamadım. Lütfen tekrar edin.',
    detenido: {
      silencio: 'Bir süre hiçbir şey duymadım ve dinlemeyi bıraktım.',
      microfono:
        'Mikrofon kullanılamadı. Bağlı olduğunu ve Windows’un izin verdiğini kontrol edin.',
      pausa: 'Ekrandaki uyarıyı okuyun ve yeniden Konuş’a basın.',
      error: 'Sesli konuşma bir hata nedeniyle durdu.',
    },
    sinTranscripcionTitulo: 'Sesten yazıya eksik',
    sinTranscripcionTexto:
      'Asistanla konuşmak için sesinizin yazıya dönüştürülmesi gerekir. Bunu YZ › Ses bölümünde ayarlayın; yerel bir modelle internetsiz çalışır.',
    configurar: 'Sesten yazıyı ayarla',
    vozSistema:
      'Yanıt sistem sesiyle okunur. Daha doğal bir ses için YZ › Ses bölümünde bir nöral ses seçin.',
    soloTexto: 'Bu bilgisayarda sesli okuma için ses yok: yanıt yalnızca ekranda görünecek.',
    cerrar: 'Kapat',
  },
  chat: {
    fueraDeNormas:
      'Bu soru Sohbet kurallarının dışında. WolfCore Dev ile ilgili yardım için Zen-Pas’a sorun.',
    abrirZenPas: 'Zen-Pas’ı aç',
    guardarArchivo: 'Dosya olarak kaydet',
    guardarArchivoAyuda: 'Bu kodu bilgisayarınızda bir dosyaya kaydedin',
    archivoGuardado: 'Dosya kaydedildi.',
    pegarAyuda: 'Ekran görüntülerini Ctrl+V ile yapıştırın veya dosyaları konuşmaya sürükleyin.',
  },
};
