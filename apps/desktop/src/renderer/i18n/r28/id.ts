import type { TextosR28 } from './es';

export const r28Id: TextosR28 = {
  wireguard: {
    titulo: 'WireGuard (VPN)',
    intro:
      'Buat atau impor terowongan WireGuard dan aktifkan sebagai layanan Windows. Berguna untuk terhubung secara terenkripsi ke server atau jaringan pribadi Anda.',
    privadaNunca:
      'Kunci privat dibuat di komputer Anda dan tidak pernah keluar darinya: tidak ditampilkan maupun dikirim ke layar ini.',
    guiaTitulo: 'Cara kerja WireGuard di sini',
    guia1:
      'WireGuard adalah VPN modern: menghubungkan komputer Anda ke ujung lain (server atau jaringan) melalui terowongan terenkripsi.',
    guia2:
      'Saat MEMBUAT terowongan, WolfCore Dev menghasilkan pasangan kunci di komputer Anda. Kunci privat disimpan terlindungi dan tidak ditampilkan; salin kunci PUBLIK dan berikan ke server.',
    guia3:
      'Saat MENGIMPOR `.conf`, salinan bersih disimpan. Jika berkas memuat perintah sistem (PostUp/PreUp/PostDown/PreDown), perintah itu ditampilkan, tetapi demi keamanan TIDAK dijalankan.',
    guia4:
      'MENGAKTIFKAN terowongan memasangnya sebagai layanan Windows dan memerlukan izin administrator. Nama dan tujuan (Endpoint) dikonfirmasi lebih dulu.',
    guia5:
      'Program WireGuard harus terpasang di komputer (dari situs resmi). WolfCore Dev memeriksa tanda tangannya sebelum menggunakannya.',
    necesitaInstalar:
      'Untuk mengaktifkan terowongan, program WireGuard harus terpasang di komputer.',
    enlaceDescarga: 'Unduh WireGuard (situs resmi)',
    instalarVerificado: 'Pasang WireGuard (terverifikasi)',
    instaladoOk: 'WireGuard telah dipasang.',
    errorInstalar: 'WireGuard tidak dapat dipasang.',
    yaInstalado: 'WireGuard sudah terpasang di komputer ini.',
    instalarNota:
      'WolfCore Dev mengunduh versi resmi yang dipatok (1.1.1), memeriksa hash dan tanda tangannya, lalu memasangnya dengan satu izin administrator.',

    tusTuneles: 'Terowongan Anda',
    sinTuneles: 'Belum ada terowongan. Buat satu atau impor berkas `.conf`.',
    estadoActivo: 'Aktif',
    estadoInactivo: 'Nonaktif',
    estadoAusente: 'Belum terpasang',
    activar: 'Aktifkan',
    desactivar: 'Nonaktifkan',
    verDetalle: 'Lihat detail',

    crearTitulo: 'Buat terowongan',
    importarTitulo: 'Impor .conf',

    nombre: 'Nama terowongan',
    nombreEjemplo: 'rumah, kantor…',
    nombreAyuda: 'Huruf, angka, dan «-», «_», «.» (maks. 32). Akan menjadi nama layanan Windows.',
    direcciones: 'Alamat (Address)',
    direccionesAyuda: 'IP Anda di dalam VPN, mis. 10.0.0.2/32. Pisahkan beberapa dengan koma.',
    dns: 'DNS (opsional)',
    dnsAyuda: 'Server DNS VPN, mis. 1.1.1.1. Pisahkan beberapa dengan koma.',
    listenPort: 'Port dengar (opsional)',
    peerTitulo: 'Peer',
    clavePublicaPeer: 'Kunci publik server',
    endpoint: 'Endpoint (host:port)',
    endpointAyuda: 'Alamat publik server, mis. vpn.contoh.com:51820.',
    allowedIPs: 'IP yang diizinkan (AllowedIPs)',
    allowedIpsAyuda: 'Lalu lintas mana yang lewat VPN. 0.0.0.0/0, ::/0 mengirim semuanya.',
    presharedKey: 'Kunci prabagi (opsional)',
    crear: 'Buat terowongan',
    creado: 'Terowongan dibuat. Berikan kunci PUBLIK ini ke server untuk menyelesaikan koneksi:',
    copiarPublica: 'Salin kunci publik',
    privadaGuardada:
      'Kunci privat tersimpan dan terlindungi di komputer Anda; tidak pernah ditampilkan.',
    listo: 'Selesai',

    pegar: 'Tempel isi berkas `.conf` di sini',
    revisar: 'Tinjau',
    revisionTitulo: 'Ini yang akan diimpor:',
    comandosAviso:
      'Berkas memuat perintah sistem (PostUp/PreUp/PostDown/PreDown). Demi keamanan, perintah itu TIDAK akan dijalankan:',
    importarGuardar: 'Impor dan simpan',
    importado: 'Terowongan diimpor.',

    detalleTitulo: 'Detail terowongan',
    clavePublica: 'Kunci publik',
    clavePrivada: 'Kunci privat (tersembunyi)',

    borrarConfirma:
      'Terowongan tersimpan akan dihapus. Ini tidak menonaktifkan terowongan yang sedang aktif; nonaktifkan dulu bila perlu.',

    activarTitulo: 'Aktifkan terowongan',
    activarTexto: (nombre: string, endpoint: string): string =>
      `«${nombre}» akan diaktifkan dan terhubung ke ${endpoint}. Windows akan meminta izin administrator.`,
    activarSinEndpoint: (nombre: string): string =>
      `«${nombre}» akan diaktifkan. Windows akan meminta izin administrator.`,
    activarOk: 'Aktifkan',
    activado: 'Terowongan diaktifkan.',
    desactivado: 'Terowongan dinonaktifkan.',
    errorActivar: 'Terowongan tidak dapat diaktifkan.',
    errorDesactivar: 'Terowongan tidak dapat dinonaktifkan.',
    noCopiado: 'Tidak dapat menyalin.',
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
    'wireguard.arch_no_soportada': 'Tidak ada pemasang untuk arsitektur komputer ini.',
    'wireguard.descarga_fallida': 'Pemasang WireGuard tidak dapat diunduh.',
    'wireguard.instalador_sha':
      'Pemasang yang diunduh tidak cocok dengan hash yang dipatok; tidak dipasang.',
    'wireguard.instalador_firma': 'Tanda tangan pemasang tidak valid; tidak dipasang.',
    'optimizar.ajuste_desconocido': 'Pengaturan optimalisasi itu tidak dikenali.',
  },
  ficha: {
    nombre: 'WireGuard (VPN)',
    descripcion: 'Buat atau impor terowongan WireGuard dan aktifkan sebagai layanan Windows.',
  },
};
