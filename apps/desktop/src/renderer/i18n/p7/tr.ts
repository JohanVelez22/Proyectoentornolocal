import type { TextosP7 } from './es';

/** P7 (tr). Misma forma que `es.ts`. */
export const p7Tr: TextosP7 = {
  codigos: {
    'herramientas.juego_solucion_bloqueada':
      'Çözüm {intentos} denemeden sonra gösterilir. Önce bir ipucu isteyebilirsiniz.',
    'herramientas.juego_sin_confirmar':
      'İlerlemeyi silmeden önce onaylayın: bu işlem geri alınamaz.',
  },
  ui: {
    modos: {
      editor: 'Serbest düzenleyici',
      guiados: 'Rehberli görevler',
      repaso: 'Hızlı tekrar',
    },
    editor: {
      sqlAyuda:
        'SQL, bellekteki geçici bir SQLite veritabanında çalışır; gerçek veritabanlarınıza asla dokunmaz. Tabloya ihtiyacınız varsa «Standart girdi» alanında oluşturun.',
      goAyuda: 'Go çalıştırılmadan önce derlenir: ilk seferde daha uzun sürebilir.',
      compilacion: 'Program derlenemedi. Derleyicinin iletisi:',
      instalar: 'Kur',
      faltaSql: 'SQL, Python ile gelen SQLite’ı kullanır. Kullanmak için Python’u kurun.',
      faltaBash:
        'Bash, WolfCore Dev üzerinden kurulmaz: Windows için Git (git-scm.com) ile birlikte gelir. Kurun ve bu aracı yeniden açın.',
    },
    intro:
      'Girdiyi okuyan ve yanıtı yazan bir program yazın. Program bu bilgisayarda görevin her testiyle çalıştırılır ve çıktısı beklenen çıktıyla karşılaştırılır.',
    marcador: {
      aria: 'İlerlemeniz',
      puntos: 'Puan',
      racha: 'Gün serisi',
      mejor: 'En iyi: {n}',
      retos: 'Çözülen görevler',
      de: '{a} / {b}',
      insignias: 'Rozetler',
      faltan: '{rango} için {n} puan kaldı',
      rangoMaximo: 'En yüksek rütbeye ulaşıldı',
    },
    rangos: ['Çırak', 'Uygulayıcı', 'Yetkin', 'İleri', 'Usta'],
    sonido: 'Görev çözülünce ses',
    reiniciar: {
      boton: 'İlerlemeyi sil',
      titulo: 'Tüm ilerleme silinsin mi?',
      texto: 'Puanlar, seriler, rozetler ve çözülen görevler silinir. Bu işlem geri alınamaz.',
      confirmar: 'İlerlemeyi sil',
      cancelar: 'İptal',
      hecho: 'İlerleme silindi.',
      motivo: 'Henüz silinecek bir ilerleme yok.',
    },
    mapa: {
      lenguajes: 'Dil',
      aria: '{lenguaje} görevleri',
      niveles: {
        n1: 'Temel',
        n2: 'Orta',
        n3: 'İleri',
      },
      estados: {
        superado: 'Çözüldü',
        abierto: 'Açık',
        bloqueado: 'Kilitli',
      },
      nodo: 'Görev {n}: {titulo}. {estado}',
      sinInstalar: 'Kurulu değil',
    },
    reto: {
      cabecera: 'Görev {n} · {nivel}',
      puntos: '{n} puan',
      enIngles: 'Bu görev metni henüz dilinize çevrilmedi: İngilizce gösteriliyor.',
      ejemplos: 'Örnekler',
      datos: 'Örnek veriler',
      entrada: 'Girdi',
      esperado: 'Beklenen çıktı',
      obtenido: 'Sizin çıktınız',
      sinSalida: '(boş)',
      editorAria: 'Görev kodu',
      comprobar: 'Kontrol et',
      comprobando: 'Kontrol ediliyor…',
      detener: 'Durdur',
      restablecer: 'Kodu sıfırla',
      pista: 'İpucu iste ({n} / {total})',
      sinPistas: 'Bu görevin tüm ipuçlarını gördünüz.',
      pistaTitulo: 'İpucu {n}',
      pistaCoste: 'Her ipucu görevin puanından %20 düşürür.',
      verSolucion: 'Çözümü göster',
      solucion: 'Çözüm',
      solucionMotivo: '{n} denemeden sonra kullanılabilir.',
      solucionCoste:
        'Görevi çözmeden önce çözüme bakarsanız görev puanının yalnızca %10’unu verir.',
      usarSolucion: 'Düzenleyiciye kopyala',
      vacio: 'Kontrol etmeden önce kodunuzu yazın.',
      instaleMotivo: 'Bu görevi kontrol etmek için {lenguaje} kurun.',
      atajo: 'Ctrl+Enter kontrol eder',
      siguiente: 'Sonraki görev',
      bloqueado: 'Bunu açmak için önceki görevlerden birini çözün.',
    },
    resultado: {
      resumen: '{b} testten {a} tanesi geçti',
      superado: 'Görev çözüldü',
      ganados: '+{n} puan',
      yaSuperado: 'Bu görevi daha önce çözmüştünüz: yeniden puan vermez.',
      compilacion: 'Program derlenemedi',
      detenido: 'Kontrol durduruldu. Deneme sayılmaz.',
      prueba: 'Test {n}',
      oculta: 'gizli',
      estados: {
        pasa: 'Doğru',
        falla: 'Farklı çıktı',
        error: 'Hatayla sonlandı',
        plazo: 'Süre aşıldı',
        detenido: 'Durduruldu',
        sin_ejecutar: 'Çalıştırılmadı',
      },
      error: 'Hata',
      ocultaAyuda:
        'Gizli testler verilerini göstermez: görev metnindeki sınır durumlarını gözden geçirin.',
      nuevaInsignia: 'Yeni rozet: {nombre}',
      subeRango: 'Yeni rütbe: {nombre}',
    },
    insignias: {
      titulo: 'Rozetler',
      obtenida: 'Kazanıldı',
      pendiente: 'Bekliyor',
      lista: {
        primerReto: {
          nombre: 'İlk adım',
          como: 'İlk görevinizi çözün.',
        },
        sinPistas: {
          nombre: 'Yardımsız',
          como: 'İpucu istemeden 5 görev çözün.',
        },
        alPrimero: {
          nombre: 'İlk denemede',
          como: 'İlk denemede 3 görev çözün.',
        },
        dificil: {
          nombre: 'Büyük görev',
          como: 'Çözüme bakmadan ileri düzey bir görev çözün.',
        },
        poliglota: {
          nombre: 'Çok dilli',
          como: '3 farklı dilde görev çözün.',
        },
        lenguajeCompleto: {
          nombre: 'Tam harita',
          como: 'Bir dilin tüm görevlerini çözün.',
        },
        racha3: {
          nombre: 'İstikrar',
          como: 'Art arda 3 gün görev çözün.',
        },
        racha7: {
          nombre: 'Tam hafta',
          como: 'Art arda 7 gün görev çözün.',
        },
        puntos100: {
          nombre: '100 puan',
          como: '100 puana ulaşın.',
        },
        puntos300: {
          nombre: '300 puan',
          como: '300 puana ulaşın.',
        },
      },
    },
    cargando: 'Görevler yükleniyor…',
  },
};
