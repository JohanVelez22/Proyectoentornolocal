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
      copiarAyuda:
        'Sunucuyu Claude Code’a kaydeden komutu kopyalar. Belirteci içermez: aracı, WolfCore Dev üzerinden açtığınızda belirteci alır.',
      tokenCambia:
        'Belirteç, sunucu her başladığında değişir. Daha önce açılmış bir aracı bağlanamaz: onu WolfCore Dev üzerinden yeniden açın veya yeniden bağlayın.',
      reconectar: 'Asistanları yeniden bağla',
      regenerado:
        'Belirteç yeniden oluşturuldu. Aracılarınızı WolfCore Dev üzerinden yeniden açın.',
    },
  },
};
