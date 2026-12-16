import type { TextosP11a } from './es';

/** P11a (tr). Misma forma que `es.ts`. */
export const p11aTr: TextosP11a = {
  buscar: {
    abrirUbicacion: 'Konumu aç',
    mas: 'Diğer işlemler',
    copiarRuta: 'Yolu kopyala',
    rutaCopiada: 'Yol kopyalandı',
    abrirTerminal: 'Terminali burada aç',
    comprimir: 'Sıkıştır…',
    descomprimir: 'Çıkar…',
    atajos:
      '↑ ↓ ile gezinin; Enter dosyayı düzenleyicide açar veya klasörü gezginde gösterir; Esc iptal eder ya da metne döner.',
    filtrosActivos:
      'Etkin filtreler var (yalnızca dosyalar veya ayrıca atla): aradığınızı dışarıda bırakıyor olabilirler.',
    buscarSinFiltros: 'Filtresiz ara',
  },
  comprimir: {
    titulo: 'Dosya ve klasörleri sıkıştır',
    ayuda:
      'Arşiv her zaman yeni bir dosyadır: var olanın üzerine asla yazılmaz ve bağlantılar izlenmez.',
    pasos: {
      origen: 'Sıkıştırılacaklar',
      opciones: 'Seçenekler',
      crear: 'Oluştur',
    },
    zona: 'Dosyaları veya klasörleri buraya bırakın',
    faltaOrigen: 'En az bir dosya veya klasör ekleyin.',
    formato: 'Biçim',
    noDisponible: 'bu bilgisayarda kullanılamıyor',
    nivel: 'Sıkıştırma düzeyi',
    niveles: {
      sin: 'Sıkıştırma yok (yalnızca paketle)',
      rapido: 'Hızlı',
      normal: 'Normal',
      maximo: 'En yüksek (daha yavaş)',
    },
    contrasena: 'Parola (isteğe bağlı)',
    repetir: 'Parolayı yineleyin',
    noCoinciden: 'Parolalar eşleşmiyor.',
    contrasenaAyuda:
      'AES-256 şifreleme. Parola hiçbir yere kaydedilmez: unutursanız içerik kurtarılamaz. Dosya adları görünür kalır.',
    contrasenaSoloZip: 'Parola yalnızca ZIP için kullanılabilir.',
    partes: 'Parçalara böl',
    sinDividir: 'Bölme',
    personalizado: 'Başka boyut…',
    tamParte: 'Her parçanın boyutu (MB)',
    partesAyuda:
      '.001, .002… dosyaları oluşturulur. Açmak için Ayıkla’da herhangi birini seçin: kendiliğinden birleştirilirler.',
    excluir: 'Hariç tut (isteğe bağlı)',
    excluirAyuda: 'Virgülle ayrılmış adlar veya kalıplar. Örnek: node_modules, *.log',
    atras: 'Geri',
    siguiente: 'İleri',
    crear: 'Sıkıştır…',
    comprimiendo: 'Sıkıştırılıyor…',
    cancelar: 'İptal',
    resumenElementos: 'Öğeler',
    resumenContrasena: 'Parola',
    si: 'Evet (AES-256)',
    no: 'Hayır',
    progreso: '{hechos} / {total} dosya · {bytes} / {totalBytes}',
    dividiendo: 'Parçalara bölünüyor…',
    listo: 'Arşiv oluşturuldu: {archivo}',
    listoPartes: '{n} parça olarak oluşturuldu. İlki: {archivo}',
    excluidos: 'Kalıplarınızla hariç tutulan: {n}.',
    cancelado: 'İptal edildi. Hiçbir dosya oluşturulmadı.',
    abrirCarpeta: 'Klasörü aç',
    otro: 'Başka bir şey sıkıştır',
  },
  ayuda: {
    errorTitulo: 'Tamamlanamadı',
    pedir: 'Zen-Pas’tan yardım iste',
    pregunta:
      'WolfCore Dev’de “{herramienta}” kullanılırken şu hata çıktı: “{error}”. Ne anlama geliyor ve nasıl çözerim?',
  },
  descomprimir: {
    ayuda:
      'Bir arşiv seçin veya buraya bırakın. Ayıklamadan önce içeriğini görebilir, çıkarılacakları işaretleyebilir ve hasarlı olup olmadığını sınayabilirsiniz. Hedef klasörün dışına hiçbir şey yazılmaz.',
    formatos:
      'ZIP (parolalı olanlar dahil), 7z, RAR, tar, tar.gz, tar.bz2, tar.xz ve tar.zst ile parçalı arşivler (.001, .002…) açılır. Parolalı 7z ve RAR arşivleri burada açılamaz.',
    pasos: {
      archivo: 'Arşiv',
      contenido: 'İçerik ve seçenekler',
      extraer: 'Ayıkla',
    },
    cifradas: 'Bazı girdiler parola korumalı: ayıklamak veya sınamak için parolayı yazın.',
    contrasena: 'Parola',
    faltaContrasena: 'Arşivin parolasını yazın.',
    conCandado: 'parolalı',
    soloMarcado: 'Yalnızca işaretlenenleri ayıkla',
    marcados: 'İşaretli: {n}',
    marcarTodo: 'Tümünü işaretle',
    desmarcarTodo: 'İşaretleri kaldır',
    faltaSeleccion: 'En az bir öğe işaretleyin.',
    colMarca: 'Ayıkla',
    probar: 'Sına',
    probando: 'Sınanıyor…',
    pruebaOk: 'Hata yok: {archivos} denetlendi ({bytes}).',
    pruebaMal: 'Arşiv hasarlı. Hatalı girdiler: {n}.',
    pruebaCancelada: 'Sınama iptal edildi.',
    conflictos: 'Dosya zaten varsa',
    politica: {
      preguntar: 'Üzerine yazmadan önce sor',
      sobrescribir: 'Üzerine yaz',
      renombrar: 'İkisini de tut (yeniyi yeniden adlandır)',
      omitir: 'Var olanları atla',
    },
    renombrados: 'Hiçbir şeyin üzerine yazmamak için yeniden adlandırılan: {n}.',
    saltados: 'Zaten var olduğu için atlanan: {n}.',
    abrirCarpeta: 'Klasörü aç',
    nombresTar:
      '7z, RAR ve tar’da aksanlı harfler bu listede bozuk görünebilir; ayıklandığında adlar doğru çıkar.',
  },
  origen: {
    sinMarca:
      'Bu dosya internetten indirilmiş olarak işaretlenmişti, ancak hedef klasör bu işareti desteklemiyor (FAT, exFAT veya ağ sürücülerinde olur): {n} dosya işaretsiz kaldı ve Windows bunları açarken uyarmayacak. Açmadan veya çalıştırmadan önce kontrol edin.',
  },
  errores: {
    'herramientas.descomprimir_contrasena': 'Parola doğru değil.',
    'herramientas.descomprimir_falta_contrasena':
      'Arşiv parola korumalı: devam etmek için parolayı yazın.',
    'herramientas.descomprimir_partes': 'Arşivin bir parçası eksik: {nombre}.',
    'herramientas.descomprimir_seleccion': 'Ayıklanacak hiçbir şey işaretlenmedi.',
    'herramientas.comprimir_formato': 'Bu bilgisayar {formato} arşivi oluşturamıyor.',
    'herramientas.comprimir_sin_confirmar': 'Sıkıştırma onaylanmadı.',
    'herramientas.comprimir_invalido': 'Bir sıkıştırma seçeneği geçerli değil.',
    'herramientas.comprimir_contrasena_formato': 'Parola yalnızca ZIP için desteklenir.',
    'herramientas.comprimir_partes':
      '{maximo} parçadan fazlası oluşur: daha büyük bir parça boyutu seçin.',
    'herramientas.comprimir_fallo': 'Arşiv oluşturulamadı: {detalle}',
    'herramientas.comprimir_ocupado': 'Zaten süren bir sıkıştırma var.',
  },
};
