import type { TextosP5 } from './es';

/** P5, perfiles de uso (tr). Misma forma que `es.ts`. */
export const p5Tr: TextosP5 = {
  titulo: 'Kullanım profili',
  descripcion:
    'Ne kadarını görmek istediğinizi seçin. Profil yalnızca menü modüllerini ve araçları gösterir veya gizler: hiçbir şey kaldırılmaz ve arama (Ctrl+K) her şeyi bulur.',
  pregunta: 'Ne kadarını görmek istiyorsunuz?',
  notaAsistente:
    'Bunu istediğiniz zaman Ayarlar › Kullanım profili bölümünden değiştirebilirsiniz. Hiçbir şey kaldırılmaz ve Ctrl+K her şeyi bulur.',
  perfiles: {
    novato: {
      nombre: 'Yeni başlayan',
      texto: 'Yeni başlıyorum: sitelerimi oluşturup açmak için yalnızca gerekenler.',
    },
    intermedio: {
      nombre: 'Orta',
      texto:
        'Zaten proje yapıyorum: tüneller, hata ayıklama, günlükler ve daha fazla araç eklenir.',
    },
    experto: {
      nombre: 'Uzman',
      texto: 'Hepsini istiyorum: tüm modüller ve tüm araçlar.',
    },
    personalizado: {
      nombre: 'Özel',
      texto: 'Neyin görüneceğine kutu kutu siz karar verirsiniz.',
    },
  },
  personalizar: 'Neyin görüneceğini seçin',
  resumen: (modulos: number, herramientas: number) =>
    `${modulos} modül ve ${herramientas} araç görünür`,
  modulos: 'Menü modülleri',
  herramientas: 'Araçlar',
  siempreVisible: 'Her zaman görünür',
  motivoEsencial: 'Uygulamayı kullanmak için gereklidir: gizlenemez.',
  notaPersonalizar: 'Bir kutuyu işaretlediğinizde veya kaldırdığınızda profiliniz Özel olur.',
  restablecer: 'Sıfırla',
  restablecerAyuda: (perfil: string) => `${perfil} profiline döner ve değişikliklerinizi atar.`,
  mostrarOcultar: 'Araçları göster veya gizle',
  ocultasEnPerfil: (n: number) =>
    n === 1 ? 'Profilinizde 1 araç gizli' : `Profilinizde ${n} araç gizli`,
  ocultoEnPerfil: 'Profilinizde gizli',
  mostrarEnMenu: (nombre: string) => `“${nombre}” öğesini menüde göster`,
  mostrarEnHerramientas: (nombre: string) => `“${nombre}” öğesini Araçlar’da göster`,
  mostrar: 'Göster',
  errorGuardar: 'Profil kaydedilemedi',
};
