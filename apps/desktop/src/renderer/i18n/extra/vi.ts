import type { TextosParciales } from '../es';

/**
 * vi: traducción parcial de lo más visible (navegación, acciones, estados, Inicio, apariencia e
 * idioma, Oh My Posh). Sin revisión nativa. Lo que falte sale en inglés (ver `completar` en
 * `i18n/index.ts`).
 */
export const viExtra: TextosParciales = {
  clienteHttpUi: {
    respuesta: 'Phản hồi',
  },
  tarjetaProyecto: {
    detalles: 'Chi tiết',
    compartir: 'Chia sẻ',
  },
  guiaVideo: {
    noDisponible: 'Video này không có trong phiên bản này.',
  },
  app: {
    lema: 'Môi trường cục bộ của quý vị, sẵn sàng làm việc',
  },
  nav: {
    inicio: 'Trang chủ',
    proyectos: 'Dự án',
    agentes: 'Tác nhân',
    servicios: 'Dịch vụ',
    basesDeDatos: 'Cơ sở dữ liệu',
    correo: 'Thư',
    php: 'PHP',
    ia: 'AI',
    tuneles: 'Đường hầm',
    contenedores: 'Container',
    herramientas: 'Công cụ',
    doctor: 'Doctor',
    depuracion: 'Gỡ lỗi',
    registros: 'Nhật ký',
    ajustes: 'Cài đặt',
    contraer: 'Thu gọn menu',
    expandir: 'Mở rộng menu',
  },
  resumenGlobal: {
    servicios: (n: number) => `${n} dịch vụ đang chạy`,
    tuneles: (n: number) => `${n} đường hầm đang hoạt động`,
    cargando: 'Đang kết nối với lõi…',
    sinConexion: 'Không có kết nối với lõi',
    cortoApagado: 'Tất cả tắt',
    cortoEncendidos: (n: number) => `${n} đang chạy`,
    cortoCargando: 'Đang kết nối…',
    cortoSinConexion: 'Ngoại tuyến',
    irAServicios: 'Mở Dịch vụ',
  },
  estado: {
    encendido: 'Đang chạy',
    apagado: 'Đã dừng',
    iniciando: 'Đang khởi động…',
    error: 'Lỗi',
    externo: 'Bên ngoài',
    activo: 'Đang hoạt động',
    aviso: 'Lưu ý',
  },
  acciones: {
    ejemploPrefijo: 'vd.',
    encender: 'Bật',
    apagar: 'Tắt',
    iniciarTodo: 'Bật tất cả',
    detenerTodo: 'Dừng tất cả',
    abrir: 'Mở',
    copiar: 'Sao chép',
    copiado: 'Đã sao chép vào bộ nhớ tạm',
    copiarCompleto: 'Sao chép toàn bộ văn bản',
    guardar: 'Lưu',
    cerrar: 'Đóng',
    abrirCarpeta: 'Mở thư mục',
    instalar: 'Cài đặt',
    reintentar: 'Thử lại',
    cancelar: 'Hủy',
    borrar: 'Xóa',
    editar: 'Sửa',
    duplicar: 'Nhân bản',
    renovar: 'Gia hạn',
    masAcciones: 'Thêm thao tác',
    actualizar: 'Cập nhật',
    quitar: 'Gỡ bỏ',
    reinstalar: 'Cài đặt lại',
  },
  inicio: {
    titulo: 'Trang chủ',
    bienvenida: 'Môi trường phát triển của quý vị trong một cái nhìn.',
    tiles: {
      servicios: 'Dịch vụ đang chạy',
      serviciosDe: (total: number) => `trên ${total}`,
      sitios: 'Dự án',
      tuneles: 'Đường hầm đang hoạt động',
      hosts: 'Hosts đang chờ',
      hostsOk: 'Mọi thứ ổn',
    },
  },
  navGrupos: {
    trabajo: 'Công việc',
    entorno: 'Môi trường',
    utilidades: 'Tiện ích',
  },
  barra: {
    plegarMenu: 'Thu gọn menu',
    desplegarMenu: 'Mở rộng menu',
    paleta: 'Tìm kiếm hoặc chạy lệnh',
    tema: 'Đổi giao diện',
    idioma: 'Đổi ngôn ngữ',
  },
  preferencias: {
    titulo: 'Giao diện và ngôn ngữ',
    descripcion: 'Thay đổi áp dụng ngay và được lưu trên máy này.',
    tema: 'Giao diện',
    temas: { sistema: 'Hệ thống', claro: 'Sáng', oscuro: 'Tối' },
    idioma: 'Ngôn ngữ',
    traduccionParcial: 'Bản dịch một phần',
  },
  errores: {
    codigos: {
      'herramientas.ohmyposh_no_instalado': 'Oh My Posh chưa được cài đặt: vui lòng cài đặt trước.',
      'herramientas.ohmyposh_alterado':
        'Chương trình Oh My Posh đã thay đổi kể từ khi cài đặt nên hồ sơ của quý vị không được ghi. Vui lòng cài đặt lại.',
    },
  },

  herramientas: {
    ohMyPosh: {
      intro:
        'Oh My Posh hiển thị dấu nhắc nhiều màu với thông tin Git trong PowerShell. WolfCore Dev tải về từ bản phát hành chính thức (đã kiểm tra mã băm) và chỉ ghi một khối có đánh dấu vào hồ sơ của quý vị, kèm xem trước và bản sao lưu.',
      programa: 'Chương trình',
      instalado: (version: string) => `Đã cài đặt (phiên bản ${version})`,
      noInstalado: 'Chưa cài đặt',
      alterado: 'Tệp đã thay đổi kể từ khi cài đặt nên sẽ không được dùng. Vui lòng cài đặt lại.',
      instalar: 'Cài đặt Oh My Posh',
      instalando: 'Đang cài đặt…',
      perfil: 'Hồ sơ PowerShell',
      perfilNoInstalado: 'chưa cài đặt',
      vistaPrevia: 'Xem trước hồ sơ',
      sinCambios: 'Không thay đổi: hồ sơ đã như vậy.',
      poner: 'Ghi vào hồ sơ',
      quitar: 'Gỡ khối',
      aplicado: 'Đã cập nhật hồ sơ. Hãy mở một terminal mới để xem.',
      copia: (ruta: string) => `Bản sao hồ sơ trước đó: ${ruta}`,
      fuente: 'Phông Nerd Font',
      fuenteDetectada: 'Máy này đã cài một Nerd Font.',
      fuenteNo:
        'Không phát hiện Nerd Font: nếu thiếu, biểu tượng của Oh My Posh sẽ hiện thành ô vuông.',
      fuenteGuia:
        'WolfCore Dev không cài phông chữ. Hãy cài một phông cho người dùng của quý vị, không cần quyền quản trị: tải một phông (ví dụ Meslo LGM) từ nerdfonts.com, mở tệp .ttf rồi bấm “Cài đặt”, hoặc chạy lệnh bên dưới trong PowerShell. Sau đó chọn phông trong cài đặt terminal.',
      nota: 'WolfCore Dev không bao giờ chạy hồ sơ của quý vị: chỉ ghi khối giữa các dấu của WolfCore Dev, phần còn lại giữ nguyên.',
      hayBloque: 'Hồ sơ này đã có khối của WolfCore Dev.',
    },
    lista: {
      ohMyPosh: {
        nombre: 'Oh My Posh',
        descripcion: 'Dấu nhắc PowerShell với xem trước, sao lưu và khối riêng trong hồ sơ.',
      },
    },
    chmod: {
      archivoPorDefecto: 'tệp',
      setgid:
        'setgid: chạy với quyền của nhóm; trên thư mục, mọi thứ tạo mới bên trong sẽ kế thừa nhóm',
    },
  },
};
