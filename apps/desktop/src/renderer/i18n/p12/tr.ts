/** Textos del pulido de la 0.3.0 (tr); la forma de referencia es `p12/es.ts`. */
import type { p12Es } from './es';

export const p12Tr: typeof p12Es = {
  codigos: {
    'bd.env_no_confiado':
      'WolfCore Dev’in .env dosyasını değiştirebilmesi için önce proje kartında “Bu projeye güven” düğmesini kullanın. İsterseniz bağlantı noktasını elle değiştirin.',
    'tuneles.sitio_no_confiable':
      '{dominio} henüz güvenilir değil: yayımlamadan önce proje kartında “Bu projeye güven” düğmesini kullanın.',
    'proyectos.no_confiado':
      'Tarifi çalıştırmak için proje kartında “Bu projeye güven” düğmesini kullanın.',
    'reverb.no_confiado':
      'Reverb’ü açmak için proje kartında “Bu projeye güven” düğmesini kullanın.',
    'tareas.sitio_no_confiado':
      'Görevlerini çalıştırmak için proje kartında “Bu projeye güven” düğmesini kullanın.',
    'tareas.receta_cambio':
      'Projeye güvendiğinizden beri tarifi değişti: gözden geçirin ve yeniden “Bu projeye güven” düğmesini kullanın.',
    'git.config_no_confiable':
      'Depo, bu bilgisayarda program çalıştırabilen kendi yapılandırmasını ({clave}) içeriyor. Ona güveniyorsanız proje kartında “Bu projeye güven” düğmesini kullanın.',
  },
  confianza: {
    tareaNoConfiado:
      'Proje güvenilir olarak işaretlenmemiş: çalışması için “Bu projeye güven” düğmesini kullanın.',
    tunel:
      'Bu proje güvenilir değil: yayımlayabilmek için kartında “Bu projeye güven” düğmesini kullanın.',
    pruebas: 'Bu proje güvenilir değil: siz ona güvenene kadar testleri çalıştırılmaz.',
    casilla: 'Bu projeye güven: kurulum adımlarını çalıştır',
    asistente:
      'Tarifi gözden geçirin ve çalıştırabilmek için sihirbazda “Bu projeye güven” kutusunu işaretleyin.',
    importados:
      'İçe aktarılan hiçbir site, kartında “Bu projeye güven” düğmesini kullanana kadar tarif çalıştırmaz.',
  },
  wsl: {
    intro:
      'Bir WSL dağıtımına Oh My Zsh veya Oh My Bash kurun ve temasını seçin. .zshrc veya .bashrc dosyanıza yalnızca işaretli bir blok yazılır; önizleme ve tarihli kopya ile. Beğenmezseniz “Önceki görünüme dön” eski haline getirir.',
    volver: 'Önceki görünüme dön',
    volverTema: '“{tema}” teması geri gelecek: son değişiklikten önce kullandığınız tema.',
    volverSinTema:
      'WolfCore Dev’in koyduğu tema kaldırılacak ve terminal önceki görünümüne dönecek.',
    volverConserva:
      'Yalnızca WolfCore Dev’in işaretli bloğu değişir: sonradan dosyaya yazdıklarınız korunur.',
    volverHecho: 'Tamam: terminal önceki görünümüne döndü.',
    volverPista: 'Değişikliği beğenmezseniz “Önceki görünüme dön” düğmesini kullanın.',
  },
  telnet: {
    ecoLocal:
      'Bu sunucu yazdıklarınızı geri göndermiyor, bu yüzden WolfCore Dev bunları ekranda gösteriyor. Dikkat: parola isterse, yazarken o da görünür.',
  },
};
