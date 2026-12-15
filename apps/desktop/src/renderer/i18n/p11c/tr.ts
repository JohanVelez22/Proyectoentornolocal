import type { TextosP11c } from './es';

/** Refuerzos de seguridad (tr). Misma forma que `es.ts`. */
export const p11cTr: TextosP11c = {
  codigos: {
    'bd.respaldo_peligroso':
      'Yedek, bir yedeğin ihtiyaç duymadığı ve bu bilgisayarda dosya okuyup yazabilen veya program çalıştırabilen yönergeler içeriyor ({motivo}). Hiçbir şey geri yüklenmedi.',
    'git.config_no_confiable':
      'Depo, bu bilgisayarda program çalıştırabilen kendi yapılandırmasını ({clave}) getiriyor. Ona güveniyorsanız projede “Bu depoya güveniyorum” seçeneğini işaretleyin.',
    'sitios.carpeta_no_apta':
      'Klasörde, web sunucularının bir yolda kabul etmediği bir karakter ({caracter}) var. $ " ; { } içermeyen bir klasör kullanın.',
    'proyectos.programa_no_encontrado':
      '"{nombre}" programı PATH içinde bulunamadı. Programı kurun veya komutta tam yolunu yazın.',
  },
  ui: {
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
        'Kapalıyken, bir asistan bir hizmeti durdurmak, bir tüneli kapatmak veya git değişikliklerini çekmek istediğinde WolfCore Dev her seferinde onayınızı ister. Yalnızca bağlı asistanlara güveniyorsanız açın. Silme, geri yükleme, yayımlama ve tarif çalıştırma her zaman onay ister.',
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
