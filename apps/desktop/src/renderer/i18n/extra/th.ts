import type { TextosParciales } from '../es';

/**
 * th: traducción parcial de lo más visible (navegación, acciones, estados, Inicio, apariencia e
 * idioma, Oh My Posh). Sin revisión nativa. Lo que falte sale en inglés (ver `completar` en
 * `i18n/index.ts`).
 */
export const thExtra: TextosParciales = {
  clienteHttpUi: {
    respuesta: 'การตอบกลับ',
  },
  tarjetaProyecto: {
    detalles: 'รายละเอียด',
    compartir: 'แชร์',
  },
  guiaVideo: {
    noDisponible: 'วิดีโอนี้ไม่มีในเวอร์ชันนี้',
  },
  app: {
    lema: 'สภาพแวดล้อมในเครื่องของท่าน พร้อมใช้งาน',
  },
  nav: {
    inicio: 'หน้าแรก',
    proyectos: 'โปรเจกต์',
    agentes: 'เอเจนต์',
    servicios: 'บริการ',
    basesDeDatos: 'ฐานข้อมูล',
    correo: 'อีเมล',
    php: 'PHP',
    ia: 'AI',
    tuneles: 'อุโมงค์',
    contenedores: 'คอนเทนเนอร์',
    herramientas: 'เครื่องมือ',
    doctor: 'Doctor',
    depuracion: 'ดีบัก',
    registros: 'บันทึก',
    ajustes: 'การตั้งค่า',
    contraer: 'ย่อเมนู',
    expandir: 'ขยายเมนู',
  },
  resumenGlobal: {
    servicios: (n: number) => `${n} บริการกำลังทำงาน`,
    tuneles: (n: number) => `${n} อุโมงค์ที่ใช้งานอยู่`,
    cargando: 'กำลังเชื่อมต่อกับแกนหลัก…',
    sinConexion: 'ไม่มีการเชื่อมต่อกับแกนหลัก',
    cortoApagado: 'ปิดทั้งหมด',
    cortoEncendidos: (n: number) => `${n} ทำงานอยู่`,
    cortoCargando: 'กำลังเชื่อมต่อ…',
    cortoSinConexion: 'ออฟไลน์',
    irAServicios: 'เปิดบริการ',
  },
  estado: {
    encendido: 'กำลังทำงาน',
    apagado: 'หยุดแล้ว',
    iniciando: 'กำลังเริ่ม…',
    error: 'ข้อผิดพลาด',
    externo: 'ภายนอก',
    activo: 'ใช้งานอยู่',
    aviso: 'โปรดทราบ',
  },
  acciones: {
    ejemploPrefijo: 'เช่น',
    encender: 'เริ่ม',
    apagar: 'หยุด',
    iniciarTodo: 'เริ่มทั้งหมด',
    detenerTodo: 'หยุดทั้งหมด',
    abrir: 'เปิด',
    copiar: 'คัดลอก',
    copiado: 'คัดลอกไปยังคลิปบอร์ดแล้ว',
    copiarCompleto: 'คัดลอกข้อความทั้งหมด',
    guardar: 'บันทึก',
    cerrar: 'ปิด',
    abrirCarpeta: 'เปิดโฟลเดอร์',
    instalar: 'ติดตั้ง',
    reintentar: 'ลองอีกครั้ง',
    cancelar: 'ยกเลิก',
    borrar: 'ลบ',
    editar: 'แก้ไข',
    duplicar: 'ทำสำเนา',
    renovar: 'ต่ออายุ',
    masAcciones: 'การทำงานเพิ่มเติม',
    actualizar: 'อัปเดต',
    quitar: 'นำออก',
    reinstalar: 'ติดตั้งใหม่',
  },
  inicio: {
    titulo: 'หน้าแรก',
    bienvenida: 'ภาพรวมสภาพแวดล้อมการพัฒนาของท่านในหน้าเดียว',
    tiles: {
      servicios: 'บริการที่กำลังทำงาน',
      serviciosDe: (total: number) => `จาก ${total}`,
      sitios: 'โปรเจกต์',
      tuneles: 'อุโมงค์ที่ใช้งานอยู่',
      hosts: 'hosts ที่รอดำเนินการ',
      hostsOk: 'ทุกอย่างปกติ',
      hostsFaltan: 'ต้องตรวจสอบ',
    },
  },
  navGrupos: {
    trabajo: 'งาน',
    entorno: 'สภาพแวดล้อม',
    utilidades: 'ยูทิลิตี้',
  },
  barra: {
    paleta: 'ค้นหาหรือสั่งงานคำสั่ง',
    tema: 'เปลี่ยนธีม',
    idioma: 'เปลี่ยนภาษา',
  },
  preferencias: {
    titulo: 'รูปลักษณ์และภาษา',
    descripcion: 'การเปลี่ยนแปลงมีผลทันทีและบันทึกไว้ในเครื่องนี้',
    tema: 'ธีม',
    temas: { sistema: 'ตามระบบ', claro: 'สว่าง', oscuro: 'มืด' },
    idioma: 'ภาษา',
    traduccionAutomatica: 'แปลด้วยเครื่อง ผ่านการตรวจทานแล้ว',
  },
  errores: {
    codigos: {
      'herramientas.ohmyposh_no_instalado': 'ยังไม่ได้ติดตั้ง Oh My Posh: โปรดติดตั้งก่อน',
      'herramientas.ohmyposh_alterado':
        'โปรแกรม Oh My Posh เปลี่ยนไปหลังติดตั้ง จึงไม่เขียนลงโปรไฟล์ของท่าน โปรดติดตั้งใหม่',
    },
  },

  herramientas: {
    ohMyPosh: {
      intro:
        'Oh My Posh แสดงพรอมต์สีสันพร้อมข้อมูล Git ใน PowerShell WolfCore Dev ดาวน์โหลดจากรุ่นทางการ (ตรวจสอบค่าแฮชแล้ว) และเขียนเพียงบล็อกที่มีเครื่องหมายหนึ่งบล็อกลงในโปรไฟล์ของท่าน พร้อมตัวอย่างและสำเนาสำรอง',
      programa: 'โปรแกรม',
      instalado: (version: string) => `ติดตั้งแล้ว (เวอร์ชัน ${version})`,
      noInstalado: 'ยังไม่ได้ติดตั้ง',
      alterado: 'ไฟล์เปลี่ยนไปหลังติดตั้ง จึงจะไม่ถูกนำมาใช้ โปรดติดตั้งใหม่',
      instalar: 'ติดตั้ง Oh My Posh',
      instalando: 'กำลังติดตั้ง…',
      perfil: 'โปรไฟล์ PowerShell',
      perfilNoInstalado: 'ยังไม่ได้ติดตั้ง',
      vistaPrevia: 'ตัวอย่างโปรไฟล์',
      sinCambios: 'ไม่มีการเปลี่ยนแปลง: โปรไฟล์เป็นแบบนี้อยู่แล้ว',
      poner: 'เขียนลงโปรไฟล์',
      quitar: 'นำบล็อกออก',
      aplicado: 'อัปเดตโปรไฟล์แล้ว เปิดเทอร์มินัลใหม่เพื่อดูผล',
      copia: (ruta: string) => `สำเนาของโปรไฟล์เดิม: ${ruta}`,
      fuente: 'ฟอนต์ Nerd Font',
      fuenteDetectada: 'เครื่องนี้ติดตั้ง Nerd Font แล้ว',
      fuenteNo: 'ไม่พบ Nerd Font: หากไม่มี ไอคอนของ Oh My Posh จะแสดงเป็นกล่องสี่เหลี่ยม',
      fuenteGuia:
        'WolfCore Dev ไม่ติดตั้งฟอนต์ โปรดติดตั้งสำหรับผู้ใช้ของท่านโดยไม่ต้องใช้สิทธิ์ผู้ดูแล: ดาวน์โหลดฟอนต์ (เช่น Meslo LGM) จาก nerdfonts.com เปิดไฟล์ .ttf แล้วกด “ติดตั้ง” หรือรันคำสั่งด้านล่างใน PowerShell จากนั้นเลือกฟอนต์ในการตั้งค่าเทอร์มินัล',
      nota: 'WolfCore Dev จะไม่รันโปรไฟล์ของท่าน: เพียงเขียนบล็อกระหว่างเครื่องหมายของ WolfCore Dev ส่วนอื่นคงเดิม',
      hayBloque: 'โปรไฟล์นี้มีบล็อกของ WolfCore Dev อยู่แล้ว',
    },
    lista: {
      ohMyPosh: {
        nombre: 'Oh My Posh',
        descripcion: 'พรอมต์ PowerShell พร้อมตัวอย่าง สำเนาสำรอง และบล็อกของตัวเองในโปรไฟล์',
      },
    },
    chmod: {
      archivoPorDefecto: 'ไฟล์',
      setgid: 'setgid: ทำงานด้วยสิทธิ์ของกลุ่ม; ในโฟลเดอร์ สิ่งที่สร้างขึ้นใหม่ภายในจะสืบทอดกลุ่มนั้น',
    },
  },
};
