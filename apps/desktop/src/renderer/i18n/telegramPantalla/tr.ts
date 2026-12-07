import type { TextosTelegramPantalla } from './es';

/** Pantalla Telegram (P9a) en tr. Misma forma que `es.ts`. */
export const telegramPantallaTr: TextosTelegramPantalla = {
  descripcion:
    'Telegram botunuz: bağlantı, sohbet, yanıt veren model ve olaylar. Bu bölüm yalnızca soruları yanıtlar: sohbetten hiçbir eylem çalıştırmaz.',
  etiquetaPestanas: 'Telegram bölümleri',
  pestanas: {
    conexion: 'Bağlantı',
    conversacion: 'Sohbet',
    modelo: 'Model',
    eventos: 'Olaylar',
  },
  proximamente: 'Yakında',
  proximos: {
    comandos: 'Komutlar ve izinler',
    comandosAyuda: 'Botun hangi komutları kabul edeceğini ve kimlerin kullanabileceğini seçin.',
    seguridad: 'Güvenlik (PIN)',
    seguridadAyuda: 'Sohbetten yapılacak her eylemden önce PIN iste.',
  },
  tarjetaAjustes: {
    texto:
      'Telegram\'ın kendi ekranı var: bağlantı, sohbet, yanıt veren model ve olaylar.',
    abrir: 'Telegram\'ı aç',
  },
  modelo: {
    titulo: 'Yanıt veren model',
    ayuda:
      'Sohbetteki serbest metni Zen-Pas burada seçtiğiniz modelle yanıtlar: bu bilgisayardaki bir model ya da YZ bölümünde ayarlı herhangi bir sağlayıcı.',
    responde: 'Yanıtlayan: {modelo}',
    sinModelo:
      'Şu anda kullanılabilir model yok: bot sohbette yanıt veremediğini bildirecek.',
    nube: 'Telegram sohbet mesajları {proveedor} sağlayıcısına gönderilecek.',
    nubeAyuda:
      'Bot ilk seferde sizi sohbette uyaracak ve «Evet» yanıtınızı bekleyecek. Gizli bilgi koruması açık kalır: anahtar içeren mesaj gönderilmez.',
    ultima: 'Son yanıt: {modelo}, {segundos} sn.',
    lentaTitulo: 'Yerel model geç yanıt veriyor',
    lenta:
      'Son yanıt {segundos} sn sürdü. Daha hafif bir yerel model ya da bulut modeli deneyin (bu durumda sohbet metni bilgisayarınızdan çıkar).',
    irIa: 'YZ\'de modelleri gör',
    escribiendo: 'Model düşünürken sohbette «yazıyor…» görünür.',
  },
  conversacion: {
    titulo: 'Sohbet',
    ayuda:
      'Bağlı sohbetin aldığı ve gönderdiği her şey; belirteç ve anahtarlar olmadan. Yalnızca bu bilgisayarda saklanır.',
    verComoChat: 'Sohbet olarak göster',
    mensajeRecibido: '{hora} saatinde alınan mesaj',
    mensajeEnviado: '{hora} saatinde gönderilen mesaj',
    sistema: 'Sistem',
  },
  eventos: {
    titulo: 'Olaylar',
    ayuda:
      'Botun her mesajı, komutu ve yanıtı; kimliği, sohbeti, sonucu ve süresiyle. Belirteç veya anahtar asla içermez.',
    tope: 'Son {n} olay saklanır.',
    vacio: 'Henüz olay yok.',
    columnas: {
      id: 'Kimlik',
      hora: 'Saat',
      chat: 'Sohbet',
      usuario: 'Kullanıcı',
      tipo: 'Tür',
      resumen: 'Özet',
      resultado: 'Sonuç',
      duracion: 'Süre',
    },
    tipos: { mensaje: 'Mesaj', comando: 'Komut', respuesta: 'Yanıt' },
    resultados: {
      ok: 'Başarılı',
      error: 'Hata',
      ignorado: 'Yoksayıldı',
      limitado: 'Sınır',
      pendiente: 'Sürüyor',
    },
    exportar: 'CSV olarak dışa aktar',
    exportado: 'CSV kaydedildi.',
    verEnRegistros: 'Günlüklerde gör',
    borrar: 'Olayları sil',
    borrarTitulo: 'Telegram olayları silinsin mi?',
    borrarTexto: 'Bu bilgisayardaki olay listesini siler. Telegram\'da hiçbir şey değişmez.',
    errorExportar: 'CSV dışa aktarılamadı',
  },
};

