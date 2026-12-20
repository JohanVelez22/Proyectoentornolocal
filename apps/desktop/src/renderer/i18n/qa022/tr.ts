import { r21Tr } from '../r21/tr';
import type { TextosQa022 } from './es';

/** Ronda de QA 0.2.2 (tr). Misma forma que `es.ts`. */
export const qa022Tr: TextosQa022 = {
  soltar: {
    enHerramienta: '“{nombre}” içinde kullanmak için bırakın',
    noAdmite:
      '“{nombre}” bırakılan dosyaları kabul etmez. Dosyayı seçmek için aracın düğmesini kullanın.',
  },
  vozATexto: {
    cargando: 'Yüklü program ve modeller denetleniyor…',
    falloEstado: 'Neyin yüklü olduğu denetlenemedi.',
  },
  listaComas: {
    escaparSinComillas: 'Yalnızca sonuçta tırnak varsa uygulanır. Tırnak listesinden seçin.',
  },
  palabrasClave: {
    editorPdf:
      'birlestir birleştir bol böl ayir ayır dondur döndür imzala imza not vurgula sayfalar',
    conversor: 'donustur dönüştür disa aktar birlestir böl döndür word excel belge tablo',
    captura: 'kaydet kayit ekran video yakala ekran görüntüsü kirp',
    cripto: 'sifrele kodla kod coz özet hash tanimlayici belirteç',
    infoArchivo: 'saglama dogrula boyut tür özellikler hash',
    contrasenas: 'olustur parola sifre güvenli güç rastgele',
    miRed: 'ag hiz cihazlar bilgisayarlar baglanti yönlendirici',
    puertos: 'port mesgul süreç sonlandir kapat dinleme',
    imagenes:
      'resim görsel fotograf boyutlandir ölçekle sikistir küçült dönüştür simge favicon vektörlestir iyilestir',
    comprimir: 'sikistir paketle küçült optimize',
    descomprimir: 'çikart ayikla aç arsiv',
    vozATexto: 'yaziya dök transkript dikte ses kayit altyazi',
    textoAVoz: 'sesli oku seslendir konus ses',
    imagenATexto: 'tani metin tara çikar oku fotograf belge',
    buscar: 'ara bul degistir metin dosyalar',
    diff: 'karsilastir farklar degisiklikler sürümler',
    qr: 'kod olustur baglanti tara telefon',
    entorno: 'ortam degiskenleri yol yüklü sürümler',
    limpiezaDisco: 'yer aç sil geçici çöp önbellek',
    usoDisco: 'alan kullanilan büyük klasörler',
    tiempo: 'tarih saat zaman damgasi dönüstür saat dilimi',
    agenda: 'takvim etkinlikler hatirlatici randevu toplanti görevler',
    terminalRemota: 'sunucu baglan uzak konsol',
    compartir: 'paylas gönder herkese açik baglanti aktar dosyalar',
    editor: 'düzenle aç dosya metin kod',
    grabadorTerminal: r21Tr.terminal.claves,
    grabadorVoz: r21Tr.voz.claves,
  },
  servicios: {
    integrado: 'WolfCore Dev ile birlikte gelir',
    nadaEncendido: 'Çalışan hizmet ya da tünel yok.',
  },
  fortaleza: {
    porQue: 'Neden',
    comoMejorar: 'Nasıl güçlendirilir',
    tiempo: 'Bunu içeren bir veritabanı sızarsa kırılması için tahmini süre: {tiempo}.',
    menosDeUnSegundo: 'bir saniyeden az',
    siglos: 'yüzyıllar',
  },
  analizadorUrl: {
    dominioReal: 'Gerçek alan adı',
    avisoImitacion:
      'Dikkat: gerçek alan adı {dominio}, ancak {marca} adresini taklit ediyor gibi görünüyor.',
    motivos: {
      marcaEnSubdominio: 'Marka adı başta, başka bir alan adının alt alan adı olarak yer alıyor.',
      cifrasPorLetras: 'Harf yerine rakam kullanıyor (l yerine 1, o yerine 0…).',
      marcaEnOtroDominio:
        'Alan adı markayı başka kelimelerle karıştırıyor ve resmî alan adı değil.',
    },
    avisoTld:
      'Alan adı .{tld} ile bitiyor; bu uzantı aldatıcı bağlantılarda sık kullanılır. Söylediği kişi olduğunu kontrol edin.',
  },
  descomprimir: {
    archivos: {
      one: '{n} dosya',
      few: '{n} dosya',
      many: '{n} dosya',
      other: '{n} dosya',
    },
    carpetas: {
      one: '{n} klasör',
      few: '{n} klasör',
      many: '{n} klasör',
      other: '{n} klasör',
    },
    resumen: '{archivos} ve {carpetas}',
    cancelado: 'İptal edildi. Çıkarılanlar {ruta} içinde kaldı ({archivos}, {bytes}).',
    listo: '{ruta} konumuna çıkarıldı: {archivos} ({bytes}).',
  },
  inicio: {
    ningunServicio: 'Yüklü hizmet yok · Bir tane yükleyin',
  },
  areaJuego: {
    cargarEjemplo: 'Örnek yükle',
    elijaUno: 'Birini seçin…',
    instaleRuntime: 'Çalıştırabilmek için Hizmetler › Sürümler bölümünden {lenguaje} yükleyin.',
  },
  websocket: {
    noConecta:
      'Bağlanılamadı. Adresi, bağlantı noktasını ve sunucunun açık olduğunu kontrol edin (kod {codigo}).',
    perdida:
      'Bağlantı düzgün kapanmadan koptu. Sunucunun hâlâ açık olduğunu kontrol edin (kod {codigo}).',
  },
  cripto: {
    ayudaHash:
      'Hash, metnin parmak izidir: aynı metin için hep aynıdır ve metin ondan geri elde edilemez. Bir dosyanın ya da verinin değişmediğini doğrulamaya yarar.',
    ayudaBcrypt:
      'bcrypt, parola saklamak için kullanılan hash’tir: bilerek yavaştır ve her seferinde farklı çıkar. Maliyet ne kadar süreceğini belirler (genelde 10–12).',
    ayudaCodificar:
      'Base64 ve URL kodlaması metnin yazılışını değiştirir, onu korumaz: herkes geri çevirebilir.',
    ayudaGenerar:
      'Veritabanları ve testler için benzersiz kimlikler (UUID) ve hızlı rastgele bir parola.',
    ayudaJwt:
      'JWT, birçok API’nin kullandığı imzalı bir geçiştir. Burada içeriği okunur; imza doğrulanmaz.',
    masContrasenas: 'Gücünü ölçmek ya da daha fazla seçenek mi istiyorsunuz?',
    abrirContrasenas: 'Parolalar’ı aç',
  },
  ocr: {
    sinImagen: 'Önce bir görsel seçin, yapıştırın ya da bırakın.',
    sinIdiomaElegido: 'Okumak için en az bir dil işaretleyin.',
    masIdiomas: 'Daha fazla dil…',
  },
  idioma: {
    parcialDetalle: 'Yaklaşık {porcentaje} çevrildi; eksik kalanlar İngilizce gösterilir.',
  },
  versiones: {
    finProximo: 'Destek sonu: {cuando}',
    noRecomendada:
      'Bu seri yakında güvenlik yaması almayı bırakacak: yeni projeler için önerilmez.',
  },
  agentes: {
    detalles: 'Ayrıntılar',
    programa: 'Program',
    configuracion: 'Yapılandırma dosyası',
  },
  diff: {
    marcadorOriginal: 'Özgün metni buraya yapıştırın…',
    marcadorModificado: 'Değiştirilmiş sürümü buraya yapıştırın…',
  },
  clienteHttp: {
    escribaUrl: 'İsteği göndermek için bir URL yazın.',
  },
};
