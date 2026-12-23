import type { TextosP11c } from './es';
import { p12Tr } from '../p12/tr';

/** Refuerzos de seguridad (tr). Misma forma que `es.ts`. */
export const p11cTr: TextosP11c = {
  codigos: {
    'git.submodulos_no_confiable':
      'Depoda, kendi yapılandırmasını getiren ve bu bilgisayarda program çalıştırabilen alt modüller var. Bu işlem güvenilmeyen bir projede çalıştırılmaz: kaynağını biliyorsanız “Bu projeye güven” seçeneğini kullanın.',
    'bd.respaldo_peligroso':
      'Yedek, bir yedeğin ihtiyaç duymadığı ve bu bilgisayarda dosya okuyup yazabilen veya program çalıştırabilen yönergeler içeriyor ({motivo}). Hiçbir şey geri yüklenmedi.',
    'git.config_no_confiable': p12Tr.codigos['git.config_no_confiable'],
    'sitios.carpeta_no_apta':
      'Klasörde, web sunucularının bir yolda kabul etmediği bir karakter ({caracter}) var. $ " ; { } içermeyen bir klasör kullanın.',
    'proyectos.programa_no_encontrado':
      '"{nombre}" programı PATH içinde bulunamadı. Programı kurun veya komutta tam yolunu yazın.',
  },
  ui: {
    portable: {
      avisoHistorial:
        'Git geçmişinin tamamı dahil edilir: bugüne kadar işlenen her şey, sonradan silinenler de. Dosyayı paylaşmadan önce eski işlemelerde anahtar olmadığını kontrol edin.',
      avisoPlantillaEnv:
        '{archivos} şifrelenmeden olduğu gibi dahil edilir: yalnızca örnek değerler içerdiğini ve gerçek anahtar bulunmadığını kontrol edin.',
    },
    confianza: {
      gitApagado: 'Güvenilmeyen proje: bu deponun git kancaları ve filtreleri kapalı.',
      remotoApagado:
        'Güvenilmeyen proje: WolfCore Dev uzak depoyu kendiliğinden sorgulamaz, bu yüzden burada yenilik görünmez.',
      confiar: 'Bu projeye güven',
      titulo: 'Bu projeye güvenilsin mi?',
      texto:
        'Güvendiğinizde git bu deponun tanımladığı kancaları ve filtreleri çalıştırır; WolfCore Dev de uzak depoyu sorgulayabilir ve tarifini çalıştırabilir. Bunu yalnızca kodun kaynağını biliyorsanız yapın.',
      hecho: 'Proje güvenilir olarak işaretlendi.',
    },
    correo: {
      reintentar: 'Yeniden dene',
      reanudado: 'E-posta bildirimleri sürdürüldü: sonraki bildirim gönderilecek.',
    },
    respaldo: {
      incompleta: 'Eksik',
      tituloNube: 'Yedek kaydedildi ancak eksik',
      tituloCopia: 'Son yedek eksik',
      intro: 'İstenenlerin tamamı dahil edilemedi. Önceki tam yedekler silinmedi.',
      mas: 'Ve {n} tane daha.',
      instanciaNoIncluida:
        '{instancia} veritabanları dahil edilmedi: örnek kapalı veya yanıt vermiyor.',
    },
    mcp: {
      sinPreguntar: 'Sormadan izin ver',
      sinPreguntarAyuda:
        'Kapalıyken, bir asistan bir hizmeti durdurmak, bir tüneli kapatmak, git değişikliklerini çekmek veya takviminizde bir etkinlik oluşturmak istediğinde WolfCore Dev her seferinde onay ister. Zaten açıksa artık etkinlik oluşturmayı da kapsar. Yalnızca bağlı asistanlara güveniyorsanız açın. Silme, geri yükleme, yayımlama ve tarif çalıştırma her zaman onay ister.',
      avisoAgenda:
        "Bağlı asistanlar, Google Calendar'dan gelen etkinlikler dahil takviminizi okuyabilir. Yalnızca güvendiğiniz asistanları bağlayın.",
      campoServicio: 'Hizmet',
      notaModo:
        'Varsayılan olarak her asistan “wolf mcp” üzerinden bağlanır: dosyasında yalnızca onu başlatan komut bulunur, belirteç yoktur ve WolfCore Dev yeniden başlasa bile bağlantı geçerli kalır. HTTP ile bağlanan bir asistan yalnızca WolfCore Dev üzerinden (YZ › Aracılar) açıldığında çalışır.',
      antiguo: 'HTTP ile bağlı: WolfCore Dev her yeniden başladığında çalışmayı bırakır.',
      cambiarPuente: 'wolf mcp’ye geç',
      conectarHttp: 'HTTP ile bağla',
      copiarAyudaPuente:
        'Sunucuyu “wolf mcp” üzerinden Claude Code’a kaydeden komutu kopyalar: belirteç içermez ve WolfCore Dev yeniden başlasa bile geçerli kalır. HTTP alternatifini de içerir: komutu PowerShell ve bash’te çalışır; cmd’de JSON bloğunu kullanın.',
      tokenCambiaPuente:
        'Belirteç, sunucu her başladığında değişir. “wolf mcp” ile bağlı asistanlar etkilenmez; HTTP ile bağlı olan bağlanamaz hale gelir: Asistanları bağla bölümünden değiştirin.',
      reconectar: 'Asistanları yeniden bağla',
      regenerado:
        'Belirteç yeniden oluşturuldu. Aracılarınızı WolfCore Dev üzerinden yeniden açın.',
    },
  },
};
