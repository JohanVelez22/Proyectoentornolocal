import type { Aviso } from '@pel/core';

/**
 * Avisos genéricos por tipo en los idiomas añadidos en F6 (vi, th, sv, cs, ro, el). Los códigos
 * concretos salen en inglés. Sin revisión nativa.
 */
interface Texto {
  titulo: string;
  cuerpo: string;
}
type PorTipo = Record<Aviso['tipo'], Texto>;
/** Títulos en este orden: servicio, puerto, certificado, túnel, proceso con error, proceso, receta, Doctor, contenedor, disco, versión, copia de seguridad. */
type Titulos = [
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
];

const mk = (ver: string, revisar: string, actualizar: string, t: Titulos): PorTipo => ({
  'servicio-caido': { titulo: t[0], cuerpo: ver },
  'puerto-ocupado': { titulo: t[1], cuerpo: ver },
  'certificado-por-vencer': { titulo: t[2], cuerpo: ver },
  'tunel-caido': { titulo: t[3], cuerpo: ver },
  'proceso-error': { titulo: t[4], cuerpo: ver },
  'proceso-terminado': { titulo: t[5], cuerpo: ver },
  'receta-terminada': { titulo: t[6], cuerpo: ver },
  doctor: { titulo: t[7], cuerpo: revisar },
  'contenedor-detenido': { titulo: t[8], cuerpo: ver },
  'salud-disco': { titulo: t[9], cuerpo: revisar },
  'version-nueva': { titulo: t[10], cuerpo: actualizar },
  'copia-seguridad': { titulo: t[11], cuerpo: revisar },
});

export const AVISOS_POR_TIPO_NUEVOS: Record<'vi' | 'th' | 'sv' | 'cs' | 'ro' | 'el', PorTipo> = {
  vi: mk(
    'Mở WolfCore Dev để xem chi tiết.',
    'Mở WolfCore Dev để xem xét.',
    'Mở WolfCore Dev để cập nhật.',
    [
      'Một dịch vụ đã dừng',
      'Cổng đang được sử dụng',
      'Một chứng chỉ sắp hết hạn',
      'Một đường hầm đã ngắt',
      'Một tiến trình kết thúc do lỗi',
      'Một tiến trình đã hoàn tất',
      'Một công thức đã hoàn tất',
      'Doctor đã phát hiện vấn đề',
      'Một container đã dừng',
      'Sức khỏe của một ổ đĩa đã xấu đi',
      'Có phiên bản mới',
      'Một bản sao lưu đã thất bại',
    ],
  ),
  th: mk(
    'เปิด WolfCore Dev เพื่อดูรายละเอียด',
    'เปิด WolfCore Dev เพื่อตรวจสอบ',
    'เปิด WolfCore Dev เพื่ออัปเดต',
    [
      'มีบริการหยุดทำงาน',
      'พอร์ตถูกใช้งานอยู่',
      'ใบรับรองใกล้หมดอายุ',
      'อุโมงค์ถูกตัดการเชื่อมต่อ',
      'กระบวนการสิ้นสุดด้วยข้อผิดพลาด',
      'กระบวนการเสร็จสิ้น',
      'สูตรงานเสร็จสิ้น',
      'Doctor พบปัญหา',
      'คอนเทนเนอร์หยุดทำงาน',
      'สุขภาพของดิสก์แย่ลง',
      'มีเวอร์ชันใหม่',
      'การสำรองข้อมูลล้มเหลว',
    ],
  ),
  sv: mk(
    'Öppna WolfCore Dev för detaljer.',
    'Öppna WolfCore Dev för att granska.',
    'Öppna WolfCore Dev för att uppdatera.',
    [
      'En tjänst har stoppats',
      'Porten är upptagen',
      'Ett certifikat går snart ut',
      'En tunnel har gått ner',
      'En process avslutades med fel',
      'En process är klar',
      'Ett recept är klart',
      'Doctor hittade problem',
      'En container har stoppats',
      'En disks hälsa har försämrats',
      'En ny version finns',
      'En säkerhetskopiering misslyckades',
    ],
  ),
  cs: mk(
    'Podrobnosti zobrazíte v aplikaci WolfCore Dev.',
    'Zkontrolujte to v aplikaci WolfCore Dev.',
    'Aktualizujte v aplikaci WolfCore Dev.',
    [
      'Služba se zastavila',
      'Port je obsazený',
      'Certifikátu brzy vyprší platnost',
      'Tunel přestal fungovat',
      'Proces skončil chybou',
      'Proces skončil',
      'Recept skončil',
      'Doctor našel problémy',
      'Kontejner se zastavil',
      'Stav disku se zhoršil',
      'Je dostupná nová verze',
      'Záloha se nezdařila',
    ],
  ),
  ro: mk(
    'Deschideți WolfCore Dev pentru detalii.',
    'Deschideți WolfCore Dev pentru a verifica.',
    'Deschideți WolfCore Dev pentru a actualiza.',
    [
      'Un serviciu s-a oprit',
      'Portul este ocupat',
      'Un certificat expiră în curând',
      'Un tunel s-a întrerupt',
      'Un proces s-a încheiat cu eroare',
      'Un proces s-a încheiat',
      'O rețetă s-a încheiat',
      'Doctor a găsit probleme',
      'Un container s-a oprit',
      'Starea unui disc s-a înrăutățit',
      'Este disponibilă o versiune nouă',
      'O copie de rezervă a eșuat',
    ],
  ),
  el: mk(
    'Ανοίξτε το WolfCore Dev για λεπτομέρειες.',
    'Ανοίξτε το WolfCore Dev για έλεγχο.',
    'Ανοίξτε το WolfCore Dev για ενημέρωση.',
    [
      'Μια υπηρεσία σταμάτησε',
      'Η θύρα χρησιμοποιείται',
      'Ένα πιστοποιητικό λήγει σύντομα',
      'Μια σήραγγα έπεσε',
      'Μια διεργασία τελείωσε με σφάλμα',
      'Μια διεργασία ολοκληρώθηκε',
      'Μια συνταγή ολοκληρώθηκε',
      'Το Doctor βρήκε προβλήματα',
      'Ένα κοντέινερ σταμάτησε',
      'Η υγεία ενός δίσκου επιδεινώθηκε',
      'Υπάρχει νέα έκδοση',
      'Ένα αντίγραφο ασφαλείας απέτυχε',
    ],
  ),
};
