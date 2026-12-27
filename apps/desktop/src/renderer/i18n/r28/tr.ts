import type { TextosR28 } from './es';

export const r28Tr: TextosR28 = {
  wireguard: {
    titulo: 'WireGuard (VPN)',
    intro:
      'Bir WireGuard tüneli oluşturun veya içe aktarın ve Windows hizmeti olarak etkinleştirin. Sunucunuza veya özel ağınıza şifreli bağlanmak için kullanılır.',
    privadaNunca:
      'Özel anahtar bilgisayarınızda oluşturulur ve asla dışarı çıkmaz: gösterilmez ve bu ekrana gönderilmez.',
    guiaTitulo: 'WireGuard burada nasıl çalışır',
    guia1:
      'WireGuard modern bir VPN’dir: bilgisayarınızı şifreli bir tünelle başka bir uç noktaya (bir sunucu veya ağ) bağlar.',
    guia2:
      'Bir tünel OLUŞTURDUĞUNUZDA, WolfCore Dev anahtar çiftini bilgisayarınızda üretir. Özel anahtar korumalı olarak saklanır ve gösterilmez; AÇIK anahtarı kopyalayıp sunucuya verin.',
    guia3:
      'Bir `.conf` İÇE AKTARDIĞINIZDA temiz bir kopya kaydedilir. Dosyada sistem komutları (PostUp/PreUp/PostDown/PreDown) varsa gösterilir, ancak güvenlik için UYGULANMAZ.',
    guia4:
      'Bir tüneli ETKİNLEŞTİRMEK onu Windows hizmeti olarak kurar ve yönetici izni gerektirir. Önce ad ve hedef (Endpoint) onaylanır.',
    guia5:
      'WireGuard programı bilgisayarda kurulu olmalıdır (resmi siteden). WolfCore Dev kullanmadan önce imzasını denetler.',
    necesitaInstalar:
      'Tünelleri etkinleştirmek için bilgisayarda WireGuard programı kurulu olmalıdır.',
    enlaceDescarga: 'WireGuard’ı indir (resmi site)',
    instalarVerificado: 'WireGuard’ı kur (doğrulanmış)',
    instaladoOk: 'WireGuard kuruldu.',
    errorInstalar: 'WireGuard kurulamadı.',
    yaInstalado: 'WireGuard bu bilgisayarda zaten kurulu.',
    instalarNota:
      'WolfCore Dev sabitlenmiş resmi sürümü (1.1.1) indirir, karmasını ve imzasını doğrular ve tek bir yönetici izniyle kurar.',

    tusTuneles: 'Tünelleriniz',
    sinTuneles: 'Henüz tünel yok. Bir tane oluşturun veya bir `.conf` dosyası içe aktarın.',
    estadoActivo: 'Açık',
    estadoInactivo: 'Kapalı',
    estadoAusente: 'Kurulu değil',
    activar: 'Etkinleştir',
    desactivar: 'Devre dışı bırak',
    verDetalle: 'Ayrıntıları gör',

    crearTitulo: 'Tünel oluştur',
    importarTitulo: '.conf içe aktar',

    nombre: 'Tünel adı',
    nombreEjemplo: 'ev, ofis…',
    nombreAyuda:
      'Harfler, rakamlar ve «-», «_», «.» (en çok 32). Windows hizmetinin adı olacaktır.',
    direcciones: 'Adresler (Address)',
    direccionesAyuda: 'VPN içindeki IP’niz, örn. 10.0.0.2/32. Birkaçını virgülle ayırın.',
    dns: 'DNS (isteğe bağlı)',
    dnsAyuda: 'VPN’in DNS sunucuları, örn. 1.1.1.1. Birkaçını virgülle ayırın.',
    listenPort: 'Dinleme bağlantı noktası (isteğe bağlı)',
    peerTitulo: 'Eş (Peer)',
    clavePublicaPeer: 'Sunucunun açık anahtarı',
    endpoint: 'Endpoint (ana bilgisayar:port)',
    endpointAyuda: 'Sunucunun genel adresi, örn. vpn.ornek.com:51820.',
    allowedIPs: 'İzin verilen IP’ler (AllowedIPs)',
    allowedIpsAyuda: 'Hangi trafiğin VPN’den geçeceği. 0.0.0.0/0, ::/0 her şeyi gönderir.',
    presharedKey: 'Önceden paylaşılan anahtar (isteğe bağlı)',
    crear: 'Tünel oluştur',
    creado: 'Tünel oluşturuldu. Bağlantıyı tamamlamak için bu AÇIK anahtarı sunucuya verin:',
    copiarPublica: 'Açık anahtarı kopyala',
    privadaGuardada:
      'Özel anahtar bilgisayarınızda korumalı olarak kaydedildi; hiçbir zaman gösterilmez.',
    listo: 'Tamam',

    pegar: '`.conf` dosyasının içeriğini buraya yapıştırın',
    revisar: 'Gözden geçir',
    revisionTitulo: 'Şu içe aktarılacak:',
    comandosAviso:
      'Dosya sistem komutları (PostUp/PreUp/PostDown/PreDown) içeriyor. Güvenlik için UYGULANMAYACAK:',
    importarGuardar: 'İçe aktar ve kaydet',
    importado: 'Tünel içe aktarıldı.',

    detalleTitulo: 'Tünel ayrıntıları',
    clavePublica: 'Açık anahtar',
    clavePrivada: 'Özel anahtar (gizli)',

    borrarConfirma:
      'Kaydedilen tünel silinecek. Bu, zaten açık olan bir tüneli devre dışı bırakmaz; gerekirse önce devre dışı bırakın.',

    activarTitulo: 'Tüneli etkinleştir',
    activarTexto: (nombre: string, endpoint: string): string =>
      `«${nombre}» etkinleştirilecek ve ${endpoint} adresine bağlanacak. Windows yönetici izni isteyecek.`,
    activarSinEndpoint: (nombre: string): string =>
      `«${nombre}» etkinleştirilecek. Windows yönetici izni isteyecek.`,
    activarOk: 'Etkinleştir',
    activado: 'Tünel etkinleştirildi.',
    desactivado: 'Tünel devre dışı bırakıldı.',
    errorActivar: 'Tünel etkinleştirilemedi.',
    errorDesactivar: 'Tünel devre dışı bırakılamadı.',
    noCopiado: 'Kopyalanamadı.',
  },
  codigos: {
    'archivos.ruta_invalida': 'That path is not valid.',
    'archivos.nombre_invalido':
      'That name is not valid: do not use folder separators or special characters.',
    'archivos.no_existe': 'That is no longer here: read the folder again.',
    'archivos.no_carpeta': 'That is not a folder.',
    'archivos.sin_permiso': 'You do not have permission for that.',
    'archivos.disco_lleno': 'There is no space left on the disk.',
    'archivos.fallo': 'The file operation could not be completed.',
    'archivos.ya_existe': 'There is already something named «{nombre}».',
    'archivos.sin_confirmar': 'The deletion needs to be confirmed.',
    'archivos.no_borrado': 'It could not be sent to the Recycle Bin.',
    'red.ruta_invalida': 'That network path is not valid.',
    'red.nombre_invalido': 'That name is not valid.',
    'red.sin_acceso':
      'Windows does not have access to that share yet. Use «Connect with Windows» to sign in.',
    'red.no_encontrado': 'That network share was not found.',
    'red.no_carpeta': 'That is not a folder.',
    'red.fallo': 'The network share could not be read.',
    'red.ya_existe': 'There is already something named «{nombre}».',
    'red.no_agregado': 'That network share isn’t on the list. Add it first.',
    'wireguard.ya_existe': 'There is already a tunnel named «{nombre}».',
    'wireguard.sin_confirmacion': 'The action needs to be confirmed.',
    'wireguard.no_borrado': 'The tunnel could not be sent to the Recycle Bin.',
    'wireguard.arch_no_soportada': 'Bu bilgisayarın mimarisi için kurulum dosyası yok.',
    'wireguard.descarga_fallida': 'WireGuard kurulum dosyası indirilemedi.',
    'wireguard.instalador_sha': 'İndirilen kurulum dosyası sabit karmayla eşleşmiyor; kurulmadı.',
    'wireguard.instalador_firma': 'Kurulum dosyasının imzası geçerli değil; kurulmadı.',
    'optimizar.ajuste_desconocido': 'Bu optimizasyon ayarı tanınmıyor.',
  },
  ficha: {
    nombre: 'WireGuard (VPN)',
    descripcion:
      'WireGuard tünelleri oluşturun veya içe aktarın ve Windows hizmeti olarak etkinleştirin.',
  },
};
