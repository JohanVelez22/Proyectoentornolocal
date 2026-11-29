import type { TextosParciales } from '../es';

/**
 * vi: traducción parcial de lo más visible (navegación, acciones, estados, Inicio, apariencia e
 * idioma, Oh My Posh). Sin revisión nativa. Lo que falte sale en inglés (ver `completar` en
 * `i18n/index.ts`).
 */
export const viExtra: TextosParciales = {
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
      hostsFaltan: 'Cần chú ý',
    },
  },
  navGrupos: {
    trabajo: 'Công việc',
    entorno: 'Môi trường',
    utilidades: 'Tiện ích',
  },
  barra: {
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
    traduccionAutomatica: 'Dịch máy, đã được rà soát',
  },
  herramientas: {
    chmod: {
      archivoPorDefecto: 'tệp',
      setgid:
        'setgid: chạy với quyền của nhóm; trên thư mục, mọi thứ tạo mới bên trong sẽ kế thừa nhóm',
    },
  },
};
