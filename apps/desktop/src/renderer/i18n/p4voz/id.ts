import type { TextosP4Voz } from './es';

/** P4a (id). Misma forma que `es.ts`. */
export const p4vozId: TextosP4Voz = {
  lista: {
    titulo: 'Semua suara',
    intro:
      'Satu daftar berisi suara di komputer ini dan, jika Anda menyiapkan penyedia, suara dari cloud. Saring menurut penyedia, bahasa, atau tempat audio dibuat.',
    filtroProveedor: 'Penyedia',
    filtroIdioma: 'Bahasa',
    filtroOrigen: 'Tempat dibuat',
    todosProveedores: 'Semua penyedia',
    todosIdiomas: 'Semua bahasa',
    origenTodos: 'Komputer ini dan cloud',
    origenLocal: 'Hanya di komputer ini',
    origenNube: 'Hanya di cloud',
    proveedores: {
      local: 'Suara alami (Kokoro dan Piper)',
      windows: 'Suara Windows',
      azure: 'Azure AI Speech',
      elevenlabs: 'ElevenLabs',
    },
    recomendada: 'Direkomendasikan',
    recomendadaAyuda: 'Suara paling alami yang tersedia untuk bahasa ini.',
    variosIdiomas: 'Beberapa bahasa',
    generos: { f: 'Perempuan', m: 'Laki-laki' },
    enEquipo: 'Di komputer ini',
    enNube: 'Cloud',
    enNubeAyuda: 'Teks yang dibacakan keluar dari komputer ini menuju penyedia.',
    escuchar: 'Dengarkan',
    detener: 'Hentikan',
    usar: 'Gunakan',
    enUso: 'Sedang digunakan',
    falta: {
      programa: 'Program suara belum ada',
      descarga: 'Belum diunduh',
      configurar: '{proveedor} belum disiapkan',
    },
    descargar: 'Unduh',
    instalarPrograma: 'Pasang program',
    configurar: 'Siapkan',
    vacia: 'Tidak ada suara yang cocok dengan saringan ini.',
    mostrarMas: 'Tampilkan {n} lagi',
    actualizar: 'Segarkan',
    errorNube: 'Tidak dapat mengambil suara dari {proveedor}: {motivo}',
    noSuena: 'Audio tidak dapat diputar.',
    sinVozLocal: {
      licencia:
        'Tidak ada suara lokal untuk {idioma}: yang ada tidak memiliki lisensi yang mengizinkan penggunaan komersial. Gunakan suara Windows atau penyedia suara.',
      motor:
        'Tidak ada suara lokal untuk {idioma}: program suara belum dapat melafalkannya dengan baik. Gunakan suara Windows atau penyedia suara.',
      ninguna:
        'Belum ada suara lokal untuk {idioma} yang dapat ditawarkan. Gunakan suara Windows atau penyedia suara.',
    },
    windowsNota:
      'Suara Windows sudah ada di komputer: tidak ada yang diunduh dan tidak ada yang keluar darinya. Suara alami Narator tidak muncul karena Windows tidak menyediakannya untuk aplikasi lain.',
  },
  proveedores: {
    titulo: 'Penyedia suara',
    intro:
      'Sifatnya opsional. Tanpa penyedia yang disiapkan, semuanya dibacakan dengan suara di komputer ini.',
    azureAyuda:
      'Gunakan wilayah dan kunci dari sumber daya Azure AI Speech Anda (misalnya wilayah eastus).',
    elevenAyuda: 'Gunakan kunci API dari akun ElevenLabs Anda.',
    region: 'Wilayah',
    clave: 'Kunci',
    claveNueva: 'Tempel kunci di sini',
    claveGuardada: 'Tersimpan dan terenkripsi. Ketik kunci lain untuk menggantinya.',
    aviso:
      'Dengan suara {proveedor}, teks yang dibacakan dikirim ke {destino}. Jalur dan apa pun yang tampak seperti kunci tidak dikirim. Mungkin menimbulkan biaya di akun Anda.',
    acepto: 'Saya mengerti bahwa teks keluar dari komputer ini',
    guardar: 'Simpan',
    quitar: 'Hapus',
    confirmarQuitar: 'Hapus {proveedor} beserta kuncinya dari komputer ini?',
    guardado: '{proveedor} telah disimpan.',
    quitado: '{proveedor} telah dihapus beserta kuncinya.',
    estado: {
      listo: 'Siap digunakan',
      sinRegion: 'Wilayah belum diisi',
      sinClave: 'Kunci belum diisi',
      sinAceptar: 'Pemberitahuan belum disetujui',
      sinConfigurar: 'Belum disiapkan',
    },
    motivo: {
      region: 'Ketik wilayah sumber daya Anda.',
      regionForma: 'Wilayah ditulis dengan huruf kecil tanpa spasi, seperti eastus.',
      clave: 'Tempel kuncinya.',
      aviso: 'Centang kotak pemberitahuan.',
    },
  },
  grupos: { windows: 'Suara Windows', azure: 'Azure AI Speech', elevenlabs: 'ElevenLabs' },
};
