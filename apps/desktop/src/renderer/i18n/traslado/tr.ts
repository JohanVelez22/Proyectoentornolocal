import type { FormasPlural } from '../../utilidades/plurales';
import type { TextosTraslado } from './es';

/** Cambio de versión de una base de datos (tr). Misma forma que `es.ts`. */
export const trasladoTr: TextosTraslado = {
  tipos: {
    tabla: 'tablo',
    vista: 'görünüm',
    vista_materializada: 'somutlaştırılmış görünüm',
    secuencia: 'sıra',
    indice: 'dizin',
    funcion: 'işlev',
    procedimiento: 'yordam',
    disparador: 'tetikleyici',
    evento: 'olay',
    tipo: 'tür',
    restriccion: 'kısıtlama',
    esquema: 'şema',
    extension: 'uzantı',
  },
  objeto: '{tipo} {nombre}',
  objetoEnTabla: '{tipo} {nombre} ({tabla} üzerinde)',
  separador: ', ',
  yMas: {
    one: '{lista} ve {n} tane daha',
    few: '{lista} ve {n} tane daha',
    many: '{lista} ve {n} tane daha',
    other: '{lista} ve {n} tane daha',
  } satisfies FormasPlural,
  conBase: '{base}: {texto}',
  avisos: {
    'traslado.recreados': {
      uno: 'Döküm şu nesneyi düzgün aktarmadı ({lista}): {origen} temel alınarak {destino} üzerinde yeniden oluşturuldu. Bir şey yapmanız gerekmez.',
      varios:
        'Döküm şu nesneleri düzgün aktarmadı ({lista}): {origen} temel alınarak {destino} üzerinde yeniden oluşturuldular. Bir şey yapmanız gerekmez.',
    },
    'traslado.objeto_no_trasladado':
      'Şu nesne aktarılamadı: {objeto}. Dokunulmayan {origen} üzerinde duruyor. Geri almak için orada {sql} komutunu çalıştırın ve sonucunu {destino} üzerindeki bu veritabanında çalıştırın.',
    'traslado.usuario_no_copiado':
      '{usuario} kullanıcısı {destino} örneğine kopyalanamadı. Orada aynı parolayla oluşturun ve yetkilerini verin: {sql}',
    'traslado.definidores_sin_cuenta': {
      uno: '{lista} hesabı adına tanımlı görünümler, yordamlar, tetikleyiciler veya olaylar var; bu hesap {destino} üzerinde yok: kullanıldıklarında hata verirler. O hesabı orada oluşturun veya bu nesneleri başka bir DEFINER ile yeniden oluşturun.',
      varios:
        '{lista} hesapları adına tanımlı görünümler, yordamlar, tetikleyiciler veya olaylar var; bu hesaplar {destino} üzerinde yok: kullanıldıklarında hata verirler. O hesapları orada oluşturun veya bu nesneleri başka bir DEFINER ile yeniden oluşturun.',
    },
    'traslado.pg_objetos_no_trasladados': {
      uno: 'Aktarılmayan nesne: {lista}. Dokunulmayan {origen} üzerinde duruyor: geri almak için veritabanını orada yedekleyip {destino} üzerinde geri yükleyin veya eksik olanı elle oluşturun.',
      varios:
        'Aktarılmayan nesneler: {lista}. Dokunulmayan {origen} üzerinde duruyorlar: geri almak için veritabanını orada yedekleyip {destino} üzerinde geri yükleyin veya eksik olanları elle oluşturun.',
    },
    'traslado.pg_dueno_no_copiado':
      'Veritabanının sahibi olan {usuario} kullanıcısı {destino} örneğine kopyalanamadı: onu kullanan proje bağlanamaz. Orada aynı parolayla oluşturun ve veritabanını ona geri verin: {sql} Ardından veritabanının içinde: {sqlEnBase}',
    'traslado.pg_roles_sin_copiar': {
      uno: 'Veritabanını {lista} kullanıcısı da kullanıyordu; bu kullanıcı {destino} üzerinde yok: yalnızca her veritabanının sahibi kopyalanır. Yeniden bağlanabilmesi için onu orada parolasıyla oluşturun ({sql}) ve yetkilerini GRANT ile yeniden verin.',
      varios:
        'Veritabanını {lista} kullanıcıları da kullanıyordu; bu kullanıcılar {destino} üzerinde yok: yalnızca her veritabanının sahibi kopyalanır. Yeniden bağlanabilmeleri için onları orada parolalarıyla oluşturun ({sql}) ve yetkilerini GRANT ile yeniden verin.',
    },
    'traslado.sin_comprobar':
      'Veritabanının eksiksiz ulaştığı doğrulanamadı ve kullanıcıları {destino} örneğine kopyalanamadı. MySQL ve MariaDB’de yordamları, tetikleyicileri ve olayları da kopyalanmadı: dokunulmayan {origen} üzerinde duruyorlar. Tablolarını, görünümlerini ve yordamlarını dokunulmayan {origen} üzerindekilerle karşılaştırın ve projenin kullandığı kullanıcıyı {destino} üzerinde oluşturun.',
    'traslado.con_definer':
      'DEFINER içeren görünümler, yordamlar veya tetikleyiciler var ve kullanıcılar {destino} örneğine kopyalanmaz: onları orada oluşturun veya DEFINER değerini değiştirin.',
    'traslado.proyecto_en_origen':
      '{proyecto} projesi hâlâ dokunulmayan {origen} örneğine bağlı (bağlantı noktası {puertoOrigen}). {destino} örneğini kullanması için {archivo} dosyasında veritabanının bağlantı noktasını {puertoDestino} olarak değiştirin: veritabanı adı, kullanıcı ve parola aynıdır.',
  },
  env: {
    titulo: 'Hâlâ önceki örneği kullanan projeler',
    ayuda:
      'Veritabanları {destino} örneğine düzgün kopyalandı, ancak yapılandırmaları hâlâ dokunulmayan {origen} örneğini gösteriyor. Buradan yeni örneğe yönlendirebilirsiniz: yazmadan önce neyin değişeceğini görürsünüz.',
    detalle: 'Veritabanı {base} · bağlantı noktası {puertoOrigen} → {puertoDestino}',
    apuntar: '{destino} örneğine yönlendir',
    leyendo: 'Projenin .env dosyası okunuyor…',
    escribiendo: '.env dosyası yazılıyor…',
    archivo: 'Değişen dosya:',
    linea: 'Satır {n}',
    antes: 'Önce',
    despues: 'Sonra',
    nota: 'Yalnızca bu satırlar değişir; dosyanın geri kalanı tamamen aynı kalır. Yazmadan önce geçerli .env dosyasının bir kopyası WolfCore Dev veri klasörüne kaydedilir.',
    confirmar: 'Değişikliği yaz',
    hecho: {
      one: '{proyecto} artık {destino} örneğini gösteriyor: .env dosyasında {n} satır değiştirildi.',
      few: '{proyecto} artık {destino} örneğini gösteriyor: .env dosyasında {n} satır değiştirildi.',
      many: '{proyecto} artık {destino} örneğini gösteriyor: .env dosyasında {n} satır değiştirildi.',
      other:
        '{proyecto} artık {destino} örneğini gösteriyor: .env dosyasında {n} satır değiştirildi.',
    } satisfies FormasPlural,
    copiaGuardada: 'Önceki .env dosyasının bir kopyası kaydedildi.',
    cacheLaravel:
      'Bu projede Laravel yapılandırması önbelleğe alınmış (bootstrap/cache/config.php): bu komutu proje klasöründe çalıştırana kadar değişiklik etkili olmaz. WolfCore Dev bunu sizin yerinize çalıştırmaz.',
    falloTitulo: '.env dosyası değiştirilemedi',
    falloQueHacer:
      'Dosya değiştirilmedi. Yeniden deneyebilir veya bağlantı noktasını projenin .env dosyasında elle değiştirebilirsiniz.',
    herramienta: 'Veritabanı sürüm değişikliği',
    manualTitulo: 'Bunun elle değiştirilmesi gerekiyor',
    manualPasos:
      '{destino} örneğini kullanması için {archivo} dosyasını açın ve veritabanı bağlantı noktasını {puertoDestino} yapın (örneğin: {ejemplo}). Veritabanı adı, kullanıcı ve parola aynıdır.',
    motivos: {
      no_confiado:
        'Proje güvenilir olarak işaretlenmemiş, bu nedenle WolfCore Dev dosyalarını değiştirmez. Değişikliği buradan yapmak için projeye güvenin veya elle yapın.',
      wp_config:
        'Bu proje bağlantısını wp-config.php dosyasında tutuyor; WolfCore Dev bu dosyayı değiştirmez.',
      sin_env: 'Bu projenin .env dosyası yok.',
      env_local:
        'Veritabanı sunucusu, .env dosyasından öncelikli olan .env.local içinde tanımlı. WolfCore Dev o dosyayı değiştirmez.',
      no_normal:
        'Bu projenin .env dosyası bir bağlantı veya proje klasörünün dışında; WolfCore Dev bağlantılar üzerinden yazmaz.',
      no_legible: '.env dosyası çok büyük veya güvenle düzenlenemeyecek bir kodlamada.',
      sin_puerto:
        '.env dosyası veritabanı bağlantı noktasını belirtmiyor (veritabanı sisteminin varsayılanı kullanılıyor), bu yüzden değiştirilecek bir satır yok.',
      valor_distinto:
        '.env dosyasında belirtilen bağlantı noktası {origen} örneğininki ({puertoOrigen}) değil; daha önce değiştirmiş olabilirsiniz.',
    },
  },
};
