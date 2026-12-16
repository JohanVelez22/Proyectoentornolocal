import type { TextosP4Voz } from './es';

/** P4a (tr). Misma forma que `es.ts`. */
export const p4vozTr: TextosP4Voz = {
  lista: {
    titulo: 'Tüm sesler',
    intro:
      'Bu bilgisayardaki sesleri ve bir sağlayıcı ayarlarsanız buluttaki sesleri içeren tek liste. Sağlayıcıya, dile veya sesin üretildiği yere göre filtreleyin.',
    filtroProveedor: 'Sağlayıcı',
    filtroIdioma: 'Dil',
    filtroOrigen: 'Nerede üretiliyor',
    todosProveedores: 'Tüm sağlayıcılar',
    todosIdiomas: 'Tüm diller',
    origenTodos: 'Bu bilgisayar ve bulut',
    origenLocal: 'Yalnızca bu bilgisayarda',
    origenNube: 'Yalnızca bulutta',
    proveedores: {
      local: 'Doğal sesler (Kokoro ve Piper)',
      windows: 'Windows sesleri',
      azure: 'Azure AI Speech',
      elevenlabs: 'ElevenLabs',
    },
    recomendada: 'Önerilen',
    recomendadaAyuda: 'Bu dil için mevcut en doğal ses.',
    variosIdiomas: 'Birden çok dil',
    generos: { f: 'Kadın', m: 'Erkek' },
    enEquipo: 'Bu bilgisayarda',
    enNube: 'Bulut',
    enNubeAyuda: 'Okunan metin bu bilgisayardan çıkıp sağlayıcıya gider.',
    escuchar: 'Dinle',
    detener: 'Durdur',
    usar: 'Kullan',
    enUso: 'Kullanımda',
    falta: {
      programa: 'Ses programı eksik',
      descarga: 'Henüz indirilmedi',
      configurar: '{proveedor} ayarlanmadı',
    },
    descargar: 'İndir',
    instalarPrograma: 'Programı yükle',
    configurar: 'Ayarla',
    vacia: 'Bu filtrelere uyan ses yok.',
    mostrarMas: '{n} tane daha göster',
    actualizar: 'Yenile',
    errorNube: '{proveedor} sesleri alınamadı: {motivo}',
    noSuena: 'Ses çalınamadı.',
    sinVozLocal: {
      licencia:
        '{idioma} için yerel ses yok: var olanların ticari kullanıma izin veren bir lisansı yok. Bir Windows sesi veya ses sağlayıcısı kullanın.',
      motor:
        '{idioma} için yerel ses yok: ses programı bu dili henüz iyi seslendiremiyor. Bir Windows sesi veya ses sağlayıcısı kullanın.',
      ninguna:
        '{idioma} için sunulabilecek bir yerel ses henüz yok. Bir Windows sesi veya ses sağlayıcısı kullanın.',
    },
    windowsNota:
      'Windows sesleri zaten bilgisayarda: hiçbir şey indirilmez ve hiçbir şey dışarı çıkmaz. Ekran Okuyucusu’nun doğal sesleri görünmez, çünkü Windows bunları diğer uygulamalara sunmaz.',
  },
  proveedores: {
    titulo: 'Ses sağlayıcıları',
    intro: 'İsteğe bağlıdır. Hiçbiri ayarlanmazsa her şey bu bilgisayardaki seslerle okunur.',
    azureAyuda:
      'Azure AI Speech kaynağınızın bölgesini ve bir anahtarını kullanın (örneğin eastus bölgesi).',
    elevenAyuda: 'ElevenLabs hesabınızın bir API anahtarını kullanın.',
    region: 'Bölge',
    clave: 'Anahtar',
    claveNueva: 'Anahtarı buraya yapıştırın',
    claveGuardada: 'Kaydedildi ve şifrelendi. Değiştirmek için başka bir anahtar yazın.',
    aviso:
      '{proveedor} sesiyle okunan metin {destino} adresine gönderilir. Yollar ve anahtara benzeyen her şey gönderilmez. Hesabınızda ücrete yol açabilir.',
    acepto: 'Metnin bu bilgisayardan çıktığını anlıyorum',
    guardar: 'Kaydet',
    quitar: 'Kaldır',
    confirmarQuitar: '{proveedor} kaldırılsın ve anahtarı bu bilgisayardan silinsin mi?',
    guardado: '{proveedor} kaydedildi.',
    quitado: '{proveedor} anahtarıyla birlikte kaldırıldı.',
    estado: {
      listo: 'Kullanıma hazır',
      sinRegion: 'Bölge eksik',
      sinClave: 'Anahtar eksik',
      sinAceptar: 'Bildirim kabul edilmedi',
      sinConfigurar: 'Ayarlanmadı',
    },
    motivo: {
      region: 'Kaynağınızın bölgesini yazın.',
      regionForma: 'Bölge küçük harflerle ve boşluksuz yazılır, örneğin eastus.',
      clave: 'Anahtarı yapıştırın.',
      aviso: 'Bildirim kutusunu işaretleyin.',
    },
  },
  grupos: { windows: 'Windows sesleri', azure: 'Azure AI Speech', elevenlabs: 'ElevenLabs' },
};
