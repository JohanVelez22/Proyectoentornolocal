import type { TextosR18 } from './es';

export const r18Id: TextosR18 = {
  sinInstalar: {
    ayuda:
      'Yang dapat Anda tambahkan saat diperlukan. “Pasang terbaru” mengunduhnya di sini dan menampilkan kemajuannya; “Pilih versi” membawa Anda ke daftar lengkap.',
    ultima: 'Pasang terbaru',
    elegir: 'Pilih versi',
    buscando: 'Mencari versi terbaru…',
    hecha: (v: string): string => `Versi ${v} terpasang.`,
    sinHuella:
      'Tidak ada versi terbaru dengan checksum yang aman: silakan pilih sendiri versinya di daftar.',
  },
  remoto: {
    texto:
      'Terima pemberitahuan dan kendalikan WolfCore Dev dari ponsel. Di sini Anda langsung melihat apakah setiap saluran terhubung; pengaturannya ada di layar Kendali jarak jauh.',
    telegram: 'Pemberitahuan dan perintah dari obrolan Anda. Gratis.',
    whatsapp: 'Hanya pemberitahuan, dengan akun Meta perusahaan Anda.',
    waActivo: 'Mengirim pemberitahuan',
    waApagado: 'Sudah diatur, pemberitahuan mati',
    waSinConfigurar: 'Belum diatur',
    abrirWhatsapp: 'Buka WhatsApp',
  },
  edicion: {
    comparar: 'Pilih edisi untuk membandingkan isi masing-masing.',
    incluyeHome: 'Yang disertakan Windows Home',
    teniaHome: 'Yang Anda miliki sebelumnya dengan Windows Home',
    si: 'Disertakan',
    parte: 'Hanya sebagian',
    no: 'Tidak disertakan',
    home: {
      bitlocker: 'Hanya enkripsi perangkat dasar, dan tidak di semua komputer.',
      hyperv: 'Tanpa mesin virtual bawaan Windows.',
      sandbox: 'Tanpa Windows sekali pakai untuk uji coba.',
      remoto:
        'Anda dapat masuk ke komputer lain, tetapi tidak ada yang dapat masuk ke komputer ini.',
    },
  },
  temas: {
    ultimo: 'Harus tersisa setidaknya satu favorit',
    ayuda:
      'Tandai hingga 5 tema dengan bintang: tema itu muncul di tombol tema, bersama “Ikuti sistem”.',
    conteo: (n: number, max: number): string => `Favorit: ${n} dari ${max}`,
  },
  aislado: {
    nombre: 'Mesin virtual',
    descripcion: 'Program untuk mencoba sesuatu di sistem terpisah, tanpa risiko bagi sistem Anda.',
    intro:
      'Windows Sandbox hanya ada di Windows. Di komputer ini Anda dapat melakukan hal yang sama dengan mesin virtual: sistem terpisah untuk mencoba program lalu menghapusnya.',
    recomendado: 'Disarankan',
    web: 'Situs resmi',
    comando: 'Untuk memasangnya, tempelkan perintah ini di terminal:',
    programas: {
      cajas: 'Pilihan termudah di Linux: mengunduh sistem dan membuat mesin untuk Anda.',
      virtManager: 'Pengelola grafis QEMU dan KVM, dengan kendali lebih atas mesin.',
      virtualbox: 'Gratis; bekerja sama di Linux, macOS, dan Windows.',
      utm: 'Gratis dan sederhana; memakai QEMU dan virtualisasi Apple.',
      parallels: 'Berbayar; sangat terintegrasi dengan macOS.',
      vmware: 'Gratis; perlu akun Broadcom untuk mengunduhnya.',
    },
  },
};
