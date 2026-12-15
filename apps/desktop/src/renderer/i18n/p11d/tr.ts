import type { TextosP11d } from './es';

/** P11 (tr). Misma forma que `es.ts`. */
export const p11dTr: TextosP11d = {
  git: {
    pestana: 'Yenilikler',
    boton: (n: number): string => `Yenilikler (${n})`,
    botonAyuda:
      'Uzak depodaki yeni commit’ler ve GitHub bağlıysa yeni issue, pull request ve yorumlar.',
    descripcion:
      'Bu projenin uzak deposundaki yenilikler. Siz «Değişiklikleri getir» düğmesine basana kadar klasörünüzde hiçbir şey değişmez.',
    commitsTitulo: (rama: string): string => `${rama} üzerindeki yeni commit’ler`,
    commitsNinguno: 'Uzak depoda yeni commit yok.',
    sinRevisar:
      'Bu projenin uzak deposu henüz sorgulanmadı. Şimdi görmek için «Yenile» düğmesine basın.',
    sinRemoto: 'Bu dal hiçbir uzak dalı izlemiyor: getirilecek bir şey yok.',
    errorRemoto:
      'Uzak depo sorgulanamadı. Bağlantıyı ve Git’in depoya erişimini denetleyin (Terminal’de «git fetch» deneyin), sonra «Yenile» düğmesine basın.',
    yMas: (n: number): string => `…ve ${n} tane daha.`,
    traer: 'Değişiklikleri getir',
    consultado: (fecha: string): string => `Sorgulandı: ${fecha}`,
    actualizar: 'Yenile',
    githubTitulo: 'GitHub’da',
    githubNinguna: 'Yeni issue, pull request veya yorum yok.',
    githubSinSesion:
      'Bu deponun yeni issue, pull request ve yorumlarını burada görmek için GitHub hesabınızı bağlayın.',
    githubError:
      'GitHub sorgulanamadı. Bağlantıyı ve hesabınızın bu depoya erişimini denetleyin, sonra «Yenile» düğmesine basın.',
    githubLimite:
      'GitHub yeniden sorgulamadan önce beklenmesini istedi. Son görülen bilgiler gösteriliyor; daha sonra yeniden deneyin.',
    githubNota: 'Salt okunur: «Okundu olarak işaretle» GitHub’a değil, bu bilgisayara kaydedilir.',
    tipoIssue: 'Issue',
    tipoPr: 'Pull request',
    tipoComentario: 'Yorum',
    abrir: 'Aç',
    marcarLeido: 'Okundu olarak işaretle',
    marcarTodo: 'Tümünü okundu olarak işaretle',
    nuevo: 'Yeni',
    errorAccion: 'İşlem tamamlanamadı',
    ajustesIndice: 'Geçmiş, Git ve e-posta',
  },
};
