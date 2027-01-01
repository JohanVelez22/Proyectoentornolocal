import type { TextosParciales } from '../es';
import { githubKo } from '../github/ko';
import { terminalRemotaKo } from '../terminalRemota/ko';
import { agendaKo } from '../agenda/ko';
import { editoresKo } from '../editores/ko';
import { piezasTerminalKo } from '../piezasTerminal/ko';
import { instalacionesKo } from '../instalaciones/ko';
import { exportarProyectoKo } from '../exportarProyecto/ko';
import { topologiaKo } from '../topologia/ko';
import { q10Ko } from '../q10/ko';
import { q8Ko } from '../q8/ko';
import { q11Ko } from '../q11/ko';
import { qa022Ko } from '../qa022/ko';
import { r11Ko } from '../r11/ko';
import { textosP8 } from '../p8';
import { r17Ko } from '../r17';
import { r18Ko } from '../r18';
import { r19Ko } from '../r19';
import { trasladoKo } from '../traslado/ko';
import { p10Ko } from '../p10/ko';
import { p4vozKo } from '../p4voz/ko';
import { p4Ko } from '../p4/ko';
import { p5Ko } from '../p5/ko';
import { p11aKo } from '../p11a/ko';
import { p11dKo } from '../p11d/ko';
import { r20Ko } from '../r20/ko';
import { r21Ko } from '../r21/ko';
import { p11cKo } from '../p11c/ko';
import { p2Ko } from '../p2/ko';
import { p3Ko } from '../p3/ko';
import { p6Ko } from '../p6/ko';
import { p7Ko } from '../p7/ko';
import { p11bKo } from '../p11b/ko';
import { p11eKo } from '../p11e/ko';
import { reporteKo } from '../reporte/ko';
import { q5bKo } from '../q5b/ko';
import { telegramPantallaKo } from '../telegramPantalla/ko';
import { p12Ko } from '../p12/ko';

/**
 * Claves añadidas después de la traducción inicial (D47 en adelante), en este idioma. Se fusionan
 * sobre el diccionario principal al cargar (ver `i18n/index.ts`); lo que falte sale en inglés.
 * Las claves pendientes las lista `node scripts/i18n-faltantes.mjs`.
 */
const p8Ko = textosP8('ko');

export const koExtra: TextosParciales = {
  clienteHttpUi: {
    regionIdioma: '국가별 언어(Accept-Language)',
    regionPlaceholder: '국가 선택…',
    respuesta: '응답',
  },
  tarjetaProyecto: {
    detalles: '세부 정보',
    compartir: '공유',
  },
  guiaVideo: {
    noDisponible: '이 버전에서는 이 동영상을 사용할 수 없습니다.',
  },
  tareas: {
    repoEjecutaResumen: '저장소에 있는 것은 그대로 실행됩니다',
  },
  app: { lema: '로컬 환경을 바로 사용할 수 있도록' },
  resumenGlobal: {
    cortoApagado: '모두 꺼짐',
    cortoEncendidos: (n) => `${n}개 실행 중`,
    cortoErrores: (n) => `${n}개 오류`,
    cortoCargando: '연결 중…',
    cortoSinConexion: '오프라인',
    irAServicios: '서비스 열기',
    /** Texto largo de la pastilla (D54c): con un solo error nombra el servicio. */
    errorServicio: (nombre: string) => `${nombre}: 오류`,
    variosErrores: (n: number) => `${n}개 서비스에서 오류`,
    irAlServicio: '서비스로 이동',
    problemasInicio: (n: number) => `홈에 문제 ${n}건`,
  },
  acciones: {
    aumentar: '늘리기',
    disminuir: '줄이기',
    irA: (destino: string) => `${destino}(으)로 이동`,
    elegirOpcion: '선택해 주세요',
    ejemploPrefijo: '예:',
    copiarCompleto: '전체 텍스트 복사',
  },
  errores: {
    uacHuerfano: 'Windows 권한 창이 나타나면 취소하셔도 됩니다. 더 이상 아무 작업도 하지 않습니다.',
    codigos: {
      'acme.fallo': 'Let’s Encrypt 요청을 완료할 수 없습니다.',
      'acme.dns_sin_verificar':
        'Let’s Encrypt가 아직 「_acme-challenge」 TXT 레코드를 확인하지 못했습니다. 도메인의 DNS에 만들었는지 확인하고 몇 분 후에 다시 시도하세요.',
      'acme.pedido_caducado': 'Let’s Encrypt 요청이 만료되었습니다. 다시 시작하세요.',
      ...terminalRemotaKo.codigos,
      ...agendaKo.codigos,
      ...p7Ko.codigos,
      ...editoresKo.codigos,
      ...githubKo.codigos,
      ...p11dKo.codigos,
      ...r20Ko.codigos,
      ...r21Ko.codigos,
      ...piezasTerminalKo.codigos,
      ...instalacionesKo.codigos,
      ...exportarProyectoKo.codigos,
      ...p11cKo.codigos,
      'contenedores.compose_proyecto_ajeno':
        '이 Compose 프로젝트와 이름이 같은 컨테이너가 다른 폴더에서 시작되어 있습니다. 프로젝트가 섞이지 않도록 아무것도 변경하지 않습니다.',
      'contenedores.compose_proveedor':
        '이 Compose 파일은 provider를 선언합니다. Compose가 프로젝트 폴더의 프로그램을 이 컴퓨터에서 실행하게 되므로 시작하거나 중지하지 않습니다.',
      'contenedores.no_detenido': '중지된 컨테이너만 삭제할 수 있습니다. 먼저 중지하세요.',
      'contenedores.imagen_en_uso': '컨테이너가 이 이미지를 사용 중이므로 삭제할 수 없습니다.',
      'contenedores.sin_archivo_compose':
        '이 프로젝트 폴더에 compose.yaml 또는 docker-compose.yml 파일이 없습니다.',
      'contenedores.sin_compose':
        '{motor}에서 Compose를 사용할 수 없습니다. 엔진의 Compose 플러그인을 설치하세요(Docker Desktop에는 이미 포함되어 있습니다).',
      'ia.uso_destino_existe':
        '같은 이름의 파일이 이미 있습니다(.csv를 붙였습니다). 덮어쓰지 않도록 다른 이름을 선택하세요.',
      'ia.uso_no_guardado':
        'AI 사용 기록을 저장하지 못했습니다. 디스크 공간과 데이터 폴더 권한을 확인하세요.',
      'ia.uso_sin_confirmar': 'AI 사용 기록을 삭제하기 전에 확인하세요. 되돌릴 수 없습니다.',
      'herramientas.juego_invalido': '스니펫 데이터가 올바르지 않습니다: {campo}.',
      'herramientas.juego_sin_runtime':
        '{lenguaje}이(가) 설치되어 있지 않습니다. 버전에서 설치하세요.',
      'herramientas.juego_ocupado': '이미 실행 중인 스니펫이 있습니다.',
      'herramientas.juego_no_lanza':
        '인터프리터를 시작할 수 없습니다. 해당 버전이 아직 설치되어 있는지 확인하세요.',
      'herramientas.voz_ruta_voz':
        '음성이 설치된 폴더 경로에 음성 프로그램이 지원하지 않는 문자(예: 다른 문자 체계의 글자)가 있습니다. 앱 데이터 폴더를 해당 문자가 없는 경로로 옮기세요.',
      'herramientas.transcripcion_ruta_modelo':
        '모델이 설치된 폴더 경로에 받아쓰기 프로그램이 지원하지 않는 문자(예: 다른 문자 체계의 글자)가 있습니다. 앱 데이터 폴더를 해당 문자가 없는 경로로 옮기세요.',
      'herramientas.motor_sin_confirmar': '설치하기 전에 다운로드를 확인해야 합니다.',
      'herramientas.motor_desconocido': '해당 패키지가 카탈로그에 없거나 설치되어 있지 않습니다.',
      'herramientas.motor_ocupado': '이미 설치가 진행 중입니다. 끝날 때까지 기다리세요.',
      'herramientas.salida_invalida': '해당 파일 형식으로는 저장할 수 없습니다.',
      'herramientas.ocr_fallo': '이미지의 텍스트를 읽지 못했습니다.',
      'herramientas.ocr_ocupada': '이미 읽기가 진행 중입니다. 끝날 때까지 기다리세요.',
      'herramientas.ocr_sin_motor': '이 창에서는 이미지 읽기를 사용할 수 없습니다.',
      'herramientas.ocr_imagen_grande':
        '이미지가 너무 커서 읽을 수 없습니다({ancho}×{alto}px, 최대 {maximo}).',
      'herramientas.ocr_idioma': '설치된 언어 중 1~3개를 선택하세요.',
      'herramientas.ocr_idioma_no_instalado':
        '"{idioma}" 언어가 설치되어 있지 않습니다. 읽기 전에 설치하세요.',
      'herramientas.ocr_plazo': '읽는 데 {segundos}초가 넘게 걸려 취소되었습니다.',
      'herramientas.ocr_cancelada': '읽기가 취소되었습니다.',
      'herramientas.ocr_opciones': '읽기 옵션이 올바르지 않습니다.',
      'herramientas.voz_fallo': '텍스트를 음성으로 변환하지 못했습니다.',
      'herramientas.voz_ocupada': '이미 변환이 진행 중입니다. 끝날 때까지 기다리세요.',
      'herramientas.voz_sin_motor': '음성 프로그램이 설치되어 있지 않습니다.',
      'herramientas.voz_no_instalada': '해당 음성이 설치되어 있지 않습니다.',
      'herramientas.voz_texto_vacio': '듣고 싶은 텍스트를 입력하세요.',
      'herramientas.voz_texto_largo':
        '텍스트가 너무 길어 한 번에 변환할 수 없습니다(최대 {maximo}자).',
      'herramientas.voz_plazo': '변환에 {segundos}초가 넘게 걸려 취소되었습니다.',
      'herramientas.voz_cancelada': '변환이 취소되었습니다.',
      'herramientas.transcripcion_fallo': '오디오를 받아쓰지 못했습니다.',
      'herramientas.transcripcion_ocupada':
        '이미 받아쓰기가 진행 중입니다. 끝날 때까지 기다리세요.',
      'herramientas.transcripcion_sin_motor': '받아쓰기 프로그램이 설치되어 있지 않습니다.',
      'herramientas.transcripcion_sin_modelo': '선택한 모델이 설치되어 있지 않습니다.',
      'herramientas.transcripcion_formato':
        '이 오디오 형식은 받아쓸 수 없습니다. 지원 형식: {formatos}.',
      'herramientas.transcripcion_archivo': '해당 오디오를 읽지 못했습니다.',
      'herramientas.transcripcion_grande': '오디오가 너무 길거나 큽니다(최대 {maximo}).',
      'herramientas.transcripcion_vacia': '오디오가 비어 있거나 음성이 없습니다.',
      'herramientas.transcripcion_plazo': '받아쓰기에 {segundos}초가 넘게 걸려 취소되었습니다.',
      'herramientas.transcripcion_cancelada': '받아쓰기가 취소되었습니다.',
      'grabacion.config_invalida': '녹화 설정이 올바르지 않습니다.',
      'grabacion.sin_confirmar': '녹화할 내용을 먼저 확인해야 합니다.',
      'grabacion.ocupada': '이미 녹화가 진행 중입니다.',
      'grabacion.fuente_invalida':
        '해당 화면 또는 창을 더 이상 사용할 수 없습니다. 목록을 새로 고치세요.',
      'grabacion.area_invalida': '선택한 영역이 올바르지 않습니다. 다시 선택하세요.',
      'grabacion.no_disponible': '이 컴퓨터에서는 화면을 녹화할 수 없습니다.',
      'grabacion.permiso_denegado':
        '시스템에서 화면 녹화를 허용하지 않습니다. 시스템 설정에서 권한을 허용하세요.',
      'grabacion.sin_grabacion': '저장할 녹화가 없습니다.',
      'grabacion.trozo_invalido': '녹화기가 잘못된 데이터를 보내 중지되었습니다.',
      'grabacion.escritura_fallo': '녹화를 디스크에 쓸 수 없습니다. 남은 공간을 확인하세요.',
      'grabacion.destino_invalido': '해당 위치에는 저장할 수 없습니다.',
      'grabacion.destino_existe': '같은 이름의 파일이 이미 있어 덮어쓰지 않습니다.',
      'herramientas.wsl_faltan_requisitos':
        '배포판에 필요한 프로그램({faltan})이 없습니다. 안내의 명령으로 설치한 뒤(Linux 비밀번호를 요청합니다) 다시 시도하세요.',
      'herramientas.wsl_instalacion_fallo':
        '공식 설치 프로그램이 제대로 끝나지 않았습니다(코드 {codigo}). 사용자 파일은 변경되지 않았습니다. 인터넷 연결을 확인하고 다시 시도하세요.',
      'herramientas.config_sin_confirmar':
        '계속하기 전에 변경을 확인하세요. 아무것도 기록되지 않았습니다.',
      'herramientas.tema_invalido':
        'Oh My Posh 테마가 올바르지 않거나 다운로드한 뒤 변경되었습니다. 테마를 다시 내려받으세요.',
      'herramientas.path_respaldo_distinto':
        '백업이 표시된 후 변경되어 적용되지 않았습니다. 다시 열어 확인하세요.',
      'herramientas.path_respaldo_ajeno':
        '이 백업은 이번 세션의 것이 아니므로 한 번의 클릭으로 적용되지 않습니다. 제안으로 열고 일반 절차로 저장하세요.',
      'herramientas.path_invalido':
        'PATH의 {entrada}번째 항목이 올바르지 않습니다({razon}). 아무것도 저장하지 않았습니다.',
      'herramientas.path_largo':
        '결과 PATH가 {longitud}자이며 허용 최대치는 {maximo}자입니다. 항목을 줄이고 다시 시도하세요.',
      'herramientas.path_cambiado':
        '편집하는 동안 PATH가 바뀌었습니다(다른 프로그램이 수정). 다시 불러와 변경을 반복하세요.',
      'herramientas.path_sin_confirmar': 'PATH를 변경하기 위한 확인이 없습니다.',
      'herramientas.path_sin_respaldo':
        '복원할 백업이 없거나 사전 백업을 저장하지 못했습니다. 아무것도 변경하지 않았습니다.',
      'herramientas.path_cancelado':
        '관리자 권한 요청이 취소되었습니다. 시스템 PATH는 바뀌지 않았습니다.',
      'herramientas.path_no_guardado': 'PATH를 저장하지 못했습니다({motivo}).',
      'herramientas.descomprimir_invalido': '파일이 손상되었거나 올바른 압축 파일이 아닙니다.',
      'herramientas.descomprimir_necesita_7zip':
        '이 형식(단독 .gz, .bz2, .xz, .cab, .iso 등)은 여기서 열 수 없습니다. ZIP, 7z, RAR, tar.gz, tar.bz2, tar.xz는 열 수 있습니다.',
      'herramientas.descomprimir_formato':
        '이 Windows는 {formato} 파일을 안전하게 열 수 없습니다. “tar” 프로그램이 지원하지 않거나 내용을 읽을 수 없었습니다. 다른 형식을 시도하거나 Windows를 업데이트하세요.',
      'herramientas.descomprimir_sin_confirmar': '압축을 풀기 위한 확인이 없습니다.',
      'herramientas.descomprimir_peligroso':
        '압축 파일에 위험한 경로가 있거나 변조되었습니다. 아무것도 풀지 않았습니다({nombre}).',
      'herramientas.descomprimir_cifrado': '압축 파일이 암호로 보호되어 이 도구로 열 수 없습니다.',
      'herramientas.descomprimir_metodo':
        '압축 파일이 이 도구가 지원하지 않는 압축 방식을 사용합니다.',
      'herramientas.descomprimir_demasiado':
        '압축 파일이 안전 한도({limite}, 최대 {maximo})를 넘습니다. 파일을 신뢰한다면 고급에서 올릴 수 있습니다.',
      'herramientas.descomprimir_pisa':
        '이미 있어 덮어쓰게 될 파일이 있습니다({cantidad}): {lista}. 덮어쓰기 확인이 없습니다.',
      'herramientas.descomprimir_conflicto':
        '폴더가 들어갈 자리에 파일이 있습니다(또는 반대): {nombre}.',
      'herramientas.descomprimir_destino': '대상 폴더가 올바르지 않습니다(파일입니다).',
      'herramientas.descomprimir_ocupado': '이미 압축 풀기가 진행 중입니다.',
      ...p11aKo.errores,
      ...p11eKo.errores,
      'chat.argumento_invalido': '잘못된 인수: {campo}.',
      'chat.no_existe': '해당 대화는 더 이상 존재하지 않습니다.',
      'chat.no_guardado':
        '채팅 기록을 저장할 수 없습니다. 디스크 공간과 데이터 폴더의 권한을 확인하십시오.',
      'chat.mensaje_vacio': '메시지를 입력하거나 이미지를 첨부하십시오.',
      'chat.mensaje_largo': '메시지가 너무 깁니다(최대 {maximo}자).',
      'chat.datos_sensibles':
        '메시지에 키나 비밀 정보가 포함된 것 같습니다({cantidad}건). 보내기 전에 제거할지 선택하십시오.',
      'chat.nube_sin_aceptar': '보내기 전에 다음 클라우드 안내에 동의하십시오: {proveedores}.',
      'chat.sin_modelo':
        '사용할 수 있는 로컬 모델이 없습니다. AI › 로컬에서 설치하거나 클라우드 제공업체를 선택하십시오.',
      'chat.sin_vision':
        '이 모델은 이미지를 지원하지 않습니다. 비전을 지원하는 모델을 선택하거나 이미지를 제거하십시오.',
      'chat.imagen_invalida':
        '이미지가 올바르지 않습니다. 5MB 이하의 PNG, JPEG 또는 WebP를 사용하십시오.',
      'chat.imagen_grande': '이미지의 픽셀이 너무 많습니다(최대 {megapixeles}메가픽셀).',
      'chat.demasiadas_imagenes': '메시지 하나에 이미지를 최대 {maximo}개까지 첨부할 수 있습니다.',
      'chat.reservado':
        '프로젝트를 보호하기 위해 그 정보는 알려 드릴 수 없습니다. WolfCore Dev의 사용법은 얼마든지 설명해 드리겠습니다.',
      'chat.nombre_archivo':
        '이 컴퓨터에서 사용할 수 없는 파일 이름이 있습니다. 모델에 더 간단한 이름을 요청하세요.',
      'chat.fuera_de_normas':
        '이 질문은 채팅 규칙에서 벗어납니다. WolfCore Dev 도움말은 Zen-Pas에게 물어보십시오.',
      'chat.ocupado': '이 대화는 이미 응답을 기다리고 있습니다.',
      'chat.demasiadas': '진행 중인 응답이 너무 많습니다. 기다리거나 하나를 중지하십시오.',
      'chat.sin_respuesta':
        '모델이 응답을 반환하지 않았습니다. 다시 시도하거나 다른 모델을 선택하십시오.',
      'chat.combo_sin_opciones':
        '현재 콤보에서 사용할 수 있는 제공업체가 없습니다(키 또는 모델이 없음).',
      'voz.sin_via': '받아쓰기가 꺼져 있습니다. AI › 음성에서 켜십시오.',
      'voz.audio_invalido': '녹음한 오디오가 올바르지 않습니다. 다시 시도하십시오.',
      'voz.audio_largo': '오디오가 {segundos}초보다 깁니다.',
      'voz.sin_texto': '오디오에서 아무것도 알아듣지 못했습니다.',
      'voz.formato_local':
        '로컬 변환은 이 오디오 형식을 지원하지 않습니다. AI › 음성에서 공급자를 선택하십시오.',
      'voz.nube_sin_aceptar':
        '오디오가 이 컴퓨터 밖으로 전송된다는 것을 AI › 음성에서 수락하십시오.',
      'voz.nube_sin_confirmar':
        '저장하기 전에 오디오가 컴퓨터 밖으로 전송된다는 데 동의해 주십시오.',
      'voz.sin_modelo': 'AI › 음성에 변환 모델을 입력하십시오.',
      'voz.proveedor_sin_audio': '이 공급자는 오디오 변환을 제공하지 않습니다.',
      'voz.argumento_invalido': '음성 설정 값이 올바르지 않습니다: {campo}.',
      'voz.ocupado': '다른 받아쓰기를 변환하는 중입니다. 끝날 때까지 기다려 주십시오.',
      'voz.proveedor_sin_voz': '해당 공급자는 음성(텍스트 음성 변환)을 제공하지 않습니다.',
      'voz.texto_invalido': '소리 내어 읽을 텍스트가 올바르지 않습니다.',
      'voz.lectura_sin_proveedor': 'AI › 음성에서 선택된 공급자 음성이 없습니다.',
      'voz.lectura_nube_sin_aceptar': 'AI › 음성에서 텍스트가 컴퓨터를 떠난다는 데 동의하세요.',
      'voz.lectura_nube_sin_confirmar': '먼저 안내에 동의하세요. 읽는 텍스트가 컴퓨터를 떠납니다.',
      'telegram.archivo_grande': 'Telegram 파일이 너무 큽니다.',
      'telegram.pin_formato': 'PIN은 6~12자리 숫자여야 합니다.',
      'telegram.pin_incorrecto': 'PIN이 맞지 않습니다. 잠금까지 {restantes}번 남았습니다.',
      'telegram.pin_bloqueado':
        'PIN 오류로 원격 작업이 잠겼습니다. {minutos}분 후 다시 시도하거나 PIN을 재설정하세요.',
      'telegram.pin_existe': '이미 PIN이 있습니다. 바꾸려면 현재 PIN으로 “PIN 변경”을 사용하세요.',
      'telegram.sin_pin': '먼저 보안(PIN)에서 PIN을 만드세요.',
      'telegram.codigo_incorrecto': '코드가 맞지 않습니다. {restantes}번 남았습니다.',
      'telegram.codigo_caducado':
        '코드가 만료되었거나 이미 사용되었거나 시도 횟수를 다 썼습니다. 새 코드를 요청하세요.',
      'telegram.codigo_limite':
        '지난 1시간 동안 이미 코드를 3개 요청했습니다. {minutos}분 기다리세요.',
      'telegram.codigo_requerido': '복구 이메일로 보낸 코드를 입력하세요.',
      'telegram.sin_correo': '연결된 복구 이메일이 없습니다.',
      'telegram.correo_envio': '이메일을 보내지 못했습니다. 메일에서 제공자를 확인하세요.',
      'telegram.seguridad_no_guardada':
        '시도를 디스크에 저장하지 못했습니다: 안전을 위해 PIN을 확인하지 않았습니다. 데이터 폴더의 공간과 권한을 확인하세요.',
      'telegram.autorizacion_requerida':
        '복구 이메일을 바꾸거나 제거하려면 현재 PIN이나 그 이메일로 보낸 코드를 입력하세요.',
      'chat.sin_confirmar': '계속하기 전에 대화 상자에서 작업을 확인해 주십시오.',
      'chat.documento_tipo':
        '이 형식의 파일은 첨부할 수 없습니다. PDF, DOCX, XLSX, 텍스트 또는 코드를 사용하세요.',
      'chat.documento_grande': '문서가 너무 큽니다(최대 {maximo}).',
      'chat.documento_invalido': '문서가 손상되었거나 이름에 표시된 형식이 아닙니다.',
      'chat.documento_peligroso':
        '문서가 변조된 것으로 보여(ZIP 폭탄 또는 허용되지 않는 내용) 열지 않았습니다.',
      'chat.documento_cifrado': 'PDF가 암호로 보호되어 있습니다. 보호를 해제한 뒤 다시 첨부하세요.',
      'chat.documento_complejo':
        '문서가 너무 크거나 복잡해서 읽을 수 없습니다. 일부만으로 시도해 보세요.',
      'chat.documento_vacio':
        '문서에 읽을 수 있는 텍스트가 없습니다. 스캔본이라면 도구의 «이미지를 텍스트로»를 사용하세요.',
      'chat.documento_ocupado': '다른 문서를 읽거나 변환하는 중입니다. 잠시 기다려 주세요.',
      'chat.documento_caducado':
        '문서가 더 이상 준비되어 있지 않습니다. 제거한 뒤 다시 첨부하세요.',
      'chat.demasiados_documentos': '문서가 너무 많습니다. 메시지당 최대 {maximo}개입니다.',
      'chat.documentos_sin_confirmar':
        '문서 내용이 {proveedores}(으)로 전송된다는 것을 먼저 확인하세요.',
      'telegram.token_invalido':
        '이 텍스트는 Telegram 토큰처럼 보이지 않습니다. 123456789:AAH… 형태여야 합니다(@BotFather가 제공).',
      'telegram.token_rechazado':
        'Telegram이 이 토큰을 받아들이지 않습니다. 전체를 복사했는지 확인하거나 @BotFather에게 새 토큰을 요청하십시오.',
      'telegram.sin_chat': '먼저 채팅을 연결하세요: 봇에게 /start를 보내고 여기서 승인하세요.',
      'telegram.sin_token': '먼저 봇 토큰을 저장하십시오.',
      'telegram.sin_red': 'Telegram에 연결할 수 없습니다. 인터넷 연결을 확인하십시오.',
      'telegram.plazo': 'Telegram이 제때 응답하지 않았습니다. 다시 시도하십시오.',
      'telegram.respuesta_rara': 'Telegram이 예상치 못한 응답을 보냈습니다(코드 {estado}).',
      'telegram.limite': 'Telegram이 계속하기 전에 {segundos}초 기다리라고 요청합니다.',
      'telegram.conflicto':
        '다른 프로그램이 이 봇의 메시지를 읽고 있습니다(또는 웹훅이 활성화되어 있습니다). WolfCore Dev 전용 봇을 사용하십시오.',
      'telegram.sin_confirmar': '계속하기 전에 대화 상자에서 작업을 확인해 주십시오.',
      'telegram.chat_no_pendiente':
        '해당 채팅은 더 이상 대기 목록에 없습니다. 봇에게 /start를 다시 보내도록 요청하십시오.',
      'telegram.ya_vinculado':
        '이미 연결된 채팅이 있습니다. 다른 채팅을 승인하기 전에 연결을 해제하십시오.',
      'telegram.argumento_invalido': '잘못된 인수: {campo}.',
      'wsl.sin_confirmar': '계속하기 전에 대화 상자에서 작업을 확인해 주십시오.',
      'wsl.virtualizacion_apagada':
        '이 컴퓨터의 펌웨어(BIOS/UEFI)에서 가상화가 꺼져 있습니다. 그곳에서 켠 뒤 다시 시도해 주십시오.',
      'wsl.ocupado': 'WSL 설치가 이미 진행 중입니다.',
      'wsl.reinicio_fallo':
        '다시 시작을 예약하거나 취소하지 못했습니다. 예약된 것이 없었다면 취소할 것도 없습니다.',
      'edicion.sin_confirmar': '계속하기 전에 대화 상자에서 작업을 확인해 주십시오.',
      'edicion.sin_entender':
        'Windows가 정품 인증되지 않은 상태로 남는다는 점을 확인하는 확인란을 선택해 주십시오.',
      'edicion.no_es_home':
        '이 Windows는 더 이상 Home 에디션으로 표시되지 않아 아무것도 변경하지 않았습니다.',
      'edicion.no_leida': 'Windows 에디션을 읽지 못해 아무것도 변경하지 않았습니다.',
      'edicion.ocupado': '에디션 관련 작업이 이미 진행 중입니다.',
      'red.red_cambio': '검색 중에 네트워크가 바뀌어 중단되었습니다. 다시 검색해 주세요.',
      'proyectos.paso_generar_no_omitible':
        '공식 명령으로 프로젝트를 만드는 단계는 건너뛸 수 없습니다.',
      'proyectos.sin_venv': '.venv 가상 환경이 없습니다. 먼저 “가상 환경 만들기”를 실행하세요.',
      'ia.reglas_bloque_alterado':
        'WolfCore Dev 블록(표시 사이)은 여기서 바꾸거나 지우거나 추가할 수 없습니다. 그 바깥만 편집하세요.',
      'ia.reglas_secreto':
        '새 텍스트에 키나 비밀이 들어 있는 것 같습니다. 저장하지 않습니다. 이런 파일은 보통 저장소에 올라갑니다.',
      'ia.plantillas_grande':
        '파일이 {maximo}KB보다 큽니다. 템플릿 파일로 보이지 않아 아무것도 가져오지 않았습니다.',
      'ia.plantillas_clave':
        '파일에 키 필드("{campo}")가 있습니다. 보안을 위해 아무것도 가져오지 않았습니다. 템플릿에는 키가 들어가지 않습니다.',
      'ia.plantillas_url':
        '"{nombre}"의 주소가 안전한 http(s)가 아니거나 해당 유형의 공식 주소가 아닙니다. 아무것도 가져오지 않았습니다.',
      'ia.plantillas_nombre_repetido':
        '이름 "{nombre}"이(가) 두 번 나옵니다. 가져오려면 이름을 바꾸세요.',
      'ia.plantillas_nombre_existe':
        '"{nombre}" 이름의 제공자가 이미 있습니다. 가져오려면 다른 이름을 지정하세요.',
      'ia.plantillas_invalidas':
        '템플릿 파일이 올바르지 않거나 있어서는 안 될 내용(키, 안전하지 않은 주소, 불필요한 필드)이 있습니다. 아무것도 가져오지 않았습니다.',
      'ia.plantillas_sin_confirmar': '제공업체 템플릿을 가져올지 확인하세요.',
      'conversor.rango_invalido':
        '입력한 페이지가 올바르지 않습니다. 문서 안의 번호를 1-3, 5처럼 입력하세요.',
      'conversor.pocos_pdf': '합치려면 PDF가 2~50개 필요합니다.',
      'herramientas.fuente_no_es_tuya':
        '이 글꼴은 사용자용으로 설치되어 있지 않습니다. 사용자 글꼴만 제거할 수 있습니다.',
      'plantillas.sin_archivos':
        '저장할 파일이 없습니다. 모두 제외되었습니다(예: .env, vendor, node_modules).',
      'herramientas.politica_directiva':
        '조직 정책이 PowerShell 실행 정책을 지정하므로 여기서는 변경할 수 없습니다.',
      'herramientas.fuente_fallo':
        '글꼴을 설치하지 못했습니다. 인터넷 연결을 확인하고 다시 시도하세요.',
      'doctor.puerto_huerfano':
        '{servicio}의 포트 {puerto}을(를) 남아 있는 WolfCore Dev 프로세스({proceso})가 사용 중입니다.',
      'doctor.puerto_mismo':
        '{servicio}이(가) 이미 WolfCore Dev 밖에서 실행 중입니다({programa}). 그대로 사용하거나 닫아서 WolfCore Dev가 관리하도록 하실 수 있습니다.',
      'respaldo_nube.carpeta_invalida':
        '이 폴더는 사용할 수 없습니다. 존재하는 일반 폴더를 선택하십시오(링크, 드라이브 루트, WolfCore Dev 데이터 폴더는 안 됩니다).',
      'respaldo_nube.no_escribe':
        '선택한 폴더에 쓸 수 없습니다. 폴더가 존재하는지, 쓰기 권한이 있는지 확인하십시오.',
      'respaldo_nube.verificacion':
        '백업이 확인에 실패하여 저장되지 않았습니다. 이전 복사본은 삭제되지 않았습니다.',
      'respaldo_nube.archivo_invalido': '이 파일은 WolfCore Dev 백업이 아닙니다.',
      'copias.sin_destino': '백업을 저장할 위치를 선택하세요.',
      'copias.en_curso': '이미 백업이 진행 중입니다. 끝날 때까지 기다리세요.',
      'copias.fallo': '백업을 만들 수 없었습니다.',
      'copias.nada_que_copiar': '선택한 내용으로는 백업할 것이 없습니다.',
      'copias.nada_que_restaurar': '복원할 항목을 선택하세요.',
      'copias.proyecto_sin_carpeta': '프로젝트 폴더가 없습니다.',
      'copias.demasiado_grande': '백업이 너무 큽니다(최대 {maximo} GB).',
      'copias.no_escribe':
        '백업 폴더에 쓸 수 없습니다. 폴더가 있는지, 쓰기 권한이 있는지 확인하세요.',
      'copias.verificacion': '백업이 확인을 통과하지 못해 저장되지 않았습니다.',
      'copias.no_encontrada': '그 백업은 더 이상 저장 위치에 없습니다.',
      'copias.copia_danada': '백업이 손상되었거나 변경되었습니다. 아무것도 복원하지 않았습니다.',
      'copias.contrasena_requerida': '백업 비밀번호를 입력하세요.',
      'copias.contrasena_incorrecta': '비밀번호가 올바르지 않습니다. 아무것도 복원하지 않았습니다.',
      'copias.contrasena_debil': '비밀번호는 {minimo}자 이상이어야 합니다.',
      'copias.clave_ilegible': '저장된 백업 키를 읽을 수 없습니다. 다시 입력하세요.',
      'copias.sin_cifrado_sistema':
        '이 컴퓨터는 암호화된 키를 저장할 수 없습니다(시스템 암호화를 사용할 수 없음).',
      'copias.confirmacion': '계속하려면 복원을 확인하세요.',
      'copias.no_preparada': '복원하려면 백업을 다시 여세요.',
      'copias.sin_carpeta': '복원할 폴더를 선택하세요.',
      'copias.destino_existe':
        '대상에 같은 이름의 폴더나 파일이 이미 있습니다. 아무것도 쓰지 않았습니다.',
      'copias.instancia_apagada':
        '데이터베이스를 사용하려면 WolfCore Dev 인스턴스 {instancia}를 시작하세요.',
      'copias.instancia_incompatible': '데이터베이스의 엔진이 인스턴스 {instancia}와 다릅니다.',
      'copias.s3_invalido': 'S3 저장소의 “{campo}” 값이 올바르지 않습니다.',
      'copias.s3_sin_https': 'S3 엔드포인트는 HTTPS를 사용해야 합니다(127.0.0.1과 [::1]만 예외).',
      'copias.s3_sin_claves': 'S3 액세스 키나 비밀 키가 없습니다.',
      'copias.s3_credenciales': '저장소가 액세스 키를 거부했습니다.',
      'copias.s3_no_existe': '그 저장소에 버킷이 없습니다.',
      'copias.s3_red': 'S3 저장소에 연결할 수 없습니다. 엔드포인트와 네트워크를 확인하세요.',
      'copias.s3_respuesta': 'S3 저장소가 오류로 응답했습니다({estado}).',
      'copias.sin_cifrar':
        '백업을 암호화하도록 설정했지만 이 백업은 암호화되지 않았습니다. 출처를 확인할 수 없습니다.',
      'copias.nombre_no_coincide':
        '백업이 이름과 맞지 않습니다(날짜, 컴퓨터 또는 종류가 다름). 아무것도 복원하지 않았습니다.',
      'wsl.no_disponible': '이 컴퓨터에서는 WSL을 사용할 수 없습니다.',
      'wsl.distro_invalida': '해당 배포판이 없거나 열 수 없습니다.',
      'herramientas.ohmyposh_no_instalado':
        'Oh My Posh가 설치되어 있지 않습니다. 먼저 설치해 주세요.',
      'herramientas.ohmyposh_alterado':
        'Oh My Posh 프로그램이 설치 후 변경되어 프로필에 기록하지 않습니다. 다시 설치해 주세요.',
      'herramientas.mejora_sin_gpu':
        'Vulkan을 지원하는 GPU를 찾을 수 없어 기존 방식을 사용합니다. 이는 AI가 아닙니다.',
      'herramientas.redimension_medida': '크기 조정 값이 올바르지 않습니다.',
      'herramientas.redimension_salida':
        '결과({ancho}×{alto} px)가 안전 한도({maximo})를 초과합니다.',
      'herramientas.svg_invalido': 'SVG에 저장할 수 없는 요소가 들어 있습니다.',
      'herramientas.mejora_entrada_grande':
        '이미지({ancho}×{alto} px)가 해당 배율로 개선하기에는 너무 큽니다. 결과가 {maximo}를 초과합니다.',
      'herramientas.mejora_no_instalada': 'AI 화질 개선 프로그램이 설치되어 있지 않습니다.',
      'herramientas.mejora_fallo': '화질 개선 프로그램이 이미지를 처리하지 못했습니다.',
      'herramientas.mejora_plazo': '화질 개선이 {segundos}초보다 오래 걸려 취소되었습니다.',
      'herramientas.mejora_cancelada': '화질 개선이 취소되었습니다.',
      'herramientas.mejora_ocupada': '이미 화질 개선이 진행 중입니다. 끝날 때까지 기다려 주십시오.',
      'bd.diagrama_invalido': '다이어그램을 저장할 수 없습니다. 내용이 올바르지 않습니다.',
      'ia.combo_cambio':
        '미리 보기 이후 .env가 변경되었습니다. 콤보를 적용하기 전에 다시 확인해 주세요.',
      'ia.combo_quita_clave':
        '.env의 AI 블록에 저장된 키가 있습니다. 콤보를 적용하면 그 키가 제거됩니다. 제거해도 되는지 별도로 확인해 주세요.',
      'ia.reglas_sin_confirmar': '규칙을 프로젝트 파일에 쓰는 것을 확인해 주세요.',
      'ia.reglas_cambio': '미리 보기 이후 파일이 변경되었습니다. 쓰기 전에 다시 확인해 주세요.',
      'ia.reglas_marcas_rotas':
        '파일의 WolfCore Dev 표식이 불완전하거나 중복되어 있습니다. 직접 수정해 주세요. 아무것도 변경되지 않았습니다.',
      'ia.reglas_demasiado_grande': '파일이 너무 큽니다(1 MiB 초과). 변경되지 않았습니다.',
      'ia.combo_invalido':
        '콤보가 올바르지 않습니다. 이름, 제공업체, 모델, 에이전트, 예비를 확인해 주세요.',
      'ia.combo_no_existe': '콤보가 더 이상 존재하지 않습니다.',
      'lobo.pregunta_invalida': '800자 이내로 질문을 입력해 주세요.',
      'lobo.datos_sensibles':
        '질문에 키나 비밀 정보가 포함된 것으로 보입니다. 아무것도 전송되지 않았습니다.',
      'lobo.nube_sin_confirmar':
        '클라우드 제공업체를 사용하려면 먼저 안내를 수락해 주세요. 질문이 이 컴퓨터 밖으로 전송됩니다.',
      'lobo.sin_modelo_local':
        '사용할 수 있는 로컬 Ollama 모델이 없습니다. Ollama를 켜고 모델을 설치하거나 클라우드 제공업체를 선택해 주세요.',
      'lobo.sin_respuesta': '어시스턴트가 응답하지 않았습니다. 다시 시도해 주세요.',
      'lobo.demasiadas':
        'Zen-Pas가 이미 질문을 처리 중입니다. 끝날 때까지 기다리거나 취소해 주세요.',
      'lobo.argumento_invalido': '잘못된 값입니다({campo}).',
      'ia.combo_sin_confirmar': '콤보를 프로젝트의 .env 파일에 적용하는 것을 확인해 주세요.',
      'ia.combo_datos_sensibles':
        '텍스트에 키나 비밀 정보가 있는 것으로 보입니다. 제공업체에는 아무것도 전송되지 않았습니다.',
      'actualizador.sin_clave':
        '업데이트가 꺼져 있습니다. 이 버전에는 배포 키가 설정되어 있지 않습니다.',
      'actualizador.firma_invalida':
        '새 버전의 서명을 확인할 수 없습니다(없거나, 일치하지 않거나, 다른 키의 서명입니다). 아무것도 내려받거나 설치하지 않았습니다.',
      'actualizador.url_no_permitida':
        '새 버전이 GitHub 밖의 다운로드를 가리킵니다. 거부되었으며 아무것도 설치되지 않았습니다.',
      'doctor.copia_aislada_antigua':
        'WolfCore Dev 데이터의 격리된 복사본이 있습니다(MSIX 패키지 안에서 실행했을 때의 것). 실제 폴더가 아니며 오래된 데이터가 있을 수 있습니다. 확인한 뒤 필요 없으면 직접 삭제하십시오.',
      'asistentes.cli_inactiva':
        '{asistente}을(를) 연결하려면 wolf 명령이 필요합니다. 설정에서 PATH에 추가한 뒤 다시 시도하십시오.',
      'cli.mcp_apagado':
        'WolfCore Dev의 MCP 서버가 꺼져 있습니다. 설정 › MCP 서버에서 켠 뒤 다시 시도하십시오.',
      'actualizador.sin_actualizacion':
        '해당 작업을 수행할 준비된 업데이트가 없습니다. 업데이트를 다시 확인하십시오.',
      'actualizador.version_invalida': '지정한 버전이 올바르지 않습니다.',
      'actualizador.integridad':
        '다운로드가 게시된 체크섬(sha512)과 일치하지 않아 폐기했으며 아무것도 설치하지 않았습니다.',
      'actualizador.sin_red':
        '업데이트를 확인하거나 내려받기 위해 GitHub에 연결할 수 없습니다. 연결 상태를 확인하십시오.',
      'actualizador.respaldo':
        '업데이트 전 백업을 만들 수 없어 아무것도 설치하지 않았습니다. 공간을 확보한 뒤 다시 시도하십시오.',
      'actualizador.fallo': '업데이트를 완료할 수 없습니다. 나중에 다시 시도하십시오.',
      'doctor.entorno_virtualizado':
        'WolfCore Dev가 격리된 복사본(MSIX 패키지) 안에서 실행되고 있습니다. 예를 들어 다른 앱의 터미널에서 실행한 경우입니다. 데이터가 실제 폴더가 아닌 격리된 복사본에 저장됩니다. 앱을 닫고 시작 메뉴에서 다시 여십시오.',
      'php.parche_rama_en_cambio':
        'PHP {rama}의 버전을 지금 전환하고 있습니다. 끝날 때까지 기다린 뒤 다시 시도해 주세요.',
      'php.parche_procesos_ilegibles':
        'PHP 프로세스가 실행 중인지 확인하지 못했습니다. 아무것도 변경하지 않았습니다.',
      'php.parche_espacio_ilegible':
        '디스크 여유 공간을 확인하지 못했습니다. 업데이트를 준비하지 않았습니다.',
      'php.parche_destino_invalido':
        'PHP 업데이트 폴더가 올바르지 않습니다. 아무것도 설치하지 않았습니다.',
      'php.parche_sin_novedad': 'PHP {rama}은(는) 이미 사용 가능한 최신 패치입니다.',
      'php.parche_no_arranca':
        '새 PHP {rama} 패치가 php.ini로 시작되지 않아 폐기했으며 모든 것이 이전 그대로입니다.',
      'php.parche_sin_espacio':
        'PHP 업데이트를 준비할 여유 공간이 부족합니다. 약 {necesarios}MB가 필요하지만 {libres}MB만 남아 있습니다.',
      'php.parche_sin_confirmar': 'PHP 변경이 확인되지 않아 아무것도 건드리지 않았습니다.',
      'php.parche_no_preparado':
        'PHP {rama}용으로 준비된 패치가 아직 없습니다. 먼저 준비해 주세요.',
      'php.parche_sin_anterior': 'PHP {rama}에는 되돌아갈 이전 버전이 저장되어 있지 않습니다.',
      'php.parche_en_uso':
        'PHP {rama} 프로세스가 아직 실행 중입니다(예: 프로젝트의 프로세스). 종료한 뒤 다시 시도해 주세요. 아무것도 변경하지 않았습니다.',
      'php.parche_revertido':
        'PHP {rama} 변경을 완료하지 못했습니다. 모든 것을 되돌렸으며 이전 버전이 계속 작동합니다.',
      'php.parche_no_revertido':
        'PHP {rama} 변경을 완료하지 못했고 완전히 되돌리지도 못했습니다. 서비스와 PHP 로그를 확인해 주세요.',
      'bd.vector_sin_bases': '데이터베이스를 하나 이상 선택하십시오.',
      'bd.vector_demasiadas': '한 번의 작업에 데이터베이스가 너무 많습니다.',
      'bd.vector_ocupado': '다른 pgvector 작업이 이미 진행 중입니다. 끝날 때까지 기다리십시오.',
      'bd.vector_confirmacion': '계속하려면 작업을 확인하십시오.',
      'bd.vector_no_instalado':
        'pgvector가 설치되어 있지 않습니다. 데이터베이스에서 "pgvector 설치"를 사용하십시오.',
      'asistentes.no_existe': '이 어시스턴트는 지원되지 않습니다.',
      'asistentes.no_instalado': '{asistente}이(가) 설치되어 있지 않습니다.',
      'asistentes.no_compatible': '{asistente}은(는) 아직 연결할 수 없습니다.',
      'asistentes.enlace_rechazado':
        '{archivo}은(는) 링크(심볼릭 링크 또는 정션)이므로 수정하지 않았습니다.',
      'asistentes.vista_desfasada':
        '미리 보기 이후 파일이 변경되었습니다. 미리 보기를 다시 확인해 주십시오.',
      'asistentes.sin_carpeta': '{asistente}의 설정 폴더가 없습니다.',
      'asistentes.entrada_no_editable':
        '{archivo}의 wolfcore 항목은 안전하게 편집할 수 없는 형식입니다. 직접 편집해 주십시오.',
      'discos.sin_lectura': '디스크 상태를 읽을 수 없습니다. 다시 시도해 주십시오.',
      'discos.sin_eventos': '디스크 이벤트를 읽을 수 없습니다.',
      'discos.admin_cancelado': '관리자 권한 요청이 취소되었습니다. 아무것도 읽지 않았습니다.',
      'discos.admin_tiempo':
        '관리자 권한 승인에 제때 응답하지 않았습니다. 아무것도 읽지 않았습니다.',
      'discos.admin_fallo': '관리자 권한으로 디스크 상태를 읽을 수 없습니다.',
      'doctor.disco_atencion': '디스크 {modelo}에 주의가 필요합니다.',
      'doctor.disco_critico':
        '디스크 {modelo}이(가) 위험한 상태입니다. 가능한 한 빨리 백업하십시오.',
      'servicios.no_encendio':
        '{nombre}을(를) 시작하지 못했습니다. 서비스와 해당 로그를 확인하십시오.',
      'tuneles.binario_alterado':
        '설치된 {nombre} 파일이 설치 시 검증된 파일과 달라 사용되지 않습니다. 서비스 메뉴에서 다시 설치하십시오.',
      'tuneles.sitio_no_confiable': p12Ko.codigos['tuneles.sitio_no_confiable'],
      'clientehttp.peticion_invalida': '요청의 데이터가 올바르지 않습니다: {campo}.',
      'clientehttp.variable_sin_definir':
        '변수 "{nombre}"이(가) 현재 환경에 정의되어 있지 않습니다.',
      'clientehttp.secreto_faltante':
        '저장된 비밀 값이 없습니다. 다시 입력한 후 요청 또는 환경을 저장하십시오.',
      'clientehttp.secreto_no_guardado':
        '비밀 값을 저장하지 못했습니다. 줄 바꿈을 포함할 수 없고 16 KB를 넘을 수 없으며, 시스템 암호화를 사용할 수 있어야 합니다.',
      'clientehttp.url_invalida': 'URL이 올바르지 않습니다.',
      'clientehttp.url_con_credenciales':
        'URL에 사용자 이름이나 비밀번호를 포함할 수 없습니다. 인증 탭을 사용하십시오.',
      'clientehttp.protocolo': 'http:// 및 https:// URL만 사용할 수 있습니다.',
      'clientehttp.cabecera_invalida': '헤더 "{nombre}"이(가) 올바르지 않습니다.',
      'clientehttp.cuerpo_grande': '요청 본문이 1 MB보다 큽니다.',
      'clientehttp.plazo': '요청이 제한 시간 {segundos}초를 초과했습니다.',
      'clientehttp.cancelado': '요청이 취소되었습니다.',
      'clientehttp.sin_conexion':
        '연결할 수 없습니다({motivo}). 주소와 포트를 확인하고 서버가 실행 중인지 확인하십시오.',
      'clientehttp.certificado': '서버 인증서를 확인할 수 없습니다({motivo}).',
      'clientehttp.demasiadas_redirecciones': '리디렉션이 {max}회를 넘게 연속되었습니다.',
      'clientehttp.curl_invalido': '이 텍스트는 올바른 curl 명령이 아닙니다.',
      'clientehttp.curl_grande': 'curl 텍스트가 너무 큽니다(최대 64 KB).',
      'clientehttp.no_existe': '해당 항목이 더 이상 존재하지 않습니다.',
      'clientehttp.limite': '저장할 수 있는 항목 수의 한도에 도달했습니다.',
      'ejemplohttp.no_arranca': '예제 서버를 시작할 수 없습니다.',
      'laboratoriogit.sin_git': '이 컴퓨터에 Git이 설치되어 있지 않습니다.',
      'laboratoriogit.orden_invalida': '해당 명령은 실습 목록에 없습니다.',
      'laboratoriogit.nombre_invalido':
        '이름에는 영문자, 숫자, 하이픈, 밑줄만 사용할 수 있습니다(최대 30자).',
      'laboratoriogit.mensaje_invalido':
        '메시지는 한 줄이어야 하며 200자 이내여야 하고 "-"로 시작할 수 없습니다.',
      'laboratoriogit.archivo_invalido': '해당 파일은 연습용 파일이 아닙니다.',
      'laboratoriogit.contenido_invalido': '내용은 2000자 이내의 텍스트여야 합니다.',
      'laboratoriogit.ruta_insegura': '실습 폴더가 예상된 폴더가 아니므로 건드리지 않습니다.',
      'laboratoriogit.fallo_sistema':
        '시스템에서 실습 폴더를 준비하거나 사용하도록 허용하지 않았습니다. "실습 초기화"를 시도하십시오.',
      'buscar.ruta_vetada': '해당 폴더에는 WolfCore Dev 데이터가 있어 검색하지 않습니다.',
      'buscar.resultado_caducado': '해당 결과를 더 이상 사용할 수 없습니다. 다시 검색하십시오.',
      'buscar.resultado_invalido': '해당 결과를 열 수 없습니다.',
      'diff.raiz_invalida': '존재하며 링크가 아닌 폴더 두 개를 선택하십시오.',
      'diff.ruta_vetada': '해당 폴더에는 WolfCore Dev 데이터가 있어 비교하지 않습니다.',
      'diff.cancelado': '비교가 취소되었습니다.',
      'diff.plazo': '비교에 {segundos}초보다 오래 걸려 취소되었습니다.',
      'diff.memoria': '비교에 메모리가 너무 많이 필요하여({maximo} 초과) 취소되었습니다.',
      'diff.ocupado': '이미 비교가 실행 중입니다. 취소하거나 끝날 때까지 기다리십시오.',
      'diff.caducado': '해당 비교를 더 이상 사용할 수 없습니다. 다시 비교하십시오.',
      'diff.archivo_invalido': '해당 파일은 더 이상 비교할 수 없습니다. 변경되었거나 사라졌습니다.',
      'diff.fallo': '비교에 실패했습니다.',
      'red.sin_confirmar': '계속하기 전에 대화 상자에서 작업을 확인해 주십시오.',
      'red.rango_no_permitido':
        '최대 254대의 개인 네트워크(10.x, 172.16~172.31, 192.168.x)만 탐색합니다.',
      'red.sin_adaptador': '탐색할 수 있는 사용 중인 네트워크가 없습니다.',
      'red.red_publica': '공용 네트워크에서는 다른 장치를 탐색하지 않습니다.',
      'red.perfil_desconocido':
        '네트워크가 개인용인지 공용인지 확인할 수 없어 다른 장치를 탐색하지 않습니다.',
      'red.ocupado': '내 네트워크의 다른 작업이 이미 진행 중입니다. 끝날 때까지 기다려 주십시오.',
      'red.equipo_no_valido': '로컬 네트워크의 개인 IPv4 주소만 사용할 수 있습니다.',
      'red.equipo_desconocido': '해당 장치가 목록에 없습니다. 네트워크를 다시 읽어 주십시오.',
      'red.mac_invalida': 'MAC 주소가 올바르지 않습니다.',
      'red.alias_invalido': '그 기기 이름은 사용할 수 없습니다.',
      'red.conocidos_llenos': '저장된 기기가 너무 많습니다.',
      'red.recurso_no_valido': '해당 리소스가 장치의 목록에 없습니다.',
      'red.carpeta_no_valida': '해당 공유 폴더는 여기에서 제거할 수 없습니다.',
      'red.lectura_fallo': '이 컴퓨터의 네트워크를 읽을 수 없습니다.',
      'red.quitar_fallo': '폴더 공유를 중지할 수 없습니다.',
      'red.velocidad_fallo': '속도를 측정할 수 없습니다. 연결을 확인해 주십시오.',
      'red.ip_publica_fallo': '공인 IP를 조회할 수 없습니다. 연결을 확인해 주십시오.',
      'compartir.confirmacion_requerida': '인터넷 공유는 WolfCore Dev 창에서 확인해야 합니다.',
      'compartir.topes_invalidos':
        '한도가 올바르지 않습니다. 파일당 한도는 1~4096MB, 전체 한도는 1~16384MB이며 파일당 한도가 전체보다 클 수 없습니다.',
      'compartir.ftp_sin_red':
        '이 컴퓨터는 로컬 네트워크에 연결되어 있지 않아 FTP로 공유할 대상이 없습니다.',
      'compartir.ftp_sin_puerto':
        '공유 FTP에 사용할 수 있는 포트가 없습니다(2122–2141). 해당 포트를 사용하는 프로그램을 닫으십시오.',
      'contenedores.sin_maquina': 'Podman 머신이 없습니다. 먼저 컨테이너에서 만드세요.',
      'contenedores.maquina_existe': 'Podman에 이미 머신이 있습니다. 다른 머신은 만들지 않습니다.',
      'contenedores.maquina_ocupada': 'Podman 머신 작업이 이미 진행 중입니다.',
      'contenedores.maquina_fallo':
        'Podman이 머신 작업을 완료하지 못했습니다(코드 {codigo}). 표시된 Podman 메시지를 확인하세요.',
      'contenedores.maquina_plazo': 'Podman 머신 작업이 너무 오래 걸려 중단되었습니다.',
      'contenedores.maquina_cancelada': 'Podman 머신 작업을 취소했습니다.',
      'compartir.ftp_subir_archivo': '업로드를 허용하려면 파일이 아닌 폴더를 공유하십시오.',
      'compartir.destino_sitio':
        '사이트나 프로젝트 폴더(및 그 안의 모든 것)는 파일 받기에 사용할 수 없습니다. 다른 폴더를 선택하십시오.',
      'ia.ollama_ajeno':
        '모델을 다운로드하거나 삭제하려면 WolfCore Dev의 Ollama를 시작하십시오. 이 Ollama는 다른 프로그램이 관리합니다.',
      'compartir.ocupado': '이미 공유 중인 항목이 있습니다. 먼저 공유를 중지하십시오.',
      'compartir.ruta_invalida': '존재하는 폴더 또는 파일을 선택하십시오.',
      'compartir.duracion_invalida': '15분, 1시간, 24시간 또는 7일 중에서 선택하십시오.',
      'compartir.proveedor_invalido':
        '지원하지 않는 터널입니다. Cloudflare 또는 ngrok을 사용하십시오.',
      'compartir.raiz_unidad': '드라이브의 루트는 공유하지 않습니다. 그 안의 폴더를 선택하십시오.',
      'compartir.carpeta_usuario':
        '개인 폴더 전체(또는 이를 포함하는 폴더)는 공유하지 않습니다. 하위 폴더를 선택하십시오.',
      'compartir.carpeta_datos': 'WolfCore Dev 데이터 폴더는 공유하지 않습니다.',
      'compartir.sitio_datos_reales':
        '실제 데이터가 있는 사이트(또는 그 안의 모든 것)는 공유하지 않습니다.',
      'compartir.carpeta_secretos':
        '해당 폴더에는 키(.ssh, .aws, .git 등)가 있어 공유하지 않습니다.',
      'compartir.carpeta_sistema': '시스템 폴더는 공유하지 않습니다.',
      'compartir.archivo_sensible':
        '해당 파일에는 비밀 또는 실제 데이터가 있는 것으로 보여 공유하지 않습니다.',
      'compartir.carpeta_perfil':
        '사용자 프로그램의 데이터(AppData, .claude, .config 등)는 공유하지 않습니다.',
      'compartir.archivo_grande':
        '해당 파일은 너무 커서 검사할 수 없고 미디어 파일이나 패키지도 아니므로 공유하지 않습니다.',
      'compartir.tunel_sin_url':
        '터널이 {segundos}초 안에 주소를 제공하지 않았습니다. 다시 시도하십시오.',
      'compartir.tunel_cerrado': '터널이 열리기 전에 닫혔습니다.',
      'compartir.fallo': '공유할 수 없습니다.',
      'inspector.puerto_invalido':
        '{min}에서 65535 사이의 포트를 선택하거나 비워 두어 빈 포트를 사용하세요.',
      'inspector.puerto_ocupado':
        '포트 {puerto}은(는) 이미 사용 중입니다. 다른 포트를 선택하거나 비워 두세요.',
      'inspector.inactivo': '검사기가 수신 대기 중이 아닙니다. 먼저 “시작”을 누르세요.',
      'inspector.peticion_no_existe':
        '해당 요청이 더 이상 없습니다. 지워졌거나 메모리 한도로 제거되었습니다.',
      'inspector.respuesta_invalida':
        '응답이 올바르지 않습니다({campo}). 상태 코드(200-599), 헤더, 본문(최대 64KB)을 확인하세요.',
      'inspector.metodo_no_reenviable': '{metodo} 메서드는 다시 보낼 수 없습니다.',
      'inspector.cuerpo_no_reenviable':
        '본문이 잘렸거나 바이너리여서 그대로 다시 보낼 수 없습니다.',
      'inspector.confirmacion_requerida':
        '검사기를 인터넷에 공개하려면 창에서 확인해야 합니다. 아무것도 열지 않았습니다.',
      'inspector.secreto_invalido': '웹훅 시크릿을 붙여 넣으세요(1~1024자).',
      'inspector.fallo': '검사기 작업을 완료할 수 없습니다.',
      'disco.raiz_invalida': '존재하며 읽을 수 있는 폴더 또는 드라이브를 선택하십시오.',
      'disco.cancelado': '분석이 취소되었습니다.',
      'info.ruta_invalida': '경로가 올바르지 않습니다. 절대 경로이면서 로컬 경로여야 합니다.',
      'info.no_existe': '파일 또는 폴더가 없습니다.',
      'info.sin_ruta':
        '이 항목은 디스크에 있는 파일이 아닙니다(예: 첨부 파일이나 zip 안의 항목). 먼저 폴더에 저장해 주십시오.',
      'info.enlace': '링크입니다. 대신 대상 파일이나 폴더를 선택해 주세요.',
      'info.hash_grande': '파일이 {maximo}MB를 넘어 해시를 계산하지 않습니다.',
      'disco.plazo': '분석에 {minutos}분보다 오래 걸려 취소되었습니다.',
      'disco.memoria': '분석에 메모리가 너무 많이 필요합니다({maximo} 초과).',
      'disco.ocupado': '이미 분석이 실행 중입니다. 취소하거나 끝날 때까지 기다리십시오.',
      'disco.caducado': '해당 분석을 더 이상 사용할 수 없습니다. 다시 분석하십시오.',
      'disco.entrada_invalida':
        '해당 폴더가 더 이상 존재하지 않거나 변경되었습니다. 다시 분석하십시오.',
      'disco.fallo': '분석에 실패했습니다.',
      'reverb.no_laravel': 'Reverb는 Laravel 프로젝트에서만 사용할 수 있습니다.',
      'reverb.no_confiado': p12Ko.codigos['reverb.no_confiado'],
      'reverb.sin_paquete':
        'laravel/reverb 패키지가 없습니다. composer require laravel/reverb로 설치하십시오.',
      'reverb.sin_confirmar': 'Reverb를 켜려는 것이 맞는지 확인하십시오.',
      'reverb.sin_activar': '먼저 프로젝트에서 Reverb를 켜십시오.',
      'env.meilisearch_no_disponible':
        'Meilisearch가 설치되어 있지 않습니다. 서비스에서 설치하십시오.',
      'env.redis_no_disponible': 'Redis가 설치되어 있지 않습니다. 서비스에서 설치하십시오.',
      'bd.lentas_confirmar':
        '느린 쿼리 로그를 변경하면 서버 전체에 영향을 주므로 확인이 필요합니다. 아무것도 변경되지 않았습니다.',
      'bd.lentas_umbral_invalido': '시간은 0.1초에서 60초 사이여야 합니다.',
      'bd.lentas_motor_no_soportado':
        '느린 쿼리는 WolfCore Dev가 관리하는 MySQL, MariaDB, PostgreSQL에서만 변경할 수 있습니다.',
      'bd.lentas_literal_no_permitido':
        'SQL을 값과 함께 표시하지 않습니다. 데이터베이스에 실제 데이터가 있거나 쿼리를 알려진 데이터베이스에 연결할 수 없습니다.',
      'bd.lentas_entrada_no_existe': '해당 쿼리가 더 이상 로그에 없습니다. 다시 읽으십시오.',
      'bd.lentas_fallo':
        '느린 쿼리 로그를 읽거나 변경할 수 없습니다. 서버가 실행 중인지 확인하십시오.',
      'bd.registro_confirmar':
        '쿼리 로그는 서버 전체에 영향을 주므로 확인이 필요합니다. 아무것도 변경하지 않았습니다.',
      'bd.registro_motor_no_soportado': '쿼리 로그는 MySQL, MariaDB, PostgreSQL용입니다.',
      'bd.registro_no_gestionada':
        'WolfCore Dev가 관리하는 서버에서만 사용할 수 있습니다. 외부 서버에서는 다른 프로그램의 설정을 바꾸게 됩니다.',
      'bd.registro_minutos_invalidos': '자동 끄기는 {min}분에서 {max}분 사이여야 합니다.',
      'bd.registro_fallo': '쿼리 로그를 읽거나 변경할 수 없습니다. 서버가 실행 중인지 확인하세요.',
      'bd.explorador_motor_no_soportado':
        '데이터 탐색기는 MySQL, MariaDB, PostgreSQL을 지원합니다.',
      'bd.explorador_base_no_existe': '해당 서버에 데이터베이스가 없습니다.',
      'bd.explorador_tabla_no_valida': '탐색할 테이블을 선택하세요.',
      'bd.explorador_tabla_no_existe': '해당 데이터베이스에 테이블이 없습니다.',
      'bd.explorador_filtro_no_valido': '필터 또는 정렬 순서가 올바르지 않습니다.',
      'bd.explorador_sql_vacio': '쿼리를 입력하세요.',
      'bd.explorador_una_sentencia': '쓰기당 하나의 문만 실행하세요.',
      'bd.explorador_solo_lectura':
        '읽기 모드에서는 조회(SELECT, WITH, SHOW, DESCRIBE, EXPLAIN, TABLE, VALUES)만 허용됩니다. 데이터를 변경하려면 쓰기 모드를 사용하세요.',
      'bd.lector_no_disponible':
        '읽기 모드를 열 수 없습니다: 읽기 전용 사용자를 사용할 수 없습니다.',
      'bd.pgadmin_no_disponible': '여기서 pgAdmin을 열 수 없습니다.',
      'bd.pgadmin_no_reparado': 'pgAdmin을 복구하지 못했습니다. 열려 있으면 닫고 다시 시도하세요.',
      'bd.pgadmin_clave_perdida':
        'pgAdmin 비밀번호를 잃었습니다. 「pgAdmin 재설정」으로 다시 시작하세요.',
      'bd.pgadmin_restablecer_innecesario':
        'pgAdmin은 비밀번호를 분실한 경우에만 재설정할 수 있습니다.',
      'herramienta.dbeaver_no_disponible': '여기에서 DBeaver를 열 수 없습니다.',
      'bd.esquema_base_no_existe': '해당 서버에 데이터베이스가 없습니다.',
      'bd.esquema_motor_no_soportado': '스키마 뷰어는 MySQL, MariaDB, PostgreSQL용입니다.',
      'bd.esquema_lectura_fallo':
        '데이터베이스 스키마를 읽을 수 없습니다. 서버가 실행 중인지 확인하십시오.',
      'captura.atajo_invalido':
        '해당 단축키는 올바르지 않습니다. Ctrl, Alt, Shift 또는 Super를 문자, 숫자 또는 F 키와 함께 사용하십시오.',
      'captura.atajo_no_permitido':
        '해당 단축키는 사용할 수 없습니다. Ctrl 또는 Super를 다른 수정 키와 함께 사용하십시오(Shift 없는 Ctrl+Alt는 AltGr이므로 @ 입력에 문제가 생깁니다). Ctrl+C나 Alt+F4 같은 일반적인 단축키는 피하십시오.',
      'captura.atajo_ocupado': '단축키 {atajo}은(는) 이미 다른 프로그램에서 사용 중입니다.',
      'captura.no_disponible': '이 컴퓨터에서는 화면 캡처를 사용할 수 없습니다.',
      'captura.permiso_denegado': '화면 녹화 권한이 없습니다.',
      'captura.sin_imagen': '캡처할 이미지가 없습니다.',
      'captura.imagen_invalida': '캡처 이미지가 올바르지 않습니다.',
      'disco.sin_confirmar': '계속하기 전에 대화 상자에서 정리를 확인하십시오.',
      'disco.categoria_invalida': '해당 정리 범주가 없습니다.',
      'disco.ruta_vetada':
        '해당 범주는 보호된 경로(데이터, 백업, 프로젝트 또는 FlyEnv)에 접근하므로 아무것도 정리하지 않았습니다.',
      'disco.sin_analisis': '정리하기 전에 다시 분석하십시오. 분석이 만료되었거나 없습니다.',
      'disco.ocupada': '이미 분석 또는 정리가 실행 중입니다.',
      'disco.sin_registro': '정리 로그를 만들 수 없어 아무것도 삭제하지 않았습니다.',
      'apps.sin_confirmar': '계속하기 전에 대화 상자에서 제거를 확인하세요.',
      'apps.id_invalido': '해당 앱은 제거할 수 있는 앱 목록에 없습니다.',
      'dns.sin_confirmar': '계속하기 전에 대화 상자에서 DNS 변경을 확인하세요.',
      'dns.id_invalido': '해당 네트워크 연결이 올바르지 않습니다.',
      'dns.proveedor_invalido': '해당 DNS 제공자를 사용할 수 없습니다.',
      'editor.sin_confirmar': '계속하기 전에 저장을 확인하십시오.',
      'editor.confirmacion_reforzada':
        '이 파일에는 비밀이 있거나 실제 데이터가 있는 사이트에 속하는 것으로 보입니다. 저장하려면 추가 확인을 진행하십시오.',
      'editor.ruta_invalida': '파일 경로가 올바르지 않습니다.',
      'editor.no_existe': '파일이 없습니다.',
      'editor.no_regular': '일반 파일만 편집할 수 있습니다.',
      'editor.ruta_vetada':
        '해당 파일은 WolfCore Dev 데이터 폴더 안에 있어 편집기에서 열거나 저장할 수 없습니다.',
      'editor.archivo_env': '.env 파일은 편집기가 아니라 프로젝트 변수에서 관리합니다.',
      'editor.demasiado_grande': '파일이 편집기에서 열기에는 너무 큽니다(최대 {maximo}).',
      'editor.binario': '파일이 텍스트가 아니라 바이너리이므로 여기서 편집할 수 없습니다.',
      'editor.codificacion': '파일이 UTF-8이 아니므로, 손상을 막기 위해 편집기에서 열지 않습니다.',
      'editor.no_abierto':
        '해당 파일이 편집기에서 열려 있지 않습니다(또는 버전이 바뀌었습니다). 다시 여십시오.',
      'editor.eol_mixto': '파일에 줄 끝 문자가 섞여 있습니다. 저장하려면 정규화를 확인하십시오.',
      'editor.contenido_invalido': '내용이 올바른 텍스트가 아닙니다.',
      'editor.huella_invalida': '열려 있는 파일의 지문이 없습니다. 다시 여십시오.',
      'editor.archivo_cambiado':
        '파일을 연 이후 편집기 밖에서 변경되었습니다. 다시 불러오거나 덮어쓰기를 확인하십시오.',
      'editor.copia_fallo': '백업 사본을 만들 수 없어({codigo}) 아무것도 저장하지 않았습니다.',
      'editor.lectura_fallo': '파일을 읽을 수 없습니다({codigo}).',
      'editor.escritura_fallo': '파일을 저장할 수 없습니다({codigo}). 원본은 건드리지 않았습니다.',
      'doctor.reparacion_tiempo':
        '관리자 권한 승인에 제때 응답하지 않았습니다. 아무것도 변경되지 않았습니다.',
      'memoria.sin_confirmar': '계속하기 전에 대화 상자에서 작업을 확인하십시오.',
      'memoria.modo_invalido': '해당 확보 단계가 없습니다.',
      'memoria.no_disponible':
        '여기서는 메모리 확보 기능을 사용할 수 없거나 시스템을 읽을 수 없습니다.',
      'conversor.ocupado':
        '이미 변환이 실행 중이고 다른 하나가 대기 중입니다. 끝날 때까지 기다리십시오.',
      'doctor.firewall_reglas_acotadas':
        'WolfCore Dev 프로그램용 규칙 {cantidad}개가 로컬 네트워크로 제한되어 있습니다(개인 프로필만, 로컬 서브넷, 특정 포트). 사이트를 공유하기 위해 앱이 직접 권장하는 규칙과 같습니다. 표시만 되며 여기서 삭제되지 않습니다.',
      'doctor.firewall_almacen_inseguro':
        '규칙의 보호된 사본을 신뢰할 수 없습니다(권한 또는 내용이 표시된 것과 다릅니다). 규칙이 만들어지거나 변경되지 않았습니다.',
      'doctor.firewall_quitadas':
        'WolfCore Dev가 이전에 방화벽 규칙 {cantidad}개를 삭제하고 사본을 보관했습니다. 필요하면 다시 만들 수 있습니다.',
      'doctor.firewall_parcial':
        '일부 규칙은 삭제되었지만 다른 규칙은 삭제되지 않았습니다. 목록이 표시된 이후 변경되었거나, WolfCore Dev의 규칙이 아니거나, Windows에서 삭제를 허용하지 않았습니다. 목록을 확인하십시오.',
      'doctor.firewall_sin_cambios':
        '변경된 규칙이 없습니다. 표시된 내용과 더 이상 일치하지 않거나 변경할 수 없었습니다.',
      'doctor.firewall_registro_fallido':
        '규칙 사본을 보호된 레지스트리 키 HKLM\\SOFTWARE\\WolfCoreDev\\Cortafuegos에 저장할 수 없어 아무것도 변경하지 않았습니다.',
      'catalogo.paquete_invalido':
        '다운로드한 패키지가 안전하지 않습니다(폴더 밖 경로, 링크 또는 과도한 크기).',
      'catalogo.extraccion_fallo': '다운로드한 .7z 패키지를 읽거나 압축 해제할 수 없습니다.',
      'runtimes.falta_runtime':
        '이 프로젝트에 {nombre}이(가) 설치되어 있지 않습니다. 서비스에서 설치하십시오.',
      'runtimes.falta_jdk':
        '이 프로젝트에 JDK가 설치되어 있지 않습니다. 서비스에서 Java를 설치하십시오.',
      'runtimes.instalacion_incompleta':
        '{nombre} 설치가 완전하지 않습니다. 서비스에서 다시 설치하십시오.',
      'procesos.escucha_publica':
        '이 프로세스가 {direccion}:{puerto}({programa})에서 수신 대기 중이며 네트워크에 열려 있습니다. 127.0.0.1에서만 수신 대기할 수 있으므로 중지했습니다.',
      'procesos.escucha_publica_livereload':
        '이 프로세스가 {direccion}:{puerto}({programa})에서 수신 대기 중이며 네트워크에 열려 있습니다. 127.0.0.1에서만 수신 대기할 수 있으므로 중지했습니다. Spring DevTools LiveReload입니다. spring.devtools.livereload.enabled=false로 끄십시오.',
      'procesos.escucha_publica_inspector':
        '이 프로세스가 {direccion}:{puerto}({programa})에서 수신 대기 중이며 네트워크에 열려 있습니다. 127.0.0.1에서만 수신 대기할 수 있으므로 중지했습니다. Node 인스펙터입니다. --inspect=127.0.0.1을 사용하십시오.',
    },
  },
  inicio: {
    tiles: {
      hostsSinRegistrar: (n: number) => (n > 0 ? '개 도메인 미등록' : ''),
    },
    servicios: { irA: (nombre) => `${nombre} 서비스로 이동` },
    tuneles: { irA: (nombre) => `${nombre} 프로젝트로 이동` },
  },
  servicios: {
    estadoConProceso: (estado: string, pid: number) => `${estado}(프로세스 ${pid})`,
    sinParaEncenderTodo:
      '대기 중인 항목이 없습니다. Nginx, PHP 및 프로젝트의 데이터베이스는 이미 켜져 있거나 설치되어 있지 않습니다. 나머지 서비스는 각 서비스의 “시작” 버튼으로 켜십시오.',
    franjaExternos: {
      texto: '웹 서버와 PHP를 아직 설치하지 않았습니다. 외부 엔진을 자동으로 감지했습니다.',
      accion: 'Nginx와 PHP 설치',
    },
    externos: {
      titulo: '이 컴퓨터에서 감지됨',
      ayuda: '다른 프로그램이 관리하므로 WolfCore Dev는 표시만 합니다.',
    },
    borrarDatos: { que: { meilisearch: '모든 Meilisearch 인덱스' } },
    ftp: {
      redLocalAyuda:
        '꺼져 있으면 이 컴퓨터에서만 연결할 수 있습니다(127.0.0.1). 각 프로젝트의 접근은 프로젝트 화면에서 켭니다.',
      compartir: {
        enlace: '폴더 또는 파일 공유…',
        ayuda:
          'FTP는 터널로 공유되지 않습니다. 암호화되지 않았고 터널은 HTTP만 전달하기 때문입니다. 인터넷에 게시하려면 "폴더 또는 파일 공유"(HTTP, 읽기 전용)를 사용하십시오. FTP는 로컬 네트워크에서만 사용합니다.',
      },
    },
    datosConexion: '연결 정보',
    avisoPanel:
      '패널은 붙여 넣은 키를 이 브라우저에 저장합니다. 개인 창에서 사용하거나 끝난 뒤 사이트 데이터를 지우고, 공유 브라우저에서는 사용하지 마십시오.',
    abrirPanel: '웹 패널 열기',
    grupos: {
      complementos: '부가 기능',
    },
    gruposAyuda: {
      complementos: '서비스와 함께 쓰는 프로그램: FTP, 데이터베이스 관리 도구.',
    },
  },
  bd: {
    pgvector: {
      ayuda:
        'pgvector를 사용하면 "벡터"(텍스트나 이미지의 의미를 나타내는 숫자 목록)를 저장하고 검색할 수 있어 AI 검색에 유용합니다. PostgreSQL에서는 데이터베이스마다 고유한 확장이 있으므로 데이터베이스별로 활성화합니다.',
      variasBoton: '여러 데이터베이스에서 활성화',
      variasTitulo: '여러 데이터베이스에서 pgvector 활성화',
      variasTexto:
        '이 인스턴스에서 확장을 만들 데이터베이스를 선택하십시오. 이미 활성화된 데이터베이스는 변경되지 않습니다.',
      truncado:
        '처음 200개의 데이터베이스만 표시됩니다. 한 번의 작업으로 처리할 수 있는 수를 넘었습니다.',
      variasVacio: '이 인스턴스에는 아직 데이터베이스가 없습니다.',
      seleccionarTodas: '모두 선택',
      quitarSeleccion: '선택 해제',
      yaLaTiene: '이미 활성화됨',
      datosReales: '실제 데이터',
      variasConfirmarTitulo: '활성화 확인',
      variasConfirmarTexto: (n: number) =>
        `선택한 데이터베이스(${n})에 pgvector 확장을 만듭니다. 데이터는 삭제되거나 변경되지 않습니다.`,
      variasActivar: (n: number) => `선택한 데이터베이스에서 활성화(${n})`,
      informeTitulo: '데이터베이스별 결과',
      estados: {
        activada: '활성화됨',
        yaEstaba: '이미 활성화되어 있었음',
        error: '오류',
        quitada: '제거됨',
        requiereAviso: '변경 안 됨: 실제 데이터',
      },
      motivos: {
        dependencias: '확장을 사용하는 개체가 있습니다',
        sistema: '시스템 데이터베이스입니다',
        nombreNoValido:
          '이름이 WolfCore Dev에서 사용할 수 없는 형식입니다(소문자, 숫자, 밑줄만 가능)',
        sinPgvector: 'pgvector가 설치되어 있지 않습니다',
        noExiste: '데이터베이스가 더 이상 없습니다',
        permiso: '권한이 거부되었습니다',
        conexion: 'PostgreSQL과의 연결이 끊겼습니다',
        enUso: '데이터베이스를 사용 중입니다',
        otro: 'PostgreSQL이 작업을 거부했습니다',
      },
      realesTexto: (n: number) =>
        `선택한 데이터베이스 중 ${n}개는 실제 데이터가 있어 변경하지 않았습니다. 이 데이터베이스에서도 pgvector를 활성화하려면 명시적으로 확인하십시오. 확장은 데이터를 삭제하지 않지만 최신 백업을 권장합니다.`,
      realesBoton: '실제 데이터가 있는 데이터베이스에서도 활성화',
      cerrar: '닫기',
      plantilla: {
        titulo: '새 데이터베이스',
        explicacion:
          'PostgreSQL 템플릿인 template1에 확장을 만듭니다. 이후에 만드는 데이터베이스에는 포함되며 기존 데이터베이스는 변경되지 않습니다.',
        estadoSi: '활성화됨: 새 데이터베이스에 pgvector가 포함됩니다',
        noSePudo: '확인할 수 없습니다',
        estadoNo: '활성화 안 됨: 새 데이터베이스에 pgvector가 포함되지 않습니다',
        activar: '새 데이터베이스에서도 활성화',
        quitar: '새 데이터베이스에서 제거',
        confirmarActivarTitulo: '새 데이터베이스에서 pgvector 활성화',
        confirmarActivarTexto:
          'template1에 확장을 만듭니다. 지금부터 만드는 데이터베이스에는 포함되며 기존 데이터베이스는 변경되지 않습니다. 언제든 제거할 수 있습니다.',
        confirmarQuitarTitulo: '새 데이터베이스에서 pgvector 제거',
        confirmarQuitarTexto:
          'template1에서 확장을 제거합니다. 새 데이터베이스에는 더 이상 포함되지 않으며 이미 사용 중인 데이터베이스는 변경되지 않습니다.',
        activadaOk: '새 데이터베이스에서 pgvector를 활성화했습니다',
        quitadaOk: '새 데이터베이스에서 pgvector를 제거했습니다',
        yaEstaba: '변경 없음: 이미 그 상태였습니다',
      },
      errorBases: '데이터베이스 상태를 읽지 못했습니다',
    },
    dialogoConexion: {
      tituloServicio: 'Meilisearch 연결',
      notaMeilisearch:
        '프로젝트에서 사용하려면 변수(.env) → 블록 추가 → Meilisearch를 선택하십시오. 키를 가린 미리보기가 표시되며 확인이 필요합니다. 이 키는 이 컴퓨터에서만 사용됩니다.',
    },
  },
  instalar: {
    catalogoFijo: '오프라인: WolfCore Dev에 포함된 목록입니다. 새 버전이 빠져 있을 수 있습니다.',
    catalogoCache: (h: number) =>
      h < 1
        ? '오프라인: 1시간 이내에 저장한 목록입니다. 새 버전이 빠져 있을 수 있습니다.'
        : `오프라인: ${h}시간 전에 저장한 목록입니다. 새 버전이 빠져 있을 수 있습니다.`,
    ngrokCuenta: {
      titulo: 'ngrok 계정 연결',
      intro: '터널을 열려면 ngrok에 계정의 authtoken이 필요합니다.',
      paso1: 'ngrok 대시보드에 로그인한 뒤 authtoken을 복사하십시오.',
      abrirPanel: 'ngrok 대시보드 열기',
      paso2: '이 입력란에 붙여 넣으십시오.',
      etiqueta: 'ngrok authtoken',
      marcador: '여기에 authtoken을 붙여 넣으십시오',
      paso3: '저장하십시오. 이 컴퓨터에 암호화되어 보관됩니다.',
      guardar: 'authtoken 저장',
      borrar: 'authtoken 삭제',
      guardado: (f) => `authtoken이 저장되었습니다(끝자리 ${f}).`,
      sinGuardar: '저장된 authtoken이 아직 없습니다.',
      nota: 'WolfCore Dev는 터널 프로세스의 NGROK_AUTHTOKEN 환경 변수로만 ngrok에 전달하며, 데이터 폴더 안의 전용 설정을 함께 사용합니다. 사용자의 ngrok.yml에는 절대 쓰지 않고 명령줄도 사용하지 않습니다.',
    },
    servicios: {
      ngrok: { nombre: 'ngrok', detalle: '사용자 계정으로 여는 공개 터널(ngrok)' },
      meilisearch: {
        nombre: 'Meilisearch',
        detalle: 'Laravel Scout용 검색(github.com/meilisearch)',
      },
    },
  },
  sitios: {
    tipos: {
      rails: 'Rails(로컬 포트)',
      springboot: 'Spring Boot(로컬 포트)',
      aspnet: 'ASP.NET Core(로컬 포트)',
      go: 'Go(로컬 포트)',
      rust: 'Rust(로컬 포트)',
      bun: 'Bun(로컬 포트)',
      deno: 'Deno(로컬 포트)',
    },
    tiposCortos: {
      rails: 'Rails',
      springboot: 'Spring Boot',
      aspnet: 'ASP.NET',
      go: 'Go',
      rust: 'Rust',
      bun: 'Bun',
      deno: 'Deno',
    },
  },
  tunel: {
    tokenCambiar: '변경',
    tokenGuardadoOk: '토큰을 이 컴퓨터에 암호화하여 저장했습니다.',
    guardarSinToken: '토큰이 없습니다. 저장하려면 토큰을 붙여넣으십시오.',
    guardarSinCuenta: '저장하려면 Cloudflare 계정을 연결하십시오.',
    sinAtar: '연동 안 됨',
    sinAtarAyuda:
      '이 터널을 WolfCore Dev 종료와 연동하지 못했습니다. 앱이 비정상 종료되면 열린 채로 남을 수 있습니다. 앱을 다시 열면 자동으로 닫힙니다.',
    ngrokAyuda:
      'ngrok은 서비스에서 설치하거나(공식 다운로드, SHA-256 체크섬 검증 완료) 이 컴퓨터에 이미 있는 것을 사용하십시오. authtoken도 같은 곳의 「ngrok 계정 연결」에서 저장합니다. ngrok의 전역 설정은 변경하지 않습니다.',
    sinConfianza: p12Ko.confianza.tunel,
  },
  tuneles: {
    compartido: {
      titulo: '지금 공유 중인 폴더 또는 파일',
      dejar: '공유 중지',
    },
    manuales: '수동 터널: 폴더와 FTP…',
    manualesAyuda: 'cloudflared와 ngrok 단계별 안내(FTP·TCP 주의사항 포함).',
    dominiosAyuda: '모든 프로젝트의 도메인과 서브도메인 개요.',
    irAProyectos: '프로젝트로 이동',
    compartir: {
      enlace: '폴더 또는 파일 공유…',
      ayuda: '사이트 없이 폴더 또는 파일 하나를 게시합니다(읽기 전용).',
    },
  },
  reverb: {
    titulo: 'Reverb',
    modificado:
      '이 프로젝트의 Reverb 프로세스에 WolfCore Dev의 명령이 없습니다(다른 호스트, 프로그램 또는 포트). 켜면 127.0.0.1에서만 수신 대기하는 표준 프로세스로 교체됩니다.',
    ayuda: 'Laravel WebSockets, 127.0.0.1에서만.',
    puerto: (p) => `포트 ${p}`,
    interruptor: (dominio) => `${dominio}의 Reverb 켜기 또는 끄기`,
    activarTitulo: 'Reverb를 켜시겠습니까?',
    activarTexto: (dominio) =>
      `${dominio}에서 "php artisan reverb:start"가 실행되며, 사용 가능한 포트의 127.0.0.1에서만 수신 대기합니다. 프로젝트의 코드는 해당 프로젝트의 PHP로 실행됩니다.`,
    desactivarTitulo: 'Reverb를 끄시겠습니까?',
    desactivarTexto:
      '프로세스가 중지되고 프로젝트에서 제거됩니다. .env의 REVERB_* 변수는 건드리지 않습니다.',
    activar: '켜기',
    desactivar: '끄기',
    proponer: 'REVERB_* 변수 제안',
    tituloError: 'Reverb',
    estados: { apagado: '중지됨', iniciando: '시작 중', encendido: '실행 중', error: '실패' },
  },
  ftpSitio: {
    compartirNota:
      'FTP는 로컬 네트워크 전용입니다. 비밀번호와 파일을 암호화하지 않고 전송하므로 인터넷 터널로 공유하지 않습니다.',
    compartirIr: '임시 링크로 폴더 또는 파일 공유',
  },
  ia: {
    plantillas: {
      abrirArchivo: '.json 파일 열기…',
      oPegar: '또는 내보낸 파일의 텍스트를 붙여 넣으세요:',
      guardadoArchivo: (n: number) => `템플릿을 파일에 저장했습니다(${n}개, 키 없음).`,
      vistaPrevia: (n: number) => `제공자 ${n}개를 키 없이 추가합니다:`,
      yaExiste: '이 이름의 제공자가 이미 있습니다. 가져오려면 다른 이름을 지정하세요.',
      nuevoNombre: (nombre: string) => `"${nombre}"의 새 이름`,
      exportar: '템플릿 내보내기',
      importar: '템플릿 가져오기',
      exportado: (n: number) => `템플릿을 복사했습니다(${n}). 키는 포함되지 않습니다.`,
      titulo: '제공업체 템플릿 가져오기',
      pegar: '내보낸 텍스트를 여기에 붙여넣으세요',
      revisar: '검토',
      sinClaves:
        '템플릿에는 키가 없습니다. 각 제공업체가 자신의 키를 요청합니다. 파일에 이상한 내용(키, 안전하지 않은 주소)이 있으면 전체가 거부됩니다.',
      importarN: (n: number) => `${n}개 가져오기`,
      importado: (n: number) => `${n}개를 가져왔습니다(키 없음: 각각 키를 추가하세요).`,
    },
    dialogo: {
      nombreObligatorio: '공급자 이름을 입력하십시오.',
      urlInvalida:
        '주소는 https://로 시작해야 합니다. 암호화 없이 쓸 수 있는 것은 http://127.0.0.1(본인 컴퓨터)뿐이며, 사용자·공백·매개변수는 안 됩니다.',
      claveLarga: '키가 너무 깁니다(최대 512자). 키만 붙여넣었는지 확인하십시오.',
      claveMalFormada: '키에는 공백, 줄바꿈, 악센트 문자를 쓸 수 없습니다.',
      avanzado: '고급',
    },
    guia: {
      titulo: '빠른 안내: 클라우드 AI',
      queEs:
        '클라우드 제공업체는 자체 서버에서 AI 모델을 실행하는 회사입니다. 이 컴퓨터에 모델을 설치하는 대신 본인 계정으로 인터넷을 통해 사용합니다.',
      apiKey:
        'API 키는 제공업체가 발급하는 긴 비밀번호입니다. WolfCore Dev는 이 컴퓨터에 암호화하여 저장하고, 설정 파일에는 쓰지 않으며 다시 표시하지 않습니다.',
      plantilla: '이 템플릿 사용',
      openrouter:
        '하나의 계정과 하나의 키로 여러 회사의 많은 모델을 쓸 수 있으며 일부는 무료입니다. 여러 모델을 시험해 보기에 편리합니다.',
      nvidia:
        'build.nvidia.com의 카탈로그이며 OpenAI 호환 인터페이스를 제공합니다(https://integrate.api.nvidia.com/v1). 키는 해당 웹사이트에서 발급받습니다.',
      omniroute:
        '내 컴퓨터에서 실행되는 게이트웨이(npm 패키지 “omniroute”, MIT 라이선스)로, 하나의 로컬 주소에서 요청을 여러 제공업체로 나눠 보냅니다: http://127.0.0.1:20128/v1.',
      comprobando: 'OmniRoute 확인 중…',
      instalado: '설치됨(버전 {version}).',
      instaladoSinVersion: '설치됨.',
      noInstalado:
        '설치된 것을 찾지 못했습니다. WolfCore Dev가 이 명령으로 대신 설치할 수 있습니다:',
      comprobar: '다시 확인',
      anadir: 'OmniRoute를 제공업체로 추가',
      anadido: 'OmniRoute가 이미 제공업체 목록에 있습니다.',
      anadidoOk:
        'OmniRoute를 추가했습니다. 액세스 키가 아직 없습니다. OmniRoute 대시보드에서 만들고 제공업체를 편집할 때 붙여넣으세요.',
      cuandoTitulo: '어떤 것이 맞을까요?',
      cuandoOpcion: '선택지',
      cuandoSi: '이런 경우에 적합합니다',
      cuandoLocalNombre: '로컬 모델',
      cuandoFilas: {
        gemini: '카드 없이 무료로 Google 모델(AI Studio)로 시작하고 싶을 때.',
        groq: 'gpt-oss-120b 같은 오픈 모델을 무료 요금제로 쓰고 싶을 때.',
        openrouter:
          '계정 하나와 키 하나로 여러 회사의 많은 모델을 써 보고 싶을 때(«:free»가 붙은 모델은 무료입니다).',
        mistral: 'Mistral 모델을 쓰고 싶고 비용을 내도 괜찮을 때(API 무료 사용은 없어졌습니다).',
        cerebras:
          'gpt-oss-120b 같은 큰 오픈 모델을 5 USD 크레딧으로 써 보고 싶을 때(결제 수단이 필요합니다).',
        huggingface:
          '이미 Hugging Face를 쓰고 있고, 사용한 만큼 결제하거나 PRO 계정의 월 크레딧으로 모델을 쓰고 싶을 때.',
        cloudflare: '선결제 없이 하루 무료 할당량(하루 뉴런 10,000개)을 쓰고 싶을 때.',
        nvidia: '이미 NVIDIA 계정이 있거나 그 모델을 쓰고 싶을 때(테스트용 이용은 무료입니다).',
        omniroute: '여러 공급자나 무료 할당량을 쓰면서 모두를 하나의 로컬 주소로 묶고 싶을 때.',
        local:
          '아무것도 컴퓨터 밖으로 나가지 않기를 원하거나 인터넷과 할당량에 의존하고 싶지 않을 때: 다른 탭에서 Ollama나 LM Studio를 사용하세요.',
      },
      omni: {
        paso1: '1. 설치',
        paso2: '2. 시작',
        paso3: '3. 패널에서 키 만들기',
        paso4: '4. 공급자로 추가',
        iniciar: 'OmniRoute 시작',
        iniciarAyuda:
          'WolfCore Dev가 백그라운드에서 127.0.0.1에서만 시작하며(다른 컴퓨터에서는 보이지 않음) 앱을 닫으면 중지합니다.',
        arrancando: 'OmniRoute 시작 중… 처음에는 최대 1분 정도 걸릴 수 있습니다.',
        detener: '중지',
        gestionado: '실행 중: WolfCore Dev가 {host}:{puerto}에서 시작했습니다.',
        ajeno:
          '{host}:{puerto}에서 무언가가 응답하지만 WolfCore Dev가 시작한 것이 아닙니다(여기서 중지할 수 없음). 사용자의 OmniRoute라면 3단계로 진행하세요.',
        terminal: '명령으로 터미널 열기',
        comandoAyuda: '또는 터미널에서 직접 시작하세요(버튼은 이미 127.0.0.1에 바인딩합니다):',
        errorProceso: 'OmniRoute가 시작 중에 중지되었습니다. 로그의 마지막 줄을 확인하세요.',
        registro: 'OmniRoute 로그(마지막 줄)',
        sinAtar: 'WolfCore Dev 종료와 연결하지 못했습니다. 나가기 전에 중지하세요.',
        panel: 'OmniRoute 패널 열기',
        panelAyuda:
          '패널에서 “Endpoints”로 이동해 API 키를 만들고 복사하세요. 처음에는 접속 비밀번호를 만들라고 합니다.',
        clave: 'OmniRoute API 키',
        claveAyuda:
          '필수: OmniRoute 패널에서 만든 키를 붙여 넣으세요. 다른 키와 마찬가지로 이 컴퓨터에 암호화되어 저장되며 다시 표시되지 않습니다.',
        anadirProbar: '추가하고 연결 테스트',
        guardarProbar: '키 저장 후 테스트',
        sigueSinResponder: '확인함: {host}:{puerto}에서 여전히 응답하지 않습니다.',
        responde: '확인함: {host}:{puerto}에서 무언가가 응답합니다.',
        claveAuto:
          '비워 두면 WolfCore Dev가 생성한 키를 사용합니다. 패널에서 만든 다른 키를 붙여 넣을 수도 있습니다. 암호화되어 저장되며 다시 표시되지 않습니다.',
        claveWolf:
          'WolfCore Dev가 키 필수로 시작했습니다. 전용 키를 생성해 이 컴퓨터에 암호화하여 저장하고 공급자에 자동으로 설정합니다. 패널에서 다른 키를 만들 필요가 없습니다.',
        ajenoSinControl:
          'WolfCore의 제어 밖에서 실행 중입니다. 키를 요구하지 않으면 이 컴퓨터의 어떤 프로그램이든 사용할 수 있습니다.',
      },
      documentacion: '문서',
    },
    pestanas: { etiqueta: 'AI 섹션', agentes: '에이전트', nube: '클라우드', local: '로컬 모델' },
    nube: {
      agregarAyuda:
        '자신의 키로 클라우드 AI 서비스를 등록합니다. 위의 안내는 같은 양식을 미리 채워서 엽니다. 안내에 없는 서비스에는 이 버튼을 사용하세요.',
    },
  },
  iaProyecto: {
    hostPrivado:
      '기본 URL이 로컬 네트워크의 컴퓨터 또는 링크 로컬 주소를 가리킵니다. 키가 해당 컴퓨터로 전송됩니다. 본인의 신뢰할 수 있는 컴퓨터인지 확인해 주세요.',
    pestanas: {
      uso: '사용량',
      combos: '콤보',
      reglas: '규칙',
    },
    reglas: {
      editarAyuda:
        '여기서 파일의 나머지 부분을 바꿀 수 있습니다. WolfCore Dev 블록(표시 사이)은 편집할 수 없고 그대로 유지됩니다. 변경 사항을 보여 주고, 쓰기 전에 날짜가 붙은 사본을 저장합니다.',
      estadoExiste: (kb: string) => `있음 · ${kb}`,
      estadoNuevo: '없음: 저장할 때 만들어집니다',
      guardarCambios: '변경 사항 저장',
      editorEtiqueta: '파일 내용',
      titulo: '프로젝트용 AI 규칙',
      proyecto: '프로젝트',
      archivo: '파일',
      vistaPrevia: '미리 보기 표시',
      cambios: '변경 사항',
      acciones: {
        borrar: '파일이 삭제됩니다. WolfCore Dev 규칙만 들어 있었습니다.',
        crear: '블록이 포함된 파일이 생성됩니다.',
        agregar: '블록이 끝에 추가됩니다.',
        reemplazar: '기존 블록이 업데이트됩니다.',
        quitar: '블록이 제거됩니다.',
        sin_cambios: '변경할 내용이 없습니다.',
      },
      copia: '쓰기 전에 현재 파일의 날짜가 붙은 사본을 저장합니다.',
      escribir: '프로젝트에 쓰기',
      quitar: '프로젝트에서 제거',
      confirmarEscribir: (archivo: string) => `${archivo}에 규칙을 쓰시겠습니까?`,
      confirmarQuitar: (archivo: string) => `${archivo}에서 WolfCore Dev 블록을 제거하시겠습니까?`,
      hecho: (archivo: string) => `${archivo}이(가) 업데이트되었습니다.`,
      hechoCopia: '이전 파일의 사본을 저장했습니다.',
      sinProyectos: '아직 프로젝트가 없습니다.',
    },
    combos: {
      salud: {
        sinDatos: '측정 안 됨',
        sano: '응답 양호',
        lento: '느림',
        falla: '실패',
        medir: '측정',
        ayuda:
          '모델 목록(내 데이터는 전송하지 않음)과 콤보 테스트로 측정하며, 이번 세션에서만 유효합니다.',
      },
      titulo: 'AI 콤보',
      intro:
        '콤보는 제공업체, 모델, 에이전트를 묶은 것으로, 주 제공업체가 실패할 때를 대비한 예비 제공업체를 둘 수 있습니다. 프로젝트의 .env에 한 번에 적용됩니다. 키는 콤보에 저장되지 않고 .env에도 쓰이지 않으며 암호화된 저장소에 그대로 남습니다.',
      nuevo: '새 콤보',
      vacio: '아직 콤보가 없습니다.',
      sinProveedores: '먼저 클라우드 탭에서 제공업체를 추가해 주세요.',
      sinModelo: '제공업체 모델',
      sinAgente: '에이전트 없음',
      proveedorBorrado: '제공업체가 삭제됨',
      respaldosEtiqueta: '예비',
      editar: '편집',
      borrar: '삭제',
      aplicar: '프로젝트에 적용',
      probar: '체인 테스트',
      form: {
        estrategias: {
          prioridad: '우선순위',
          rapida: '가장 빠른 것',
          rotacion: '순환',
        },
        estrategia: '전략',
        estrategiaAyuda:
          '우선순위: 지정한 순서대로. 가장 빠른 것: 가장 빨리 응답한 곳부터(“측정”과 테스트로 측정). 순환: 매번 다른 곳부터 시작.',
        plazo: '각 제공업체를 기다릴 시간(초)',
        plazoAyuda: '제공업체가 멈춰서 그 시간 안에 응답하지 않으면 다음으로 넘어갑니다(3~60).',
        tituloNuevo: '새 콤보',
        tituloEditar: '콤보 편집',
        nombre: '이름',
        proveedor: '제공업체',
        modelo: '모델',
        modeloAyuda: '비워 두면 제공업체의 모델을 사용합니다.',
        agente: '에이전트',
        respaldos: '예비 제공업체',
        respaldosAyuda:
          '이전 제공업체가 할당량, 잔액, 시간 초과 또는 오류로 실패하면 순서대로 시도합니다. 제공업체당 한 번만 시도합니다.',
      },
      borrarTitulo: (nombre: string) => `콤보 "${nombre}"을(를) 삭제하시겠습니까?`,
      borrarTexto: '콤보만 삭제되며 제공업체와 키는 변경되지 않습니다.',
      aplicarDialogo: {
        quitaClave:
          '.env의 현재 AI 블록에 "프로젝트에서 사용"으로 기록된 키가 있습니다. 콤보를 적용하면 .env에서 제거됩니다(날짜가 붙은 사본에는 남습니다).',
        quitarClave: '.env에서 키 제거',
        titulo: (nombre: string) => `"${nombre}" 적용`,
        proyecto: '프로젝트',
        bloque: '.env에 쓰일 블록',
        existeEnv: '.env가 이미 있습니다. 날짜가 붙은 사본을 저장합니다.',
        sinEnv: '.env가 생성됩니다.',
        conflictos: (claves: string) =>
          `.env에 ${claves}이(가) 이미 다른 값으로 정의되어 있습니다.`,
        reemplazar: '해당 변수 바꾸기',
        avisoClave: (proveedor: string) =>
          `이 블록은 ${proveedor}의 키를 쓰지 않습니다. 프로젝트에 필요하면 클라우드 탭의 "프로젝트에서 사용"을 이용해 주세요. 확인을 요청합니다.`,
        escribir: '.env에 쓰기',
        hecho: '.env가 업데이트되었습니다.',
        hechoCopia: '이전 .env의 사본을 저장했습니다.',
      },
      prueba: {
        titulo: '테스트 메시지',
        texto:
          '아주 짧은 테스트 메시지를 제공업체 체인으로 보내며 계정의 토큰이 사용됩니다. 프로젝트의 내용은 전송되지 않습니다.',
        enviar: '보내기',
        respondio: (nombre: string) => `${nombre}이(가) 응답했습니다.`,
        respondioRespaldo: (nombre: string) => `예비 제공업체가 응답했습니다: ${nombre}.`,
        fallo: '응답한 제공업체가 없습니다.',
        intentos: {
          ok: '응답함',
          limite: '할당량 소진',
          sin_saldo: '잔액 소진',
          plazo: '시간 내 응답 없음',
          sin_red: '연결 없음',
          error: '서버 오류',
          sin_clave: '저장된 키 없음',
          sin_modelo: '모델 없음',
          tope: '제한 시간 도달',
        },
      },
    },
  },
  iaLocal: {
    progreso: {
      quedan: (t) => `${t} 남음`,
      resumenTiempos: (total, manifiesto, descarga, verificacion, guardado) =>
        `소요 시간 ${total}: 매니페스트 ${manifiesto}, 다운로드 ${descarga}, 검증 ${verificacion}, 저장 ${guardado}.`,
    },
    compat: {
      capacidades: {
        vision: '비전',
        herramientas: '도구',
        razonamiento: '추론',
        codigo: '코드',
        embeddings: '임베딩',
        contextoLargo: '긴 컨텍스트',
        aviso: '기능은 알려진 모델 표에서 가져옵니다. 표에 없는 모델은 아무것도 표시하지 않습니다.',
      },
      etiquetas: {
        recomendado: '추천',
        liviano: '가벼움',
        equilibrado: '균형',
        pesado: '무거움',
        dificil: '이 컴퓨터에서는 어려움',
      },
      sugerenciaVram:
        '사용 중인 컴퓨터에는 약 {b}B까지의 모델을 권장합니다. 그래픽 카드 메모리에 들어갑니다.',
      sugerenciaRam: '사용 중인 컴퓨터에는 약 {b}B까지의 모델을 권장합니다. RAM에서 실행됩니다.',
      sugerenciaPequena: '사용 중인 컴퓨터에는 매우 작은 모델(1B 미만)만 권장합니다.',
      sugerenciaDesconocida: '컴퓨터의 하드웨어를 읽지 못하여 권장 사항이 없습니다.',
      aviso: '참고용 안내일 뿐이며, 어떤 모델이든 다운로드할 수 있습니다.',
      comprobando: '컴퓨터를 확인하는 중…',
      niveles: {
        recomendado: '권장',
        lento: '느릴 수 있음',
        'no-cabe': '들어가지 않음',
        desconocido: '데이터 없음',
      } as Record<string, string>,
      motivos: {
        'cabe-vram':
          '그래픽 카드 메모리에 여유 있게 들어갑니다(필요 약 {necesario}, 사용 가능 {disponible}).',
        'justo-vram':
          '그래픽 카드에 들어가지만 빠듯합니다(필요 약 {necesario}, 사용 가능 {disponible}).',
        'solo-ram':
          '그래픽 카드에 들어가지 않아 RAM에서 실행됩니다(필요 약 {necesario}, 사용 가능 {disponible}). 더 느립니다.',
        'cabe-ram': 'RAM에 여유 있게 들어갑니다(필요 약 {necesario}, 사용 가능 {disponible}).',
        'ram-justo':
          'RAM에 들어가지만 빠듯합니다(필요 약 {necesario}, 사용 가능 {disponible}). 느릴 수 있습니다.',
        'cpu-limite':
          'RAM에는 여유 있게 들어가지만(필요 약 {necesario}, 사용 가능 {disponible}), 사용할 수 있는 그래픽 카드가 없어 CPU가 느리게 계산합니다. 느릴 수 있습니다.',
        'sin-memoria':
          '메모리가 약 {necesario} 필요하지만 컴퓨터에는 약 {disponible}이(가) 있습니다.',
        'sin-disco': '다운로드할 디스크 여유 공간이 부족합니다({disponible} 남음).',
        'tamano-desconocido':
          '모델 크기를 확인하지 못했습니다(Ollama 레지스트리에 연결할 수 없음).',
        'equipo-desconocido': '컴퓨터의 메모리를 읽지 못했습니다.',
      } as Record<string, string>,
    },
    descargar: {
      coincidencias: '일치하는 모델',
      sinCoincidencias:
        '일치하는 알려진 모델이 없습니다. ollama.com/library의 정확한 이름을 입력하실 수 있습니다.',
      confirmarTexto: '다운로드는 언제든지 취소할 수 있으며, 이미 받은 부분은 삭제됩니다.',
      tamano: (t) => `다운로드 크기: ${t}.`,
      tamanoDesconocido:
        '크기를 확인할 수 없습니다(Ollama 레지스트리에 연결할 수 없음). 모델은 보통 1 GB에서 40 GB 이상입니다.',
      libre: (l) => `모델 디스크의 여유 공간: ${l}.`,
      libreDesconocido: '디스크의 여유 공간을 확인할 수 없습니다.',
      sinEspacio: (t, l) =>
        `공간이 부족합니다. 모델에 ${t}이(가) 필요하지만 여유 공간은 ${l}뿐입니다. 공간을 확보하거나 더 작은 모델을 선택하십시오.`,
    },
  },
  proyectos: {
    github: {
      comprobando: 'GitHub 연결을 확인하는 중…',
    },
    asistente: { ruby: 'Ruby', maven: 'Maven', gradle: 'Gradle' },
    tarjeta: {
      abrirBaseAdminer: (base: string) => `Adminer에서 «${base}» 열기`,
      opcionPgAdmin: 'pgAdmin에서 열기',
      verEnBases: '데이터베이스에서 보기',
      conectarRedis: 'Redis에 연결',
      redisYaConectado: (url: string) => `.env가 이미 ${url}을(를) 사용합니다.`,
      redisDistintaTitulo: 'REDIS_URL에 이미 다른 값이 있습니다',
      redisDistintaTexto: (url: string) =>
        `같은 줄에서 ${url}(으)로 바뀝니다. 먼저 미리 보기가 표시되고 .env 사본이 저장됩니다.`,
      redisDistintaConfirmar: '변경 확인',
    },
  },
  panel: {
    actividadDisco: {
      titulo: '디스크',
      unidad: '드라이브',
      activo: '활성',
      ayudaActivo: '활성 시간: 드라이브가 읽거나 쓰고 있던 시간의 비율입니다.',
      lectura: '읽기',
      escritura: '쓰기',
      tipo: '유형',
      tipoAyuda:
        '드라이브 유형과 연결 방식입니다. Windows는 폼 팩터(M.2 또는 2.5인치)를 알려 주지 않으며, NVMe SSD는 거의 항상 M.2입니다.',
      noDisponible: '이 시스템에서는 디스크 활동을 사용할 수 없습니다.',
      graficaActivo: (unidad: string, valor: string) =>
        `디스크 ${unidad}의 최근 5분 활성 시간 그래프, 현재 ${valor}`,
      graficaTransferencia: (unidad: string, lectura: string, escritura: string) =>
        `디스크 ${unidad}의 최근 5분 읽기 및 쓰기 그래프, 읽기 ${lectura}, 쓰기 ${escritura}`,
    },
    insignias: { memoriaAlta: '메모리 사용량 높음' },
    discos: {
      salud: '디스크 상태',
      titulo: '디스크 공간',
      leyendo: '디스크를 읽는 중…',
      sistema: '시스템',
      datos: 'WolfCore 데이터',
      ambos: '시스템 및 WolfCore 데이터',
      libre: (unidad, libre, pct) => `${unidad} ${libre} 여유(${pct} %)`,
      poco: '여유 공간 부족',
      casiLleno: '공간이 거의 없음',
      liberar: '공간 확보',
      versiones: '사용하지 않는 버전 정리',
      temporales: 'WolfCore 임시 파일 및 캐시 정리',
      ocupaMas: '공간을 가장 많이 차지하는 항목 보기',
    },
    alertas: {
      externo: (servicio: string, programa: string) =>
        `${servicio}이(가) 이미 WolfCore Dev 밖에서 실행 중입니다(${programa}). 그대로 사용하거나 닫아서 WolfCore Dev가 관리하도록 하실 수 있습니다.`,
      grupo: (n) => `발견된 문제(${n})`,
      verTodos: (n) => `${n}개 모두 표시`,
      verMenos: '간략히 보기',
      masAcciones: '추가 작업',
    },
    procesos: { resto: '기타 서비스' },
  },
  captura: {
    copiarTexto: '캡처의 텍스트 복사(이미지를 텍스트로, 이 컴퓨터에서 처리)',
    textoCopiado: (n: number) => `텍스트를 복사했습니다(${n}자)`,
    textoSinMotor: '이미지 읽기를 사용할 수 없습니다.',
    textoSinIdioma: '캡처의 텍스트를 읽으려면 도구 › 이미지를 텍스트로에서 언어를 설치하세요.',
    textoVacio: '캡처에서 텍스트를 찾지 못했습니다.',
    errorTexto: '캡처의 텍스트를 읽지 못했습니다.',
    grabacion: {
      errores: {
        permiso:
          '시스템에서 녹화를 허용하지 않았습니다. 화면 녹화(또는 마이크) 권한을 허용한 뒤 다시 시도하세요.',
        sin_fuente: '선택한 화면 또는 창이 더 이상 없습니다. 목록을 새로 고치고 다시 선택하세요.',
        codec: '이 컴퓨터에서는 WebM 동영상을 인코딩할 수 없습니다.',
        escritura: '녹화를 디스크에 쓸 수 없습니다. 남은 공간을 확인하세요.',
        otro: '오류로 녹화가 중지되었습니다. 가능한 경우 그때까지 녹화된 내용은 보존되었습니다.',
      },
      calidades: {
        baja: '낮음',
        media: '보통',
        alta: '높음',
      },
      ayuda:
        '전체 화면, 창 또는 영역을 WebM 또는 MP4 동영상으로 녹화합니다. 모든 작업은 이 컴퓨터에서 이루어지며 어떤 서비스에도 업로드되지 않습니다. 사용자가 확인하지 않으면 절대 녹화되지 않습니다.',
      noDisponible: '이 컴퓨터에서는 지금 화면을 녹화할 수 없습니다.',
      queGrabar: '녹화 대상',
      pantalla: '전체 화면',
      ventana: '창 하나',
      area: '영역 하나',
      actualizarLista: '목록 새로 고침',
      sinPantallas: '화면을 찾지 못했습니다.',
      sinVentanas: '녹화할 수 있는 열린 창이 없습니다.',
      elegirArea: '영역 선택…',
      otraArea: '다른 영역 선택…',
      areaAyuda: '화면에서 드래그하여 녹화할 사각형을 지정하세요.',
      areaElegida: (ancho, alto) => `선택한 영역: ${ancho}×${alto} px`,
      opciones: '옵션',
      audioSistema: '시스템 오디오',
      audioSoloWindows: '시스템 오디오는 Windows에서만 녹음할 수 있습니다.',
      microfono: '마이크',
      microfonoDispositivo: '마이크 장치',
      microfonoPredeterminado: '시스템 기본값',
      buscarMicrofonos: '마이크 찾기',
      microfonoAyuda:
        '찾는 동안 장치 이름을 읽기 위해 마이크를 잠깐 사용하며 아무것도 녹음되지 않습니다.',
      fps: '초당 프레임',
      calidad: '품질',
      cuentaAtras: '3초 카운트다운',
      excluirWolf: '녹화에서 WolfCore 숨기기',
      excluirAyuda:
        'WolfCore 창(및 플로팅 표시기)은 동영상에 나타나지 않습니다. 사용자에게는 계속 보입니다.',
      atajoDetener: '중지 단축키',
      pulseAtajo: '키를 누르세요…',
      cambiar: '변경',
      atajoAyuda: '단축키는 녹화 중에만 등록되며 끝나면 해제됩니다.',
      topeDuracion: '최대 길이',
      minutos: '분',
      topeTamano: '최대 크기',
      privacidad:
        '선택한 화면에 나타나는 모든 것이 녹화됩니다(비밀번호, 메시지, 알림 포함). 보여주고 싶지 않은 것은 시작 전에 닫으세요.',
      iniciar: '녹화 시작…',
      formatoNota:
        'WebM(VP9 또는 VP8, 오디오는 Opus)으로 저장됩니다. MP4로 변환하려면 ffmpeg가 필요하지만 아직 WolfCore Dev 카탈로그에 없어서 변환하거나 내려받지 않습니다.',
      alternativaTitulo: '대안: 시스템 기본 녹화기',
      confirmarTitulo: '녹화를 시작할까요?',
      confirmarTexto: '녹화될 내용을 확인하세요. “녹화 시작”을 눌러야만 시작됩니다.',
      si: '예',
      no: '아니요',
      confirmarDetener: '중지 방법',
      confirmarDetenerValor: (atajo) => `표시기의 중지 버튼 또는 ${atajo}`,
      confirmarLimite: '다음에 도달하면 자동 중지',
      confirmarLimiteValor: (minutos, mb) => `${minutos}분 또는 ${mb} MB`,
      empezar: '녹화 시작',
      cancelar: '취소',
      enCursoTitulo: '녹화 진행 중',
      grabando: '녹화 중',
      enPausa: '일시 중지됨',
      guardando: '저장 중…',
      preparando: '준비 중…',
      pausar: '일시 중지',
      reanudar: '다시 시작',
      detener: '중지',
      cercaDuracion: '곧 시간 제한에 도달하여 자동으로 중지됩니다.',
      cercaTamano: '곧 크기 제한에 도달하여 자동으로 중지됩니다.',
      atajoEnCurso: (atajo) => `중지 단축키: ${atajo}`,
      atajoOcupado: '다른 프로그램이 단축키를 사용 중입니다. 중지 버튼을 사용하세요.',
      terminadaTitulo: '녹화 완료',
      recuperadaTitulo: '이전 세션에서 복구한 녹화',
      guardadaEn: '저장 위치:',
      sinGuardar: '아직 저장되지 않았습니다. 임시 폴더에 있습니다.',
      verVista: '미리 보기 열기',
      guardar: '다른 이름으로 저장…',
      descartar: '삭제',
      nueva: '새 녹화',
    },
    guiaArea: '드래그하여 녹화할 영역을 선택하세요. Esc로 취소합니다.',
    guiaTexto: '드래그해 텍스트를 읽을 영역을 고르세요. Esc를 누르면 취소됩니다.',
    errorArea: '영역이 너무 작습니다. 다른 영역을 선택하세요.',
    realce: {
      titulo: '텍스트 강조',
      ninguno: '없음',
      contorno: '윤곽선',
      sombra: '그림자',
    },
    barra: '그리기 도구',
    herramientas: {
      recuadro: '사각형',
      flecha: '화살표',
      linea: '선',
      resaltador: '형광펜',
      texto: '텍스트',
      pixelar: '모자이크',
      pixelarAyuda: '모자이크(민감한 데이터에는 안전하지 않습니다. "가리기"를 사용하십시오)',
      ocultar: '가리기',
      ocultarAyuda: '단색으로 채워 가리기(민감한 데이터에 권장)',
    },
    deshacer: '실행 취소',
    rehacer: '다시 실행',
    copiar: '복사',
    copiarAyuda:
      '클립보드에 복사합니다. Windows 클립보드는 이를 기록에 보관하거나 다른 기기와 동기화할 수 있습니다.',
    guardar: '저장…',
    alConversor: '이미지 변환기로 보내기',
    cerrar: '취소(Esc)',
    nuevaSeleccion: '다시 선택',
    color: '색상',
    grosor: '두께',
    formato: '형식',
    cargando: '캡처를 준비하는 중…',
    guiaRegion: '드래그하여 영역을 선택하십시오. Esc를 누르면 취소됩니다.',
    guiaVentana: '캡처할 창을 선택하십시오. Esc를 누르면 취소됩니다.',
    sinVentanas: '캡처할 수 있는 창이 없습니다.',
    textoPlaceholder: '입력한 후 Enter를 누르십시오',
    copiada: '클립보드에 복사했습니다',
    guardada: (archivo) => `${archivo}에 저장했습니다`,
    errorCargar: '캡처를 열 수 없습니다.',
    errorCopiar: '이미지를 복사할 수 없습니다.',
    errorGuardar: '이미지를 저장할 수 없습니다.',
    errorConversor: '이미지를 변환기로 보낼 수 없습니다.',
    errorVentana: '해당 창을 캡처할 수 없습니다.',
    dimensiones: (ancho, alto) => `${ancho}×${alto} px`,
    panel: {
      cuentaPantalla: (segundos: number): string =>
        `${segundos}초 후 화면 전체를 캡처합니다. 그 순간 보이는 모든 것(다른 프로그램 포함)이 찍힙니다.`,
      pestanas: '캡처 또는 녹화',
      pestanaCaptura: '캡처',
      pestanaGrabacion: '녹화',
      ayuda:
        '모든 작업은 이 컴퓨터에서 이루어집니다. 캡처는 어떤 서비스에도 업로드되지 않으며, 저장하기 전에는 디스크에 기록되지 않습니다. WolfCore Dev 창은 이미지에 나타나지 않도록 잠시 숨겨집니다.',
      region: '영역',
      regionAyuda: '화면에서 드래그하여 영역을 선택합니다.',
      ventana: '창',
      ventanaAyuda: '열려 있는 창 중 하나를 선택합니다.',
      pantalla: '전체 화면',
      pantallaAyuda: '커서가 있는 화면입니다.',
      atajoActivo: (atajo) => `전역 단축키 사용 중: ${atajo}(영역).`,
      atajoInactivo: '전역 단축키가 없습니다. 설정에서 켜십시오.',
      noDisponible: '이 컴퓨터에서는 화면 캡처를 사용할 수 없습니다.',
      permisoDenegado: '화면 녹화 권한이 없습니다. 시스템 설정에서 WolfCore Dev에 대해 켜십시오.',
      ocupada: '이미 캡처가 진행 중입니다.',
    },
    ajustes: {
      titulo: '화면 캡처',
      descripcion:
        '간단한 편집기로 영역, 창 또는 전체 화면을 캡처합니다. 완전히 로컬에서 동작하며, 사용자가 결정하기 전에는 아무것도 업로드하거나 저장하지 않습니다.',
      activar: '전역 단축키',
      activarAyuda:
        '기본값은 꺼짐입니다. 켜면 다른 프로그램이 사용하지 않을 때만 등록되며, WolfCore Dev를 닫으면 해제됩니다.',
      atajo: '조합',
      grabar: '변경',
      grabando: '조합을 누르십시오…',
      grabandoAyuda:
        'Ctrl 또는 Super를 다른 수정 키(예: Ctrl+Alt+Shift) 및 문자, 숫자 또는 F 키와 함께 사용하십시오. Ctrl+C 같은 일반적인 단축키는 피하십시오.',
      formato: '저장 시 형식',
      activado: (atajo) => `단축키 ${atajo}을(를) 켰습니다.`,
      desactivado: '단축키를 껐습니다.',
      ocupado: (atajo) =>
        `단축키 ${atajo}은(는) 이미 다른 프로그램에서 사용 중이므로 아무것도 변경하지 않았습니다. 다른 조합을 시도하십시오.`,
      ocupadoInicio:
        '저장된 단축키가 이미 다른 프로그램에서 사용 중이어서 등록되지 않았습니다. 다른 조합을 선택하십시오.',
      sinPermiso: 'macOS에서는 화면 녹화 권한이 필요하며, 처음 캡처할 때 요청됩니다.',
      formatoGuardado: '형식을 저장했습니다.',
    },
  },
  ajustes: {
    telegram: {
      activoAyudaConectado:
        '켜짐: WolfCore Dev가 Telegram에 연결되어 있습니다. Telegram으로만 나가며 포트를 열지 않습니다.',
      activoAyudaSinConexion: '켜져 있지만 아직 Telegram에 연결되지 않았습니다.',
      vinculoTitulo: '연결된 채팅',
      vinculoAyuda:
        '비공개 채팅 하나만 봇을 사용할 수 있습니다. 본인의 Telegram 계정에서 봇에 /start 를 보내면 여기에 표시되어 승인할 수 있습니다. 승인하기 전에는 봇이 아무것도 하지 않습니다.',
      esperando: '누군가 봇에 /start 를 보내기를 기다리는 중…',
      pendientesTitulo: '/start 를 보낸 채팅',
      sinUsuario: '@사용자 이름 없음',
      aprobar: '승인',
      descartar: '무시',
      aprobarTitulo: '이 채팅을 연결하시겠습니까?',
      aprobarTexto:
        '{nombre}({usuario}, id {id})이(가) 서비스 상태를 보고, 켜고 끄고(확인 후), Zen-Pas에게 질문할 수 있게 됩니다. 본인일 때만 승인하십시오.',
      aprobarConfirmar: '예, 제 채팅입니다',
      vinculado: '{nombre}({usuario}, id {id})와 연결되었습니다.',
      desvincular: '연결 해제',
      desvincularTitulo: '이 채팅 연결을 해제하시겠습니까?',
      desvincularTexto:
        '봇이 이 채팅에 더 이상 응답하거나 알림을 보내지 않습니다. 나중에 다른 채팅을 연결할 수 있습니다.',
      desvincularConfirmar: '연결 해제',
      avisosTitulo: 'Telegram으로 보내는 알림',
      avisosAyuda:
        '종과 같은 알림 중 선택한 것만 보냅니다. 같은 종류는 분당 최대 1건, 시간당 20건까지이며 경로나 키는 포함되지 않습니다.',
      iaTitulo: 'Zen-Pas에게 질문',
      iaAyuda: '채팅에 입력한 자유 텍스트는 Zen-Pas가 같은 규칙과 비밀 보호 장치로 답합니다.',
      iaModelo: '답변에 사용할 모델',
      iaLocal: '로컬 모델(Ollama)',
      iaNube:
        '이 모델은 클라우드에서 실행됩니다. 질문 내용이 이 컴퓨터 밖으로 전송됩니다. 봇이 처음에 알리고 “예”를 기다립니다.',
      iaNubeAceptada: '이 모델에 대해 이미 안내를 수락했습니다.',
      ignorados: '다른 채팅에서 무시한 메시지: {n}',
      registroTitulo: '로컬 기록',
      registroAyuda:
        '연결된 채팅의 수신·송신 내용이며 토큰과 키는 없습니다. 이 컴퓨터에만 저장됩니다.',
      registroVacio: '아직 기록이 없습니다.',
      registroBorrar: '기록 지우기',
      sentidoRecibido: '수신',
      sentidoEnviado: '송신',
      sentidoSistema: '시스템',
      errorGuardar: 'Telegram 변경 사항을 저장할 수 없습니다',
      titulo: 'Telegram',
      descripcion:
        'WolfCore Dev 알림을 휴대전화로 받고 비공개 채팅에서 서비스를 제어하십시오. 포트를 열지 않으며 앱이 Telegram에 연결만 합니다.',
      estadoConectado: '연결됨',
      estadoDesconectado: '연결 끊김',
      estadoError: '오류',
      estadoSinConfigurar: '설정되지 않음',
      pasosTitulo: '봇 만드는 방법(처음 한 번만)',
      paso1: '1. Telegram에서 @BotFather(파란 인증 표시가 있음)를 찾아 /newbot 을 보내십시오.',
      paso2:
        '2. 봇 이름을 정한 다음 “bot”으로 끝나는 사용자 이름(예: my_wolfcore_bot)을 정하십시오.',
      paso3:
        '3. @BotFather가 123456789:AAH… 같은 토큰을 보내 줍니다. 복사하십시오. 이 토큰을 가진 사람은 봇을 제어할 수 있으니 공유하지 마십시오.',
      paso4:
        '4. 아래에 붙여넣고 “저장 및 테스트”를 누르십시오. 이 컴퓨터에 암호화되어 저장되며 다시 표시되지 않습니다.',
      tokenEtiqueta: '봇 토큰',
      tokenPlaceholder: '123456789:AAH…',
      tokenFormato:
        'Telegram 토큰처럼 보이지 않습니다. 숫자, 콜론, 문자로 이루어지며 공백이 없어야 합니다.',
      guardarProbar: '저장 및 테스트',
      cambiar: '변경',
      probar: '테스트',
      quitar: '토큰 삭제',
      cancelar: '취소',
      tokenGuardado: '토큰 저장됨(암호화)',
      botEs: '봇은 @{usuario} 입니다.',
      abrirBot: 'Telegram에서 t.me/{usuario} 를 열고 /start 를 보내십시오.',
      probarOk: 'Telegram이 응답했습니다. 봇 @{usuario} 이(가) 작동합니다.',
      quitarTitulo: 'Telegram 토큰을 삭제하시겠습니까?',
      quitarTexto:
        '암호화된 토큰이 삭제되고 채팅 연결이 해제되며 봇이 작동을 멈춥니다. 다시 사용하려면 토큰을 다시 붙여넣어야 합니다.',
      quitarConfirmar: '토큰 삭제',
      activo: 'Telegram 사용',
      activoAyuda: '끄면 WolfCore Dev가 Telegram에 연결하지 않습니다.',
    },
    herramientas: {
      pathAbrirVariables: '환경 변수 열기',
    },
    indiceAria: '설정 섹션',
    avisos: {
      tipos: {
        'salud-disco': '디스크 상태 알림',
        'copia-seguridad': '백업 알림',
        github: githubKo.tipoAviso,
      },
    },
  },
  avisos: {
    verSaludDiscos: '디스크 상태 보기',
    hacerRespaldo: '지금 백업',
  },
  herramientas: {
    diff: {
      vacio: '비교할 텍스트를 입력하거나 불러오십시오.',
    },
    analizadorUrl: {
      copiarConClave: '복사(비밀번호 포함)',
      copiarSinClave: '비밀번호 없이 복사',
      avisoSinTls:
        '암호화되지 않은 스킴(http, ws, ftp)을 사용합니다. 네트워크로 오가는 내용은 읽히거나 변조될 수 있습니다.',
      avisoCredenciales:
        '이 URL에는 사용자 이름이나 비밀번호가 들어 있습니다. 공유하거나 눈에 띄는 곳에 두지 마세요. 본 사람은 누구나 사용할 수 있습니다.',
      avisoHomografo:
        '이름에 여러 문자 체계가 섞여 있거나 라틴 문자와 비슷한 글자가 쓰였습니다({etiquetas}). 다른 사이트를 흉내 내는 동형 문자일 수 있습니다.',
      avisoRastreo: '추적 링크로 보입니다: {claves}.',
      avisoEsquema: '스킴이 없어 https://로 간주했습니다.',
      quitarRastreo: '추적 제거',
      resultado: '결과 URL',
      componente: '구성 요소 인코딩/디코딩',
      componenteAyuda: '매개변수 값이나 경로 세그먼트에 유용합니다(퍼센트 인코딩: 공백 = %20).',
      codificar: '인코딩',
      decodificar: '디코딩',
      decodificarMal: '올바른 % 시퀀스가 아니어서 디코딩할 수 없습니다.',
      ayuda:
        'URL을 붙여넣으면 구성 요소별로 보고, 매개변수를 편집하고, 추적이나 의심스러운 링크를 찾을 수 있습니다. 모든 처리는 이 컴퓨터에서 이루어지며 네트워크 요청은 보내지 않습니다.',
      entrada: '분석할 URL',
      limpiar: '지우기',
      invalida: '올바른 URL이 아닌 것 같습니다.',
      larga: 'URL이 너무 깁니다(최대 {maximo}자).',
      esquema: '스킴',
      usuario: '사용자',
      clave: '비밀번호',
      host: '호스트',
      hostUnicode: '유니코드로',
      puerto: '포트',
      puertoDefecto: '{puerto}(스킴 기본값)',
      ninguno: '(없음)',
      ruta: '경로',
      segmentos: '세그먼트(디코딩됨)',
      fragmento: '프래그먼트',
      parametros: '쿼리 매개변수',
      colClave: '키',
      colValor: '값',
      anadir: '매개변수 추가',
      quitar: '매개변수 {clave} 제거',
    },
    areaJuego: {
      abrirArchivo: '파일 열기…',
      guardarArchivo: '다른 이름으로 저장…',
      guardado: '{archivo}에 저장했습니다.',
      salida: '표준 출력',
      salidaError: '오류 출력',
      sinSalida: '(비어 있음)',
      truncada: '{tope}로 잘렸습니다. 표시된 것보다 출력이 더 많습니다.',
      codigoSalida: '종료 코드',
      tiempo: '소요 시간',
      finPlazo: '제한 시간 {segundos}초를 넘겨 중단되었습니다.',
      finDetenido: '끝나기 전에 중지되었습니다.',
      senal: '{senal} 신호로 종료되었습니다.',
      vacio: '실행할 코드를 작성하세요.',
      editorAria: '스니펫 코드',
      ayuda:
        '스니펫을 작성하고 언어를 선택한 뒤 실행을 누르세요. 프로젝트를 만들지 않고도 연습하고 지식을 시험해 볼 수 있습니다.',
      aviso:
        '코드는 사용자의 컴퓨터에서 사용자의 권한으로 실행됩니다. 파일을 읽고, 바꾸고, 삭제할 수 있으며 네트워크도 사용할 수 있습니다. 격리된 환경(샌드박스)이 아닙니다. 이해하는 코드만 실행하세요.',
      nota: '실행할 때마다 전용 임시 폴더(종료 시 삭제)와 최소한의 환경(WolfCore Dev의 변수나 키 없음)을 사용하며, 한 번에 하나의 스니펫만 실행됩니다.',
      lenguaje: '언어',
      version: '버전',
      predeterminada: '{version} (기본)',
      sinRuntime: '설치된 {lenguaje} 버전이 없습니다.',
      irVersiones: '버전으로 이동',
      ejecutar: '실행',
      ejecutando: '실행 중…',
      detener: '중지',
      atajo: 'Ctrl+Enter로 실행',
      plazo: '제한 시간(초)',
      entrada: '표준 입력(선택)',
      entradaAyuda: '프로그램이 표준 입력으로 받는 텍스트입니다.',
      ejemplo: '예제',
      ejemploHola: 'Hello world',
      ejemploBucle: '반복문',
      ejemploFuncion: '함수',
      modos: '놀이터 모드',
      modoEditor: '편집기',
      modoRetos: '도전',
      retos: {
        titulo: '학습 도전',
        intro:
          '연습용 짧은 문제입니다. 답을 고르고 설명을 읽으세요. 아무것도 실행하지 않고 인터넷도 쓰지 않습니다.',
        lenguaje: '언어',
        nivel: '난이도',
        niveles: {
          todos: '전체',
          facil: '쉬움',
          medio: '보통',
          dificil: '어려움',
        },
        tipos: {
          imprime: '무엇이 출력될까요?',
          completa: '빈칸 채우기(___)',
          error: '오류는 몇 번째 줄에 있을까요?',
          orden: '올바른 명령 고르기',
        },
        puntos: '점수',
        racha: '연속 정답',
        aciertos: '정답',
        record: '기록',
        recordValor: (puntos, racha) => `${puntos}점 · 연속 ${racha}`,
        progreso: (n, total) => `${total}문제 중 ${n}번째`,
        tabla: (nombre) => `테이블 ${nombre}`,
        debeImprimir: '출력되어야 할 내용:',
        linea: (numero) => `${numero}번째 줄`,
        sinFilas: '(행 없음)',
        correcto: (puntos) => `정답! +${puntos}점`,
        incorrecto: (respuesta) => `아닙니다. 정답은: ${respuesta}`,
        siguiente: '다음 도전',
        terminado: (n, total, puntos) => `이번 판 종료: ${total}문제 중 ${n}개 정답, ${puntos}점.`,
        otraVez: '다시 하기',
        nota: '기록은 이 컴퓨터에만 저장됩니다. 설명은 스페인어와 영어로 제공됩니다.',
      },
    },
    vozATexto: {
      ayuda:
        'whisper.cpp로 오디오나 내 목소리를 받아씁니다. 모든 작업은 이 컴퓨터에서 이루어지며 오디오와 텍스트는 밖으로 나가지 않습니다.',
      avisoTiempo:
        '호환되는 그래픽 카드가 없으면 받아쓰기는 프로세서로 실행되어 특히 small 모델에서는 오디오 길이의 몇 배가 걸릴 수 있습니다. 최소 모델은 훨씬 빠르지만 오류가 더 많습니다.',
      fuente: '받아쓸 오디오',
      zona: '오디오 파일을 끌어다 놓거나 선택하세요',
      formatos:
        '지원 형식: {formatos}. M4A, AAC, 동영상은 먼저 변환해야 합니다. 이 버전에는 오디오 변환기가 없습니다.',
      elegir: '오디오 선택…',
      cambiar: '변경…',
      indicador: '● 녹음 중: 마이크가 켜져 있습니다',
      grabacionLista: '녹음이 끝났습니다({t}). "받아쓰기"를 누르세요.',
      sinMicrofono:
        '마이크를 사용하지 못했습니다. Windows의 설정 › 개인 정보 › 마이크에서 접근이 허용되어 있는지, 마이크가 연결되어 있는지 확인하세요.',
      muyCorta: '녹음이 너무 짧습니다. 말하는 동안 버튼을 누르고 계세요.',
      modelo: '모델',
      idioma: '오디오 언어',
      automatico: '자동 감지',
      sinMotor: '받아쓰려면 먼저 프로그램과 모델을 하나 이상 설치하세요.',
      transcribir: '받아쓰기',
      transcribiendo: '받아쓰는 중…',
      resultado: '받아쓴 텍스트(수정할 수 있습니다)',
      vacio: '오디오에서 음성이 감지되지 않았습니다.',
      info: '{segundos}초 걸림',
      detectado: '감지된 언어: {idioma}',
      copiar: '복사',
      copiado: '텍스트를 복사했습니다.',
      guardarTxt: '.txt로 저장…',
      guardarSrt: '자막 .srt 저장…',
      guardado: '{ruta}에 저장했습니다.',
      motorTitulo: 'whisper.cpp 프로그램',
      motorBloqueado: '이 프로그램에는 확인할 수 있는 공식 해시가 없어 설치하지 않습니다.',
      modelosTitulo: '모델: 하나 이상 설치하세요',
      modelosAyuda:
        '최소 모델은 가장 빠르지만 오류가 가장 많고, small 모델은 더 정확하지만 크기가 크고 느립니다. 각 모델은 요청할 때만 내려받습니다.',
      primeroPrograma: '모델을 쓰려면 먼저 whisper.cpp 프로그램을 설치하세요.',
      descripciones: {
        tiny: '최소: 가장 빠르며 짧은 메모와 사양이 낮은 컴퓨터용입니다.',
        base: '기본: 일상 사용을 위한 속도와 정확도의 균형입니다.',
        small: '소형: 더 정확하며 긴 받아쓰기와 여러 언어에 적합합니다.',
        'medium-q5_0': '중형: 적은 메모리로 매우 정확합니다(압축).',
        'large-v3-turbo-q5_0':
          '압축 터보: 대형 모델에 가까운 정확도이며 RAM 16GB 이상 컴퓨터용입니다.',
        'large-v3-turbo': '전체 터보: 최고 정확도이며 무겁고 메모리를 더 많이 사용합니다.',
      },
      niveles: {
        rapido: '빠름',
        equilibrado: '균형',
        preciso: '정확함',
        muyPreciso: '매우 정확함',
      },
      recomendado: '이 컴퓨터에 권장',
      ram: 'RAM ≈ {ram}',
      modelos: {
        'medium-q5_0': 'Medium (q5_0)',
        'large-v3-turbo-q5_0': 'Large-v3 Turbo (q5_0)',
        'large-v3-turbo': 'Large-v3 Turbo',
        tiny: '최소(tiny)',
        base: '기본(base)',
        small: '소형(small)',
      },
      empezarGrabar: '클릭하여 녹음',
      detenerGrabar: '중지',
      tope: '최대 {m}분, Esc로도 중지',
      privacidad:
        '마이크는 «클릭하여 녹음»을 누른 뒤 «중지»(또는 Esc)를 누를 때까지만 사용됩니다. 녹음은 창의 메모리에만 있으며 저장되거나 컴퓨터 밖으로 나가지 않습니다.',
    },
    textoAVoz: {
      ayuda:
        '신경망 음성(sherpa-onnx가 실행하는 Kokoro와 Piper)으로 텍스트를 음성으로 바꿉니다. 모든 작업은 이 컴퓨터에서 이루어지며 텍스트는 밖으로 나가지 않습니다.',
      voz: '음성',
      sinVoz: '시작하려면 아래에서 음성을 설치하세요.',
      texto: '텍스트',
      placeholder: '듣고 싶은 텍스트를 입력하거나 붙여넣으세요…',
      contador: '{n} / {max}자',
      velocidad: '속도: {v}×',
      escuchar: '듣기',
      generando: '생성 중…',
      detener: '정지',
      guardarWav: '.wav로 저장…',
      guardado: '{ruta}에 저장했습니다.',
      duracion: '오디오 길이 {segundos}초',
      noSuena: '이 창에서 오디오를 재생하지 못했습니다.',
      motorTitulo: '음성 프로그램(sherpa-onnx)',
      vocesTitulo: '음성: 하나 이상 설치하세요',
      vocesAyuda:
        'Kokoro가 더 자연스럽고, Piper 음성은 더 가볍습니다. 각 음성은 요청할 때만 다운로드됩니다.',
      calidad: '품질: {q}',
      probar: '음성 들어보기',
      primeroPrograma: '음성을 사용하려면 먼저 음성 프로그램(sherpa-onnx)을 설치하세요.',
      calidades: {
        x_low: '매우 낮음',
        low: '낮음',
        medium: '중간',
        high: '높음',
      },
    },
    imagenATexto: {
      capturar: '화면 영역 캡처',
      capturaPermiso: '화면을 캡처할 권한이 없습니다.',
      capturaOcupada: '이미 캡처가 열려 있습니다.',
      capturaNoDisponible: '화면 캡처를 열 수 없습니다.',
      modo: '이미지 내용',
      modos: {
        texto: '텍스트',
        codigo: '코드 또는 시리얼',
        tabla: '표 또는 열',
        linea: '한 줄',
      },
      modosAyuda: {
        texto: '문단, 문서, 스크린샷.',
        codigo: '제품 키, 일련번호, 코드: 사전 없이 허용된 문자만 읽습니다.',
        tabla: '열을 공백으로 정렬된 상태로 유지합니다.',
        linea: '제목이나 입력란 같은 한 줄 텍스트.',
      },
      listaBlanca: '허용 문자',
      listaBlancaAyuda: 'A-Z 또는 0-9 같은 범위와 개별 문자. 끝에 있는 하이픈은 하이픈입니다.',
      patron: '예상 내용',
      patrones: {
        alfanumerico: '문자와 숫자',
        digitos: '숫자만',
        letras: '문자만',
      },
      corregir: '흔한 혼동 바로잡기 (0/O, 1/I/l, 5/S, 8/B)',
      corregido: '흔한 혼동을 바로잡음',
      preprocesar: '읽기 전에 이미지 개선',
      preprocesarAyuda:
        '작은 글자를 확대하고, 기울기를 바로잡고, 잡음을 없애고, 어두운 배경의 밝은 글자를 변환합니다.',
      verProcesada: '처리된 이미지 보기',
      ocultarProcesada: '처리된 이미지 숨기기',
      preparando: '이미지 준비 중…',
      procesado: {
        escala: '×{n} 확대',
        sinEscala: '원래 크기',
        invertida: '색상 반전',
        girada: '{grados}° 보정',
        sinRuido: '잡음 제거',
        noDisponible: '이 이미지는 너무 커서 개선할 수 없습니다. 그대로 읽습니다.',
      },
      codigos: 'QR 코드와 바코드도 읽기',
      copiarAuto: '완료되면 텍스트를 클립보드에 복사',
      copiadoAuto: '텍스트를 읽어 클립보드에 복사했습니다.',
      dudosas: '불확실한 단어 강조 ({n})',
      resaltar: '불확실한 단어가 강조된 텍스트',
      confianzaPalabra: '신뢰도: {confianza}%',
      codigosTitulo: '읽은 코드',
      enlacesTitulo: '찾은 링크와 연락처',
      tipos: {
        url: '링크',
        correo: '이메일',
        telefono: '전화',
      },
      abrir: '열기',
      historial: '최근 읽기',
      historialAyuda:
        '이 세션의 메모리에만 있습니다. 디스크에 저장되지 않으며 앱을 닫으면 지워집니다.',
      borrarHistorial: '기록 지우기',
      restaurar: '보기 및 복사',
      atajo: '전역 단축키 ‘캡처하고 읽기’',
      atajoAyuda:
        '{atajo}로 어느 프로그램에서든 화면 영역을 골라 그 텍스트를 여기서 읽습니다. 켜야만 등록됩니다.',
      atajoOcupado: '다른 프로그램이 이미 {atajo}를 사용 중이라 켜지 않았습니다.',
      atajoActivado: '단축키를 켰습니다.',
      atajoDesactivado: '단축키를 껐습니다.',
      ayuda:
        'Tesseract로 이미지나 스크린샷의 텍스트를 읽습니다. 모든 작업은 이 컴퓨터에서 이루어지며 이미지는 밖으로 나가지 않습니다.',
      zona: '이미지를 끌어다 놓거나 선택하거나 붙여넣으세요(Ctrl+V)',
      elegir: '이미지 선택…',
      cambiar: '변경…',
      pegar: '클립보드에서 붙여넣기',
      sinImagenPortapapeles: '클립보드에 이미지가 없습니다.',
      nombrePegada: '붙여넣은 이미지',
      nombreCaptura: '스크린샷',
      idiomas: '텍스트 언어(최대 3개)',
      sinIdiomas: '읽으려면 위의 “언어 데이터”에서 언어를 하나 이상 설치하세요.',
      leer: '텍스트 읽기',
      leyendo: '읽는 중…',
      cancelar: '취소',
      consejo:
        '선명하고 똑바르며 대비가 좋은 글자가 가장 잘 읽힙니다. 기울어지거나 흐린 사진은 실패하기 쉽습니다.',
      resultado: '읽은 텍스트(수정할 수 있습니다)',
      vacio: '이미지에서 텍스트를 찾지 못했습니다.',
      info: '평균 신뢰도: {confianza}% · {segundos}초',
      copiar: '복사',
      copiado: '텍스트를 복사했습니다.',
      guardar: '.txt로 저장…',
      guardado: '{ruta}에 저장했습니다.',
      datosTitulo: '언어 데이터(하나 이상 설치)',
      datosAyuda:
        '각 언어는 작은 선택형 다운로드이며 공식 배포처가 공개한 해시로 확인합니다. 요청하지 않으면 아무것도 내려받지 않습니다.',
    },
    motoresLocales: {
      instalar: '설치',
      quitar: '제거',
      instalado: '설치됨',
      instaladoVersion: '설치됨(버전 {version})',
      bloqueado: '차단됨: 공식 해시 없음',
      preparando: '준비 중…',
      descargando: '내려받고 확인하는 중… {pct}%',
      cancelar: '다운로드 취소',
      confirmarTitulo: '{nombre} 내려받기',
      confirmarTexto:
        '공식 배포처에서 {tam}을(를) 내려받아 설치 전에 해시로 확인합니다. 선택 사항이며, 다른 것은 내려받지 않고 이후 작업도 컴퓨터 밖으로 나가지 않습니다.',
      confirmarSi: '내려받기',
      quitarTitulo: '{nombre} 제거',
      quitarTexto: '이 컴퓨터에서 삭제됩니다. 언제든 다시 설치할 수 있습니다.',
      quitarSi: '제거',
      listo: '{nombre} 설치 완료.',
      quitado: '{nombre} 제거 완료.',
    },
    promptWsl: {
      titulo: 'WSL에서(Windows 안의 Linux)',
      intro: p12Ko.wsl.intro,
      sinWsl: '이 컴퓨터에서는 WSL이 아직 준비되지 않았습니다. 먼저 "WSL" 도구로 준비하세요.',
      sinDistros: 'WSL에 아직 설치된 배포판이 없습니다.',
      distro: '배포판',
      programa: '프로그램',
      usuario: 'Linux 사용자',
      porDefecto: '기본',
      necesarios: '필요한 프로그램',
      hay: '있음',
      falta: '없음',
      faltan: (l: string) =>
        `배포판에 없는 항목: ${l}. WSL 터미널에서 설치한 뒤(Linux 비밀번호를 요청합니다) 여기로 돌아오세요:`,
      instalado: (n: string) => `${n}이(가) 이 사용자에게 설치되어 있습니다.`,
      noInstalado: (n: string) => `${n}이(가) 이 사용자에게 설치되어 있지 않습니다.`,
      comandoOficial: '배포판 안에서 실행될 공식 명령:',
      aplicar: 'WSL에서 적용',
      confirmarTitulo: (n: string, d: string) => `${d}에 ${n} 설치`,
      confirmarTexto:
        '위에 표시된 공식 설치 프로그램을 관리자 권한 없이 배포판 안에서 실행합니다. GitHub에서 프로그램을 내려받으며, 셸 설정 파일이 이미 있으면 설치 프로그램이 직접 복사본을 남긴 뒤 새 파일을 만듭니다. 몇 분 걸릴 수 있습니다.',
      confirmarSi: '예, 설치',
      instalando: '설치하는 중…(몇 분 걸릴 수 있습니다)',
      instaladoOk: '설치했습니다. 이제 테마를 고를 수 있습니다.',
      yaEstaba: '이미 설치되어 있었습니다.',
      temas: '테마',
      sinTemas: '프로그램을 설치하면 테마가 표시됩니다.',
      temaAyuda: '일부 테마(예: agnoster)는 터미널에 Nerd Font가 필요합니다.',
      elegirTema: '테마 선택',
      temaEnUso: (n: string) => `사용 중인 테마: ${n}`,
      quitar: '테마 제거',
      abrirTerminal: '이 배포판에서 새 터미널 열기',
      sinUsuarios: '이 배포판의 /home에서 사용자를 찾을 수 없습니다.',
    },
    fuenteTerm: {
      titulo: '터미널에서 글꼴 사용',
      ayuda:
        '터미널은 글꼴을 저절로 바꾸지 않습니다. 여기서는 Windows Terminal과 VS Code 설정의 키 하나만 바꿔 글꼴을 지정하며, 나머지는 건드리지 않습니다.',
      fuente: '사용할 글꼴',
      sinFuentes: '먼저 위 목록에서 Nerd Font를 설치하세요.',
      sinArchivo:
        '설정을 찾을 수 없습니다(프로그램이 설치되지 않았거나 한 번도 열리지 않았습니다).',
      noEditable:
        '이 파일은 안전하게 편집할 수 없습니다(쉼표나 중괄호 오류?). 아무것도 기록하지 않습니다. 직접 확인하세요.',
      actual: (f: string) => `현재 글꼴: ${f}`,
      sinFuente: '지정된 글꼴 없음',
      usar: (n: string) => `${n}에서 사용`,
      propias: (n: number) =>
        `자체 글꼴을 가진 프로필: ${n}개. 해당 프로필에는 변경이 적용되지 않습니다.`,
      yaUsa: '이미 이 글꼴을 사용 중입니다.',
      notaVsCode: 'VS Code에서는 새 글꼴을 맨 앞에 두고 기존 글꼴은 대체용으로 남깁니다.',
    },
    temasOmp: {
      titulo: '테마',
      ayuda:
        'Oh My Posh 공식 테마를 선택하세요. 미리보기는 근사치이며 실제 아이콘은 Nerd Font 글꼴이 그립니다.',
      buscar: '테마 검색',
      porOmision: '기본 테마',
      enUso: (n: string) => `이 프로필에서 사용 중인 테마: ${n}`,
      elegido: (n: string) => `선택한 테마: ${n}`,
      sinResultados: '일치하는 테마가 없습니다.',
      faltan: '공식 테마를 아직 내려받지 않았습니다(같은 공식 릴리스의 약 150KB, 해시 검증 포함).',
      descargar: '테마 내려받기',
      descargando: '내려받는 중…',
      alterados: '내려받은 테마가 이후에 변경되어 사용하지 않습니다. 다시 내려받으세요.',
      descargados: '테마를 내려받았습니다.',
      siguiente: '테마를 고른 뒤 "프로필 미리보기"를 누르면 정확히 무엇이 기록될지 볼 수 있습니다.',
      lista: '사용 가능한 테마',
      aproximada: '근사 보기',
      sinPrograma: '테마를 고르려면 먼저 Oh My Posh를 설치하세요.',
    },
    archivoAjeno: {
      vistaPrevia: '변경 미리보기',
      leyenda: '−가 붙은 줄은 삭제되고 +가 붙은 줄은 추가됩니다. 나머지는 그대로입니다.',
      sinCambios: '이미 이렇게 되어 있습니다. 바꿀 것이 없습니다.',
      escribir: '변경 내용 쓰기',
      deshacer: '실행 취소',
      deshacerAviso: (c: string) =>
        `파일 전체가 최근 백업(${c})으로 되돌아갑니다. 그 이후의 변경도 함께 되돌려집니다(미리보기 참고).`,
      volverCopia: '백업으로 되돌리기',
      hecho: '완료했습니다.',
      hechoCopia: (c: string) => `완료했습니다. 백업: ${c}`,
      hechoDeshacer: '완료했습니다. 파일이 최근 백업으로 되돌아갔습니다.',
      nuevaTerminal:
        '변경 내용을 보려면 새 터미널을 여세요. 이미 열려 있는 터미널에는 적용되지 않습니다.',
      abrirNueva: '새 터미널 열기',
      archivo: '파일',
      diffEtiqueta: '파일 차이',
    },
    descomprimir: {
      estados: {
        enlace: '만들지 않음(링크)',
        especial: '만들지 않음(특수)',
        cifrada: '암호 있음',
        metodo: '지원하지 않는 방식',
        ruta: '위험한 경로',
        duplicada: '이름 중복',
      },
      bloqueos: {
        ruta: '압축 파일에 위험한 경로(절대 경로, “..”, 네트워크 경로, Windows 예약 이름, “:” 스트림)가 있습니다. 변조되어 아무것도 풀지 않습니다.',
        duplicada:
          '중복된 이름(대소문자 구분 안 함)이 있습니다. 풀 때 파일을 덮어쓰는 수법입니다. 아무것도 풀지 않습니다.',
        cifrada: '암호로 보호된 파일이 있어 이 도구로 열 수 없습니다.',
        metodo: '이 도구가 지원하지 않는 압축 방식을 사용합니다.',
        entradas: '설정한 한도(고급)보다 항목이 많습니다.',
        bytes: '풀면 설정한 한도(고급)를 넘는 크기가 됩니다.',
        proporcion: '풀린 크기/압축 크기 비율이 의심스럽습니다. 압축 폭탄으로 보입니다.',
      },
      ayuda:
        '압축 파일(ZIP, 7z, RAR, tar.gz, tar.bz2 또는 tar.xz)을 선택하거나 여기에 놓으세요. 압축을 풀기 전에 모든 내용을 크기와 함께 볼 수 있습니다. 대상 폴더 밖에는 아무것도 쓰지 않으며, 확인 없이는 아무것도 덮어쓰지 않습니다.',
      zona: '압축 파일을 여기에 놓으세요',
      elegir: '파일 선택…',
      cambiar: '변경…',
      destino: '대상',
      destinoNueva: '파일 옆의 새 폴더: {nombre}',
      elegirCarpeta: '다른 폴더 선택…',
      usarNueva: '새 폴더 사용',
      contenido: '내용',
      resumen: '파일 {archivos}개, 폴더 {carpetas}개',
      omitidos: '만들어지지 않는 심볼릭 링크 또는 특수 파일: {n}개.',
      colNombre: '이름',
      colTam: '크기',
      mas: '그 밖에 {n}개는 표시되지 않습니다.',
      pisaTitulo: '{n}개 파일을 덮어쓰게 됩니다',
      pisaTexto: '이 파일들은 대상 폴더에 이미 있으며 압축 파일에도 같은 이름의 파일이 있습니다.',
      pisaConfirmar: '예, 이 {n}개 파일을 덮어쓰기',
      avanzado: '고급: 안전 한도',
      limitesAyuda:
        '압축 “폭탄”(작은 파일이 풀면 수 GB가 되는 것)을 막아 줍니다. 파일을 신뢰할 때만 값을 올리세요.',
      limiteMb: '최대 총 크기(MB)',
      limiteEntradas: '최대 항목 수',
      limiteProporcion: '최대 비율(풀린 크기 / 압축 크기)',
      extraer: '압축 풀기',
      extrayendo: '푸는 중…',
      cancelar: '취소',
      progreso: '{total}개 중 {hechos}개 파일 · {bytes}',
      listo: '{ruta}에 풀었습니다: 파일 {archivos}개({bytes}).',
      cancelado: '취소했습니다. 이미 푼 내용은 {ruta}에 남아 있습니다(파일 {archivos}개, {bytes}).',
      formatos:
        'ZIP, 7z, RAR, tar.gz(tgz), tar.bz2, tar.xz를 열 수 있습니다. ZIP은 앱이 직접 읽고, 나머지는 Windows에 포함된 “tar” 프로그램이 읽습니다(오래된 Windows 10에서는 7z나 RAR을 읽지 못할 수 있으며, 그럴 경우 알려 드립니다).',
      contrasena:
        '암호로 보호된 파일은 여기서 열 수 없습니다. 만든 프로그램에서 암호를 제거하세요.',
    },
    registroPasos: {
      titulo: '실행된 내용',
      ok: '성공',
      fallo: '실패',
      noEjecutado: '실행되지 않음',
      desconocido: '알 수 없음',
    },
    promptTerminal: {
      intro:
        '"프롬프트"는 명령을 입력하는 줄입니다. Oh My Posh, Oh My Zsh, Oh My Bash를 쓰면 색, 아이콘, Git 정보와 함께 표시됩니다. 사용하는 시스템을 고르고 단계를 따르세요. 명령은 공식 명령이며 직접 터미널에 붙여 넣습니다. Windows에서는 WolfCore Dev에서도 미리보기와 확인을 거쳐 할 수 있습니다.',
      sistema: '사용 중인 시스템',
      detectar: '내 시스템 감지',
      detectarAyuda: '이 컴퓨터의 운영 체제, 즉 지금 사용 중인 시스템을 자동으로 선택합니다.',
      detectado: (n) => `감지된 시스템: ${n}`,
      esteEquipo: '이 컴퓨터',
      notaWsl:
        'WSL을 사용한다면 “Linux”를 선택하고 사용 중인 배포판(예: Ubuntu) 안에서 단계를 따라 하세요.',
      shell: '사용 중인 셸',
      shellAyuda:
        '어떤 셸인지 모르겠다면 터미널에서 “echo $SHELL”을 실행하세요. 결과가 zsh 또는 bash로 끝납니다.',
      hacerloAqui: 'WolfCore Dev에서 하기',
      hacerloMano: '명령으로 단계별 진행',
      requisitosTitulo: '1. 필요한 것 확인',
      reqWin:
        'winget이 필요합니다. 최신 Windows 10/11에는 포함되어 있습니다. 다음 명령으로 확인하세요.',
      reqMac:
        'Zsh와 Git이 필요합니다. macOS에는 이미 포함되어 있습니다(Git은 Xcode 명령줄 도구와 함께 설치됩니다). 다음으로 확인하세요.',
      reqZshLinux:
        'Zsh, Git, curl, unzip이 필요합니다. 사용 중인 배포판에 맞는 줄로 설치하세요(apt: Debian·Ubuntu, dnf: Fedora).',
      reqBash:
        'Bash 4 이상, Git, curl, unzip이 필요합니다. 버전을 확인하고, 부족한 것은 배포판에 맞는 줄로 설치하세요(apt: Debian·Ubuntu, dnf: Fedora).',
      instalarTitulo: '2. 설치하기',
      instWin: 'Windows 공식 설치 도구인 winget으로 Oh My Posh를 설치합니다.',
      instZsh:
        'Oh My Zsh 공식 설치 스크립트를 실행합니다. 프로젝트의 스크립트를 내려받아 실행하고 현재 .zshrc의 사본을 보관합니다. 먼저 검토하고 싶다면 공식 페이지에서 읽어 보세요.',
      instBash:
        'Oh My Bash 공식 설치 스크립트를 실행합니다. 프로젝트의 스크립트를 내려받아 실행하고 현재 .bashrc의 사본을 보관합니다. 먼저 검토하고 싶다면 공식 페이지에서 읽어 보세요.',
      fuenteTitulo: '3. Nerd Font 설치',
      fuenteTexto:
        '프롬프트 아이콘에는 Meslo 같은 Nerd Font가 필요합니다. 없으면 아이콘 대신 네모가 보입니다. 설치한 뒤 터미널 설정에서 해당 글꼴을 선택하세요.',
      fuenteWin: 'Windows에서는 Oh My Posh를 설치한 뒤(관리자 권한 불필요):',
      fuenteMac: 'macOS에서는 Homebrew로:',
      fuenteLinux:
        'Linux에서는 Nerd Fonts 프로젝트에서 Meslo를 내려받아 현재 사용자에게만 설치하고 글꼴 캐시를 갱신합니다.',
      activarTitulo: '4. 활성화하고 테마 고르기',
      actWin: 'PowerShell 프로필을 열어 끝에 다음 줄을 추가하고 저장한 뒤 새 터미널을 여세요.',
      actZsh:
        '“~/.zshrc”를 열어 ZSH_THEME 줄을 원하는 테마로 바꾸고(테마는 공식 페이지에 있습니다) 새 터미널을 여세요.',
      actBash:
        '“~/.bashrc”를 열어 OSH_THEME 줄을 원하는 테마로 바꾸고(테마는 공식 페이지에 있습니다) 새 터미널을 여세요.',
      volverTitulo: '5. 되돌리는 방법',
      volWin:
        '프로필에서 oh-my-posh 줄을 지우고(또는 위 패널의 “블록 제거” 사용) 원하면 프로그램도 제거하세요.',
      volZsh:
        '이 명령은 Oh My Zsh를 제거하고 이전 .zshrc를 복원합니다. 그런 다음 새 터미널을 여세요.',
      volBash:
        '이 명령은 Oh My Bash를 제거하고 이전 .bashrc를 복원합니다. 그런 다음 새 터미널을 여세요.',
      volShell: '설치 프로그램이 셸을 Zsh로 바꿨고 Bash로 되돌리고 싶다면:',
      oficial: '공식 웹사이트',
      aviso:
        '안내의 명령은 WolfCore Dev가 아니라 사용자의 터미널에서 실행됩니다. 공식 프로젝트의 스크립트를 내려받아 실행하는 명령도 있으니 붙여 넣기 전에 읽어 보세요. WolfCore Dev의 버튼(Windows 전용)은 항상 미리보기와 사용자의 확인을 거쳐 기록합니다.',
      pasoFuente: '1. 글꼴(Nerd Font)',
      pasoTema: '2. Oh My Posh 테마',
      pasoApariencia: '3. Windows Terminal 모양',
    },
    contrasenas: {
      pestanaGenerar: '생성',
    },
    fuentesNerd: {
      titulo: 'Nerd Font 선택',
      ayuda:
        'Nerd Fonts 공식 릴리스에서 내려받아 SHA-256 지문을 확인한 뒤 사용자에게만 설치합니다(관리자 권한 불필요). 이후 터미널이나 편집기 설정에서 선택하세요.',
      vistaPrevia: '미리보기',
      sinVistaPrevia:
        '실제 미리보기는 설치 후에 나타납니다. 그 전에는 시스템 고정폭 글꼴로 표시됩니다.',
      instalada: '설치됨',
      delSistema: '시스템에 설치됨',
      noInstalada: '설치 안 됨',
      instalar: '설치',
      instalando: '내려받아 설치하는 중…',
      quitar: '제거',
      quitarTitulo: (nombre: string) => `${nombre}을(를) 제거할까요?`,
      quitarTexto:
        '사용자의 사본(레지스트리 값과 사용자 글꼴 폴더)만 제거되며 시스템 쪽은 건드리지 않습니다. 터미널이 사용 중이면 다시 시작한 뒤에 반영됩니다.',
      instaladaOk: (nombre: string) => `${nombre}을(를) 설치했습니다. 터미널 설정에서 선택하세요.`,
      quitadaOk: (nombre: string) => `${nombre}을(를) 제거했습니다.`,
      soloUsuario: '시스템에 설치된 글꼴은 여기서 제거할 수 없습니다.',
      buscar: '글꼴 검색…',
      filtro: '표시할 글꼴',
      todas: (n) => `전체(${n})`,
      soloInstaladas: '설치됨',
      sinResultados: '검색과 일치하는 글꼴이 없습니다.',
      peso: '각 글꼴에 다운로드 크기가 표시됩니다.',
      quitarVariantes: '이 글꼴은 사용자에게 설치된 Mono와 Propo 변형도 함께 제거됩니다.',
    },
    wsl: {
      comprobando: '확인하는 중…',
      noSePudoComprobar: '확인하지 못했습니다',
      rebHora: '예상 다시 시작 시각:',
      dlgComando: '실행될 명령:',
      comprobar: '다시 확인',
      rebTitulo: '다시 시작이 필요합니다',
      rebTexto:
        'WSL 활성화를 마치려면 Windows를 다시 시작해야 합니다. 먼저 작업을 저장하십시오. WolfCore Dev는 스스로 아무것도 다시 시작하지 않습니다.',
      rebMasTarde: '나중에 다시 시작',
      rebAhora: '지금 다시 시작…',
      rebRecordatorio: '알겠습니다. 가능할 때 다시 시작하십시오. 그때까지 WSL은 작동하지 않습니다.',
      rebDlgTitulo: '컴퓨터 다시 시작',
      rebDlgTexto:
        '컴퓨터가 60초 후에 다시 시작되며 Windows는 변경 내용을 저장하지 않고 앱을 닫습니다. 지금 작업을 저장하고 닫으십시오. 그 전에는 여기에서 취소할 수 있습니다.',
      rebDlgBoton: '60초 후 다시 시작',
      rebProgramado: '60초 후에 다시 시작하도록 예약되었습니다.',
      rebCancelar: '다시 시작 취소',
      rebCancelado: '다시 시작이 취소되었습니다.',
      listoTitulo: 'WSL 준비 완료',
      listoTexto: 'WSL이 설치되어 작동합니다. 배포판 안에서 터미널을 열 수 있습니다.',
      listoSinDistro:
        'WSL은 작동하지만 배포판이 없습니다. 2단계에서 하나를 선택하고 “WSL 설치…”를 누르십시오.',
      listoPrimera:
        '배포판을 방금 설치했는데 목록에 없다면 시작 메뉴에서 한 번 열어(예: “Ubuntu”) 사용자 이름과 암호로 설정을 마치십시오.',
      paso2Intro:
        '설치할 항목을 선택하십시오. 사용자가 확인한 뒤에만 WolfCore Dev가 관리자 권한으로 “wsl.exe --install”을 실행합니다. Windows에서 기능을 직접 켤 수도 있습니다.',
      queInstalar: '설치할 항목',
      soloMotor: 'WSL만 설치(배포판은 나중에 선택)',
      abrirCaracteristicas: 'Windows 기능 열기',
      instalar: 'WSL 설치…',
      dlgTitulo: 'WSL 설치',
      dlgInstalara: '설치 항목:',
      dlgEfecto:
        'WSL에 필요한 Windows 기능이 켜지고 선택한 항목이 다운로드됩니다. 몇 분 걸릴 수 있으며 인터넷 연결이 필요합니다.',
      dlgUac:
        'Windows가 관리자 권한(UAC)을 요청합니다. 그 권한으로는 Windows System32 폴더의 wsl.exe만 “--install” 인수와 함께 실행됩니다.',
      dlgReinicio:
        '완료 후 다시 시작이 필요할 가능성이 큽니다. WolfCore Dev는 컴퓨터를 스스로 다시 시작하지 않으며, 언제 할지는 사용자가 결정합니다.',
      dlgEntiendo: '관리자 권한이 요청되며 다시 시작이 필요할 수 있음을 이해합니다',
      dlgBoton: '관리자 권한으로 설치',
      resInstalado:
        '설치가 끝났습니다. Windows에서 필요하다고 하면 다시 시작하여 WSL을 마무리하십시오.',
      resCancelado: '관리자 권한 요청이 취소되어 아무것도 설치되지 않았습니다.',
      resTiempo:
        '대기 시간이 초과되었습니다. 어디까지 진행되었는지 알 수 없으니 “다시 확인”을 누르십시오.',
      resFallo: '설치가 제대로 끝나지 않았습니다. 아래 기록을 확인하십시오.',
      etapaNoInstalado: 'WSL이 아직 설치되지 않았습니다',
      etapaVirtualizacionApagada: '가상화를 켜야 합니다',
      etapaReinicioPendiente: '컴퓨터를 다시 시작해야 합니다',
      etapaSinDistribucion: 'WSL은 설치되어 있지만 배포판이 없습니다',
      etapaListo: 'WSL 준비 완료',
      paso1: '1. 요구 사항 확인',
      paso2: '2. WSL 설치',
      paso3: '3. 컴퓨터 다시 시작',
      paso4: '4. WSL 사용',
      reqArchivo: 'wsl.exe 프로그램',
      reqMotor: 'WSL 엔진',
      reqMaquinaVirtual: '가상 머신 플랫폼',
      reqSubsistema: 'Linux용 Windows 하위 시스템',
      reqVirtualizacion: '펌웨어(BIOS/UEFI)의 가상화',
      reqReinicio: 'Windows 다시 시작 대기 중',
      valEncontrado: '찾음',
      valNoEncontrado: '찾을 수 없음',
      valResponde: '응답함',
      valNoResponde: '응답하지 않음',
      valActivada: '켜짐',
      valDesactivada: '꺼짐',
      valSi: '예',
      valNo: '아니요',
      valDesconocido: '알 수 없음',
      reqNota:
        '“알 수 없음”으로 표시된 항목은 관리자 권한 없이는 읽을 수 없었습니다. 문제가 있다는 뜻은 아닙니다.',
      virtApagada:
        '펌웨어(BIOS/UEFI)에서 가상화가 꺼져 있어 WSL이 이대로는 동작할 수 없습니다. Windows에서는 바꿀 수 없으니, 다시 시작한 뒤 펌웨어 설정(보통 부팅 시 Del, F2 또는 F10)에 들어가 “Intel Virtualization Technology” 또는 “SVM Mode”(AMD)를 켜 주십시오.',
      intro:
        'WSL을 사용하면 Windows 안에서 Linux를 쓸 수 있습니다. 이 안내는 단계별로 도와 드리며, 확인 없이는 컴퓨터를 변경하지 않습니다.',
      noDisponible: '이 컴퓨터에서는 WSL을 사용할 수 없습니다.',
      sinDistribuciones: 'WSL에 설치된 배포판이 없습니다.',
      distribucion: '배포판',
      estado: '상태',
      version: '버전',
      porDefecto: '기본',
      interna: 'Docker Desktop 내부용: 열지 않음',
      abrirTerminal: '터미널 열기',
      puertos:
        'WSL이 배포판의 포트를 스스로 127.0.0.1에 게시합니다. WolfCore Dev는 포트를 열거나 전달하지 않습니다.',
      abierta: '터미널을 열었습니다.',
      windowsTitulo: 'Windows 옵션',
      windowsTexto:
        'WSL 상태와 관계없이 언제나 사용할 수 있습니다. «Windows 기능» 창을 열거나 관리자 권한 PowerShell로 WSL을 설치합니다(Windows가 권한을 묻습니다. 먼저 여기서 확인합니다).',
      instalarPs: 'PowerShell로 WSL 설치(관리자)…',
      comandoPs: '관리자 PowerShell에서 직접 실행할 수 있는 같은 명령:',
      caracteristicasNo:
        '“Windows 기능”을 열 수 없습니다. 직접 여세요. 시작을 누르고 “Windows 기능”을 입력한 다음 “Windows 기능 켜기/끄기”를 선택하세요.',
    },
    edicionWindows: {
      puntoDlgTitulo: '복원 지점 만들기',
      puntoDlgTexto:
        'Checkpoint-Computer로 복원 지점을 만들기 위해 Windows가 관리자 권한(UAC)을 요청합니다. 다른 것은 변경되지 않으며, 시스템 보호가 꺼져 있으면 만들어지지 않습니다.',
      puntoDlgBoton: '관리자 권한으로 만들기',
      dlgTitulo: 'Windows Home에서 Pro로 전환',
      dlgPasos: '관리자 권한 요청(UAC)은 한 번뿐이며, 다음 순서로 실행됩니다.',
      dlgClave:
        '이 키는 Microsoft가 공개한 에디션 업그레이드용 범용 키입니다. 라이선스가 아니며 Windows를 정품 인증하지 않습니다.',
      dlgReinicio:
        '변경은 WolfCore Dev가 아니라 Windows 자체(changepk.exe)가 수행하는 다시 시작으로 마무리되며, 끝나자마자 일어날 수 있습니다. 확인하기 전에 작업을 저장하십시오.',
      dlgEntiendo:
        '라이선스를 구입하기 전까지 Windows가 정품 인증되지 않은 상태로 남는다는 점을 이해합니다',
      dlgBoton: '관리자 권한으로 Pro로 전환',
      resHecho:
        '단계가 실행되었습니다. 마무리하기 위해 Windows가 컴퓨터를 다시 시작하거나 다시 시작하라고 요청합니다. 작업을 저장하십시오.',
      resCancelado: '관리자 권한 요청이 취소되어 아무것도 변경되지 않았습니다.',
      resTiempo:
        '대기 시간이 초과되었습니다. 변경이 어디까지 진행되었는지 알 수 없으니 에디션을 확인하십시오.',
      resFallo: '변경이 제대로 끝나지 않았습니다. 아래 기록을 확인하십시오.',
      aviso:
        'Microsoft가 공개한 에디션 업그레이드용 범용 키(라이선스가 아님)로 에디션을 Pro로 바꿉니다. 정품 Windows Pro 라이선스를 구입해 입력하기 전까지 Windows는 Pro 상태로 정품 인증되지 않은 채 남습니다.',
      antesTitulo: '시작하기 전에',
      antesTexto:
        '작업을 저장하고 닫으십시오. 변경하는 동안 Windows가 다시 시작됩니다. 먼저 복원 지점을 만들어 두는 것을 권장합니다.',
      puntoBoton: '복원 지점 만들기',
      puntoAyuda:
        '관리자 권한을 요청합니다. Windows 드라이브에서 시스템 보호가 켜져 있어야만 작동합니다.',
      puntoCreado: '복원 지점을 만들었습니다.',
      puntoApagada:
        '만들지 못했습니다. 시스템 보호가 꺼져 있는 것 같습니다. “시스템 보호”에서 켜거나, 복원 지점 없이 본인 책임으로 계속할 수 있습니다.',
      puntoCancelado: '관리자 권한 요청이 취소되어 복원 지점이 만들어지지 않았습니다.',
      puntoTiempo:
        '대기 시간이 초과되어 만들어졌는지 알 수 없습니다. “시스템 보호”에서 확인하십시오.',
      puntoFallo: '복원 지점을 만들지 못했습니다.',
      cambiar: 'Windows Pro로 전환…',
      releer: '에디션 다시 확인',
      intro:
        '이 컴퓨터의 Windows 에디션을 보여 주며, Home이면 Pro로 전환하도록 안내합니다. 에디션을 확인하는 데는 관리자 권한이 필요하지 않습니다.',
      edicion: '에디션',
      home: 'Windows Home',
      pro: 'Pro 이상',
      otra: '기타 에디션',
      noLeida: 'Windows 에디션을 읽을 수 없습니다.',
      guiaHome:
        '이 컴퓨터는 Windows Home입니다. 여기서 Pro로 전환할 수 있지만 먼저 그 의미를 읽어 보십시오.',
      pasos:
        '완료되고 컴퓨터가 다시 시작되면 Windows는 Pro 상태로 정품 인증되지 않은 채로 남습니다. 인증하려면 정품 Windows Pro 라이선스를 구입해 설정 › 정품 인증에서 입력하십시오.',
      abrir: '라이선스 구입 또는 입력(정품 인증)',
      noAbrio: '열 수 없습니다. 설정 › 시스템 › 정품 인증을 여십시오.',
      yaPro: '이 컴퓨터는 이미 Pro 이상 에디션입니다.',
      sinClaves:
        'WolfCore Dev에는 인증 우회 도구나 타사 도구가 포함되어 있지 않으며 제품 키를 요구하거나 저장하지 않습니다. 에디션 변경을 위해 Microsoft가 공개한 범용 키만 사용하며, 이는 라이선스가 아닙니다.',
      version: '버전',
      compilacion: (c: string) => `빌드 ${c}`,
      soloIdiomaTitulo: 'Windows Home Single Language: Pro로 전환이 실패하는 경우가 많습니다',
      soloIdiomaTexto:
        '이 에디션(Home Single Language)은 많은 노트북에 기본으로 설치되어 있습니다. Windows Pro 일반 키를 사용하면 이 에디션은 일반 키를 통한 업그레이드를 지원하지 않기 때문에 Windows가 보통 오류와 함께 변경을 거부합니다. 선택 사항이며 어느 것도 필수는 아닙니다.',
      soloIdiomaOpciones: [
        '그래도 시도해 보기: 실패해도 아무것도 손상되지 않으며, 일부 버전에서는 작동합니다.',
        'Windows Pro 라이선스를 구입하여 설정 › 정품 인증에 입력하기: Windows가 해당 라이선스로 업그레이드합니다.',
        'Pro 기능이 필요하지 않다면 Home을 계속 사용하기: WSL 2와 Docker Desktop은 Home에서도 작동합니다.',
      ],
      proteccionTitulo: '시스템 보호',
      proteccionQue:
        '시스템 보호는 시스템 상태의 복사본(복원 지점)을 저장하는 Windows 기능입니다. 에디션 변경이 잘못되면 이 복사본으로 이전 상태로 되돌릴 수 있습니다.',
      proteccionPorque:
        '에디션을 변경하기 전에 켜 두는 것이 중요합니다. 켜져 있지 않으면 복원 지점을 만들 수 없고, 문제가 생겨도 되돌릴 복사본이 없습니다.',
      proteccionEstado: '상태',
      proteccionActiva: '켜짐',
      proteccionApagada: '꺼짐',
      proteccionDesconocida: '확인할 수 없습니다',
      proteccionReleer: '다시 확인',
      proteccionDirectiva:
        '이 컴퓨터의 정책(조직 또는 관리자 설정)에 의해 꺼져 있습니다. Windows 창에서는 켤 수 없습니다.',
      proteccionPasosTitulo: '켜는 방법',
      proteccionPasos: [
        'Win + R을 누르고 SystemPropertiesProtection을 입력한 다음 Enter를 누르세요(또는 아래 버튼을 사용하세요).',
        '“보호 설정”에서 C: 드라이브(시스템)를 선택하세요.',
        '“구성…”을 클릭하세요.',
        '“시스템 보호 사용”을 선택하세요.',
        '“최대 사용량”은 디스크의 5%~10% 사이로 두세요.',
        '“확인”을 클릭하고 창을 닫으세요. 그런 다음 “다시 확인”을 클릭하세요.',
      ],
      proteccionAbrir: '시스템 보호 열기',
      proteccionNoAbrio:
        '열 수 없습니다. Win + R을 누르고 SystemPropertiesProtection을 입력한 다음 Enter를 누르세요.',
      puntoTitulo: '복원 지점',
      puntoNecesitaProteccion:
        '먼저 위의 시스템 보호를 켜세요. 꺼져 있으면 복원 지점을 만들 수 없으며 권한 요청도 표시되지 않습니다.',
      puntoReciente:
        '최근 복원 지점이 이미 있습니다. Windows는 24시간에 하나만 만듭니다. 이 지점으로 되돌릴 수 있으므로 계속 진행하셔도 됩니다.',
    },
    ohMyPosh: {
      politicaRebaja:
        '주의: 현재 정책은 기본값보다 엄격합니다(AllSigned 또는 직접 지정). RemoteSigned로 바꾸면 사용자의 보안이 낮아집니다. 로컬 스크립트에 더 이상 서명이 필요하지 않습니다.',
      politica: 'PowerShell 실행 정책',
      politicaBloquea: (politica: string) =>
        `PowerShell이 프로필 실행을 허용하지 않아(현재 정책: ${politica}) Oh My Posh가 표시되지 않습니다.`,
      politicaDirectiva:
        '조직의 그룹 정책이 이 설정을 지정하므로 WolfCore Dev에서 변경할 수 없습니다.',
      politicaCorregir: '내 프로필 허용(RemoteSigned, 내 사용자만)',
      politicaExplica:
        '정책이 관리자 권한 없이 현재 사용자에게만 RemoteSigned로 변경됩니다. 프로필 같은 직접 만든 스크립트는 실행할 수 있고, 인터넷에서 받은 스크립트는 계속 서명이 필요합니다. 컴퓨터나 다른 사용자의 설정은 변경되지 않습니다.',
      politicaSi: '예, 내 사용자에게 변경',
      politicaHecha:
        '완료: 이제 PowerShell이 프로필을 실행할 수 있습니다. 새 터미널을 열어 확인하세요.',
      politicaSigue:
        '정책이 여전히 프로필을 차단합니다. 컴퓨터의 다른 규칙이 지정했을 수 있습니다. 새 터미널에서 다시 시도하세요.',
      fuenteInstalar: 'Meslo 글꼴 설치',
      fuenteInstalando: '글꼴 설치 중…',
      fuenteInstalada:
        "글꼴을 설치했습니다. 터미널 설정에서 'MesloLGM Nerd Font'를 선택하고 새 터미널을 여세요.",
      fuenteAviso:
        '이 버튼은 Oh My Posh로 GitHub의 공식 Nerd Fonts 프로젝트에서 Meslo 글꼴(Nerd Font)을 내려받아 관리자 권한 없이 현재 사용자에게만 설치합니다. 인터넷이 필요합니다.',
      fuenteSitio: 'nerdfonts.com 열기',
      abrirTerminal: '터미널 열기',
      intro:
        'Oh My Posh는 PowerShell에 색상과 Git 정보가 있는 프롬프트를 표시합니다. WolfCore Dev는 공식 릴리스에서 내려받고(체크섬 검증됨), 프로필에는 표시된 블록 하나만 기록하며 미리보기와 백업을 제공합니다.',
      programa: '프로그램',
      instalado: (version: string) => `설치됨(버전 ${version})`,
      noInstalado: '설치되지 않음',
      alterado: '설치한 뒤 파일이 변경되어 사용하지 않습니다. 다시 설치해 주세요.',
      instalar: 'Oh My Posh 설치',
      instalando: '설치 중…',
      perfil: 'PowerShell 프로필',
      perfilNoInstalado: '설치되지 않음',
      vistaPrevia: '프로필 미리보기',
      sinCambios: '변경 사항 없음: 프로필이 이미 이 상태입니다.',
      poner: '프로필에 쓰기',
      quitar: '블록 제거',
      aplicado: '프로필을 업데이트했습니다. 새 터미널을 열어 확인하세요.',
      copia: (ruta: string) => `이전 프로필 백업: ${ruta}`,
      fuente: 'Nerd Font 글꼴',
      fuenteDetectada: '이 컴퓨터에 Nerd Font가 설치되어 있습니다.',
      fuenteNo: 'Nerd Font를 찾지 못했습니다. 없으면 Oh My Posh 아이콘이 네모로 표시됩니다.',
      fuenteGuia:
        '직접 하시려면 PowerShell(관리자 권한 없이)에서 이 명령을 실행하거나 nerdfonts.com에서 글꼴을 내려받으세요. 그런 다음 터미널 설정에서 선택하세요.',
      nota: 'WolfCore Dev는 프로필을 절대 실행하지 않습니다. WolfCore Dev 표시 사이에 블록만 기록하고 나머지는 그대로 둡니다.',
      hayBloque: '이 프로필에는 이미 WolfCore Dev 블록이 있습니다.',
    },
    conversor: {
      motorAyudaResumen: 'WolfCore Dev가 자체로 하는 변환과 LibreOffice가 더하는 변환',
      necesitaMotor: 'LibreOffice 필요',
      aproximada: '레이아웃이 달라질 수 있음',
      variasPaginas: '여러 페이지의 PDF는 페이지마다 이미지가 하나씩 든 .zip으로 저장됩니다.',
      avisoMotor:
        '이 변환에는 LibreOffice가 필요합니다. 아래에서 받거나(선택 엔진) 다른 변환을 고르세요.',
      cancelar: '변환 취소',
      pdfTitulo: 'PDF 도구',
      pdfAyuda:
        '모든 작업은 이 컴퓨터에서 이뤄지며 항상 새 파일이 만들어집니다. 원본은 건드리지 않습니다.',
      unir: 'PDF 합치기',
      unirAyuda: '여러 PDF를 목록 순서대로 하나로 합칩니다.',
      dividir: 'PDF 나누기',
      dividirAyuda: 'PDF를 페이지나 범위로 나눕니다. 여러 개면 .zip에 담깁니다.',
      comprimir: 'PDF 압축',
      comprimirAyuda: '더 가볍게 다시 저장합니다. 용량이 줄지 않으면 아무것도 만들지 않습니다.',
      rotar: 'PDF 회전',
      rotarAyuda: '모든 페이지 또는 지정한 페이지만 회전합니다.',
      agregarPdf: 'PDF 추가',
      subir: '위로',
      bajar: '아래로',
      paginas: '페이지(선택)',
      paginasAyuda: '예: 1-3, 5. 비우면 모든 페이지(나누기에서는 페이지마다 하나).',
      grados: '회전',
      unirBoton: '합치고 저장…',
      dividirBoton: '나누고 저장…',
      rotarBoton: '회전하고 저장…',
      motorTitulo: 'LibreOffice 엔진(선택)',
      motorSistema: '이 컴퓨터에 설치된 LibreOffice를 사용 중입니다.',
      motorPropio: (v: string) => `WolfCore Dev가 내려받은 LibreOffice(${v})를 사용 중입니다.`,
      motorNinguno:
        'LibreOffice 엔진이 없습니다. WolfCore Dev가 자체로 하는 변환만 쓸 수 있습니다.',
      motorAyuda:
        '엔진이 없어도 WolfCore Dev는 Word를 HTML·Markdown·텍스트로, Excel과 CSV를 서로, Markdown·HTML을 PDF로, PDF를 텍스트·JPG·PNG로, 이미지끼리 변환합니다. LibreOffice가 있으면 Word→PDF·ODT, Excel→PDF·ODS·HTML, PowerPoint→PDF, ODS→Excel·PDF·CSV, PDF→Word(레이아웃이 달라질 수 있음)가 추가됩니다.',
      motorOficial:
        'The Document Foundation의 공식 MSI를 내려받아 SHA-256 지문을 확인하고 설치 없이 풀어 둡니다(관리자 권한 불필요).',
      motorDescargar: (mb: number) => `LibreOffice 내려받기(${mb}MB)`,
      motorDescargando: '내려받고 준비하는 중… 몇 분 걸릴 수 있습니다.',
      motorQuitar: '내려받은 엔진 제거',
      motorListo: 'LibreOffice가 변환할 준비가 되었습니다.',
      motorQuitado: '엔진을 제거했습니다.',
      cuadriculaGrados90: '오른쪽 90°',
      cuadriculaGrados180: '180°',
      cuadriculaGrados270: '왼쪽 90°',
      avisoLibreOfficeResumen: '이 변환은 이미 설치된 LibreOffice를 사용합니다',
    },
    bom: {
      explicacionResumen: 'BOM이 있는 파일을 보여 주고 정리하기 전에 사본을 보관합니다',
    },
    certificados: {
      nombreInvalido: (nombre: string): string =>
        `“${nombre}”은(는) 올바른 이름이나 IP가 아닙니다. 악센트 없는 영문자, 숫자, 하이픈만 사용하십시오(공백·기호 불가).`,
      comodinInvalido: (nombre: string): string =>
        `“${nombre}”은(는) 올바른 와일드카드가 아닙니다. 맨 앞에 *.을 쓰고 두 부분 이상의 도메인을 사용하십시오(예: *.misite.test).`,
      ipInvalida: (nombre: string): string =>
        `“${nombre}”은(는) 올바른 IP가 아닙니다. 각 숫자는 0에서 255 사이여야 합니다.`,
      demasiadoLargo: (nombre: string): string =>
        `“${nombre}”이(가) 너무 깁니다. 전체 최대 253자, 점으로 나뉜 각 부분은 최대 63자입니다.`,
      sinCa: 'WolfCore Dev 인증 기관(CA)이 없습니다. 인증서를 발급하려면 먼저 설치하십시오.',
      instalarCa: 'CA 설치',
      explicacionResumen: 'WolfCore Dev 로컬 CA로 인증서에 서명합니다',
    },
    entorno: {
      editorPath: {
        riesgoCarpeta:
          '이 폴더는 관리자 권한이 없는 프로그램도 수정할 수 있습니다. 시스템 PATH에 추가하는 것은 위험합니다.',
        abrirRespaldo: '백업을 제안으로 열기',
        respaldoAjeno:
          '이 백업은 이전 세션의 것이라 한 번의 클릭으로 적용되지 않습니다. 제안으로 열고 일반 절차(미리보기, "예", 관리자 권한)로 저장하세요.',
        rutaRealDe: '실제 경로: {ruta}',
        deshacerVista: '확인하면 다음 내용이 저장됩니다:',
        razones: {
          vacia: '비어 있음',
          punto_y_coma: '“;” 포함',
          comillas: '따옴표 포함',
          control: '제어 문자 포함',
          caracteres: '잘못된 문자 포함(< > | ? *)',
          porcentaje: '짝이 없는 “%”',
          larga: '너무 김',
        },
        ayuda:
          '각 행은 PATH의 폴더입니다. “값”은 저장된 내용(%변수% 포함), “실제 경로”는 확장한 결과입니다. “저장”을 누르기 전에는 변경이 저장되지 않습니다.',
        ambitoUsuario: '사용자',
        ambitoSistema: '시스템',
        sistemaAviso:
          '시스템 PATH는 이 컴퓨터의 모든 사용자에게 영향을 줍니다. 여기서는 읽기 전용입니다. 바꾸려면 “편집”을 누르고 저장할 때 “예”로 확인한 뒤 Windows 관리자 권한을 허용하세요.',
        editarSistema: '편집',
        colValor: '값',
        colReal: '실제 경로',
        colEstado: '상태',
        noExiste: '없음',
        repetida: '중복',
        sinVariable: '정의되지 않은 변수',
        red: '네트워크 경로(확인 안 함)',
        subir: '위로',
        bajar: '아래로',
        editar: '편집',
        borrar: '제거',
        aceptar: '확인',
        anadirCarpeta: '폴더 추가…',
        anadirEscrita: '또는 경로나 %변수%\\폴더 입력',
        anadir: '추가',
        quitarInexistentes: '없는 항목 제거({n})',
        quitarRepetidas: '중복 제거({n})',
        recargar: '다시 불러오기',
        abrirVariables: '환경 변수 열기',
        resultado: '결과',
        longitud: '{max}자 중 {n}자',
        longitudAviso: '{n}자를 넘었습니다. 일부 오래된 프로그램은 잘라 냅니다.',
        excede: '최대 {n}자를 넘어 저장할 수 없습니다. 항목을 줄이세요.',
        cambios: '변경 사항',
        agregada: '추가됨',
        quitada: '제거됨',
        movida: '이동됨',
        sinCambios: '저장하지 않은 변경 사항이 없습니다.',
        invalida: '올바르지 않은 항목: {razon}',
        guardar: '저장',
        cancelar: '취소',
        deshacer: '마지막 저장 취소',
        respaldoFecha: '마지막 백업: {fecha}',
        guardado: '저장했습니다. 이전 값의 날짜가 있는 백업을 만들었습니다.',
        terminales: '이미 열려 있는 터미널에는 변경이 보이지 않습니다. 새 터미널을 여세요.',
        sistemaTitulo: '시스템 PATH를 변경할까요?',
        sistemaTexto:
          '이 컴퓨터의 모든 사용자에게 영향을 줍니다. Windows가 관리자 권한을 요청합니다. 먼저 현재 값의 날짜 있는 사본을 저장하며 여기서 되돌릴 수 있습니다.',
        sistemaSi: '예, 시스템 PATH 변경',
        deshacerTitulo: '마지막 저장을 취소할까요?',
        deshacerTexto:
          '{fecha}의 백업 값으로 되돌립니다. 현재 값도 백업되므로 다시 취소할 수 있습니다.',
        deshacerSi: '예, 취소',
        vacio: 'PATH가 비어 있습니다.',
      },
      discos: {
        repuestoValor: '{n} %(제조사 경고 기준: {u} %)',
        ficha: {
          estimadoWolf: 'WolfCore 추정치',
          estados: {
            ok: '정상',
            atencion: '주의',
            critico: '위험',
            sinDato: '데이터 없음',
          },
          recomendacion: {
            excelente: '따로 할 일은 없습니다. 평소처럼 백업을 유지하세요.',
            buena: '중요한 자료는 계속 백업하고 가끔 이 화면을 확인하세요.',
            regular: '곧 백업하고 이 디스크를 더 자주 확인하세요.',
            mala: '지금 중요한 자료를 모두 백업하고 교체를 계획하세요.',
            noDisponible: '데이터가 없으면 구체적으로 권할 수 없습니다. 평소처럼 백업하세요.',
          },
          explicacion: {
            excelente:
              '디스크 상태가 매우 좋습니다. Windows가 문제를 감지하지 않았고 마모 징후도 없습니다.',
            buena:
              '디스크가 잘 작동합니다. 사용에 따른 정상적인 마모가 있지만 걱정할 정도는 아닙니다.',
            regular:
              '디스크에 경고가 있습니다(마모, 온도 또는 오류). 아직 작동하지만 주의 깊게 살펴야 합니다.',
            mala: '디스크에 심각한 고장 징후가 있습니다. 언제든 작동을 멈출 수 있습니다.',
            noDisponible:
              'Windows가 이 디스크를 평가할 만큼 충분한 데이터를 제공하지 않았습니다. 관리자 권한으로 읽어 보세요.',
          },
          niveles: {
            excelente: '매우 좋음',
            buena: '좋음',
            regular: '보통',
            mala: '나쁨',
            noDisponible: '사용할 수 없음',
          },
          salud: '상태',
          rendimiento: '성능',
          estimado: '추정',
          tiempoEncendido: '통전 시간(일)',
          escrito: '총 기록 데이터',
          escritoMotivo:
            'Windows는 완전한 S.M.A.R.T. 읽기 프로그램 없이는 이 값을 제공하지 않습니다. 이 도구는 이를 얻기 위해 아무것도 설치하지 않으며 추가 권한도 요청하지 않습니다.',
          vidaRestante: '예상 남은 수명(년)',
          vidaAgotada: '소진됨',
          vidaSinBase: '아직 추정할 수 없습니다. 측정된 마모율이 0 %이거나 데이터가 없습니다.',
          vidaHdd: '해당 없음: 하드 디스크는 마모율을 알려 주지 않습니다.',
          vidaUsada: '사용한 수명',
          estimacion:
            '상태와 성능은 Windows가 제공하는 정보(상태, 온도, 오류, 마모)로 계산한 대략적인 추정치입니다. 제조사 수치나 속도 테스트가 아닙니다.',
          rendimientoSin: '온도나 오류 값을 읽지 못해 추정할 근거가 없습니다.',
          atributos: 'Windows가 제공하는 속성(S.M.A.R.T. 유형)',
          colAtributo: '속성',
          colValor: '값',
          colEstado: '상태',
        },
        titulo: '디스크 상태',
        intro:
          'Windows가 보고하는 각 디스크의 상태를 아무것도 설치하지 않고 보여 드립니다. 읽기 전용이며 디스크의 내용은 전혀 변경되지 않습니다.',
        actualizar: '새로 고침',
        leerAdmin: '관리자 권한으로 읽기',
        leerAdminAyuda:
          '이 버튼을 누를 때에만 Windows가 허락(UAC)을 요청합니다. 데이터를 읽기만 하며 저절로 실행되는 일은 없습니다.',
        sinDiscos: 'Windows가 물리 디스크를 보고하지 않았습니다.',
        numeroDisco: '디스크 {n}',
        unidades: '드라이브: {u}',
        sinUnidades: '드라이브 문자 없음',
        formato: {
          particion: '파티션 테이블',
          sistemaArchivos: '파일 시스템',
          ayuda: {
            gpt: 'GPT는 최신 형식입니다. 2TB가 넘는 디스크와 많은 파티션을 지원하며, UEFI로 부팅하는 컴퓨터가 사용합니다.',
            mbr: 'MBR은 이전 형식입니다. 2TB까지, 주 파티션 4개까지만 사용할 수 있으며, 기존 BIOS로 부팅하는 컴퓨터가 사용합니다.',
            raw: 'RAW: 디스크가 초기화되지 않았습니다(아직 파티션 테이블이 없습니다).',
          },
        },
        datosWolf: 'WolfCore Dev 데이터',
        proyectos: '프로젝트',
        tipoDesconocido: '유형 미확인',
        veredictos: {
          bien: '양호',
          atencion: '주의',
          critico: '위험',
          no_disponible: '사용 불가',
        },
        motivos: {
          repuesto_bajo:
            'NVMe의 사용 가능한 예비 공간이 {repuesto} %로 줄었습니다(제조사 경고 기준 {umbralRepuesto} %).',
          errores_medio:
            '이 NVMe 드라이브에 미디어 및 데이터 무결성 오류가 {medio}건 기록되어 있습니다.',
          aviso_nvme:
            '이 NVMe 드라이브가 자체 심각 경고를 발생시켰습니다(예비 공간 부족, 온도, 신뢰성 저하 또는 읽기 전용).',
          estado_warning: 'Windows가 「Warning」(경고) 상태를 보고했습니다.',
          estado_unhealthy: 'Windows가 「Unhealthy」(결함) 상태를 보고했습니다.',
          estado_operacional: '작동 상태가 오류를 나타냅니다({estado}).',
          errores_sin_corregir:
            '수정되지 않은 오류가 있습니다(읽기: {lectura}, 쓰기: {escritura}).',
          prediccion_fallo: '디스크가 고장을 예측하고 있습니다(SMART).',
          desgaste: '마모도 {desgaste}%(기준: {umbral}%).',
          temperatura: '온도 {temperatura} °C(한계: {limite} °C).',
          errores_corregidos_suben: '수정된 읽기 오류가 이전 측정보다 늘었습니다(총 {cantidad}건).',
        },
        contadores: {
          repuesto: '사용 가능한 예비 공간(NVMe)',
          usoVida: '사용한 수명(NVMe)',
          erroresMedio: '미디어 및 무결성 오류(NVMe)',
          datosLeidos: '총 읽은 데이터(NVMe)',
          apagados: '비정상 종료(NVMe)',
          temperatura: '온도',
          desgaste: '마모도',
          lecturaCorregidos: '수정된 읽기 오류',
          lecturaNoCorregidos: '수정되지 않은 읽기 오류',
          escrituraCorregidos: '수정된 쓰기 오류',
          escrituraNoCorregidos: '수정되지 않은 쓰기 오류',
          horas: '전원 켜진 시간',
          prediccion: '고장 예측',
        },
        noDisponible: '사용 불가',
        noDisponibleMotivo: '사용 불가({motivo})',
        motivoSin: {
          admin: '관리자 권한이 필요합니다',
          bus: '이러한 연결 방식(USB 또는 RAID)은 카운터를 제공하지 않습니다',
          no_soportado: '디스크나 컨트롤러가 지원하지 않습니다',
          no_leidos: 'Windows가 값을 반환하지 않았습니다',
        },
        prediccionSin: {
          sin_acceso: '관리자 권한이 필요합니다',
          no_disponible: '이 컴퓨터에서는 제공되지 않습니다',
        },
        prediccionSinFallo: '예상되는 고장 없음',
        prediccionFallo: '고장이 예상됨',
        bienSoloEstado: '양호(Windows가 보고한 상태만 해당)',
        noAplicaHdd: '해당 없음(HDD)',
        ultimoDatoAdmin: '관리자 권한으로 읽은 마지막 데이터: {fecha}',
        ultimoDatoContadores: '카운터의 마지막 데이터: {fecha}',
        horasValor: '{n}시간',
        criterios: {
          titulo: '판정은 어떻게 결정되나요?',
          critico:
            '위험: Windows가 Warning 또는 Unhealthy 상태나 작동 오류를 보고했거나, 수정되지 않은 오류가 있거나, 디스크가 고장을 예측하는 경우.',
          atencion:
            '주의: 마모도가 {desgaste}% 이상이거나, 온도가 제조업체 최대값을 넘거나(최대값이 없으면 SSD와 NVMe는 {ssd} °C 이상, HDD는 {hdd} °C 이상), 수정된 읽기 오류가 이전 측정보다 늘어난 경우.',
          bien: '양호: Healthy 상태이며 위 항목에 해당하지 않는 경우.',
          noDisponible: '사용 불가: Windows가 해당 디스크의 데이터를 충분히 제공하지 않은 경우.',
        },
        sinAdmin: {
          titulo: '관리자만 볼 수 있는 데이터가 있습니다',
          texto:
            'Windows는 온도, 사용 시간, 읽기 오류를 관리자 권한이 있는 프로그램에만 제공합니다. 그래서 「성능」 등이 「사용할 수 없음」으로 표시됩니다. 디스크 고장이 아닙니다.',
          conocido: '권한이 없어도 알 수 있는 것: 모델, 종류, 연결 방식, 용량, 파티션, 상태(위).',
        },
        leidoAdmin: '관리자 권한으로 데이터를 읽었습니다.',
        requiereAdminAviso:
          '일부 데이터는 관리자 권한이 필요합니다. 위 버튼으로 읽을 수 있으며, 그때에만 Windows가 허락을 요청합니다.',
        nota: '이 결과는 참고용이며 보장이 아닙니다. 좋은 신호라고 해서 고장을 막을 수는 없습니다. 중요한 자료는 백업해 두십시오.',
        privacidad: '일련번호와 고유 식별자는 읽지도 표시하지도 않습니다.',
      },
      eventosDisco: {
        titulo: '디스크 이벤트',
        intro: '최근 {dias}일 동안 Windows System 로그에 기록된 디스크 관련 항목입니다. 읽기 전용.',
        actualizar: '이벤트 새로 고침',
        copiar: '이벤트 복사',
        copiado: '이벤트를 복사했습니다',
        vacio: '최근 {dias}일 동안 디스크 이벤트가 없습니다.',
        sinDisco: '디스크 미확인',
        disco: '디스크 {n}',
        unidad: '드라이브 {u}',
        gravedad: {
          info: '정보',
          aviso: '경고',
          critico: '위험',
        },
        explicaciones: {
          disco_7: '디스크에 불량 블록이 있습니다.',
          disco_11: '컨트롤러가 디스크 오류를 감지했습니다.',
          disco_51: '페이징 작업 중 디스크에서 오류가 발생했습니다.',
          disco_52: '디스크가 곧 고장 날 것으로 예측하고 있습니다.',
          disco_55: '드라이브의 파일 시스템에서 손상이 감지되었습니다.',
          disco_129: '디스크 컨트롤러가 응답하지 않아 Windows가 재설정했습니다.',
          disco_98: 'Windows가 볼륨을 검사했으며 상태가 양호합니다.',
          disco_140:
            '시스템이 볼륨의 트랜잭션 로그에 데이터를 기록하지 못했습니다. 손상이 발생할 수 있습니다.',
          disco_153: '디스크 작업이 실패하여 다시 시도되었습니다.',
          disco_157: '디스크가 예기치 않게 분리되었습니다.',
        },
        tope: '이벤트는 최대 {n}건까지 표시됩니다.',
        cabeceraCopia: '디스크 이벤트(최근 {dias}일)',
      },
      equipo: {
        titulo: '내 컴퓨터',
        copiarResumen: '요약 복사',
        resumenCopiado: '요약을 복사했습니다',
        privacidad: '요약에는 일련번호나 고유 식별자가 포함되지 않습니다.',
        desconocido: '알 수 없음',
        sinGpu: '감지되지 않음',
        so: '운영 체제',
        cpu: '프로세서',
        ram: '메모리 (RAM)',
        gpu: '그래픽 카드',
        placa: '메인보드',
        disco: '드라이브 {u}',
        compilacion: '빌드 {n}',
        nucleosHilos: '코어 {n}개, 스레드 {h}개',
        ramDetalle: '전체 {total}, 사용 가능 {libre}',
        vram: 'VRAM {v}',
        discoDetalle: '{total} 중 {libre} 사용 가능',
        ssd: 'SSD',
        nvme: 'SSD NVMe',
        hdd: 'HDD',
        resumenTitulo: '컴퓨터 요약 · WolfCore Dev {v}',
        resumenTituloSinVersion: '컴퓨터 요약 · WolfCore Dev',
      },
    },
    infoArchivo: {
      tipos: {
        excel: '스프레드시트',
        word: '문서',
        powerpoint: '프레젠테이션',
        pdf: 'PDF 문서',
        imagen: '이미지',
        audio: '오디오',
        video: '동영상',
        comprimido: '압축 파일',
        codigo: '코드',
        texto: '텍스트',
        ejecutable: '프로그램 또는 스크립트',
        basedatos: '데이터베이스',
        carpeta: '폴더',
        otro: '파일',
      },
      cambiar: '파일 변경',
      sueltaOtro: '또는 다른 파일이나 폴더를 여기에 놓으세요.',
      zona: '파일이나 폴더를 여기에 놓으면 정보를 확인할 수 있습니다. 읽기만 하며 아무것도 변경하지 않습니다.',
      soltarEnVentana: '놓으면 정보를 표시합니다',
      ruta: '경로',
      mime: 'MIME 유형',
      creado: '만든 날짜',
      accedido: '마지막 액세스',
      atributos: '특성',
      soloLectura: '읽기 전용',
      oculto: '숨김',
      ninguno: '없음',
      dimensiones: '크기(픽셀)',
      sensible: '민감한 파일입니다. 세부 정보는 표시하지만 내용은 표시하지 않습니다.',
      esArchivo: '파일',
      esCarpeta: '폴더',
      tamanoTotal: '전체 크기',
      archivos: '파일 수',
      carpetas: '하위 폴더 수',
      analizando: '폴더를 분석하는 중…',
      cancelar: '취소',
      cancelado: '분석이 취소되었습니다.',
      abrirDisco: '디스크 사용량에서 열기',
      incompleto: '일부 항목은 집계되지 않았습니다(링크, 접근 거부, 너무 큰 폴더).',
      raizUnidadTitulo: '드라이브 전체를 분석하시겠습니까?',
      raizUnidadTexto:
        '{ruta} 드라이브 전체를 분석하려고 합니다. 모든 내용을 살펴보므로 시간이 오래 걸릴 수 있습니다. 계속하시겠습니까?',
      raizUnidadAnalizar: '분석',
    },
    chmod: {
      permisos: '권한',
      propietario: '소유자',
      grupo: '그룹',
      otros: '기타 사용자',
      leer: '읽기 (r)',
      escribir: '쓰기 (w)',
      ejecutar: '실행 (x)',
      especiales: '특수 비트',
      setuid: 'setuid: 소유자의 권한으로 실행됩니다',
      setgid:
        'setgid: 그룹의 권한으로 실행됩니다. 폴더에서는 그 안에 새로 만드는 항목이 그룹을 물려받습니다',
      sticky: 'sticky: 폴더 안에서는 소유자만 삭제할 수 있습니다',
      habituales: '자주 쓰는 값',
      octal: '8진수',
      simbolico: '기호 표기',
      octalInvalido: '0에서 7 사이의 숫자 3자리 또는 4자리를 입력하십시오(예: 755).',
      simbolicoInvalido: 'rwxr-xr-x와 같은 9자를 입력하십시오.',
      ejemplo: '예시',
      archivo: '파일 이름',
      archivoPorDefecto: '파일',
      nota: 'Windows에서는 적용되지 않으며, Linux 및 macOS 서버용입니다.',
      avisoOtros:
        '서버의 모든 사용자가 수정할 수 있습니다. 「기타 사용자」에게 쓰기 권한을 주지 마십시오.',
    },
    lista: {
      ...p8Ko.lista,
      terminalRemota: terminalRemotaKo.lista,
      grabadorTerminal: r21Ko.terminal.lista,
      grabadorVoz: r21Ko.voz.lista,
      agenda: agendaKo.lista.agenda,
      reloj: agendaKo.lista.reloj,
      editorPdf: editoresKo.lista,
      utilidadesTerminal: piezasTerminalKo.lista,
      github: r19Ko.githubFicha,
      editarIa: r19Ko.editarIaFicha,
      crearImagenes: r19Ko.crearImagenesFicha,
      revisarProyecto: r19Ko.revisarFicha,
      saludDiscos: { nombre: '디스크 상태', descripcion: '각 디스크의 상태, 이벤트, 판정 기준.' },
      analizadorUrl: {
        nombre: 'URL 분석기',
        descripcion:
          'URL을 구성 요소로 나누고 매개변수를 편집하며 추적과 의심스러운 링크를 찾아냅니다. 모두 이 컴퓨터 안에서 처리됩니다.',
      },
      areaJuego: {
        nombre: '코드 연습장',
        descripcion: p11eKo.juego.descripcion,
      },
      vozATexto: {
        nombre: '음성 텍스트 변환',
        descripcion:
          'whisper.cpp로 오디오나 내 목소리를 받아씁니다. 이 컴퓨터 밖으로는 아무것도 보내지 않습니다.',
      },
      textoAVoz: {
        nombre: '텍스트 음성 변환',
        descripcion:
          '이 컴퓨터에서 sherpa-onnx로 동작하는 자연스러운 신경망 음성으로 텍스트를 들어 보세요.',
      },
      imagenATexto: {
        nombre: '이미지를 텍스트로(OCR)',
        descripcion:
          'Tesseract로 이미지나 스크린샷의 텍스트를 읽습니다. 이 컴퓨터 밖으로는 아무것도 보내지 않습니다.',
      },
      descomprimir: {
        nombre: '압축 풀기',
        descripcion:
          '압축 파일(ZIP, 7z, RAR, tar.gz…)을 열어 내용을 보고, 악성 압축 파일을 막는 보호 기능과 함께 풉니다.',
      },
      wsl: {
        nombre: 'WSL',
        descripcion: 'Linux 배포판과 그 안의 터미널.',
      },
      portapapeles: r21Ko.portapapeles.lista,
      windowsSandbox: {
        nombre: '테스트 머신',
        descripcion:
          '닫으면 지워지는 일회용 머신에서 시험해 보세요. Windows에서는 Windows Sandbox, Linux에서는 QEMU, macOS에서는 UTM 또는 QEMU를 씁니다.',
      },
      edicionWindows: {
        nombre: 'Home에서 Pro로',
        descripcion: 'Windows 에디션과 Pro로 전환하는 공식 안내.',
      },
      ohMyPosh: {
        nombre: '터미널 꾸미기',
        descripcion:
          'Nerd Font 글꼴, Oh My Posh 테마, Windows Terminal 모양. Linux와 macOS 안내 포함.',
      },
      chmod: {
        nombre: 'chmod 권한',
        descripcion: '체크박스, 8진수, 기호 표기. Linux 및 macOS 서버용.',
      },
      inspectorHttp: {
        nombre: '웹훅 검사기',
        descripcion: '로컬 주소에서 HTTP 요청과 웹훅을 받아 검사합니다.',
      },
      clienteHttp: {
        nombre: 'HTTP 클라이언트',
        descripcion: 'API를 시험해 보십시오. 요청, 환경, 컬렉션 및 기록.',
      },
      captura: {
        nombre: '화면 캡처',
        descripcion: '영역, 창 또는 화면을 캡처해 빠르게 편집하거나 동영상으로 녹화합니다.',
      },
      guiaTuneles: {
        nombre: '터널 가이드',
        descripcion: 'Cloudflare와 ngrok을 단계별로 안내하며, 복사할 수 있는 명령을 제공합니다.',
      },
      guiaHttp: {
        nombre: 'HTTP 가이드',
        descripcion: '상태 코드와 메서드를 검색과 예제와 함께 제공합니다.',
      },
      guiaGit: {
        nombre: 'Git 및 GitHub 가이드',
        descripcion: '명령과 워크플로를 안전하게 연습할 수 있는 실습과 함께 제공합니다.',
      },
      limpiezaDisco: {
        nombre: '디스크 정리',
        descripcion:
          '임시 파일과 재생성 가능한 캐시를 분석하고 삭제합니다. 미리보기와 확인을 제공합니다.',
      },
      editor: {
        nombre: '코드 편집기',
        descripcion: '텍스트 파일을 편집합니다. 구문 강조, 백업 사본, 확인 후 저장을 지원합니다.',
      },
      compartir: {
        nombre: '폴더 또는 파일 공유',
        descripcion: '읽기 전용 임시 링크로 폴더 또는 파일을 인터넷에 게시합니다.',
      },
      miRed: {
        nombre: '내 네트워크',
        descripcion:
          '이 컴퓨터가 공유하는 폴더, 로컬 네트워크의 장치, 속도 테스트. 원격 제어는 없습니다.',
      },
      usoDisco: {
        nombre: '디스크 사용량',
        descripcion:
          '드라이브나 폴더에서 공간을 차지하는 항목: 트리, 가장 큰 파일과 폴더, 확장자별.',
      },
      diffCarpetas: {
        nombre: '폴더 비교',
        descripcion:
          '두 폴더를 비교합니다. 한쪽에만 있는 항목, 다른 쪽에만 있는 항목, 서로 다른 항목을 파일별 차이와 함께 보여 줍니다.',
      },
      contrasenas: {
        descripcion:
          '안전한 비밀번호를 만들고 비밀번호 강도를 측정합니다. 모두 이 컴퓨터 안에서 처리됩니다.',
      },
      nit: {
        nombre: 'NIT 검증 숫자',
        descripcion: '콜롬비아 NIT(DIAN)의 검증 숫자를 계산하고 전체 NIT를 복사합니다.',
      },
      listaComas: {
        nombre: '목록 ↔ 쉼표',
        descripcion:
          '목록(Excel 열처럼 한 줄에 하나)을 SQL용 쉼표로 구분된 값으로 바꾸고, 그 반대도 합니다.',
      },
    },
    secciones: {
      codigo: '코드',
      red: '네트워크',
      seguridad: '보안',
      archivos: '파일 및 미디어',
      sistema: '시스템',
    },
    tarjetas: {
      ...p8Ko.tarjetas,
      clienteHttp: {
        nombre: 'HTTP 클라이언트',
        descripcion: 'API 테스트 및 웹훅 수신: 요청, 컬렉션, 기록, 검사기.',
      },
      comparar: { nombre: '비교', descripcion: '텍스트와 폴더: 차이점을 나란히 보여 줍니다.' },
      qr: {
        nombre: 'QR',
        descripcion: '텍스트나 링크로 만들거나, 다른 사람이 내 Wi-Fi에 접속할 수 있게 합니다.',
      },
      guias: {
        nombre: '가이드',
        descripcion: 'HTTP, 터널, Git을 예제와 복사할 수 있는 명령과 함께 제공합니다.',
      },
    },
    pestanas: {
      ...p8Ko.pestanas,
      diff: '텍스트',
      diffCarpetas: '폴더',
      qr: 'QR',
      qrWifi: 'Wi-Fi',
      clienteHttp: '클라이언트',
      inspectorHttp: '웹훅 검사기',
      guiaHttp: 'HTTP',
      guiaTuneles: '터널',
      guiaGit: 'Git',
      optimizarWindows: '설정',
      inicioWindows: '시작 프로그램',
      appsWindows: 'Windows 앱',
      servidoresDns: 'DNS 서버',
    },
    grabar: {
      ayuda:
        'WolfCore Dev에는 자체 녹화 도구가 없으며, 시스템에 기본 포함된 도구를 엽니다. 동영상은 해당 도구가 저장하는 위치에 저장됩니다.',
      abrir: '녹화 도구 열기',
      abierta: '캡처 도구를 열었습니다. 화면 영역을 선택하고 시작을 누르십시오.',
      noSePudo: '여기서는 캡처 도구를 열 수 없습니다. 가이드의 단축키 중 하나를 사용하십시오.',
      guiaTitulo: '시스템에서 녹화하는 방법',
      guias: {
        windows: {
          titulo: 'Windows',
          pasos: [
            'Win + Shift + R을 눌러 캡처 도구로 녹화합니다.',
            '캡처 도구가 최신 버전이 아니면 Win + Alt + R을 눌러 Xbox Game Bar로 녹화합니다.',
            '위쪽에 나타나는 막대의 버튼으로 녹화를 중지합니다.',
          ],
        },
        macos: {
          titulo: 'macOS',
          pasos: [
            'Cmd + Shift + 5를 눌러 캡처 막대를 엽니다.',
            '전체 화면 또는 선택한 부분 중 녹화할 대상을 선택합니다.',
            '녹화를 누르고, 끝낼 때는 메뉴 막대의 중지 버튼을 누릅니다.',
          ],
        },
        linux: {
          titulo: 'Linux',
          pasos: [
            '각 데스크톱에는 녹화 도구가 포함되어 있습니다. GNOME에서는 Ctrl + Alt + Shift + R, KDE에서는 Spectacle을 사용합니다.',
            '없는 경우 패키지 관리자에서 OBS Studio 또는 SimpleScreenRecorder를 설치하십시오.',
          ],
        },
      },
    },
    errores: {
      regex: (detalle) => (detalle ? `잘못된 식입니다: ${detalle}` : '잘못된 식입니다.'),
      regexDetalle: {
        corchete: '대괄호 "["가 닫히지 않았습니다.',
        parentesis: '괄호 "("가 닫히지 않았습니다.',
        parentesisSobra: '닫는 괄호 ")"에 대응하는 여는 괄호가 없습니다.',
        nadaQueRepetir: '수량자("*", "+", "?" 또는 "{}") 앞에 반복할 대상이 없습니다.',
        barraAlFinal: '패턴은 백슬래시로 끝날 수 없습니다.',
        rangoInvertido: '문자 클래스의 범위가 거꾸로 되어 있습니다(예: "z-a").',
        cuantificador: '수량자 "{}"가 완전하지 않거나 숫자 순서가 거꾸로 되어 있습니다.',
        grupo: '그룹의 이름 또는 형식이 올바르지 않습니다.',
        escape: '백슬래시 이스케이프 시퀀스가 올바르지 않습니다.',
      },
    },
    busqueda: {
      excluir: '추가로 건너뛰기(쉼표로 구분)',
      incluirPesadas: '무거운 폴더 포함(node_modules, vendor, .git 등)',
      contexto: '앞뒤 줄 수',
      grupoNombres: (n) => `이름 기준(${n})`,
      grupoContenido: (n) => `내용 기준(${n})`,
      carpeta: '폴더',
      listaAria: '검색 결과',
      atajos: '↑ ↓ 이동, Enter 편집기에서 열기, Esc 취소 또는 텍스트로 돌아가기.',
      sensible: (n) =>
        `민감한 파일: ${n}번째 줄에서 일치 항목이 있습니다(내용은 표시하지 않습니다).`,
      mostrarMas: (n) => `${n}개 더 표시`,
      linea: (n) => `${n}번째 줄`,
      sinGrupo: '이 그룹에는 결과가 없습니다.',
      topeBytes: '읽기 한도에 도달했습니다. 검색 범위를 좁히십시오.',
    },
    compartir: {
      instaladores:
        '프로그램과 설치 파일(.exe, .msi)은 내용이 실제로 그러하다면 8MB를 넘어도 공유됩니다.',
      navegadorBloquea:
        "Chrome, Edge, SmartScreen은 잘 알려지지 않은 주소의 프로그램(.exe, .msi) 다운로드를 경고하거나 차단할 수 있습니다. 이는 내려받는 쪽 브라우저의 보호 기능이며 오류가 아닙니다. 받는 사람이 '유지'를 선택하거나, .zip 안에 넣어 보낼 수 있습니다.",
      clave: {
        pedir: '링크 외에 사용자 이름과 비밀번호도 요구',
        usuario: '사용자 이름',
        clave: '비밀번호',
        generar: '다시 생성',
        copiar: '비밀번호 복사',
        ayuda:
          '링크를 여는 사람에게는 이 정보를 묻는 브라우저 창이 표시됩니다. 정보는 터널(HTTPS)로 암호화되어 전달되며 WolfCore Dev는 기록에 절대 남기지 않습니다. 링크와 함께 보내지 말고 다른 경로로 전달하세요.',
      },
      explicacionResumen: '폴더나 파일을 읽기 전용 임시 링크로 인터넷에 게시합니다',
      explicacion:
        '이 컴퓨터의 폴더 또는 파일을 임시 링크로 인터넷에 게시합니다. 읽기 전용이므로 링크가 있는 사람은 누구나 보고 다운로드할 수 있지만 업로드하거나 변경할 수는 없습니다. 링크에는 비밀 코드가 포함되며, 선택한 시간에 만료되고 WolfCore Dev를 종료하면 닫힙니다. .env 파일, 키, .git 폴더, 실제 데이터가 있는 사이트는 공유하지 않습니다.',
      eleccion: '공유할 항목',
      elegirCarpeta: '폴더 선택…',
      elegirArchivo: '파일 선택…',
      elegido: '선택됨',
      duracion: '공유 중지 시간',
      duraciones: { m15: '15분', h1: '1시간', h4: '4시간', h24: '24시간', d7: '7일' },
      recibir: {
        subcarpeta:
          '이 폴더 안에 새로 만든 빈 하위 폴더(날짜와 시간이 붙은 "Recibidos")에 저장되며, 기존 내용 옆에 저장되지 않습니다.',
        neutralizado: '.txt로 이름 변경',
        neutralizadoAyuda:
          'Windows가 폴더를 보기만 해도 열거나 해석하는 파일(바로 가기, desktop.ini 등)이라 아무 동작도 하지 않도록 .txt를 붙였습니다.',
        sinEspacio:
          '디스크 여유 공간이 부족하여 업로드를 거부했습니다(항상 1GB 또는 5%를 비워 둡니다).',
        avisoTunel:
          '터널이 업로드마다 크기를 제한할 수 있습니다. Cloudflare 빠른 터널에서는 한도가 더 커도 약 100MB가 넘는 파일이 실패할 수 있습니다.',
        resumen: '임시 링크로 폴더나 파일을 게시하거나 다른 사람에게서 파일을 받습니다',
        explicacion:
          '"파일 받기"를 사용하면 링크가 업로드 페이지를 엽니다. 링크를 가진 사람은 설정한 한도 내에서 선택한 폴더로 파일을 보낼 수 있습니다. 이름은 안전하게 정리되고 아무것도 덮어쓰지 않으며, 각 파일은 인터넷에서 온 것으로 표시되고(Windows가 다운로드처럼 신중하게 다룹니다) 실행 파일 형식은 따로 표시됩니다. 받기도 만료되며 WolfCore Dev를 종료하면 닫힙니다.',
        duracion: '받기 중지까지',
        dejar: '받기 중지',
        cierreAyuda:
          '만료되거나 전체 한도가 차면 자동으로 닫힙니다. 공간이 남았지만 다음 파일이 들어가지 않으면 만료되거나 직접 닫을 때까지 열려 있습니다.',
        sinMarca: '인터넷 표시 없음',
        activar: '공유 대신 파일 받기',
        aviso:
          '링크를 가진 사람은 누구나 설정한 한도 내에서 선택한 폴더에 파일을 업로드할 수 있습니다. 받은 파일에는 바이러스가 있을 수 있습니다. 예상하지 못한 파일, 특히 실행 파일로 표시된 것은 열지 마십시오.',
        destino: '대상 폴더',
        elegirDestino: '대상 폴더 선택…',
        topeArchivo: '파일당 한도 (MB)',
        topeTotal: '전체 한도 (MB)',
        topesAyuda:
          '전체 한도나 만료 시간에 도달하면 받기가 자동으로 닫힙니다. 이름은 안전하게 정리되고 아무것도 덮어쓰지 않습니다. 이미 있으면 (1), (2)…가 붙습니다.',
        topeInvalido: '파일당 한도는 전체 한도보다 클 수 없습니다.',
        iniciar: '받기…',
        vacioTitulo: '파일을 받고 있지 않습니다',
        vacioTexto:
          '보내온 파일을 저장할 폴더를 선택하십시오. 확인하기 전에는 아무것도 열리지 않습니다.',
        confirmarTitulo: '인터넷에서 파일 받기',
        confirmarPregunta: '인터넷에 업로드 페이지를 여시겠습니까?',
        confirmarAviso: (dur: string, total: string) =>
          `링크가 준비된 때부터 ${dur} 동안 링크를 가진 사람은 누구나 이 폴더에 최대 ${total}까지 업로드할 수 있습니다.`,
        confirmarBoton: '업로드 페이지 열기',
        activa: '파일 받는 중',
        contador: (archivos: number, recibido: string, total: string) =>
          `파일: ${archivos} · ${recibido} / ${total}`,
        porArchivo: (max: string) => `파일당 최대 ${max}`,
        abrirCarpeta: '폴더 열기',
        recibidos: '받은 파일',
        vacioRecibidos: '아직 받은 파일이 없습니다.',
        ejecutable: '실행 파일',
        ejecutableAyuda:
          '실행 파일로 표시된 파일은 열 때 코드를 실행할 수 있습니다. 예상한 파일이고 보낸 사람을 신뢰할 때만 여십시오.',
        col: { hora: '시간', nombre: '이름', tamano: '크기' },
        finTope: '한도에 도달하여 업로드 페이지와 터널을 닫았습니다.',
        venceFecha: (cuando: string, restan: string) => `${cuando}에 만료 (${restan})`,
      },
      tunel: '터널',
      tuneles: {
        'cloudflare-rapido': 'Cloudflare(빠른 방식, 계정 불필요)',
        ngrok: 'ngrok(내 토큰 사용)',
      },
      ngrokSinToken: 'ngrok에는 내 토큰이 필요합니다. 사이트의 터널 옵션에서 저장하십시오.',
      compartir: '공유…',
      modo: {
        enlace: '링크(터널)',
        ftp: '로컬 네트워크 FTP',
        activo: '활성',
        irFtp: 'FTP로 로컬 네트워크에 공유',
      },
      ftp: {
        avisoTitulo: 'FTP는 암호화되지 않습니다',
        aviso:
          '사용자 이름, 암호, 파일이 암호화되지 않은 채 네트워크로 전송되어 같은 네트워크의 누구나 볼 수 있습니다. 신뢰할 수 있는 네트워크(집이나 사무실)에서만 사용하십시오. 인터넷이나 공용 네트워크에서는 터널 링크를 사용하십시오.',
        explicacion:
          '공유하는 동안에만 이번 전용의 새 사용자 이름과 암호로 FTP 서버를 엽니다. 로컬 네트워크의 컴퓨터는 FTP 클라이언트(FileZilla, WinSCP, 파일 탐색기)로 연결합니다.',
        soloLectura:
          '기본적으로 읽기 전용입니다. 보고 다운로드할 수 있지만 변경하거나 삭제할 수는 없습니다.',
        permitirSubir: '파일 업로드 허용',
        permitirSubirAyuda:
          '업로드한 파일은 공유 폴더 안의 새 하위 폴더 「Recibidos …」에 저장됩니다. 안전한 이름으로, 아무것도 덮어쓰지 않고, 다른 컴퓨터에서 온 것으로 표시되며 아래 한도 안에서만 저장됩니다. 삭제하거나 이름을 바꾸지 않습니다.',
        subirSoloCarpeta: '업로드를 허용하려면 폴더를 공유하십시오.',
        iniciar: 'FTP로 공유…',
        abriendo: 'FTP를 여는 중…',
        activa: 'FTP로 로컬 네트워크에 공유 중',
        direccion: '주소',
        copiarDireccion: 'FTP 주소 복사',
        usuario: '사용자',
        clave: '암호',
        mostrarClave: '표시',
        ocultarClave: '숨기기',
        qr: 'FTP 주소 QR 코드',
        qrAviso: '주소만 들어 있습니다. 암호는 연결할 때 입력합니다.',
        ayudaCliente:
          '다른 컴퓨터의 파일 탐색기나 FTP 클라이언트(패시브 모드)에서 주소를 열고 사용자 이름과 암호를 입력하십시오. Windows가 방화벽을 물으면 개인 네트워크만 허용하십시오.',
        subidaEn: (carpeta: string) => `「${carpeta}」 폴더에 업로드할 수 있습니다.`,
        confirmarTitulo: 'FTP로 로컬 네트워크에 공유하시겠습니까?',
        confirmarPregunta: '로컬 네트워크의 컴퓨터가 다음을 보고 다운로드할 수 있게 됩니다:',
        confirmarAviso: (duracion: string) =>
          `사용자 이름과 암호를 가진 사람은 ${duracion} 동안 연결할 수 있습니다. FTP는 암호화되지 않으므로 신뢰할 수 있는 네트워크에서만 사용하십시오. 그 전에 공유를 중지할 수 있습니다.`,
        confirmarAvisoSubir: (duracion: string, total: string) =>
          `사용자 이름과 암호를 가진 사람은 ${duracion} 동안 연결하고 최대 ${total}까지 업로드할 수 있습니다. FTP는 암호화되지 않으므로 신뢰할 수 있는 네트워크에서만 사용하십시오. 그 전에 공유를 중지할 수 있습니다.`,
        confirmarBoton: 'FTP로 공유',
        fin: {
          vencio: 'FTP가 닫혔습니다: 시간이 다 되었습니다.',
          tope: 'FTP가 닫혔습니다: 받을 수 있는 한도에 도달했습니다.',
        },
        finRed:
          'FTP가 닫혔습니다. 컴퓨터의 네트워크가 바뀌어(다른 로컬 IP) 주소가 더 이상 유효하지 않습니다. 새 주소를 받으려면 다시 공유하세요.',
        entradaBloqueada: '시도가 너무 많아 주소를 15분 동안 차단함',
        intrusoPasv: '다른 컴퓨터가 데이터 채널을 사용하려고 함(끊음)',
        posibleIncompleto:
          'FTP는 전체 크기를 알려 주지 않습니다. 상대 컴퓨터가 중간에 끊겼다면 파일이 불완전할 수 있습니다. 원본과 크기를 비교하세요.',
        registroAyuda: '네트워크 컴퓨터의 로그인, 다운로드, 업로드(암호는 기록하지 않음).',
        registroVacio: '아직 아무도 연결하지 않았습니다.',
        entrada: '로그인',
        entradaFallida: '로그인 거부',
        vacio: {
          titulo: 'FTP로 공유한 항목 없음',
          texto: '폴더나 파일을 선택해 로컬 네트워크의 컴퓨터와 공유하십시오.',
        },
      },
      sinFtp:
        'FTP는 터널로 공유되지 않습니다. 암호화되지 않았고 터널은 HTTP만 전달하기 때문입니다.',
      vacio: {
        titulo: '공유 중인 항목이 없습니다',
        texto:
          '폴더 또는 파일을 선택하면 임시 공개 링크를 받을 수 있습니다. 확인하기 전에는 아무것도 게시되지 않습니다.',
      },
      grandes:
        '8 MB보다 큰 텍스트 파일이나 종류를 알 수 없는 파일은 완전히 검사할 수 없으므로 공유하지 않습니다. 이미지, 오디오, 동영상, 패키지(zip, 7z, gz, pdf)는 공유됩니다. 목록에 표시가 나타납니다.',
      comprimidos:
        '압축 파일(.zip, .7z, .gz)은 내부를 확인하지 않고 그대로 공유됩니다. .env 파일이나 키가 들어 있으면 함께 게시됩니다.',
      confirmar: {
        titulo: '인터넷에서 공유',
        pregunta: '이 항목을 인터넷에 게시하시겠습니까?',
        rutaReal: '실제 경로(링크 확인됨)',
        ruta: '정확한 경로',
        aviso: (dur) =>
          `링크가 준비된 시점부터 ${dur} 동안 인터넷에 공개됩니다. 링크가 있는 사람은 누구나 공유된 내용을 보고 다운로드할 수 있습니다.`,
        boton: '인터넷에서 공유',
      },
      abriendo: '터널을 여는 중…',
      activa: '공유 중',
      enlace: '공개 링크',
      copiar: '링크 복사',
      qr: '링크의 QR 코드',
      vence: (hasta, restan) => `${hasta}에 만료(${restan})`,
      restan: (min) => (min <= 1 ? '1분 미만 남음' : `${min}분 남음`),
      dejar: '공유 중지',
      fin: {
        vencio: '시간이 다 되어 서버와 터널을 닫았습니다.',
        tunel: '터널이 닫혀 공유가 중지되었습니다.',
      },
      registro: {
        titulo: '접속 기록',
        ayuda: '최근 200건이며 메모리에만 보관됩니다. 링크의 비밀 코드는 표시되지 않습니다.',
        vacioTitulo: '아직 접속 기록이 없습니다',
        vacioTexto: '누군가 링크를 열 때마다 여기에 표시됩니다.',
        col: { hora: '시간', ip: 'IP', ruta: '경로', codigo: '코드' },
        sinPermiso: '(올바른 코드 없음)',
      },
    },
    miRed: {
      conexion: {
        titulo: '내 연결',
        ayuda:
          '이 컴퓨터가 네트워크로 나가는 방식입니다. 이 컴퓨터에서 읽으며 네트워크로 아무것도 보내지 않습니다.',
        leyendo: '연결을 읽는 중…',
        sinConexion: '연결 없음: 네트워크에 나갈 수 있는 어댑터가 없습니다.',
        tipos: { wifi: 'Wi-Fi', ethernet: '이더넷', vpn: 'VPN 또는 터널', otro: '기타 연결' },
        enUso: '사용 중',
        copiarIp: 'IP 복사',
        velocidad: '링크 속도',
        redWifi: 'Wi-Fi 네트워크',
        red: '네트워크',
        mascara: '서브넷 마스크',
        ipv6Local: '링크 로컬 IPv6',
        puerta: '기본 게이트웨이',
        dns: 'DNS 서버',
        asignacion: '할당 방식',
        dhcp: '자동 (DHCP)',
        fija: '고정 (수동)',
        vence: (fecha: string) => `${fecha}까지 임대`,
        perfil: '네트워크 프로필',
        masDetalles: '자세히',
        adaptador: '어댑터',
        mac: 'MAC 주소',
        servidorDhcp: 'DHCP 서버',
        obtenida: '임대 시작',
        otras: (cantidad: number) => `기타 활성 연결 (${cantidad})`,
        sinSalida: '이 어댑터로는 네트워크에 나갈 수 없습니다',
        ipPublica: '공인 IP',
        verIpPublica: '공인 IP 보기',
        ayudaIpPublica:
          '누르면 외부 서비스(api.ipify.org)에 인터넷에서 어떤 IP로 보이는지 물어봅니다. 저장하지 않습니다.',
      },
      explicacionResumen: '어떤 컴퓨터도 제어하지 않고 네트워크를 확인합니다. 읽기와 조회만 합니다',
      explicacion:
        '장치를 제어하지 않고 네트워크를 확인하실 수 있습니다. 이 컴퓨터가 공유하는 폴더, 로컬 네트워크의 장치, 속도 테스트를 보여 드립니다. 읽기와 조회만 하며, 원격 제어, 원격 데스크톱, 다른 장치에서의 실행은 없습니다.',
      carpetas: {
        titulo: '이 컴퓨터의 공유 폴더',
        ayuda:
          '네트워크의 다른 장치가 이 컴퓨터에서 열 수 있는 항목입니다. Windows 관리 공유(C$, ADMIN$, IPC$)는 숨겨져 있으며 여기에서 제거할 수 없습니다.',
        mostrarAdministrativas: '관리 공유 표시',
        administrativa: '관리용',
        col: {
          nombre: '이름',
          ruta: '폴더',
          descripcion: '설명',
          usuarios: '연결 수',
          acciones: '작업',
        },
        dejar: '공유 중지',
        vacioTitulo: '공유 중인 폴더가 없습니다',
        vacioTexto: '이 컴퓨터의 폴더가 네트워크에서 공유되고 있지 않습니다.',
        confirmar: {
          titulo: '폴더 공유 중지',
          pregunta: (nombre: string) => `“${nombre}” 공유를 중지하시겠습니까?`,
          efecto:
            '다른 장치에서 이 폴더가 더 이상 보이지 않습니다. 폴더의 파일은 삭제되거나 이동되지 않습니다.',
          uac: '관리자 권한이 필요합니다. Windows에서 사용자 계정 컨트롤(UAC) 알림이 표시되며, 직접 허용하셔야 합니다. 취소하시거나 제때 응답하지 않으시면 아무것도 변경되지 않습니다.',
          entiendo: '관리자 권한이 요청되며 폴더 공유가 중지된다는 점을 이해합니다.',
          boton: '계속',
        },
        resultado: {
          quitada: (nombre: string) => `“${nombre}” 폴더는 더 이상 공유되지 않습니다.`,
          cancelado: 'Windows 알림이 취소되었습니다. 아무것도 변경되지 않았습니다.',
          tiempo: 'Windows 알림을 허용할 시간이 지났습니다. 아무것도 변경되지 않았습니다.',
        },
      },
      equipos: {
        copiarIp: 'IP 복사',
        origen: {
          dns: '역방향 DNS 이름',
          netbios: 'NetBIOS 이름',
          mdns: 'mDNS 이름',
          este_equipo: '이 컴퓨터의 이름',
        },
        estado: {
          enLinea: '온라인',
          soloArp: 'ARP 표에서 확인됨',
          esteEquipo: '이 컴퓨터',
          puerta: '게이트웨이',
          desconocido: '알 수 없음',
          suyo: '내 기기',
          ayudaSoloArp:
            '이 컴퓨터가 최근 이 장치와 통신했지만 ping에 응답하지 않았습니다. 꺼져 있거나 응답하지 않는 설정일 수 있습니다.',
        },
        titulo: '로컬 네트워크의 장치',
        ayuda:
          '이 컴퓨터의 ARP 테이블(이미 통신한 적이 있는 장치)을 읽습니다. 즉시 완료되며 네트워크로는 아무것도 보내지 않습니다.',
        leer: '네트워크 읽기',
        redActiva: '사용 중인 네트워크',
        perfil: {
          privado: '개인 네트워크',
          publico: '공용 네트워크',
          dominio: '도메인 네트워크',
          desconocido: '프로필 알 수 없음',
        },
        publica:
          '공용 네트워크에서는 다른 장치를 탐색하지 않습니다. Windows에서 네트워크를 개인용으로 바꾸려면 설정 › 네트워크 및 인터넷 › 속성 › 네트워크 프로필에서 변경해 주십시오.',
        tunel: '사용 중인 네트워크가 VPN 또는 터널이므로 다른 장치를 탐색하지 않습니다.',
        ipEsteEquipo: '이 장치의 IP',
        perfilDesconocido:
          '네트워크가 개인용인지 공용인지 확인할 수 없어 다른 장치를 탐색하지 않습니다.',
        sinRed: '탐색할 수 있는 사용 중인 개인 네트워크가 없습니다.',
        escanear: '장치 찾기',
        progreso: (hechos: number, total: number) =>
          `주소 ${total}개 중 ${hechos}개를 확인했습니다…`,
        escaneoListo: (cantidad: number, red: string) =>
          `${red}에서 검색을 마쳤습니다. 목록에 장치 ${cantidad}대가 있습니다.`,
        escaneoCancelado: (hechos: number, total: number) =>
          `주소 ${total}개 중 ${hechos}개를 확인한 후 검색이 취소되었습니다.`,
        vacioTitulo: '표시할 장치가 없습니다',
        vacioTexto:
          '“네트워크 읽기”를 누르시면 네트워크로 아무것도 보내지 않고 이 컴퓨터가 이미 알고 있는 장치를 보여 드립니다. 이미 읽으셨다면 “장치 찾기”를 사용해 보십시오.',
        col: {
          estado: '상태',
          ip: 'IP 주소',
          nombre: '이름',
          mac: 'MAC',
          fabricante: '제조업체',
        },
        ping: 'ping 실행',
        verCarpetas: '폴더 보기',
        ayudaDesconocido: '내 기기로 표시하지 않았습니다. 네트워크의 침입자일 수 있습니다.',
        esMio: '내 기기예요',
        quitarConocido: '내 기기에서 제거',
        alias: '별칭',
        aliasTitulo: '이 기기에 이름 지정',
        aliasAyuda:
          '목록에서 알아보기 위한 이름입니다(예: 「아나의 휴대폰」, 「거실 TV」). 이 컴퓨터에서 본인만 볼 수 있습니다.',
        bloquear: '내 공유기에서 차단',
        guiaBloqueo: {
          titulo: '이 기기를 공유기에서 차단',
          intro:
            '침입자를 확실히 막는 방법은 본인 소유인 공유기 관리 페이지입니다. 그래야 기기가 켜져 있는 동안뿐 아니라 실제로 차단됩니다. WolfCore Dev는 다른 기기의 연결을 끊지 않습니다(그것은 공격입니다). 실제 차단은 공유기가 합니다.',
          pasos: [
            '아래 버튼으로 기기의 MAC 주소를 복사하세요.',
            '공유기 관리 페이지를 여세요. 보통 사용자 이름과 비밀번호를 묻는데, 공유기에 붙은 스티커에 적혀 있습니다.',
            '«액세스 제어», «MAC 필터링» 또는 연결된 기기 목록을 찾으세요.',
            '그 MAC을 차단 목록에 추가하거나, 모르는 기기가 더는 들어오지 못하도록 Wi-Fi 비밀번호(WPA2/WPA3)를 바꾸세요.',
          ],
          abrir: '공유기 열기',
          copiarMac: 'MAC 복사',
          sinRouter: '이 네트워크의 공유기가 목록에 없습니다. 네트워크를 다시 읽으세요.',
          cerrar: '확인',
        },
        confirmar: {
          nombres:
            '이름을 알아내기 위해 찾은 컴퓨터에만 이름 조회(DNS, NetBIOS, mDNS)를 보냅니다. 한 번에 16개, 초당 최대 40개 주소입니다.',
          titulo: '네트워크에서 장치 찾기',
          texto: (red: string, cantidad: number) =>
            `장치를 찾기 위해 ${red}의 주소 ${cantidad}개 각각에 속도를 제한하여 차례로 ping을 보냅니다.`,
          adaptador: (nombre: string) => `네트워크 어댑터: ${nombre}`,
          limites:
            '사용 중인 개인 네트워크만 탐색합니다(최대 주소 254개). 포트를 검사하지 않으며 어떤 장치에도 접속하지 않습니다. 언제든지 취소하실 수 있습니다.',
          boton: '장치 찾기',
        },
      },
      ping: {
        resultado: (recibidos: number, enviados: number, media: number) =>
          `${enviados}회 중 ${recibidos}회 응답 · 평균 ${media}ms`,
        sinRespuesta: (enviados: number) => `${enviados}회 중 0회 · 응답 없음`,
      },
      recursos: {
        titulo: (ip: string) => `${ip}의 공유 폴더`,
        vacio: '이 장치는 표시되는 폴더를 공유하지 않습니다.',
        ayuda:
          '파일 탐색기에서 열립니다. 장치가 사용자 이름과 암호를 요구하는 경우, 이 애플리케이션이 아니라 Windows에서 요청합니다.',
        abrir: '열기',
        fallo: {
          denegado: '자격 증명이 없으면 이 장치의 폴더를 볼 수 없습니다.',
          inaccesible: '장치에 연결할 수 없습니다.',
          error: '이 장치의 폴더를 조회할 수 없습니다.',
        },
      },
      velocidad: {
        titulo: '속도 테스트',
        ayuda: (mb: number) =>
          `인터넷 연결의 지연 시간, 다운로드 속도, 업로드 속도를 측정합니다. 약 ${mb}MB의 데이터를 사용합니다.`,
        nota: '이 테스트는 지금 이 순간 연결의 실제 속도를 Cloudflare를 상대로 측정합니다. 통신사와 계약한 속도(50, 100, 200Mb 등)보다 낮을 수 있으며, Wi-Fi, 시간대, 연결된 다른 기기가 영향을 줍니다. 비교하려면 컴퓨터를 케이블로 연결하세요.',
        medir: '속도 측정',
        fases: {
          latencia: '지연 시간을 측정하는 중…',
          bajada: '다운로드 속도를 측정하는 중…',
          subida: '업로드 속도를 측정하는 중…',
        },
        latencia: '지연 시간',
        bajada: '다운로드',
        subida: '업로드',
        cancelada: '측정이 취소되었습니다. 그때까지 측정된 결과를 표시합니다.',
        incompleta: '측정 중 하나가 제한 시간에 도달했습니다. 해당 값은 근삿값입니다.',
        confirmar: {
          titulo: '속도 측정',
          texto: (bajada: number, subida: number, total: number) =>
            `Cloudflare(speed.cloudflare.com)에서 약 ${bajada}MB를 내려받고 약 ${subida}MB를 올립니다. 총 약 ${total}MB의 데이터를 사용합니다. 데이터 사용량 제한이 있는 연결이라면 이 사용량을 고려하십시오.`,
          privacidad:
            '회원님의 데이터는 전송되지 않습니다. 업로드되는 것은 0으로 채워진 데이터뿐입니다. 언제든지 취소하실 수 있습니다.',
          boton: '측정',
        },
      },
    },
    usoDisco: {
      mapa: {
        ayuda:
          '각 블록은 폴더 또는 파일이며 면적은 차지하는 공간에 비례합니다. 폴더를 누르면 안으로 들어가고, 돌아가려면 “한 단계 위로”나 위의 경로를 사용하세요. 색은 파일 형식을 나타냅니다.',
        subir: '한 단계 위로',
        entrar: '이 폴더로 들어가기',
        camino: '현재 위치',
        sinBloques:
          '여기에는 그릴 내용이 없습니다. 폴더가 비어 있거나 안의 항목이 모두 매우 작습니다.',
        tipos: '파일 형식별 색',
        seleccion: (nombre: string, tamano: string, delActual: string, deTotal: string) =>
          `${nombre}: ${tamano} (현재 폴더의 ${delActual}, 전체의 ${deTotal})`,
        bloque: (nombre: string, tamano: string, porcentaje: string) =>
          `${nombre}, ${tamano}, ${porcentaje}`,
      },
      explicacionResumen:
        '무엇이 공간을 차지하는지 보여 줍니다. 이름과 크기만 읽고 아무것도 바꾸지 않습니다',
      explicacion:
        '드라이브 또는 폴더에서 공간을 차지하는 항목을 보여 줍니다. 이름과 크기만 읽고(내용은 읽지 않음), 링크나 정션을 따라가지 않으며, 별도의 프로세스에서 동작합니다. 아무것도 삭제, 이동 또는 변경하지 않습니다.',
      unidades: '드라이브',
      unidad: (ruta, etiqueta) => (etiqueta ? `${ruta} ${etiqueta}` : ruta),
      espacioUnidad: (libre, total) => `${total} 중 ${libre} 여유`,
      sinUnidades: '드라이브 목록을 읽을 수 없습니다. 폴더를 선택할 수 있습니다.',
      elegirCarpeta: '폴더 선택…',
      analizando: '분석 중…',
      leyendo: '읽는 중',
      progreso: (archivos, carpetas, bytes) => `파일 ${archivos}개 · 폴더 ${carpetas}개 · ${bytes}`,
      cancelar: '취소',
      cancelado: '분석이 취소되었습니다.',
      resumen: (total, archivos, carpetas) => `${total}(파일 ${archivos}개, 폴더 ${carpetas}개)`,
      duracion: (segundos) => `${segundos}초 걸렸습니다.`,
      vistas: {
        mapa: '지도',
        arbol: '트리',
        carpetas: '폴더',
        archivos: '파일',
        extensiones: '확장자',
        barras: '막대',
      },
      arbolAyuda:
        '크기순으로 정렬되어 있습니다. 전체의 0.5% 이상을 차지하는 폴더와 파일만 표시하며, 나머지는 "기타"에 합산됩니다.',
      carpetasAyuda:
        '자체 크기가 가장 큰 폴더 50개입니다. 하위 폴더를 제외하고 직접 포함한 파일의 크기입니다.',
      archivosAyuda: '가장 큰 파일 50개입니다.',
      extensionesAyuda:
        '공간을 가장 많이 차지하는 확장자 20개이며, 나머지는 "기타 확장자"에 포함됩니다.',
      col: {
        tipo: '형식',
        uso: '사용량',
        nombre: '이름',
        tamano: '크기',
        porcentaje: '전체 대비',
        archivos: '파일 수',
        ruta: '경로',
        extension: '확장자',
      },
      otros: (n) => `기타(작은 파일 ${n}개)`,
      sinExtension: '(확장자 없음)',
      otrasExtensiones: '기타 확장자',
      expandir: (nombre) => `${nombre} 펼치기`,
      contraer: (nombre) => `${nombre} 접기`,
      abrir: '탐색기에서 열기',
      copiar: '경로 복사',
      denegada: '읽을 수 없음',
      avisos: {
        enlaces: (n) => `링크 또는 정션 ${n}개는 따라가지 않았으며 0으로 계산됩니다.`,
        denegados: (n) =>
          `항목 ${n}개를 읽을 수 없습니다(권한이 없거나 분석 중에 변경됨). 관리자 권한이 없으면 일부 시스템 폴더를 읽을 수 없으며, 이 도구는 관리자 권한을 요청하지 않습니다.`,
        enlacesDuros: (n) => `하드 링크된 파일의 추가 이름 ${n}개는 중복 계산하지 않았습니다.`,
        enlacesDurosIncompleto:
          '하드 링크가 너무 많아 등록부가 가득 찼습니다. 합계에서 일부 파일이 중복 계산되었을 수 있습니다.',
        truncado: '최대 깊이에 도달했습니다. 일부 폴더는 계산되지 않았습니다.',
        tamanoLogico:
          '크기는 각 파일이 보고하는 논리 크기이며 디스크에서 실제로 사용하는 공간이 아닙니다. 온라인 전용 OneDrive 파일, 압축 파일, 스파스 파일은 다를 수 있습니다.',
        verEnlaces: '따라가지 않은 링크 표시',
      },
      limpieza: {
        titulo: '공간 확보',
        texto:
          '이 도구는 측정만 합니다. 임시 파일과 재생성 가능한 캐시, 사용하지 않는 서비스 버전을 삭제하려면 이미 있는 기능을 사용하십시오.',
        temporales: '디스크 정리',
        versiones: '사용하지 않는 버전(서비스)',
      },
      vacio: {
        titulo: '아직 분석이 없습니다',
        texto:
          '드라이브 또는 폴더를 선택하면 공간을 차지하는 항목을 볼 수 있습니다. 아무것도 변경되지 않습니다.',
      },
      sinContenido: {
        titulo: '계산할 항목이 없습니다',
        texto: '해당 폴더에는 읽을 수 있는 파일이 없습니다.',
      },
      barras: {
        ayuda:
          '각 행은 현재 폴더 안의 폴더 또는 파일이며 큰 순서대로 비율과 크기를 보여 줍니다. 폴더(› 표시)를 누르면 들어가고, «한 단계 위로» 또는 위의 경로로 돌아옵니다. 도넛은 분포를 요약할 뿐입니다.',
        resto: (n: string, total: string) => `그 밖의 작은 항목 ${n}개 (총 ${total})`,
      },
    },
    diffCarpetas: {
      explicacionResumen: '두 폴더를 아무것도 바꾸지 않고 비교합니다',
      explicacion:
        '두 폴더를 내용을 변경하지 않고 비교합니다. 한쪽에만 있는 항목, 다른 쪽에만 있는 항목, 서로 다른 항목을 보여 줍니다. 링크를 따라가지 않으며 별도의 프로세스에서 동작합니다.',
      carpetaA: '폴더 A',
      carpetaB: '폴더 B',
      elegir: '폴더 선택',
      sinElegir: '선택 안 됨',
      comparar: '비교',
      comparando: '비교하는 중…',
      cancelar: '취소',
      cancelada: '비교가 취소되었습니다.',
      iguales: '두 폴더가 같습니다.',
      grupoSoloA: 'A에만 있음',
      grupoSoloB: 'B에만 있음',
      grupoDistintos: '다름',
      grupo: (nombre, n) => `${nombre}(${n})`,
      vacio: '없음',
      resumen: (a, b, iguales) => `A: 파일 ${a}개 · B: 파일 ${b}개 · ${iguales}개 동일`,
      truncado: '한도(파일 수, 깊이 또는 크기)에 도달했습니다. 목록이 완전하지 않습니다.',
      recortado: (mostrados, total) =>
        `표시된 것보다 더 많은 파일이 있습니다(${total}개 중 ${mostrados}개).`,
      sinComparar: (n) => `크기가 같은 큰 파일 ${n}개는 내용을 비교하지 않았습니다.`,
      omitidos: (n) => `링크, 정션 또는 특수 항목 ${n}개를 건너뛰었습니다.`,
      motivoTamano: '크기가 다름',
      motivoContenido: '크기는 같고 내용이 다름',
      tamano: (a, b) => `A: ${a} · B: ${b}`,
      elegirArchivo: '목록에서 "다름" 파일을 선택하면 차이점을 볼 수 있습니다.',
      soloEnUno: (lado) => `이 파일은 ${lado}에만 있습니다.`,
      cargando: '파일을 읽는 중…',
      binario: '파일이 다르지만 텍스트가 아니므로 차이점을 표시하지 않습니다.',
      sensible:
        '민감한 파일(.env, 키 또는 실제 데이터)입니다. 내용이 다르지만 표시하지 않습니다. 편집기에서 열 수 있으며, 이때 강화된 확인을 요청합니다.',
      tope: (kb) => `파일이 다르지만 ${kb} KB를 초과하므로 텍스트 차이점을 표시하지 않습니다.`,
      demasiadoDistinto: '파일이 너무 많이 달라서 줄 단위 차이점을 표시하지 않습니다.',
      saltos: { lf: 'LF', crlf: 'CRLF', mixto: '줄 끝 문자 혼합', ninguno: '줄 끝 문자 없음' },
      saltosDistintos: (a, b) => `줄 끝 문자: A는 ${a}, B는 ${b}을(를) 사용합니다.`,
      soloSaltos: '각 줄의 텍스트는 같습니다. 줄 끝 문자(파일 끝의 것 포함) 또는 BOM만 다릅니다.',
      resumenArchivo: (agregadas, quitadas) => `${agregadas}줄 추가, ${quitadas}줄 삭제`,
      truncadoArchivo: '처음 몇 줄만 표시합니다.',
      lineasIguales: (n) => `… 동일한 ${n}줄 …`,
      abrirA: 'A를 편집기에서 열기',
      abrirB: 'B를 편집기에서 열기',
      atajos: '↑ ↓ 이동, Enter 차이점 보기, Esc 취소.',
      listaAria: (grupo) => `파일: ${grupo}`,
      detalleAria: '파일 차이점',
    },
    clienteHttp: {
      mas: '더 보기',
      pestanas: {
        etiqueta: 'HTTP 클라이언트 섹션',
        peticion: '요청',
        coleccion: '컬렉션',
        historial: '기록',
        entornos: '환경',
      },
      entorno: '환경',
      sinEntorno: '환경 없음',
      metodo: '메서드',
      url: 'URL',
      urlPlaceholder: 'https://api.example.test/path 또는 {{base}}/path',
      enviar: '보내기',
      enviarAtajo: '보내기(Ctrl+Enter)',
      cancelar: '취소',
      nueva: '새로 만들기',
      guardar: '컬렉션에 저장',
      nombre: '이름',
      nombrePlaceholder: '요청 이름',
      guardada: '요청을 저장했습니다',
      ayudaVariables: '{{variable}}을 사용하면 선택한 환경의 값을 가져옵니다.',
      secciones: {
        params: '매개변수',
        cabeceras: '헤더',
        cuerpo: '본문',
        auth: '인증',
        opciones: '옵션',
      },
      par: {
        clave: '이름',
        valor: '값',
        agregar: '행 추가',
        quitar: '행 삭제',
        activa: '행 사용',
        falta: '비밀 값이 없습니다. 보내려면 입력하십시오.',
      },
      cuerpo: {
        tipo: '본문 유형',
        ninguno: '없음',
        json: 'JSON',
        form: '폼(urlencoded)',
        multipart: 'Multipart(텍스트만)',
        raw: '일반 텍스트',
        tipoContenido: 'Content-Type',
        texto: '내용',
        multipartAyuda: '텍스트 필드만 해당됩니다. 디스크의 파일은 전송되지 않습니다.',
      },
      auth: {
        tipo: '유형',
        ninguna: '없음',
        bearer: 'Bearer',
        basic: 'Basic',
        apikey: 'API 키',
        token: '토큰',
        usuario: '사용자',
        clave: '비밀번호',
        nombre: '헤더 또는 매개변수 이름',
        en: '전송 위치',
        cabecera: '헤더',
        query: '쿼리 문자열',
        ayuda: '값은 시스템에서 암호화하여 저장합니다. 컬렉션, 기록, 환경에는 참조만 남습니다.',
      },
      secreto: {
        guardado: '저장됨(암호화). 입력하면 교체됩니다.',
        mostrar: '표시',
        ocultar: '숨기기',
        quitar: '제거',
        valor: '저장된 값',
        porNombre: '이름이 비밀처럼 보이므로 암호화하여 저장됩니다.',
      },
      opciones: {
        plazo: '제한 시간(초)',
        plazoAyuda: '1초에서 120초까지입니다.',
        ignorarCert: '이 요청에서 인증서 오류 무시',
        ignorarAviso:
          '위험: 연결이 더 이상 검증되지 않습니다. 이 요청과 해당 호스트에만 적용됩니다. WolfCore의 .test 사이트는 자체 CA로 이미 검증됩니다.',
        limites:
          '응답은 최대 10 MB, 리디렉션은 최대 10회입니다. 쿠키를 저장하지 않으며 시스템 프록시를 사용하지 않습니다.',
      },
      respuesta: {
        enviando: '보내는 중…',
        estado: '상태',
        tiempo: '소요 시간',
        tamano: '크기',
        cuerpo: '본문',
        cabeceras: '헤더',
        redirecciones: '리디렉션',
        vacioTitulo: '아직 응답이 없습니다',
        vacioTexto: 'URL을 입력하고 보내기를 누르십시오. 요청은 WolfCore Dev에서 전송됩니다.',
        binario: (bytes, tipo) => `${bytes}바이트의 바이너리, 유형: ${tipo || '알 수 없음'}.`,
        sinCuerpo: '응답에 본문이 없습니다.',
        truncada: '응답이 10 MB를 초과하여 잘렸으며 불완전합니다.',
        parcial: (mostrados) => `처음 ${mostrados}자를 표시합니다.`,
        sinRedirecciones: '리디렉션이 없었습니다.',
        salto: (n) => `${n}번째 이동`,
        urlFinal: '최종 URL',
        certIgnorado: '이 요청에서는 인증서 오류를 무시했습니다.',
        caWolf: 'WolfCore Dev CA로 검증되었습니다.',
        copiar: '본문 복사',
        copiado: '본문을 복사했습니다',
        formato: '서식이 적용된 JSON',
        crudo: '원본 텍스트',
      },
      curl: {
        copiar: 'curl로 복사',
        incluir: '자격 증명 포함',
        incluirAyuda:
          '선택하지 않으면 비밀 값이 <secreto>로 나옵니다. 선택하면 명령에 실제 자격 증명이 포함됩니다.',
        copiado: 'curl 명령을 복사했습니다',
        importar: 'curl 가져오기',
        importarTitulo: 'curl 명령 가져오기',
        importarAyuda:
          'curl 명령을 붙여넣으십시오. 텍스트로만 읽으며 아무것도 실행하지 않습니다. 자격 증명은 암호화된 저장소에 보관됩니다.',
        importarPlaceholder:
          "curl -X POST https://api.example.test/path -H 'Accept: application/json'",
        importarBoton: '가져오기',
        importada: '요청을 컬렉션으로 가져왔습니다',
        avisos: {
          opcion_ignorada: (d) => `무시한 옵션: ${d}`,
          archivo_ignorado: (d) => `디스크의 파일은 읽지 않습니다: ${d}`,
          inseguro_ignorado:
            '-k/--insecure를 무시했습니다. 필요하면 "인증서 오류 무시"를 직접 켜십시오.',
          comando_cortado: '셸 연산자(|, ;, &, >) 뒤의 내용은 무시했습니다.',
          sin_evaluar:
            '텍스트에 $(…), 백틱 또는 셸 변수가 있었습니다. 평가되지 않고 텍스트로 유지됩니다.',
          url_sin_esquema: 'URL에 스킴이 없어 http://를 사용했습니다.',
          varias_urls: (d) => `추가 인수를 무시했습니다: ${d}`,
          cabecera_invalida: (d) => `올바르지 않은 헤더를 무시했습니다: ${d}`,
          secretos_guardados:
            '가져온 자격 증명을 암호화하여 저장했습니다. 컬렉션에는 참조만 남습니다.',
        },
      },
      coleccion: {
        vacioTitulo: '컬렉션이 비어 있습니다',
        vacioTexto: '요청을 저장하거나 curl 명령을 가져와 가까이에 두십시오.',
        abrir: '열기',
        borrar: '삭제',
        borrada: '요청을 삭제했습니다',
      },
      historial: {
        vacioTitulo: '기록이 없습니다',
        vacioTexto:
          '최근 요청 100개가 자격 증명 없이 여기에 남습니다. 민감한 헤더는 ***로 표시됩니다.',
        abrir: '열기',
        limpiar: '기록 지우기',
        sinRespuesta: '응답 없음',
      },
      entornos: {
        vacioTitulo: '환경이 없습니다',
        vacioTexto:
          '환경은 {{base}} 또는 {{token}} 같은 변수를 정의합니다. 비밀로 표시한 변수는 암호화하여 저장됩니다.',
        nuevo: '새 환경',
        nombre: '환경 이름',
        variable: '변수',
        valor: '값',
        secreta: '비밀',
        agregar: '변수 추가',
        quitar: '변수 제거',
        guardar: '환경 저장',
        guardado: '환경을 저장했습니다',
        borrar: '환경 삭제',
        borrado: '환경을 삭제했습니다',
        usar: '이 환경 사용',
        activo: '사용 중',
        sinNombre: '환경 이름을 입력하십시오.',
      },
    },
    imagenes: {
      nombreCaptura: '스크린샷',
      accionRedimensionar: '크기 조정',
      accionVectorizar: 'SVG로 벡터화',
      accionMejorar: 'AI로 화질 개선',
      redimModo: '크기를 바꾸는 방법',
      porPixeles: '픽셀 단위',
      porPorcentaje: '비율 단위',
      porDpi: 'DPI 기준',
      anchoPx: '너비(px)',
      altoPx: '높이(px)',
      mantener: '가로세로 비율 유지',
      porcentajeEtiqueta: '비율',
      dpiOrigen: '원본 DPI',
      dpiDestino: '목표 DPI',
      sufijoEtiqueta: '사본 접미사',
      copiaAviso: (s) =>
        `원본 옆에 접미사 “${s}”를 붙인 사본을 저장합니다. 원본은 절대 수정되거나 덮어써지지 않으며, 같은 이름이 있으면 (1)이 붙습니다.`,
      tamanoResultado: (a, b) => `결과: ${a}×${b} px`,
      redimensionar: '크기 조정',
      redimensionando: '크기 조정 중…',
      elegirLote: '이미지 여러 개 선택…',
      loteElegidas: (n) => `이미지 ${n}개 선택됨`,
      loteProgreso: (h, total) => `이미지 ${total}개 중 ${h}번째`,
      loteResumen: (ok, mal) =>
        mal === 0
          ? `완료: 사본 ${ok}개를 만들었습니다.`
          : `완료: 사본 ${ok}개를 만들었고 ${mal}개는 오류가 났습니다.`,
      detener: '중지',
      copiaCreada: (archivo) => `사본을 만들었습니다: ${archivo}`,
      midiendo: '이 컴퓨터의 속도를 측정하는 중…',
      tiempoEstimado: (d) => `예상 시간: ${d}`,
      colores: '색상 수',
      detalle: '세부 수준',
      detalleBajo: '낮음',
      detalleMedio: '보통',
      detalleAlto: '높음',
      vectorizar: '벡터화',
      vectorizando: '추적 중…',
      vectorAviso:
        '추적하기 전에 긴 변이 1200px가 되도록 이미지를 줄입니다. 로고, 그림, 색이 적은 스크린샷에 적합하며, 사진은 정확도가 낮고 파일이 커질 수 있습니다.',
      trazados: (n) => `경로 ${n}개`,
      guardarSvg: 'SVG 저장',
      errorVectorizar: '이 이미지를 벡터화할 수 없습니다(세부 정보가 너무 많을 수 있습니다).',
      sufijoVectorizada: '-vector',
      mejoraFactor: '배율',
      mejoraTipo: '이미지 종류',
      tipoFoto: '사진',
      tipoDibujo: '그림',
      mejoraConIa: (gpu) =>
        `AI는 그래픽 카드(${gpu})에서 실행됩니다. 어떤 데이터도 이 컴퓨터 밖으로 나가지 않습니다.`,
      avisoNoInstalada:
        'AI 화질 개선 프로그램이 설치되어 있지 않습니다. 그동안은 기존 방식(Lanczos)을 사용합니다. 이미지를 키워 주지만 AI가 아니며 새로운 세부 정보를 만들어 내지 않습니다.',
      avisoSinGpu:
        'Vulkan을 지원하는 그래픽 카드를 찾을 수 없습니다. 기존 방식(Lanczos)을 사용합니다. 이미지를 키워 주지만 AI가 아니며 새로운 세부 정보를 만들어 내지 않습니다.',
      avisoAlterada:
        '화질 개선 프로그램이 설치 후 변경되어 사용하지 않습니다. 기존 방식(Lanczos)을 사용합니다. 이미지를 키워 주지만 AI가 아닙니다.',
      mejoraDescarga:
        '공식 프로그램(프로젝트의 GitHub 릴리스)을 선택적으로 내려받으며, SHA-256 지문으로 검증합니다. 용량은 몇 MB이며 이미지는 컴퓨터 밖으로 나가지 않습니다.',
      instalarMejora: '화질 개선 프로그램 설치',
      instalandoMejora: '설치 중…',
      mejoraHonesta:
        'AI는 그럴듯한 세부 정보를 더할 뿐, 원래 이미지에 없던 내용을 복원하지는 못합니다. 작은 글자나 얼굴에서는 특징을 지어낼 수 있으니 결과를 확인해 주십시오.',
      mejorar: '화질 개선',
      mejorando: '개선 중…',
      cancelarMejora: '취소',
      mejoraCancelada: '화질 개선이 취소되었습니다.',
      resultadoIa: (s) => `AI로 ${s}초 만에 개선했습니다.`,
      resultadoClasico: '기존 방식(Lanczos)으로 확대했습니다. AI가 아닙니다.',
      sufijoMejorada: '-enhanced',
    },
    nit: {
      explicacionResumen: '검증 숫자를 계산하는 방법',
      explicacion:
        'DIAN은 NIT의 각 자릿수를 오른쪽부터 3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67, 71과 곱해 모두 더한 뒤 11로 나눕니다. 나머지가 0 또는 1이면 그 값이 검증 숫자이고, 아니면 11에서 나머지를 뺀 값입니다. 계산은 이 컴퓨터에서 하며 RUT를 조회하지 않습니다.',
      etiqueta: 'NIT(검증 숫자 제외)',
      marcador: '예: 800.197.268',
      formatos:
        '마침표, 쉼표, 공백을 넣어 입력해도 됩니다. 하이픈과 숫자 하나(800197268-4)를 붙이면 그 숫자를 확인합니다.',
      dv: '검증 숫자',
      completo: '전체 NIT',
      copiar: 'NIT 복사',
      copiarSinPuntos: (nit) => `${nit} 복사`,
      dvCorrecto: (dv) => `입력한 숫자(${dv})가 맞습니다.`,
      dvIncorrecto: (escrito, correcto) =>
        `입력한 숫자(${escrito})가 맞지 않습니다. 올바른 숫자는 ${correcto}입니다.`,
      errores: {
        caracteres: '숫자만 입력하세요(마침표, 쉼표, 공백, 검증 숫자 앞의 하이픈은 허용됩니다).',
        largo: 'NIT는 최대 15자리입니다.',
        dv: '하이픈 뒤에는 숫자 하나만 옵니다.',
      },
      calculoTitulo: '계산 보기',
      calculo: (productos, suma, residuo, dv) =>
        `${productos} = ${suma}. ${suma}을(를) 11로 나눈 나머지는 ${residuo}이므로 숫자는 ${dv}입니다.`,
      cedulaTitulo: '세둘라(신분증)에는 검증 숫자가 없습니다.',
      cedula:
        '검증 숫자는 NIT에만 있습니다. 개인이 세둘라 번호를 NIT로 쓰더라도 이 숫자는 NIT의 것(RUT에 표시)이지 세둘라의 것이 아닙니다.',
      privacidad: '입력한 내용은 컴퓨터 밖으로 나가지 않으며 저장되지 않습니다.',
    },
    listaComas: {
      explicacionResumen: '용도',
      explicacion:
        'Excel 열(한 줄에 하나)을 붙여 넣으면 SQL 쿼리(WHERE id IN (…))나 셀에 바로 쓸 수 있는 쉼표로 구분된 값이 됩니다. 쉼표, 세미콜론 또는 탭으로 구분된 텍스트를 붙여 넣으면 한 줄에 하나씩인 목록이 됩니다. 방향은 자동으로 감지되며 모든 변환은 연결 없이 여기에서 이루어집니다.',
      ejemplo:
        '예: 101, 102, 103이 있는 열은 “101,102,103”이 되고, “IN ( … )으로 감싸기”를 사용하면 “IN (101,102,103)”이 되어 WHERE에 바로 붙여 넣을 수 있습니다.',
      probarEjemplo: '예제로 해 보기',
      entrada: '입력 텍스트',
      marcador: '여기에 Excel 열이나 쉼표로 구분된 텍스트를 붙여 넣으세요',
      salida: '결과',
      formas: {
        lineas: '한 줄에 하나',
        tabulador: '탭으로 구분',
        puntoComa: '세미콜론으로 구분',
        punto: '마침표로 구분',
        coma: '쉼표로 구분',
        uno: '요소 하나',
        vacio: '비어 있음',
      },
      direcciones: {
        aComas: '목록 → 쉼표로 구분',
        aLista: '구분된 값 → 목록(한 줄에 하나)',
      },
      estado: (forma, direccion) => `입력: ${forma}. 변환: ${direccion}.`,
      forzada: '(직접 선택함)',
      invertir: '방향 바꾸기',
      automatica: '자동 방향',
      intercambiar: '서로 바꾸기',
      opciones: {
        separador: '구분 기호',
        comillas: '따옴표',
        escapar: "내부 따옴표 이스케이프(O'Brien → 'O''Brien')",
        quitarDuplicados: '중복 제거',
        quitarVacios: '빈 항목 제거',
        recortar: '공백 제거',
        ordenar: '정렬',
        envolverIn: 'SQL용 IN ( … )으로 감싸기',
      },
      separadores: {
        coma: '쉼표 (,)',
        comaEspacio: '쉼표와 공백 (, )',
        puntoComa: '세미콜론 (;)',
        punto: '마침표 (.)',
        tabulador: '탭',
        saltoLinea: '줄 바꿈',
      },
      comillasOpciones: {
        auto: '자동',
        ninguna: '없음',
        simples: "작은따옴표 ('SQL')",
        dobles: '큰따옴표 (")',
      },
      numeros:
        '모든 요소가 숫자입니다. “자동”이고 SQL 모드이면 따옴표 없이 들어갑니다. 열이 텍스트라면 “작은따옴표”를 선택하세요.',
      elementos: (n) => `요소 ${n}개`,
      duplicados: (n) => `제거한 중복: ${n}`,
      vacios: (n) => `제거한 빈 항목: ${n}`,
      copiar: '결과 복사',
      sinResultado: '위에 텍스트를 입력하거나 붙여 넣으세요.',
      privacidad:
        '모든 변환은 이 컴퓨터에서 이루어지며, 아무것도 밖으로 나가거나 저장되지 않습니다.',
    },
    aparienciaTerm: {
      titulo: '아크릴 효과와 불투명도',
      ayuda:
        'Windows Terminal의 모든 프로필 기본값(useAcrylic, opacity)을 바꿉니다. 쓰기 전에 변경 내용을 보고, 날짜가 붙은 사본을 남기며, 이 두 키만 바꿉니다.',
      sinTerminal:
        'Windows Terminal 설정을 찾지 못했습니다. 설치되어 있지 않거나 한 번도 열지 않았습니다. Microsoft Store에서 설치하고 한 번 연 뒤 다시 오세요.',
      acrilico: '아크릴 효과(반투명하고 흐린 배경)',
      opacidad: (n) => `불투명도: ${n}%`,
      muestraNota:
        '대략적인 미리 보기입니다. 실제 터미널은 Windows와 바탕 화면 배경에 따라 다릅니다.',
      actual: (acrilico, opacidad) => `현재: 아크릴 ${acrilico}, 불투명도 ${opacidad}%`,
      si: '켜짐',
      no: '꺼짐',
      sinArchivo: '설치되지 않았거나 한 번도 열지 않았습니다.',
      noEditable: 'settings.json을 안전하게 편집할 수 없어 바꾸지 않습니다.',
      aplicar: (nombre) => `${nombre}에 적용`,
    },
  },
  doctor: {
    revisandoLento: (s: number) =>
      `${s}초째 검사 중입니다. 방화벽과 백신 검사는 최대 15초가 걸릴 수 있습니다.`,
    perfilesFirewall: {
      Private: '프라이빗',
      Public: '공용',
      Domain: '도메인',
      Any: '모두',
    },
    revisiones: {
      virtualizacion: '격리된 환경',
      discos: '디스크 상태',
    },
    evidencias: {
      proceso_aislado: '패키지: {paquete}',
      copia_aislada: '격리된 복사본: {ruta}',
      disco_modelo: '{modelo}(디스크 {numero})',
      disco_estado: 'Windows가 {estado} 상태를 보고했습니다.',
      disco_operacional: '작동 상태: {estado}.',
      disco_errores: '수정되지 않은 오류: 읽기 {lectura}건, 쓰기 {escritura}건.',
      disco_prediccion: '디스크가 고장을 예측하고 있습니다(SMART).',
      disco_desgaste: '마모도 {desgaste}%(기준: {umbral}%).',
      disco_temperatura: '온도 {temperatura} °C(한계: {limite} °C).',
      disco_corregidos: '수정된 읽기 오류가 늘었습니다(총 {cantidad}건).',
      disco_repuesto:
        'NVMe의 사용 가능한 예비 공간이 {repuesto} %로 줄었습니다(제조사 경고 기준 {umbralRepuesto} %).',
      disco_medio: '이 NVMe 드라이브에 미디어 및 데이터 무결성 오류가 {medio}건 기록되어 있습니다.',
      disco_nvme:
        '이 NVMe 드라이브가 자체 심각 경고를 발생시켰습니다(예비 공간 부족, 온도, 신뢰성 저하 또는 읽기 전용).',
      texto: '{texto}',
      puerto_dueno: '포트 {puerto}: {proceso}(PID {pid})',
      puerto_dueno_exe: '포트 {puerto}: {proceso}(PID {pid}) — {ejecutable}',
      rango_reservado: '예약된 범위 {desde}-{hasta}({puerto} 포함)',
      ca_vencida: 'CA가 {dias}일 전에 만료되었습니다',
      ca_por_vencer: 'CA가 {dias}일 후에 만료됩니다',
      certificado_vencido: '{dominio}의 인증서가 {dias}일 전에 만료되었습니다',
      certificado_por_vencer: '{dominio}의 인증서가 {dias}일 후에 만료됩니다',
      firefox_perfiles: '신뢰가 설정되지 않은 Firefox 프로필:',
      firefox_perfil: '{perfil}',
      firefox_perfil_abierto: '{perfil}(열려 있음)',
      firefox_perfil_fuera: '{perfil}(Firefox 폴더 밖)',
      hosts_ilegible: '{ruta}: 읽을 수 없습니다({motivo})',
      hosts_codificacion: '{ruta}: {codificacion} 인코딩',
      hosts_bloques: '{ruta}: WolfCore Dev 블록 {bloques}개',
      hosts_sin_cierre: '{ruta}: WolfCore Dev 블록에 닫는 표시가 없습니다',
      hosts_faltan: 'hosts에 없는 항목: {dominios}',
      hosts_solo_lectura: '{ruta}: 읽기 전용 특성',
      path_repetidas: '중복: {entradas}',
      path_delante:
        '{entrada}이(가) WolfCore Dev 도구보다 앞에 있으며 {programa}도 포함하고 있습니다',
      antivirus_sin_leer:
        '백신이 활성화되어 있습니다. 제외 항목을 읽을 수 없습니다(관리자 권한 필요).',
      antivirus_sin_exclusion:
        '백신이 활성화되어 있고 WolfCore Dev 데이터 폴더가 제외되어 있지 않습니다.',
      enlazador_ausente: 'Visual Studio Build Tools의 C++ 도구를 찾을 수 없습니다.',
      vcredist_ausente: 'Microsoft Visual C++ 2015-2022(x64)가 설치되어 있지 않습니다.',
      firewall_no_comprobado: '방화벽 규칙을 읽을 수 없습니다(관리자 권한이 필요할 수 있음).',
      firewall_reglas: 'WolfCore Dev: {propias} · WolfCore 테스트 잔여분: {pruebas}',
      firewall_acotadas: '로컬 네트워크로 제한된 규칙:',
      firewall_ajenas: '다른 프로그램의 규칙:',
      firewall_quitadas: '복원할 수 있는 삭제된 규칙:',
    },
    ver: '보기',
    verPuertos: '포트 보기',
    detalle: {
      encontrado: '발견된 내용',
      significa: '의미',
      arreglo: '해결 방법',
      sinDetalle: '진단에는 위의 알림 외에 더 자세한 내용이 저장되지 않았습니다.',
      accesos: '바로 가기',
    },
    guia: {
      puertoOcupado: {
        significa:
          '이 WolfCore Dev 서비스가 사용하는 포트에서 이미 다른 프로그램이 수신 대기 중이므로, 서비스가 해당 포트를 사용할 수 없습니다.',
        arreglo:
          '그 프로그램이 필요하지 않다면 종료하십시오. 필요하다면 이 알림의 복구 기능으로 WolfCore Dev의 포트를 비어 있는 포트로 옮기십시오(다른 프로그램은 변경하지 않습니다).',
      },
      proyecto: {
        significa:
          '프로젝트가 설치되지 않은 버전을 요구하거나 프로세스 중 하나가 오류로 멈춰서 브라우저에서 열리지 않습니다.',
        arreglo:
          '복구를 사용하세요. WolfCore Dev가 공식 체크섬으로 버전을 설치하고, 프로젝트에 필요한 것과 프로세스를 시작한 뒤 열리는지 확인합니다. 그래도 실패하면 프로젝트 링크로 해당 카드로 이동하세요.',
      },
      puertoHuerfano: {
        significa:
          'WolfCore Dev 프로세스(자체 데이터 폴더의 것)가 갑작스러운 종료 후에도 남아 포트를 잡고 있어 서비스가 사용할 수 없습니다.',
        arreglo: '복구를 누르면 WolfCore Dev가 그 프로세스를 닫고 서비스를 다시 시작합니다.',
      },
      puertoMismo: {
        significa:
          '서비스가 이미 WolfCore Dev 밖에서 실행 중입니다(사용자 또는 다른 도구가 시작했습니다). 작동은 하지만 WolfCore Dev가 관리하지는 않습니다. 고장이 아닙니다.',
        arreglo: '그대로 사용하셔도 되고, 종료하여 WolfCore Dev가 관리하게 하셔도 됩니다.',
      },
      puertoReservado: {
        significa:
          'Windows가 포트 범위(Hyper-V, WSL 또는 Docker)를 예약했는데 이 서비스의 포트가 그 범위에 포함됩니다. 예약이 유지되는 동안에는 어떤 프로그램도 해당 포트를 사용할 수 없습니다.',
        arreglo:
          '이 알림의 복구 기능으로 WolfCore Dev의 포트를 범위 밖으로 옮기십시오. 범위를 해제할지는 표시된 명령으로 사용자가 직접 결정합니다.',
      },
      ca: {
        significa:
          'WolfCore Dev 인증 기관은 로컬 사이트의 HTTPS 인증서에 서명합니다. 인증 기관이 만료되면 브라우저가 해당 인증서를 더 이상 신뢰하지 않습니다.',
        arreglo:
          '복구 기능으로 새 인증 기관을 만들고, Windows에서 신뢰하도록 설정한 뒤 인증서를 다시 발급하십시오(먼저 사본이 저장됩니다).',
      },
      certificado: {
        significa:
          '로컬 사이트의 HTTPS 인증서가 곧 만료되거나 이미 만료되었습니다. 사이트를 열면 브라우저에 보안 경고가 표시됩니다.',
        arreglo: '복구 기능으로 사이트의 인증서를 다시 발급하고 Nginx를 다시 불러오십시오.',
      },
      hosts: {
        significa:
          'WolfCore Dev는 브라우저가 사이트를 찾을 수 있도록 사이트 도메인을 Windows의 hosts 파일에 등록합니다. 이 블록이 없거나 손상되었거나 쓸 수 없으면 해당 도메인이 열리지 않습니다.',
        arreglo:
          '복구 기능이 표시되면 사용하십시오. 사본을 먼저 저장한 뒤 WolfCore Dev 블록만 다시 쓰며, 다른 줄은 변경하지 않습니다.',
      },
      firefox: {
        significa:
          'Firefox는 자체 인증서 저장소를 사용하며 WolfCore Dev 인증 기관을 신뢰하지 않으므로, HTTPS 사이트에서 경고가 표시됩니다.',
        arreglo:
          '이 알림의 복구 기능으로 Firefox 프로필에서 신뢰를 켜십시오. 열려 있는 프로필은 건너뛰므로 먼저 Firefox를 닫으십시오.',
      },
      pathDuplicados: {
        significa:
          '사용자 PATH에 WolfCore Dev 항목이 중복되어 있습니다. 문제가 생기지는 않지만 정리되지 않은 상태입니다.',
        arreglo:
          '복구 기능을 사용하십시오. 중복된 WolfCore Dev 항목만 제거하고 이전 값의 사본을 저장하며, 다른 프로그램의 항목은 변경하지 않습니다.',
      },
      pathAjeno: {
        significa:
          '같은 프로그램이 들어 있는 다른 폴더가 PATH에서 WolfCore Dev의 폴더보다 앞에 있어, 터미널이 WolfCore Dev의 버전이 아닌 그 버전을 사용합니다.',
        arreglo:
          'WolfCore Dev는 이를 자동으로 변경하지 않습니다. WolfCore Dev의 버전을 사용하려면 Windows 환경 변수에서 해당 항목을 옮기거나 제거하십시오.',
      },
      disco: {
        significa:
          'Windows 또는 디스크 자체에서 고장이나 마모의 징후(상태, 수정되지 않은 오류, 고장 예측, 마모 또는 온도)를 보고하고 있습니다. WolfCore Dev는 알려 드릴 뿐이며 디스크를 절대 변경하지 않습니다.',
        arreglo:
          '특히 상태가 심각한 경우에는 중요한 자료를 가능한 한 빨리 백업하고, 디스크 상태 도구에서 각 항목을 확인하십시오. WolfCore Dev는 디스크를 복구하지 않습니다.',
      },
      entornoVirtualizado: {
        significa:
          'WolfCore Dev가 격리된 복사본(MSIX 패키지) 안에서 실행되고 있습니다(예: 다른 앱의 터미널에서 실행한 경우). 데이터가 실제 폴더가 아닌 그 복사본에 저장됩니다.',
        arreglo: '종료한 뒤 Windows 시작 메뉴에서 다시 여십시오.',
      },
      copiaAislada: {
        significa:
          'MSIX 패키지 안에서 실행되었을 때 만들어진 WolfCore Dev 데이터의 격리된 복사본이 남아 있습니다. 실제 폴더가 아니며 오래된 데이터가 들어 있을 수 있습니다.',
        arreglo:
          '위에 표시된 폴더를 확인하고 필요하지 않다면 직접 삭제하십시오. WolfCore Dev는 이를 자동으로 삭제하지 않습니다.',
      },
      vcredist: {
        significa:
          'Microsoft Visual C++ 2015-2022 (x64)가 없습니다. PHP와 다른 서비스가 시작하려면 필요합니다.',
        arreglo:
          '복구 기능으로 winget을 사용해 설치하거나(Microsoft 설치 프로그램이 자체 권한을 요청합니다) Microsoft 페이지에서 직접 설치하십시오.',
      },
      enlazador: {
        significa:
          'Rust는 설치되어 있지만 Visual Studio Build Tools의 C++ 도구(MSVC 링커)가 없습니다. cargo가 빌드한 프로그램을 링크할 수 없습니다.',
        arreglo:
          '표시된 명령으로 C++ 도구가 포함된 Build Tools를 설치하십시오. 용량이 수 GB이고 관리자 권한을 요구하므로 설치 여부는 사용자가 결정합니다.',
      },
      antivirus: {
        significa:
          '백신이 PHP와 서비스가 WolfCore Dev 데이터 폴더에서 읽는 모든 파일을 검사하므로 시작이 느려질 수 있습니다.',
        arreglo:
          '표시된 명령으로 데이터 폴더를 백신의 예외 목록에 추가하십시오. WolfCore Dev는 이를 자동으로 수행하지 않습니다.',
      },
      fwReglas: {
        significa:
          'Windows 방화벽 알림을 수락했을 때, WolfCore Dev 프로그램(nginx, PHP 또는 데이터베이스)이 네트워크에서 연결을 받을 수 있게 하는 규칙이 만들어졌습니다. 이 프로그램들은 다른 컴퓨터에 열려 있습니다.',
        arreglo:
          '복구 기능으로 선택하신 규칙을 하나씩 제거하십시오. 규칙을 다시 만들 수 있도록 보호된 사본이 저장되며, 다른 프로그램의 규칙은 절대 변경하지 않습니다. 관리자 권한을 요구합니다.',
      },
      fwNoComprobado: {
        significa:
          'Windows 방화벽 규칙을 읽을 수 없어, WolfCore Dev 프로그램이 네트워크에 열려 있는지 알 수 없습니다.',
        arreglo:
          "다시 확인하십시오. 그래도 같다면 규칙을 읽는 데 관리자 권한이 필요할 수 있습니다. 그동안에는 '고급 보안이 포함된 Windows Defender 방화벽'에서 규칙을 확인하실 수 있습니다.",
      },
      fwAjenas: {
        significa:
          '다른 프로그램(FlyEnv, Laragon, XAMPP 등)이 nginx, PHP 또는 데이터베이스에 대해 만든 인바운드 규칙이 있습니다. WolfCore Dev의 규칙이 아닙니다.',
        arreglo:
          "표시만 합니다. WolfCore Dev는 이 규칙을 절대 제거하지 않습니다. 필요하지 않다면 '고급 보안이 포함된 Windows Defender 방화벽'에서 직접 제거하십시오.",
      },
      fwAcotadas: {
        significa:
          '이 WolfCore Dev 규칙은 로컬 네트워크(프라이빗 프로필, 로컬 서브넷, 특정 포트)로 제한되어 있으며, 앱이 사이트 공유용으로 권장하는 규칙과 같습니다.',
        arreglo:
          '아무것도 하지 않으셔도 됩니다. 표시만 합니다. 공유를 중단하려면 공유 도구를 사용하십시오.',
      },
      fwQuitadas: {
        significa:
          'WolfCore Dev가 이전에 방화벽 규칙을 제거하고 보호된 사본을 저장했습니다. 어떤 프로그램이 네트워크에서 연결을 받지 못하게 되었다면 그 때문일 수 있습니다.',
        arreglo:
          '복구 기능으로 선택하신 규칙만 표시된 것과 같은 내용으로 다시 만드십시오. 모두 정상적으로 작동한다면 아무것도 하지 않으셔도 됩니다.',
      },
      servicio: {
        significa: '서비스가 오류로 중지되어 프로젝트를 처리하지 못하고 있습니다.',
        arreglo:
          '복구 기능으로 다시 시작하십시오. 다시 실패하면 로그의 끝부분(위쪽과 로그 화면)에 원인이 나와 있으며, 예를 들어 포트가 사용 중인 경우가 있습니다.',
      },
    },
    dialogo: {
      reglas: '영향받는 규칙: 건드리지 않으려는 규칙은 선택을 해제하십시오.',
      sinSeleccion: '계속하려면 규칙을 하나 이상 선택하십시오.',
      reglasNota:
        '확인과 관리자 권한 없이는 아무것도 변경되지 않습니다. 표시된 이후 변경된 규칙은 건너뜁니다.',
    },
    reparaciones: {
      firewall:
        '해당 인바운드 방화벽 규칙을 정확한 이름으로 하나씩 삭제합니다. 다시 만들 수 있도록 먼저 보호된 레지스트리 키 HKLM\\SOFTWARE\\WolfCoreDev\\Cortafuegos에 사본을 저장합니다. 다른 프로그램의 규칙은 절대 건드리지 않습니다.',
      firewall_restaurar:
        '선택한 규칙을 보호된 사본(etc/의 파일이 아님)에서, 표시된 것과 같은 프로그램, 프로필, 프로토콜, 포트, 주소로 다시 만듭니다. 해당 프로그램이 다시 네트워크 연결을 받을 수 있게 됩니다.',
    },
  },
  versiones: {
    soloUltima: 'Composer는 항상 최신 버전으로 설치됩니다.',
    parchePhp: {
      noBorrada: (version: string) =>
        `${version} 사본을 삭제하지 못했습니다(사용 중인 파일이 있을 수 있습니다). 패치 폴더에서 계속 공간을 차지합니다.`,
      titulo: (rama: string, nueva: string) => `PHP ${rama}을(를) ${nueva}(으)로 업데이트`,
      tituloVolver: (rama: string) => `PHP ${rama}: 이전 버전으로 돌아가기`,
      cargando: '패치를 확인하는 중…',
      fallaPlan: 'PHP 패치를 확인하지 못했습니다',
      versiones: (actual: string, nueva: string) => `현재 버전 ${actual}, 사용 가능 ${nueva}.`,
      preparaTexto: '지문을 검증한 뒤 다운로드하여 옆에 둡니다. 아직 아무것도 바뀌지 않습니다.',
      preparar: '준비',
      prepararFallo: '패치를 준비하지 못했습니다',
      preparado: (actual: string) =>
        `패치를 옆에 준비했습니다. 전환을 확인하기 전까지 사이트는 계속 PHP ${actual}을(를) 사용합니다.`,
      copiaHecha: '업데이트를 준비하기 전에 php.ini와 확장 프로그램의 사본을 만들었습니다.',
      extensionesCopiadas: (lista: string) => `서드파티 확장을 패치로 옮겼습니다: ${lista}.`,
      avisosTitulo: '불러오지 못할 수 있는 확장',
      avisoApi: (archivo: string, api: string, apiPhp: string) =>
        `${archivo}은(는) ${api}용으로 빌드되었고 이 PHP는 ${apiPhp}입니다. 불러오지 못할 수 있습니다. 확장을 자동으로 켜거나 끄지 않습니다.`,
      sitiosAfectados: (rama: string, n: number) =>
        `다음 사이트가 PHP ${rama}을(를) 사용하며 다시 시작됩니다: ${n}`,
      sitiosMas: (n: number) => `외 ${n}개`,
      sinSitios: (rama: string) => `PHP ${rama}을(를) 사용하는 사이트가 없습니다.`,
      enUso: 'PHP 사용 중: 중지했다가 다시 시작합니다.',
      noEnUso: 'PHP가 꺼져 있어 다시 시작할 것이 없습니다.',
      comprobacion:
        '전환하기 전에 이 버전의 php.exe나 php-cgi.exe가(프로젝트의 것 포함) 실행 중이지 않은지 확인합니다. 남아 있으면 아무것도 변경하지 않습니다.',
      unaAnterior: (version: string) =>
        `이전 버전은 하나만 보관합니다. 전환하면 ${version} 사본이 삭제됩니다.`,
      cambiar: (nueva: string) => `${nueva}(으)로 전환`,
      confirmarCambio: '전환 확인',
      deshacer: '도중에 문제가 생기면 모든 것을 되돌리고 현재 버전이 계속 작동합니다.',
      cambiado: (rama: string, nueva: string) => `PHP ${rama}이(가) 이제 ${nueva}입니다.`,
      volver: (anterior: string) => `이전 버전으로 돌아가기(${anterior})`,
      confirmarVolver: '되돌리기 확인',
      cambioFallo: 'PHP를 전환하지 못했습니다',
      seccionTitulo: '이전 PHP 버전으로 돌아가기',
      seccionFila: (rama: string, actual: string) => `PHP ${rama}(현재 ${actual})`,
    },
    avisoMaven:
      'WolfCore Dev는 JDK로 Maven을 직접 실행하며, 보안을 위해 .mvn/jvm.config 또는 MAVEN_OPTS 변수를 읽지 않습니다. 프로젝트에 필요하면 터미널에서 Maven을 실행하십시오.',
    avisoRuby:
      'Ruby는 Devkit(MSYS2) 없이 설치되며 PATH나 Windows 레지스트리를 건드리지 않습니다. 설치 프로그램은 없습니다. 미리 컴파일된 바이너리가 없는 네이티브 확장 gem에는 Devkit이 필요합니다. 이는 수동 단계입니다. 프로젝트에서 터미널을 열고 "ridk install"을 실행하십시오(컴퓨터에 MSYS2를 설치하며 인터넷에서 다운로드합니다).',
    avisoJdk:
      'Maven과 Gradle은 WolfCore Dev JDK로 실행되며 아직 설치되어 있지 않습니다. 서비스 목록에서 Java(Temurin)를 설치하십시오.',
    avisoMeilisearch:
      'Meilisearch는 마이너 버전마다 고유한 데이터를 가집니다. 다른 마이너 버전으로 전환하면(예: 1.58에서 1.59) 인덱스와 MEILISEARCH_KEY가 새로 만들어집니다. 다시 인덱싱하고 프로젝트의 .env를 업데이트해야 합니다.',
    servicios: {
      ngrok: 'ngrok',
      meilisearch: 'Meilisearch',
      ruby: 'Ruby',
      maven: 'Maven',
      gradle: 'Gradle',
    },
    anteriores: (n) => `이전 패치(${n})`,
  },
  memoria: {
    subtitulos: {
      liviano: 'WolfCore Dev와 그 서비스만',
      moderado: '열려 있는 비핵심 프로그램도 포함',
      profundo: '추가로 Windows 파일 캐시까지',
    },
    etiqueta: '메모리 확보',
    tituloEtiqueta: 'RAM 메모리 확보',
    liberando: '확보하는 중…',
    niveles: {
      liviano: '가벼움',
      moderado: '보통',
      profundo: '깊음',
    },
    queHace: {
      liviano:
        'WolfCore Dev와 그 서비스의 작업 집합을 줄입니다. Windows가 필요할 때 다시 불러옵니다.',
      moderado:
        '위 내용에 더해, 열려 있는 비핵심 프로그램의 작업 집합도 줄입니다. Windows가 필요할 때 다시 불러옵니다. 어떤 프로그램도 닫지 않습니다.',
      profundo: '위 내용에 더해, Windows의 파일 캐시와 대기 목록을 비웁니다.',
    },
    requiereAdmin: '관리자 권한 승인 필요',
    calculando: '계산하는 중…',
    noDisponible: '사용할 수 없음',
    sugerencia:
      '단계 위에 마우스를 올리거나 포커스를 두면 수행 내용과 확보할 수 있는 양을 볼 수 있습니다.',
    liberaria: (cantidad: string) => `확보 예상량 ≈ ${cantidad}`,
    liberariaHasta: (cantidad: string) => `최대 ≈ ${cantidad} 확보 가능`,
    procesosCifra: (cantidad: string) => `프로세스에서 ≈ ${cantidad}`,
    procesosCifraHasta: (cantidad: string) => `프로세스에서 최대 ≈ ${cantidad}`,
    listaEsperaCifra: (cantidad: string) => `대기 목록(${cantidad})이 여유 메모리가 됩니다`,
    avisoPantallaTitulo: '전체 화면이 감지되었습니다',
    avisoPantalla:
      '게임 또는 앱이 전체 화면으로 실행 중입니다. 메모리를 확보하면 끊김이 생길 수 있습니다.',
    notaEstimacion:
      '현재 메모리를 기준으로 한 추정치이며 실제 값은 다를 수 있습니다. 프로그램은 닫히지 않으며 아무것도 손실되지 않습니다.',
    notaProfundo:
      '다음에 사용할 때 프로그램이 필요한 항목을 다시 불러오느라 응답이 잠시 느려질 수 있습니다.',
    profundoTitulo: '깊음 모드로 메모리 확보',
    profundoTexto:
      '프로세스 메모리, 대기 목록, Windows 파일 캐시를 비웁니다. 프로그램은 닫히지 않으며 아무것도 손실되지 않습니다.',
    confirmarUac:
      'Windows에서 관리자 권한 창(UAC)이 표시되며, 계속하려면 승인하셔야 합니다. 취소하시면 프로세스만 비워집니다.',
    continuar: '계속',
    cancelar: '취소',
    aumentoTitulo: '지금 측정한 증가량',
    nivelAplicado: (nivel: string) => `적용된 단계: ${nivel}.`,
    antes: '이전 사용 가능 메모리',
    despues: '이후 사용 가능 메모리',
    aumentoDisponible: '사용 가능 메모리 증가량',
    aumentoLibre: '여유 메모리 증가량',
    procesos: (vaciados: number, omitidos: number) =>
      `비운 프로세스: ${vaciados}. 건너뜀: ${omitidos}.`,
    purga: {
      hecha: '대기 목록과 파일 캐시를 비웠습니다.',
      cancelada: '관리자 권한 승인이 취소되었습니다. 프로세스만 비웠습니다.',
      tiempo: '관리자 권한 승인에 제때 응답하지 않았습니다. 프로세스만 비웠습니다.',
      sinCache: '대기 목록은 비웠지만 Windows가 파일 캐시를 비우지 못했습니다.',
      error: '대기 목록을 비우지 못했습니다. 프로세스만 비웠습니다.',
    },
    notaResultado:
      '“사용 가능”은 여유 메모리에 Windows 대기 목록을 더한 값입니다. 지금 측정한 값이며, Windows가 이 메모리를 곧바로 다시 사용하므로 다른 프로그램이 요청하면 다시 줄어들 수 있습니다.',
    cerrar: '닫기',
  },
  guias: {
    tunelesManuales: {
      carpetaAviso:
        '링크가 있는 사람은 폴더의 모든 내용을 볼 수 있습니다. 비밀번호, 키, .env 파일이 들어 있는 것은 공유하지 마세요. 안전하고 만료가 있는 방식은 도구 › 공유를 사용하세요.',
      ftpTitulo: 'FTP 서버 노출하기(TCP)',
      ftpTcp:
        'FTP는 웹이 아니라 TCP를 씁니다. cloudflared 무료 터널(trycloudflare.com)은 HTTP만 전달하므로 FTP에는 쓸 수 없습니다. ngrok은 TCP가 활성화된 계정이 필요합니다(확인용 카드를 요구할 수 있음). cloudflared는 내 도메인의 터널과 반대편의 cloudflared access tcp가 필요합니다.',
      ftpClaro:
        'FTP는 암호화되지 않습니다. 사용자 이름과 비밀번호가 인터넷에서 평문으로 오갑니다. 나중에 지울 테스트 계정을 쓰고, 실제 서버 계정은 절대 쓰지 마세요.',
      ftpPasivo:
        '또한 FTP는 별도의 데이터 포트(패시브 모드)를 열기 때문에 터널로 포트 하나만으로는 거의 충분하지 않습니다. 가능하면 SFTP를 쓰거나 폴더를 웹으로 공유하세요.',
      ftpEjemplo: 'ngrok 예시(테스트 FTP의 2121 포트):',
      titulo: '수동 터널: 도구별 명령',
      intro:
        '도구를 고르고 필요한 경우의 명령을 복사하세요. 각 명령은 이 컴퓨터의 내용을 인터넷에 공개합니다. 필요한 동안만 쓰고 끝나면 닫으세요. WolfCore Dev는 아무 명령도 실행하지 않습니다.',
      datos: '명령에 들어갈 값',
      puerto: '로컬 포트',
      sitio: '사이트(.test)',
      carpeta: '폴더',
      herramienta: '터널 도구',
      herramientas: {
        cloudflared:
          'cloudflared(Cloudflare): 빠른 터널은 무료이고 계정이 필요 없으며, 주소는 매번 바뀝니다.',
        ngrok: 'ngrok 3: 무료 계정과 토큰이 필요합니다. 요청 검사기와 파일 서버가 있습니다.',
        expose: 'Expose(Beyond Code): PHP와 Laravel의 .test 사이트용이며 계정이 필요합니다.',
        tailscale:
          'Tailscale: «serve»는 사설 네트워크의 기기와만 공유하고, «funnel»은 인터넷에 공개합니다.',
      },
      casos: {
        puerto: {
          titulo: '로컬 포트 공유',
          texto: '이미 127.0.0.1에서 듣고 있는 앱(Vite, artisan serve로 실행한 Laravel, Node…).',
        },
        sitio: {
          titulo: '.test 사이트 공유',
          texto:
            '.test 도메인을 쓰는 Apache나 Nginx 사이트: 서버가 그 이름의 Host 헤더를 받아야 합니다.',
        },
        carpeta: {
          titulo: '폴더나 파일 공유',
          texto: '파일을 내려받게 할 때. 읽기 전용이고 기한이 있는 공유는 도구 › 공유를 쓰세요.',
        },
        clave: {
          titulo: '비밀번호 사용',
          texto: '링크를 연 사람이 먼저 인증해야 합니다.',
        },
        prueba: {
          titulo: '빠른 테스트 포트 열기',
          texto: '터널이 되는지 확인할 최소 서버와 그 터널.',
        },
        estado: {
          titulo: '상태 또는 검사기 보기',
          texto: '어떤 터널이 열려 있고 어떤 요청이 오는지.',
        },
        cerrar: {
          titulo: '닫기',
          texto: '끝나면 터널을 닫아 더 이상 접근할 수 없게 하세요.',
        },
      },
      notas: {
        cfUrl: '시작할 때마다 바뀌는 *.trycloudflare.com 주소를 출력합니다.',
        cfHost:
          '--http-host-header가 Host 헤더를 바꿔 Apache나 Nginx가 그 사이트를 제공하게 합니다.',
        servidorLocal:
          '1. 폴더를 로컬 포트로 제공합니다(127.0.0.1만, Node.js 필요). 2. 그 포트로 터널을 엽니다:',
        cfCorreo:
          'cloudflared에는 기본 비밀번호가 없습니다. --allowed-mail을 쓰면 그 이메일로 받은 코드를 방문자에게 요구합니다.',
        claveServidor: '또는 로컬 서버 자체에 비밀번호를 설정하세요. 브라우저가 물어봅니다.',
        servidorPrueba: 'Python 최소 서버(현재 폴더를 그 포트로 제공):',
        cfHola: '또는 cloudflared에 내장된 테스트 서버:',
        cfMetricas: '터널이 열려 있는 동안 지표는 http://127.0.0.1:20241/metrics 에 있습니다.',
        cfNombre: '이름 있는 터널(Cloudflare 계정의 터널)용:',
        ctrlC: '실행 중인 콘솔에서 누르세요:',
        ngrokToken: '한 번만: ngrok 토큰을 저장합니다(dashboard.ngrok.com에서 확인).',
        ngrokArchivoPolitica: '다음 내용을 .yml 파일로 저장하세요(ngrok 트래픽 정책):',
        ngrokPolitica:
          '그 정책으로 터널을 엽니다(ngrok 3에서는 --host-header와 --basic-auth가 더 이상 권장되지 않음):',
        ngrokArchivos: 'ngrok에는 파일 서버가 있습니다. «file:» 뒤에 슬래시 두 개와 절대 경로.',
        ngrokInspector:
          'ngrok 웹 검사기를 엽니다. 요청과 응답을 보고 «Replay»로 다시 보낼 수 있습니다.',
        exposeInstalar: '한 번만: Expose 계정으로 로그인합니다.',
        exposeSitio: 'Expose는 .test 사이트를 이름으로 공유합니다.',
        exposeClave: 'Expose 기본 비밀번호(사용자:비밀번호):',
        exposePanel: '요청이 보이는 Expose 대시보드를 엽니다(ngrok과 같은 4040 포트).',
        tsFunnel:
          'https://<기기>.<네트워크>.ts.net 에 공개됩니다(Funnel은 443, 8443, 10000 포트만 사용).',
        tsServe: 'Tailscale 네트워크의 기기만:',
        tsHost:
          'Tailscale은 Host 헤더를 바꾸지 않습니다. Apache나 Nginx에서 *.ts.net 이름을 사이트 별칭으로 추가하거나 그 사이트 전용 포트를 쓰세요.',
        tsArchivos: '관리자 콘솔에서 절대 경로로 실행합니다. 폴더는 목록을 보여 줍니다.',
        tsSinClave: 'Funnel은 공개되고 비밀번호가 없습니다. 네트워크 안에서만 공유하려면 serve로…',
        tsEstado: '지금 공개 중인 내용:',
        tsCerrar:
          '--bg로 실행하면 재시작 후에도 유지됩니다. reset으로 끄세요(또는 원래 명령에 off를 붙여 다시 실행).',
      },
      probar: (url) => `HTTP 클라이언트에서 ${url} 테스트`,
      nota: '명령은 2026년 12월에 cloudflared, ngrok, Expose, Tailscale 공식 문서로 확인했습니다. 작동하지 않으면 문서를 확인하세요. 바뀔 수 있습니다.',
      avisoPuerto: '포트는 1~65535 사이의 정수여야 합니다. 고칠 때까지 명령에는 8080을 사용합니다.',
      avisoSitio:
        '사이트에는 문자, 숫자, 마침표, 하이픈만 쓸 수 있습니다(예: miapp.test). 고칠 때까지 명령에는 miapp.test를 사용합니다.',
      avisoCarpeta:
        '폴더는 C:\\ruta\\carpeta 같은 경로여야 하며 따옴표나 $ ` % ! & | ; < > ^ 문자를 쓸 수 없습니다. 고칠 때까지 명령에는 예시 경로를 사용합니다.',
    },
    plantillasTuneles: {
      plantillas: {
        tcpAviso:
          '주의: 터널이 열려 있는 동안 해당 포트는 인터넷에서 접근할 수 있습니다. 끝나면 바로 닫으세요.',
        httpTitulo: '웹 페이지(HTTP)',
        http: 'WolfCore Dev가 대신 해 주는 일입니다. 사이트를 열고 “공유”를 사용하세요. 어떤 제공업체든 되며 Cloudflare 빠른 터널이 가장 간단합니다.',
        tcpTitulo: '임의의 포트(TCP)',
        tcp: '웹이 아닌 자체 서비스용입니다. TCP 터널을 제공하는 업체만 지원합니다(ngrok은 인증된 계정과 요금제에 따라, Tailscale은 사설 네트워크 안에서). 8080을 사용 중인 포트로 바꾸세요.',
        ftpTitulo: '테스트용 FTP',
        ftp: 'FTP는 데이터에 두 번째 채널을 사용합니다. TCP 터널에서는 고정 데이터 포트의 수동 모드로만 작동하고 비밀번호가 암호화되지 않은 채 전송됩니다. 테스트에는 빈 사이트를 쓰고, 가능하면 SFTP(SSH)를 쓰세요.',
        bdTitulo: '데이터베이스',
        bd: '믿을 수 있는 사람에게 잠시 데이터를 보여 줄 때 유용합니다. 인터넷에 열린 데이터베이스는 곧바로 접속 시도를 받습니다. 강력한 비밀번호와 읽기 전용 사용자를 쓰고 끝나면 터널을 닫으세요. 사설 네트워크라면 더 좋습니다.',
        sshTitulo: 'SSH',
        ssh: '외부에서 이 컴퓨터에 로그인할 수 있게 합니다. 키나 강력한 비밀번호로만 사용하고 끝나면 터널을 닫으세요. Cloudflare에서는 접속하는 쪽에 cloudflared가 필요하고, ngrok의 TCP는 인증된 계정이 필요합니다.',
      },
      proveedores: {
        cloudflareRapido:
          'Cloudflare 빠른 터널: HTTP/HTTPS만 지원하며 계정이 필요 없습니다. 사용할 때마다 주소가 바뀌고 가용성도 보장되지 않습니다. TCP, FTP, 데이터베이스, SSH에는 쓸 수 없습니다.',
        cloudflareNombre:
          'Cloudflare 이름 지정 터널: Cloudflare 계정과 도메인이 필요합니다. HTTP를 공개하며, SSH나 TCP는 접속하는 쪽이 cloudflared(또는 WARP)와 Cloudflare Access를 써야 합니다. 어떤 클라이언트든 열 수 있는 공개 포트가 아닙니다.',
        ngrok:
          'ngrok: HTTP는 무료 계정으로 사용할 수 있습니다. TCP 터널(SSH, 데이터베이스, FTP)은 인증된 계정이 필요하고 제한은 요금제에 따라 다릅니다. 주소와 포트가 바뀔 수 있습니다.',
        expose:
          'Expose: HTTP는 계정으로 사용할 수 있습니다. TCP 터널은 요금제에 따라 다르니 의존하기 전에 문서를 확인하세요.',
        tailscale:
          'Tailscale: Serve는 사설 네트워크의 기기와만 공유합니다(상대 기기에도 Tailscale이 있으면 SSH, 데이터베이스, FTP에 쓸 수 있음). Funnel은 인터넷에 공개하며 주로 HTTPS용입니다.',
      },
      valores: {
        si: '가능',
        no: '불가',
        cond: '조건부',
      },
      titulo: '웹 페이지가 아닌 것을 공유하기',
      ahora:
        '현재 WolfCore Dev는 사이트의 HTTP 터널만 엽니다. TCP, FTP, 데이터베이스, SSH는 이 안내가 터미널에서 직접 실행할 명령을 알려 드립니다. WolfCore Dev는 이를 실행하지 않으며 대신 포트를 열지도 않습니다.',
      matrizTitulo: '제공업체별로 가능한 것',
      colProveedor: '제공업체',
      colBd: '데이터베이스',
      leyenda:
        '조건부: 요금제나 계정에 따라 다르거나, 접속하는 쪽도 프로그램을 사용하거나 사설 네트워크에 있어야 합니다. 제공업체별 설명을 읽어 보세요.',
      comandoNota: '터미널에서 직접 실행하세요. WolfCore Dev는 실행하지 않습니다.',
      seguridad:
        '강력한 비밀번호 없이 데이터베이스, SSH, FTP를 인터넷에 공유하지 말고 열어 두지도 마세요. 끝나면 닫으세요. 가능하면 Tailscale 같은 사설 네트워크를 사용하세요.',
    },
    tuneles: { titulo: '터널 가이드', copiar: '명령 복사' },
    http: {
      buscar: '번호, 이름 또는 텍스트로 검색',
      familia: '분류',
      todas: '전체',
      verMetodos: '메서드',
      verCodigos: '상태 코드',
      resultados: (n) => `결과 ${n}개`,
      vacio: '검색과 일치하는 항목이 없습니다.',
      seguro: '안전',
      noSeguro: '안전하지 않음',
      idempotente: '멱등',
      noIdempotente: '멱등 아님',
      noEstandar: '비표준',
      broma: '농담 코드(RFC 2324)',
      causas: '일반적인 원인',
      solucion: '해결 방법',
      ejemplo: '예제',
      copiarEjemplo: '예제 복사',
      probar: '시험해 보기',
      probarTitulo:
        'HTTP 클라이언트에서 이 예제를 시험해 보기(보내기를 누르기 전에는 아무것도 전송되지 않습니다)',
      servidorActivo: (puerto) =>
        `가이드나 HTTP 클라이언트를 사용하는 동안 예제 서버가 127.0.0.1:${puerto}에서 실행됩니다. 이 컴퓨터에서만 접근할 수 있으며, 화면을 벗어나거나 10분간 사용하지 않으면 중지됩니다.`,
      sinTraduccion: '이 언어로 번역되지 않았습니다. 영어로 표시됩니다.',
      familias: {
        '1xx': '1xx 정보 응답',
        '2xx': '2xx 성공',
        '3xx': '3xx 리디렉션',
        '4xx': '4xx 클라이언트 오류',
        '5xx': '5xx 서버 오류',
      },
    },
    git: {
      sim: {
        retos: {
          init: '빈 저장소를 만드세요.',
          primerCommit:
            '첫 커밋을 하세요. 파일을 만들고 git add로 준비한 뒤 git commit -m으로 저장합니다.',
          rama: '새 브랜치를 만들고 그쪽으로 전환하세요.',
          commitEnRama: '새 브랜치에서 커밋하세요(다른 파일을 만들고 준비한 뒤 커밋).',
          fusionar: 'main으로 돌아가 git merge로 새 브랜치를 병합하세요.',
          deshacer:
            'main의 마지막 커밋을 변경 사항은 유지한 채 취소하세요(git reset --soft HEAD~1).',
        },
        intro:
          '위험 없이 git을 연습하세요. 이 시뮬레이터는 메모리에서만 동작하며 컴퓨터의 저장소나 파일을 건드리지 않습니다. 명령을 입력하면 다이어그램이 바뀝니다.',
        prompt: '명령을 입력하세요. 예: git init',
        ejecutar: '실행',
        reiniciar: '처음부터 다시',
        terminal: '연습용 터미널',
        salidaVacia: 'git이 출력할 내용이 여기에 나타납니다. git init을 시도해 보세요.',
        ayudaTitulo: '지원하는 명령',
        ayudaTexto:
          'git init, add, commit, branch, switch, checkout, merge, log, status, reset과 작업할 파일을 만드는 touch, echo 텍스트 > 파일, cat, ls, rm을 지원합니다. help를 입력하면 목록이 나옵니다.',
        diagrama: '커밋과 브랜치 다이어그램',
        diagramaVacio: '아직 커밋이 없습니다. 파일을 만들고 git add로 준비한 뒤 첫 커밋을 하세요.',
        diagramaAyuda:
          '각 원은 커밋이며, 라벨은 브랜치와 HEAD(작업 중인 지점)의 위치를 보여 줍니다.',
        retosTitulo: '가이드 챌린지',
        retoNumero: '챌린지 {n}/{total}',
        retoHecho: '챌린지 완료!',
        todosHechos: '모든 챌린지를 완료했습니다! 계속 직접 해 보거나 처음부터 다시 시작하세요.',
        verPista: '힌트 보기',
        ocultarPista: '힌트 숨기기',
        saltar: '이 챌린지 건너뛰기',
      },
      verSimulador: '시뮬레이터',
      buscar: '주제 또는 명령 검색',
      verGuia: '가이드',
      verLaboratorio: '실습',
      todos: '전체',
      grupos: {
        basico: '기본',
        ramas: '브랜치',
        deshacer: '되돌리기',
        remotos: '원격 저장소와 태그',
        github: 'GitHub',
      },
      resultados: (n) => `주제 ${n}개`,
      vacio: '검색과 일치하는 항목이 없습니다.',
      ejemplo: '예제',
      errores: '흔한 실수',
      copiarEjemplo: '예제 복사',
      peligroso: '위험',
      sinTraduccion: '이 언어로 번역되지 않았습니다. 영어로 표시됩니다.',
      avisoGithub:
        '이 부분은 설명일 뿐입니다. WolfCore Dev는 이 가이드에서 계정을 만들거나 GitHub에 로그인하거나 토큰을 사용하지 않습니다. 예제의 이름과 값은 가상의 것입니다.',
      irLaboratorio: '실습에서 연습하기',
      lab: {
        intro:
          'WolfCore Dev의 폴더 안에 연습용 저장소와 로컬 "원격 저장소"를 만듭니다. 인터넷이나 GitHub를 사용하지 않으며, 프로젝트나 git 설정을 건드리지 않습니다.',
        sinGit: {
          titulo: 'Git이 설치되어 있지 않습니다',
          texto:
            '실습실은 시스템의 git을 사용합니다. 버튼으로 설치하면(winget, 현재 사용자만) WolfCore Dev를 다시 시작하지 않아도 감지됩니다.',
        },
        cargando: '실습을 준비하는 중…',
        reiniciar: '실습 초기화',
        reiniciarAyuda: '연습 폴더만 삭제하고 새것처럼 되돌립니다.',
        reiniciado: '실습을 초기화했습니다.',
        version: (v) => `git ${v}`,
        ordenes: '명령',
        mensaje: '커밋 메시지',
        mensajePorDefecto: '연습용 변경',
        rama: '브랜치',
        etiqueta: '태그',
        archivo: '파일',
        descripciones: {
          init: '저장소를 만듭니다',
          status: '무엇이 바뀌었는지 보여 줍니다',
          add: '그 파일을 커밋할 수 있게 준비합니다',
          addTodo: '모든 변경을 준비합니다',
          commit: '준비한 내용을 메시지와 함께 저장합니다',
          log: '기록을 트리 형태로 보여 줍니다',
          diff: '아직 준비하지 않은 변경을 보여 줍니다',
          diffStaged: '이미 준비한 변경을 보여 줍니다',
          branch: '브랜치 목록을 보여 줍니다',
          branchN: '이동하지 않고 브랜치를 만듭니다',
          switch: '그 브랜치로 전환합니다',
          switchC: '브랜치를 만들고 전환합니다',
          merge: '그 브랜치를 현재 브랜치에 병합합니다',
          mergeAbort: '진행 중인 병합을 취소합니다',
          stash: '변경을 커밋하지 않고 따로 보관합니다',
          stashList: '따로 보관한 항목을 보여 줍니다',
          stashPop: '가장 최근에 보관한 항목을 되돌립니다',
          restore: '그 파일의 변경을 버립니다',
          restoreStaged: '그 파일을 준비 상태에서 뺍니다',
          resetSoft: '마지막 커밋을 취소하고 변경은 유지합니다',
          revert: '마지막 커밋을 되돌리는 커밋을 만듭니다',
          remoteAdd: '로컬 원격 “origin”을 연결합니다',
          remoteV: '설정된 원격을 보여 줍니다',
          fetch: '병합하지 않고 새 소식만 내려받습니다',
          pull: '새 소식을 내려받아 병합합니다',
          push: '브랜치를 원격에 올립니다',
          pushTags: '태그를 원격에 올립니다',
          tag: '태그 목록을 보여 줍니다',
          tagN: '현재 커밋에 그 태그를 붙입니다',
        },
        grupos: {
          basico: '기본',
          ramas: '브랜치',
          guardar: '저장과 되돌리기',
          remoto: '로컬 원격 저장소',
        },
        archivos: {
          titulo: '연습용 파일',
          ayuda: '이 파일만 편집할 수 있으며, 텍스트는 2000자까지입니다.',
          guardar: '파일 저장',
          guardado: '파일을 저장했습니다.',
          areaTexto: (n) => `${n}의 내용`,
        },
        salida: '출력',
        salidaVacia: '명령을 누르면 git의 응답이 여기에 표시됩니다.',
        codigo: (n) => (n === 0 ? '정상적으로 끝났습니다' : `코드 ${n}(으)로 끝났습니다`),
        truncada: '출력이 잘렸습니다.',
        historial: '기록',
        historialVacio: '아직 커밋이 없습니다. git init, git add, git commit을 실행하십시오.',
        conflicto: {
          titulo: '안내 실습: 충돌',
          intro:
            '두 브랜치가 같은 줄을 변경합니다. 충돌이 어떻게 나타나고 어떻게 해결하는지 확인합니다.',
          paso: (n, total) => `${total}단계 중 ${n}단계`,
          ejecutar: '이 단계 실행',
          hecho: '완료',
          reempezar: '처음부터 다시',
          esperado: 'Git이 충돌을 알렸습니다. 이 단계에서는 예상된 결과입니다.',
          elegir: {
            mia: 'main의 것을 유지(녹색)',
            otra: 'rama-a의 것을 유지(빨간색)',
            ambas: '둘 다 유지',
          },
          final: '완료: 충돌을 해결했습니다. 기록을 확인해 보십시오.',
          pasos: [
            {
              titulo: '실습 준비',
              texto: '실습을 초기화하고 colores.txt("color: azul")로 첫 커밋을 만듭니다.',
            },
            {
              titulo: 'rama-a에서 줄 변경',
              texto: 'rama-a 브랜치를 만들고 줄을 "color: rojo"로 바꾼 뒤 커밋합니다.',
            },
            {
              titulo: 'main에서 같은 줄 변경',
              texto: 'main으로 돌아가 줄을 "color: verde"로 바꾼 뒤 커밋합니다.',
            },
            {
              titulo: '병합 시도',
              texto:
                'rama-a를 main에 병합합니다. Git은 어느 줄을 유지해야 할지 알 수 없어 충돌을 남깁니다.',
            },
            {
              titulo: '버전 선택',
              texto:
                '줄의 어느 버전을 유지할지 선택합니다. 이제 colores.txt에 충돌 표시가 들어 있습니다.',
            },
            {
              titulo: '해결 확인',
              texto: 'colores.txt를 스테이징(add)하고 병합을 마무리하는 커밋을 만듭니다.',
            },
          ],
          progreso: (n, total) => `${total}단계 중 ${n}단계 완료`,
          queHace: '하는 일',
          porQueTitulo: '이유',
          porQue: [
            '연습하려면 커밋이 하나 이상 있는 저장소가 필요합니다. 두 브랜치의 공통 출발점입니다.',
            '브랜치는 별도의 작업 줄기입니다. 여기서 바꾼 것은 병합하기 전까지 main에 영향을 주지 않습니다.',
            '그동안 main도 진행하며 같은 줄을 바꿉니다. 이렇게 충돌이 준비됩니다.',
            'git merge는 두 이력을 합치려 합니다. 둘 다 같은 줄을 바꿨기 때문에 스스로 결정하지 못하고 멈춥니다.',
            '충돌 해결은 파일을 편집해 최종 텍스트를 남기는 것입니다. <<<<<<<, =======, >>>>>>> 표시를 지웁니다.',
            'git add로 충돌을 해결됨으로 표시하고 커밋으로 병합을 마칩니다. 이력에 두 브랜치가 합쳐진 모습이 보입니다.',
          ],
          ordenes: '이 단계의 명령',
          escribe: (archivo, texto) => `${archivo}에 쓰기: «${texto}»`,
          reinicia: '실습실 초기화(연습 폴더만 삭제)',
          eligeAntes: '먼저 줄의 버전을 고르세요.',
          resultado: 'git의 응답',
          sinResultado: '«이 단계 실행»을 누르면 단계 옆에 git의 응답이 표시됩니다.',
          fallo: '명령이 예기치 않게 실패했습니다. 출력을 읽고 «처음부터 다시»를 해 보세요.',
          anterior: '이전',
          siguiente: '다음',
        },
        modos: '실습 모드',
        modoGuiado: '안내 연습',
        modoLibre: '자유 연습',
      },
    },
    exportar: {
      boton: '내보내기',
      pdf: 'PDF',
      word: 'Word (.docx)',
      preparando: '문서를 준비하는 중…',
      hecho: '가이드를 내보냈습니다',
      tituloHttp: 'HTTP 상태 코드 및 메서드 가이드',
      tituloGit: 'Git 및 GitHub 가이드',
    },
  },
  editorCodigo: {
    intro: (mb) =>
      `최대 ${mb} MB의 텍스트 파일을 구문 강조와 함께 편집하는 가벼운 편집기입니다. 파일은 시스템 대화 상자에서 선택하며, 저장할 때는 항상 확인을 요청하고 먼저 WolfCore Dev 데이터 폴더에 사본을 남깁니다.`,
    abrir: '파일 열기…',
    abriendo: '여는 중…',
    guardar: '저장',
    guardando: '저장하는 중…',
    recargar: '디스크에서 다시 불러오기',
    vacio: '파일을 열면 편집을 시작할 수 있습니다.',
    sinCambios: '변경 사항 없음',
    conCambios: '저장되지 않은 변경 사항',
    posicion: (linea, columna) => `${linea}행 ${columna}열`,
    areaTexto: (nombre) => `코드 편집기: ${nombre}`,
    salirTeclado: '키보드로 편집기를 벗어나려면 Esc를 누른 다음 Tab을 누르십시오.',
    guardado: '파일을 저장했습니다.',
    copiaPrevia: (ruta) => `백업 사본: ${ruta}`,
    cancelar: '취소',
    enlaceDuro:
      '이 파일은 디스크에서 이름이 둘 이상입니다(하드 링크). 저장하면 해당 링크가 끊어지고, 다른 이름에는 이전 내용이 남습니다.',
    saltosMixtos: {
      aviso: '이 파일에는 줄 끝 문자가 섞여 있습니다. 저장하면 모두 LF로 통일됩니다.',
      aceptar: '줄 끝 문자를 통일하는 것에 동의합니다',
    },
    envGestor: {
      aviso:
        '.env 파일은 비밀 처리 절차가 있는 프로젝트 변수에서 편집합니다. 이 버튼은 프로젝트 루트의 .env를 여는데, 열려고 했던 파일과 다를 수 있습니다.',
      boton: '프로젝트 루트의 .env 열기',
    },
    huellaPerdida: '저장했지만 새 지문을 읽을 수 없어 파일을 다시 불러왔습니다.',
    confirmarGuardar: {
      titulo: '변경 사항 저장',
      texto: (nombre) =>
        `${nombre}을(를) 기록하려고 합니다. 먼저 디스크에 있는 현재 내용의 사본을 WolfCore Dev 데이터 폴더에 저장합니다.`,
      boton: '백업 사본을 만들고 저장',
    },
    refuerzo: {
      abrirTitulo: '민감한 파일',
      guardarTitulo: '민감한 파일 저장',
      secreto:
        '이 파일에는 비밀(개인 키, 토큰 또는 자격 증명)이 들어 있는 것으로 보입니다. 내용이 화면에 표시됩니다.',
      datosReales:
        '이 파일은 실제 데이터가 있다고 표시된 사이트에 속합니다. 잘못 변경하면 실제 정보에 영향을 줄 수 있습니다.',
      instruccion: (nombre) => `계속하려면 파일 이름을 입력하십시오: ${nombre}`,
      etiqueta: '파일 이름',
      abrirBoton: '그래도 열기',
      guardarBoton: '그래도 저장',
    },
    cambioExterno: {
      titulo: '파일이 편집기 밖에서 변경되었습니다',
      texto:
        '파일을 연 이후 다른 프로그램이 수정했으므로 아무것도 저장하지 않았습니다. 다시 불러오거나(변경 사항이 사라집니다) 여기 있는 내용으로 덮어쓸 수 있습니다.',
      recargar: '다시 불러오고 내 변경 사항 취소',
      sobrescribir: '덮어쓰기…',
      sobrescribirTitulo: '파일 덮어쓰기',
      sobrescribirTexto:
        '다른 프로그램이 한 변경 사항이 사라집니다. 현재 내용은 백업 사본에 남습니다.',
      sobrescribirBoton: '예, 덮어쓰기',
      volver: '돌아가기',
    },
    descartar: {
      titulo: '저장되지 않은 변경 사항',
      texto: '편집기에 저장되지 않은 변경 사항이 있습니다. 계속하면 사라집니다.',
      confirmar: '변경 사항 취소',
      seguir: '계속 편집',
    },
    cm: {
      'Control character': '제어 문자',
      'Selection deleted': '선택 영역이 삭제되었습니다',
      'Go to line': '줄로 이동',
      go: '이동',
      Find: '찾기',
      Replace: '바꾸기',
      next: '다음',
      previous: '이전',
      all: '모두',
      'match case': '대/소문자 구분',
      regexp: '정규식',
      'by word': '단어 단위',
      replace: '바꾸기',
      'replace all': '모두 바꾸기',
      close: '닫기',
      'current match': '현재 일치 항목',
      'on line': '줄',
      'replaced match on line $': '$번째 줄의 일치 항목을 바꿨습니다',
      'replaced $ matches': '일치 항목 $개를 바꿨습니다',
      'folded code': '접힌 코드',
      unfold: '펼치기',
      to: '~',
    },
  },
  limpiezaDisco: {
    analizandoLargo:
      '디스크를 분석하는 중입니다. 30초쯤 걸릴 수 있습니다. 언제든 취소할 수 있습니다.',
    nadaQueLiberar: '선택한 항목은 공간을 확보하지 못합니다(0 B). 정리할 것이 없습니다.',
    intro:
      '먼저 각 항목이 차지하는 크기를 분석하여 보여 줍니다. 확인하기 전에는 아무것도 삭제하지 않으며, 자동으로 또는 백그라운드에서 실행되지도 않습니다.',
    analizar: '분석',
    analizando: '분석하는 중…',
    cancelarAnalisis: '취소',
    analisisCancelado: '분석이 취소되었습니다. 완료된 범주만 표시됩니다.',
    ilegibles: (n: number) => `읽을 수 없는 항목 ${n}개(권한 없음 또는 사용 중)를 건너뛰었습니다.`,
    vacio: '정리할 항목이 없습니다.',
    categorias: {
      temp: {
        nombre: '임시 파일',
        ayuda: 'TEMP 폴더에서 24시간이 지난 파일입니다. 영구 삭제되며 저절로 다시 생성됩니다.',
      },
      'cache-chrome': {
        nombre: 'Google Chrome 캐시',
        ayuda: '각 프로필의 캐시 폴더만 해당하며, 쿠키, 비밀번호, 기록은 건드리지 않습니다.',
      },
      'cache-edge': {
        nombre: 'Microsoft Edge 캐시',
        ayuda: '각 프로필의 캐시 폴더만 해당하며, 쿠키, 비밀번호, 기록은 건드리지 않습니다.',
      },
      'cache-brave': {
        nombre: 'Brave 캐시',
        ayuda: '각 프로필의 캐시 폴더만 해당하며, 쿠키, 비밀번호, 기록은 건드리지 않습니다.',
      },
      'cache-firefox': {
        nombre: 'Firefox 캐시',
        ayuda: '각 프로필의 cache2 폴더만 해당하며, 쿠키, 비밀번호, 기록은 건드리지 않습니다.',
      },
      'wolfcore-descargas': {
        nombre: 'WolfCore Dev 다운로드 캐시',
        ayuda: '더 이상 사용하지 않는 개별 압축 파일입니다. 휴지통으로 이동합니다.',
      },
      'wolfcore-registros': {
        nombre: 'WolfCore Dev 로그',
        ayuda: '30일이 지난 로그입니다. 휴지통으로 이동합니다.',
      },
      prefetch: {
        nombre: 'Windows Prefetch',
        ayuda:
          '선택 사항입니다. Windows가 다시 생성하지만 WolfCore Dev를 관리자 권한으로 실행해야 합니다.',
      },
      papelera: {
        nombre: '휴지통',
        ayuda: '모든 드라이브의 휴지통을 비웁니다. 되돌릴 수 없습니다.',
      },
    },
    bloqueos: {
      'navegador-abierto':
        '브라우저가 열려 있거나 백그라운드에서 실행 중입니다. 캐시를 정리하려면 완전히 종료하십시오(Edge에서는 시작 부스트와 백그라운드 확장 프로그램도 끄십시오)',
      'requiere-admin': 'WolfCore Dev를 관리자 권한으로 실행해야 합니다',
      'ruta-vetada': '보호된 경로이므로 정리하지 않습니다',
      'temp-no-seguro':
        'TEMP 변수가 사용자 임시 폴더가 아닌 폴더(문서, 드라이브 전체, 네트워크 경로 등)를 가리키므로 정리하지 않습니다',
    },
    borradoDefinitivo: '영구 삭제됩니다(저절로 다시 생성됩니다)',
    borradoPapeleraVaciar: '영구적으로 삭제되어 복구할 수 없습니다',
    borradoPapelera: '시스템 휴지통으로 이동합니다',
    archivos: (n) => `파일 ${n}개`,
    carpetas: '폴더별',
    truncado:
      '너무 오래 걸리지 않도록 분석이 한도(파일, 살펴본 폴더 또는 시간)에서 멈췄습니다. 표시된 것보다 더 많습니다.',
    marcadas: (n, t) => `범주 ${t}개 중 ${n}개 선택됨`,
    total: (b) => `약 ${b}이(가) 확보됩니다`,
    limpiando: '정리하는 중…',
    progresoArchivos: (a, b) => `파일 ${b}개 중 ${a}개 처리됨`,
    progresoBytes: (a, b) => `약 ${b} 중 ${a} 확보됨`,
    limpiar: '선택 항목 정리',
    confirmarTitulo: '이 범주를 정리하시겠습니까?',
    confirmarTexto: (n) => `범주 ${n}개를 정리합니다.`,
    vaciarPapeleraAviso: '휴지통 비우기는 되돌릴 수 없습니다.',
    confirmarDefinitivo: 'TEMP와 캐시는 영구 삭제됩니다(저절로 다시 생성됩니다).',
    confirmarPapelera: 'WolfCore Dev 로그와 다운로드는 휴지통으로 이동합니다.',
    confirmarPrefetch:
      'Prefetch: Windows가 다시 생성하지만, 처음 몇 번은 프로그램 실행이 조금 느려질 수 있습니다.',
    confirmar: '예, 정리',
    cancelar: '취소',
    detener: '정리 중지',
    resultadoTitulo: '결과',
    liberado: (b) => `확보됨: ${b}`,
    enPapelera: (b) => `이 중 ${b}은(는) 휴지통에 있습니다(휴지통을 비우면 공간이 반환됩니다).`,
    saltados: (n) => `파일 ${n}개를 건너뛰었습니다`,
    cancelado: '정리가 취소되었습니다. 이미 삭제된 항목은 복구되지 않습니다.',
    topeEjecucion:
      '이번 실행의 한도(파일 또는 시간)에 도달했습니다. 계속하려면 다시 분석하고 정리하세요.',
    registroFallido:
      '정리 로그에 더 이상 기록할 수 없어 정리를 중단했습니다. 삭제된 항목은 그 시점까지 로그에 기록되어 있습니다.',
    motivos: {
      'en-uso': '사용 중',
      enlace: '링크 또는 재분석 지점(따라가지 않음)',
      protegido: '보호됨(.env, FlyEnv 등)',
      cambio: '분석 이후 변경됨',
      'sin-papelera': '사용할 수 있는 휴지통이 없음',
      ilegible: '읽을 수 없음',
      error: '삭제 중 오류',
    },
    verRegistros: '로그 보기',
    registroEn: (r) => `이번 정리의 로그: ${r}`,
    otraVez: '처음부터 다시',
    protegidas:
      '데이터, 백업, 프로젝트, 데이터베이스, .env 파일은 절대 건드리지 않습니다. 링크를 따라가지 않으며, 이 목록의 경로 밖은 건드리지 않습니다.',
    analizandoProgreso: (hechas: number, total: number) =>
      `분석한 범주: ${total}개 중 ${hechas}개. 각 범주는 완료되는 즉시 아래에 표시됩니다.`,
  },
  temasUi: {
    modo: '테마 선택 방식',
    modoFijo: '테마 고르기',
    modoSistema: '시스템 따르기',
    modoSistemaAyuda:
      '시스템의 라이트 또는 다크 모드에 따라 테마가 바뀝니다. 라이트 모드에 쓸 밝은 테마와 다크 모드에 쓸 어두운 테마를 각각 클릭하세요.',
    paraClaro: '라이트 모드',
    paraOscuro: '다크 모드',
    buscar: '테마 검색',
    sinResultados: '검색과 일치하는 테마가 없습니다.',
    grupos: { claro: '밝은 테마', oscuro: '어두운 테마', degradado: '그라데이션' },
    grupoDegradadoAyuda:
      '배경은 부드러운 그라데이션, 그 위는 불투명한 카드라 글자가 선명하게 보입니다.',
    nombres: {
      claro: 'WolfCore 라이트',
      oscuro: 'WolfCore 다크',
      aurora: '오로라',
      atardecer: '노을',
      oceano: '바다',
      bosque: '숲',
      lavanda: '라벤더',
      medianoche: '자정',
    },
    elegir: (nombre: string) => `${nombre} 테마 사용`,
    activo: '사용 중',
    origen: (nombre: string, licencia: string) => `${nombre} 팔레트 · ${licencia}`,
    propio: 'WolfCore 테마',
    acentoDelTema: '테마 색',
    cristalSoloWolfcore: 'WolfCore 라이트와 다크 테마에서만 쓸 수 있습니다.',
    masTemas: '테마 더 보기…',
    personalizar: '목록 사용자 지정',
    personalizarAyuda:
      '보고 싶은 테마를 선택하세요. 숨긴 테마는 갤러리와 메뉴에서 사라지며, 언제든지 다시 표시할 수 있습니다.',
    listo: '완료',
    conteo: (visibles: number, total: number) => `${total}개 중 ${visibles}개 표시`,
    mostrarTodos: '모두 표시',
    enLista: (nombre: string) => `목록에 ${nombre} 테마 표시`,
    oculto: '숨김',
    fijo: '고정',
    fijoBase: 'WolfCore 기본 테마는 항상 표시됩니다.',
    fijoActivo: '사용 중인 테마는 숨길 수 없습니다.',
    fijoSistema: '«시스템 따라가기»에 사용 중이라 숨길 수 없습니다.',
  },
  grabacionExtra: {
    resolucion: '출력 해상도',
    resoluciones: {
      original: '원본',
      '2160': '4K (2160p)',
      '1440': '1440p',
      '1080': '1080p',
      '720': '720p',
      '480': '480p',
    },
    esquinas: {
      'inf-der': '오른쪽 아래',
      'inf-izq': '왼쪽 아래',
      'sup-der': '오른쪽 위',
      'sup-izq': '왼쪽 위',
    },
    tamanos: { pequena: '작게', mediana: '보통', grande: '크게' },
    agrandar: '원본이 작으면 확대',
    agrandarAyuda:
      '끄면 선택한 해상도보다 작은 원본은 원래 크기로 녹화됩니다(확대해도 디테일은 늘지 않습니다).',
    estimacionSinOrigen: '녹화할 대상을 고르면 분당 예상 크기가 표시됩니다.',
    formato: '형식',
    mp4NoDisponible: '이 컴퓨터에서는 MP4를 쓸 수 없어 WebM으로 녹화합니다.',
    formatoAyuda:
      'WebM(VP9 + Opus)은 항상 쓸 수 있습니다. MP4(H.264 + AAC)는 앱이 직접 인코딩하므로 외부 프로그램이 필요 없고 거의 모든 플레이어에서 열립니다.',
    camara: '웹캠 겹쳐 넣기',
    camaraAyuda:
      '기본 카메라를 사용하며 시스템이 권한을 물을 수 있습니다. 녹화하는 동안에만 켜집니다.',
    camaraEsquina: '카메라 위치',
    camaraTamano: '카메라 크기',
    soloWindows: 'Windows 전용',
    windowsMac: 'Windows 및 macOS',
    clicsNota:
      '클릭 강조와 키 표시는 쓸 수 없습니다. 앱 밖에서는 별도 프로그램 없이 시스템이 이를 안정적으로 읽게 해 주지 않습니다.',
    formatoNota:
      'WebM으로 저장하며, 컴퓨터가 지원하면 MP4로도 저장합니다. 미리 보기에서 시작과 끝을 자르고 짧은 GIF를 내보낼 수 있습니다. 모든 작업은 이 컴퓨터에서 이루어지며 아무것도 업로드하지 않습니다.',
    alternativaNota: '원하면 시스템에 있는 기본 녹화 도구를 써도 됩니다:',
    editar: '자르기와 내보내기',
    inicio: '시작(초)',
    fin: '끝(초)',
    marcarInicio: '여기서 시작',
    marcarFin: '여기서 끝',
    rangoInvalido: '끝보다 앞선 시작을 고르세요. 둘 사이는 0.5초 이상이어야 합니다.',
    recortar: '자르기',
    recortarAyuda:
      '선택한 구간을 다시 녹화하고(그 길이만큼 걸립니다) 저장하지 않은 녹화를 대신합니다.',
    recortada: '완료: 녹화를 잘랐습니다.',
    cancelar: '취소',
    gif: 'GIF',
    gifFps: '초당 프레임',
    gifAncho: '너비',
    gifExportar: 'GIF 내보내기…',
    gifGuardado: 'GIF 저장 위치:',
    errorEdicion: '완료하지 못했습니다. 더 짧은 구간으로 해 보세요.',
    vistaFormatoNota: 'WebM은 브라우저와 VLC에서, MP4는 거의 모든 플레이어에서 열립니다.',
    estimacion: (ancho: number, alto: number, fps: number, tamano: string) =>
      `출력 ${ancho}×${alto}, ${fps} fps: 분당 약 ${tamano}.`,
    recortando: (pct: number) => `자르는 중… ${pct}%`,
    gifAyuda: (max: number) => `선택한 구간에서 최대 ${max}초, 소리 없이.`,
    gifProgreso: (n: number, total: number) => `프레임 ${n}/${total}…`,
    gifRecortado: (max: number) =>
      `구간이 ${max}초보다 깁니다. GIF에는 처음 ${max}초만 들어갑니다.`,
  },
  preferencias: {
    efectoCristal: '유리 효과',
    efectoCristalAyuda:
      '부드러운 그라데이션 배경과 살짝 반투명한 면을 사용하며, 글자가 선명하도록 흐림 효과는 쓰지 않습니다. 컴퓨터가 투명도를 줄이도록 요청하면 자동으로 꺼집니다.',
    traduccionParcial: '부분 번역',
    idiomas: {
      vi: 'Tiếng Việt',
      th: 'ไทย',
      sv: 'Svenska',
      cs: 'Čeština',
      ro: 'Română',
      el: 'Ελληνικά',
    },
    asistente: '시작 투어',
    asistenteAyuda: '주요 화면(서비스, 프로젝트, 데이터베이스, 도구, Doctor)의 투어를 다시 봅니다.',
    asistenteAbrir: '투어 보기',
    avanzadas: '고급 섹션 표시',
    avanzadasAyuda:
      '컨테이너처럼 자주 쓰지 않는 화면을 사이드바에 추가합니다. Ctrl+K로도 열 수 있습니다.',
    animacionInicio: '시작 애니메이션',
    animacionInicioAyuda:
      '앱을 열 때 로고를 빛나는 선으로 그립니다. 클릭하면 건너뜁니다. Windows에서 동작 줄이기를 요청한 경우에는 짧은 페이드만 표시됩니다.',
  },
  paleta: {
    irAServicio: (nombre) => `${nombre} 서비스로 이동`,
    irAProyecto: (nombre) => `${nombre} 프로젝트로 이동`,
    versionesDe: (nombre) => `${nombre} 버전`,
    asistente: '시작 투어 보기',
  },
  env: { bloques: { meilisearch: 'Meilisearch(키 포함)' } },
  estadosVacios: {
    basesSinMotor: {
      titulo: '아직 데이터베이스 엔진이 없습니다',
      texto:
        '서비스에서 MySQL, MariaDB, PostgreSQL 또는 MongoDB를 설치하면 프로젝트의 데이터베이스를 만들고 관리할 수 있습니다.',
      accion: '서비스로 이동',
      externos: (n: string) =>
        `이 컴퓨터에는 이미 다른 프로그램의 ${n}이(가) 있지만 WolfCore Dev는 외부 엔진을 관리하지 않습니다. 여기서 데이터베이스를 만들고 백업하고 복원하려면 서비스에서 자체 엔진을 설치하십시오.`,
    },
    serviciosVacio: {
      titulo: '설치된 서비스가 없습니다',
      texto:
        '서비스(Nginx, PHP, 데이터베이스 등)가 사이트를 실행하게 해 줍니다. Nginx와 PHP 또는 데이터베이스부터 시작하십시오.',
      accion: '서비스 설치',
    },
    registrosSinFuentes: {
      titulo: '아직 로그가 없습니다',
      texto:
        '서비스, 사이트 또는 프로세스가 첫 줄을 기록하는 즉시 로그가 나타납니다. 서비스를 켜고 다시 오십시오.',
      accion: '서비스로 이동',
    },
    registrosElegir: {
      titulo: '로그 선택',
      texto: '위의 선택기에서 소스를 선택하면 해당 내용을 실시간으로 따라갈 수 있습니다.',
      accion: '',
    },
    depuracionVacio: {
      titulo: '아직 도착한 덤프가 없습니다',
      texto:
        '사이트에서 dump(), dd() 또는 wd()가 실행되면 덤프가 즉시 여기에 표시됩니다. 사이트를 열고 해당 코드를 실행하십시오.',
      accion: '',
    },
    depuracionApagado: {
      titulo: '캡처가 꺼져 있습니다',
      texto:
        '캡처를 켜면 사이트의 dump() 및 dd() 호출이 브라우저를 거치지 않고 여기로 전달됩니다. 캡처를 켜고 사이트를 시작하십시오.',
      accion: '캡처 켜기',
    },
    depuracionElegir: {
      titulo: '덤프 선택',
      texto: '목록에서 덤프를 선택하면 내용, 파일, 원본 URL을 볼 수 있습니다.',
      accion: '',
    },
    erroresVacio: {
      titulo: '로그에 오류가 없습니다',
      texto:
        'PHP, Nginx, 프로젝트의 오류는 기록되는 즉시 그룹으로 묶여 여기에 표시됩니다. 목록이 비어 있으면 좋은 소식입니다.',
      accion: '',
    },
    erroresElegir: {
      titulo: '오류 선택',
      texto: '목록에서 오류를 선택하면 스택 트레이스를 보고 편집기에서 파일을 열 수 있습니다.',
      accion: '',
    },
    doctorSinRevision: {
      titulo: '아직 실행한 검사가 없습니다',
      texto:
        'Doctor는 포트, hosts, 인증서, 버전을 검사하고 문제를 해결하는 방법을 알려 줍니다. 첫 검사를 실행하십시오.',
      accion: '지금 검사',
    },
    doctorSinHallazgos: {
      titulo: '모두 정상입니다',
      texto:
        '마지막 검사에서 문제가 발견되지 않았습니다. 응답하지 않는 항목이 있으면 다시 검사하십시오.',
      accion: '다시 검사',
    },
    contenedoresVacio: {
      titulo: '컨테이너가 없습니다',
      texto:
        '이 컴퓨터의 Docker 또는 Podman 컨테이너가 여기에 표시됩니다. docker run 또는 docker compose로 만든 후 새로 고침을 누르십시오.',
      accion: '새로 고침',
    },
    avisos: {
      titulo: '알림이 없습니다',
      texto: '서비스 중단, 사용 중인 포트, 만료가 임박한 인증서 등이 여기에 표시됩니다.',
      accion: '',
    },
    instantaneas: {
      titulo: '아직 스냅샷이 없습니다',
      texto:
        '스냅샷은 이 데이터베이스의 상태를 저장하여 문제가 생겼을 때 되돌릴 수 있게 합니다. 위의 버튼으로 첫 스냅샷을 만드십시오.',
      accion: '',
    },
    basesSinBases: {
      titulo: '이 서버에는 자체 데이터베이스가 없습니다',
      texto: '프로젝트용 데이터베이스를 만들거나 기존 덤프를 가져오십시오.',
      accion: '데이터베이스 만들기',
    },
    iaNube: {
      titulo: '아직 AI 공급자가 없습니다',
      texto:
        '공급자(OpenAI, Anthropic, OpenRouter 등)를 추가하면 에이전트가 클라우드 모델을 사용할 수 있습니다. 키는 이 컴퓨터에 암호화되어 저장됩니다.',
      accion: '직접 공급자 추가',
    },
    iaSinModelos: {
      titulo: '아직 로컬 모델이 없습니다',
      texto: '아래 목록에서 모델을 다운로드하면 오프라인으로 사용할 수 있습니다.',
      accion: '',
    },
    versiones: {
      titulo: '표시할 버전이 없습니다',
      texto: '목록은 공식 카탈로그에서 다운로드됩니다. 연결을 확인하고 목록을 새로 고치십시오.',
      accion: '목록 새로 고침',
    },
    buscar: {
      titulo: '일치하는 항목이 없습니다',
      texto:
        '폴더에 검색과 일치하는 항목이 없습니다. 다른 단어를 시도하거나, "대/소문자 구분"의 선택을 해제하거나, 파일 필터를 확인하십시오.',
      accion: '',
    },
  },
  asistenteInicio: {
    animacionNota: '앱을 열 때 로고 애니메이션이 필요하지 않으시면 설정 › 모양에서 끄십시오.',
    titulo: '시작 투어',
    saltar: '건너뛰기',
    terminar: '시작하기',
    cerrar: '투어 닫기',
    reabrir: 'Esc를 누르면 나갑니다. 설정 › 모양에서 다시 볼 수 있습니다.',
    ir: (destino) => `${destino}(으)로 이동`,
    pasos: {
      bienvenida: {
        titulo: 'WolfCore Dev에 오신 것을 환영합니다',
        texto:
          '로컬 개발 환경을 하나의 창에 모았습니다. 서비스, HTTPS를 지원하는 .test 사이트, 데이터베이스, 메일, 도구를 다룰 수 있습니다. 이 투어는 1분 정도 걸리며 컴퓨터에는 아무것도 변경하지 않습니다.',
      },
      servicios: {
        titulo: '서비스',
        texto:
          '여기에서 스위치로 Nginx, PHP, 데이터베이스를 켭니다. 아직 설치되어 있지 않으면 버전 탭에서 체크섬을 검증하며 다운로드합니다.',
      },
      proyectos: {
        titulo: '프로젝트',
        texto:
          '새 프로젝트를 만들거나 폴더 또는 저장소를 가져옵니다. 각 사이트는 HTTPS를 지원하는 고유한 .test 주소를 받습니다.',
      },
      bases: {
        titulo: '데이터베이스',
        texto:
          '데이터베이스를 만들고, 덤프를 가져오고 내보내고, 앱을 벗어나지 않고 백업하고 복원합니다.',
      },
      herramientas: {
        titulo: '도구와 Ctrl+K',
        texto:
          '편집기, 검색, 비교, 비밀번호, 이미지 등을 섹션별로 모았습니다. 어느 화면에서든 Ctrl+K를 누르면 필요한 곳으로 바로 이동합니다.',
      },
      doctor: {
        titulo: 'Doctor',
        texto:
          '포트, hosts, 인증서, 버전을 검사하고 문제를 해결하는 방법을 제안합니다. 응답하지 않는 항목이 있을 때 여십시오.',
      },
      listo: {
        titulo: '준비 완료',
        texto:
          '서비스를 켜거나 첫 프로젝트를 만들어 시작하십시오. 이 투어는 설정 › 모양에서 다시 볼 수 있습니다.',
      },
    },
  },
  perfiles: {
    avisos: { instancia_no_incluida: p11cKo.ui.respaldo.instanciaNoIncluida },
    asistente: {
      versiones: { sustituida: (v) => `카탈로그에 더 이상 없으므로 대신 ${v}을(를) 설치합니다.` },
      resultado: { sustituida: (v) => `프로필의 버전 대신 ${v}을(를) 설치했습니다.` },
    },
    motivos: {
      version_sustituida:
        '해당 버전이 더 이상 카탈로그에 없어, 같은 마이너 버전(예: 8.3)의 최신 버전을 설치했습니다.',
    },
  },
  inspectorHttp: {
    intro:
      '이 컴퓨터의 주소로 웹훅과 테스트 요청을 받아 바로 확인합니다. 모든 내용은 메모리에만 보관되며, 내보내지 않는 한 디스크에 기록되지 않습니다.',
    control: '검사기 제어',
    escuchando: '이 컴퓨터에서만 수신 대기 중 (127.0.0.1)',
    detenido: '중지됨',
    puerto: '포트',
    puertoAuto: '자동',
    iniciar: '시작',
    detener: '중지',
    urlCubo: '보낼 주소',
    copiarUrl: '주소 복사',
    tunelActivo: '인터넷에 공개됨:',
    tunel: '터널로 공개',
    respuestaBoton: (codigo: number) => `응답: ${codigo}`,
    exportar: '내보내기',
    exportarJson: 'JSON',
    exportarHar: 'HAR (브라우저 개발자 도구)',
    exportado: '파일을 저장했습니다. 민감한 헤더는 숨겨집니다.',
    limpiar: '비우기',
    recuento: (n: number, tam: string) => `요청 ${n}개 · ${tam}`,
    tope: '최대 200개 요청 또는 20 MB까지 보관하며(오래된 것부터 삭제), 요청당 본문은 1 MB까지입니다. 도구나 앱을 닫으면 중지됩니다.',
    vacioTitulo: '아직 받은 요청이 없습니다',
    vacioTextoActivo: '위 주소로 요청을 보내면 여기에 바로 표시됩니다.',
    vacioTextoApagado: '로컬 주소에서 요청을 받으려면 “시작”을 누르십시오.',
    ejemplo: '터미널에서 시도해 보기',
    lista: '받은 요청',
    detalle: '요청 세부 정보',
    seleccione: '세부 정보를 보려면 요청을 선택하십시오.',
    desde: (ip: string, hora: string) => `${ip}에서 · ${hora}`,
    copiarCurl: 'cURL로 복사',
    curlCopiado: 'cURL을 복사했습니다. 민감한 값은 <secreto>로 표시됩니다.',
    curlConSecretos: '표시한 민감한 값을 포함해 cURL을 복사했습니다.',
    pestanas: {
      cuerpo: '본문',
      cabeceras: '헤더',
      consulta: '쿼리',
      firma: '서명',
      reenviar: '다시 보내기',
    },
    sinCuerpo: '이 요청에는 본문이 없습니다.',
    sinConsulta: '이 요청에는 쿼리 매개변수가 없습니다.',
    verComo: '보기 형식',
    vistas: { json: 'JSON', form: '양식', texto: '텍스트', hex: 'Hex' },
    tamanoCuerpo: (tam: string, tipo: string) => `${tam} · ${tipo}`,
    truncado: (tam: string) => `본문이 잘렸습니다. ${tam} 중 처음 1 MB를 저장했습니다.`,
    hexRecortado: (tam: string) => `처음 ${tam}을(를) 표시합니다.`,
    oculta: '민감한 정보라 숨김',
    mostrar: '표시',
    ocultar: '숨기기',
    firma: {
      esquema: '서명 공급자',
      github: 'GitHub',
      stripe: 'Stripe',
      generica: 'HMAC-SHA256',
      cabecera: '서명이 있는 헤더',
      secreto: '웹훅 시크릿',
      verificar: '확인',
      ayuda:
        'GitHub는 X-Hub-Signature-256에, Stripe는 Stripe-Signature에 서명합니다. 시크릿은 이 확인에만 사용되며 저장되거나 기록되지 않습니다.',
      ok: '유효한 서명입니다. 본문이 변경되지 않았으며 시크릿을 아는 쪽에서 보냈습니다.',
      noCoincide: '서명이 해당 시크릿과 일치하지 않습니다.',
      sinCabecera: (c: string) => `요청에 ${c} 헤더가 없습니다.`,
      truncado: '확인할 수 없습니다. 본문이 잘렸습니다.',
      formato: '서명 헤더가 예상한 형식이 아닙니다.',
      antigua: (s: number) =>
        `서명된 타임스탬프가 ${s}초 전 것입니다. Stripe는 300초보다 오래된 것을 거부합니다.`,
    },
    reenviarAyuda: '같은 메서드, 헤더, 본문으로 입력한 URL에 보냅니다(http 및 https만, 최대 10초).',
    incluirSensibles: (n: number) => `민감한 헤더 포함(${n})`,
    incluirSensiblesAviso:
      'Authorization, Cookie, 서명이 그대로 대상 URL로 전송됩니다. 본인의 URL인 경우에만 사용하세요.',
    cabeceraNoValida: (n: string) =>
      `잘못된 헤더: ${n}. 값에는 라틴 문자만 쓸 수 있습니다(“€”, “✓”, 이모지 불가).`,
    noReenviable: '이 요청은 다시 보낼 수 없습니다. 본문이 잘렸거나 바이너리입니다.',
    urlDestino: '대상 URL',
    urlDestinoEj: '예: http://localhost:8000/webhook',
    reenviar: '다시 보내기',
    respuestaTitulo: '발신자에게 보낼 응답',
    respuestaAyuda: '요청을 보낸 쪽이 받는 내용: 상태 코드, 헤더, 본문(최대 64 KB).',
    codigo: '상태 코드',
    cabeceras: '헤더',
    cuerpo: '본문',
    guardarRespuesta: '응답 저장',
    respuestaGuardada: '응답을 저장했습니다.',
    tuneles: {
      titulo: '웹훅 검사기',
      inactivo:
        '검사기가 수신 대기 중이 아닙니다. 도구 › HTTP 클라이언트 › 웹훅 검사기에서 시작한 후 “터널로 공개”를 다시 누르십시오.',
      texto: (p: number) =>
        `이 컴퓨터의 ${p} 포트에서 수신 대기 중입니다. 터널을 사용하면 공개 주소가 부여되어 GitHub, Stripe 등의 서비스에서 실제 웹훅을 받을 수 있습니다.`,
      puerto: '로컬 포트',
      publica: '공개 주소',
      proveedor: '공급자',
      abrir: '터널 열기',
      abriendo: '여는 중…',
      cerrar: '터널 닫기',
      volver: '검사기로 돌아가기',
      detener: '검사기 중지',
      nota: '검사기를 중지하거나 앱을 닫으면 터널이 닫힙니다.',
      confirmarTitulo: '검사기를 인터넷에 공개하시겠습니까?',
      confirmarTexto: (p: number) =>
        `주소를 아는 사람은 누구나 이 컴퓨터의 ${p} 포트로 요청을 보낼 수 있으며 설정된 응답을 받습니다. 컴퓨터의 다른 부분은 공개되지 않습니다.`,
    },
  },
  registroSql: {
    boton: '쿼리 로그',
    titulo: (nombre: string) => `쿼리 로그 · ${nombre}`,
    descripcion:
      '서버가 받는 모든 쿼리를 기록하여 애플리케이션이 하는 일을 실시간으로 확인할 수 있습니다. 서버 전체에 적용되는 변경이며 WolfCore Dev가 관리하는 서버에서만 사용할 수 있습니다.',
    cargando: '로그 상태를 읽는 중…',
    estadoTitulo: '로그 상태',
    estadoActivo: '모든 쿼리 기록 중',
    estadoApagado: '로그 꺼짐',
    apagaEn: (min: number) => `${min} min 후 자동으로 꺼집니다.`,
    fines: {
      usuario: '사용자가 껐습니다.',
      plazo: '시간이 다 되어 자동으로 꺼졌습니다.',
      tope: '크기 한도에 도달하여 자동으로 꺼졌습니다.',
      arranque: '자동으로 꺼졌습니다. 이전 세션부터 켜진 채로 남아 있었습니다.',
      cierre: '앱을 닫을 때 꺼졌습니다.',
    },
    noGestionada:
      '이 서버는 WolfCore Dev가 관리하지 않습니다. 로그를 켜면 다른 프로그램의 설정이 변경되므로 여기서는 제공하지 않습니다.',
    avisoSensible:
      '로그는 각 쿼리를 값(이메일, 해시된 비밀번호, 개인 정보)과 함께 저장하며 빠르게 커집니다. 필요한 동안에만 사용하십시오. 자동으로 꺼지고 크기 한도가 있으며 WolfCore Dev 로그 폴더에 저장됩니다.',
    avisoSinValores:
      '이 서버에는 실제 데이터가 있는 데이터베이스가 있습니다. 쿼리는 값 없이 표시됩니다. 로그는 자동으로 꺼지며 크기 한도가 있습니다.',
    minutos: '자동 끄기 시간 (min)',
    activar: '로그 켜기',
    desactivar: '로그 끄기',
    borrar: '로그 삭제',
    tamano: (actual: string, tope: string) => `파일: ${actual} / 최대 ${tope}`,
    confirmarTitulo: '서버 전체의 로그를 변경하시겠습니까?',
    confirmarBorrarTitulo: '로그 파일을 삭제하시겠습니까?',
    confirmarActivar: (nombre: string, min: number) =>
      `${nombre}에서 ${min} min 동안 모든 데이터베이스의 모든 쿼리를 기록한 후 자동으로 꺼집니다.`,
    confirmarDesactivar: (nombre: string) => `${nombre}에서 쿼리 기록을 중지합니다.`,
    confirmarBorrar: '기록된 쿼리가 담긴 파일이 삭제됩니다. 이 작업은 되돌릴 수 없습니다.',
    confirmarBorrarPg:
      'PostgreSQL에서는 쿼리가 서비스 자체 로그에 기록됩니다. 시작 메시지를 포함해 로그 전체가 비워집니다. 이 작업은 되돌릴 수 없습니다.',
    confirmarBoton: '예, 변경합니다',
    activado: '로그를 켰습니다.',
    desactivado: '로그를 껐습니다.',
    borrado: '로그 파일을 삭제했습니다.',
    filtroTexto: '텍스트로 필터',
    filtroBase: '데이터베이스',
    filtroTipo: '문 유형',
    umbral: '느림 기준 (ms)',
    pausar: '일시 중지',
    seguir: '계속',
    limpiarVista: '보기 지우기',
    sinDuracion:
      'MySQL과 MariaDB는 이 로그에 실행 시간을 기록하지 않습니다. 느린 쿼리는 “느린 쿼리”를 사용하십시오.',
    sinCoincidencias: '필터와 일치하는 쿼리가 없습니다',
    vacioTitulo: '아직 쿼리가 없습니다',
    vacioActivo: '애플리케이션을 사용하십시오. 몇 초 안에 쿼리가 여기에 표시됩니다.',
    vacioApagado: '쿼리를 실시간으로 보려면 로그를 켜십시오.',
    columnas: {
      hora: '시간',
      base: '데이터베이스',
      tipo: '유형',
      duracion: '실행 시간',
      sql: 'SQL',
    },
    tipos: {
      select: '읽기',
      insert: '삽입',
      update: '업데이트',
      delete: '삭제',
      ddl: '구조',
      transaccion: '트랜잭션',
      otra: '기타',
    },
    lenta: '느림',
    sqlOculto: 'SQL 숨김(값 없이는 표시할 수 없음)',
  },
  consultasLentas: {
    boton: '느린 쿼리',
    titulo: (motor) => `${motor}의 느린 쿼리`,
    descripcion: '선택한 시간보다 오래 걸린 쿼리를 느린 순서대로 보여 줍니다.',
    cargando: '느린 쿼리를 불러오는 중…',
    estadoTitulo: '로그 상태',
    estadoActivo: (s) => `로그 기록이 켜져 있습니다. ${s}초를 넘는 쿼리를 기록합니다.`,
    estadoApagado: '로그 기록이 꺼져 있습니다.',
    noGestionada:
      'WolfCore Dev가 관리하지 않는 서버입니다(예: 다른 프로그램이 시작한 서버). 여기서는 볼 수만 있고 변경할 수 없습니다.',
    umbral: '기록할 쿼리 시간(초)',
    activar: '로그 기록 켜기',
    aplicarUmbral: '시간 변경',
    desactivar: '로그 기록 끄기',
    actualizar: '로그 다시 읽기',
    confirmarTitulo: '느린 쿼리 로그 변경',
    confirmarActivar: (motor, s) =>
      `${motor} 서버 전체에서 로그 기록을 켜고(${s}초를 넘는 쿼리) 설정에 저장합니다. 서버의 모든 데이터베이스에 영향을 줍니다.`,
    confirmarDesactivar: (motor) =>
      `${motor} 서버 전체에서 로그 기록을 끄고 설정에 저장합니다. 이미 기록된 내용은 유지됩니다.`,
    confirmarBoton: '변경 확인',
    cancelar: '취소',
    activado: '느린 쿼리 로그 기록을 켰습니다',
    desactivado: '느린 쿼리 로그 기록을 껐습니다',
    privacidad:
      'SQL은 실제 고객 데이터가 들어 있을 수 있으므로 값을 "?"로 바꾸어 표시합니다. 이 내용은 이 컴퓨터 밖으로 나가지 않으며 애플리케이션 로그에도 기록되지 않습니다.',
    columnas: {
      duracion: '소요 시간',
      filas: '검사한 행',
      base: '데이터베이스',
      fecha: '날짜',
      sql: '쿼리',
      acciones: '작업',
    },
    sinBase: '연결되지 않음',
    verLiteral: '리터럴 표시',
    ocultarLiteral: '리터럴 숨기기',
    literalAviso: '값이 포함된 원본 SQL',
    sqlOculto: 'SQL 숨김',
    sqlOcultoAyuda:
      '실제 데이터를 위험에 빠뜨리지 않고는 이 쿼리를 표시할 수 없습니다. 이 서버에 실제 데이터가 있는 데이터베이스가 있거나 쿼리를 데이터베이스에 안전하게 연결할 수 없습니다.',
    copiar: '복사',
    copiado: '쿼리를 복사했습니다',
    truncado: (n) => `로그 끝부분(마지막 5 MB)에서 가장 느린 쿼리를 최대 ${n}개까지 표시합니다.`,
    vacioTitulo: '아직 기록된 느린 쿼리가 없습니다',
    vacioTextoApagado:
      '로그 기록을 켜고 사이트를 사용하면 선택한 시간보다 오래 걸린 쿼리가 여기에 표시됩니다.',
    vacioTextoActivo:
      '지금까지 선택한 시간을 넘은 쿼리가 없습니다. 사이트를 사용한 후 로그를 다시 읽으십시오.',
  },
  esquemaBd: {
    boton: '스키마 보기',
    titulo: (base) => `${base}의 스키마`,
    descripcion: '읽기 전용: 테이블, 열, 키, 관계를 보여 줍니다. 테이블의 데이터는 읽지 않습니다.',
    cargando: '스키마를 읽는 중…',
    error: '데이터베이스 스키마를 읽을 수 없습니다.',
    reintentar: '다시 시도',
    buscar: '테이블 검색',
    tablas: (n) => `테이블 ${n}개`,
    vista: '뷰',
    truncado: (n) => `목록을 테이블 ${n}개로 줄였습니다. 데이터베이스에는 더 있습니다.`,
    sinResultados: '검색과 일치하는 테이블이 없습니다.',
    elegir: '목록에서 테이블을 선택하면 열, 키, 관계를 볼 수 있습니다.',
    columnas: '열',
    indices: '인덱스',
    sinIndices: '이 테이블에는 인덱스가 없습니다.',
    relaciones: '관계',
    sinRelaciones: '이 테이블에는 다른 테이블과의 관계가 없습니다.',
    salientes: '참조함',
    entrantes: '참조됨',
    alBorrar: '삭제 시:',
    alActualizar: '업데이트 시:',
    irA: (tabla) => `${tabla} 테이블로 이동`,
    col: { nombre: '열', tipo: '유형', nulo: 'NULL 허용', defecto: '기본값', clave: '키' },
    si: '예',
    no: '아니요',
    pk: 'PK',
    unico: '고유',
    vacioTitulo: '이 데이터베이스에는 테이블이 없습니다',
    vacioTexto: '테이블을 만들면(예: 프로젝트 마이그레이션으로) 여기에 표시됩니다.',
    volverAlDiagrama: '다이어그램으로 돌아가기',
  },
  asistentes: {
    soloConfiguracion: '설정은 찾았지만 프로그램은 감지되지 않았습니다',
    conectadoPuente: 'wolf mcp 브리지로 연결됨: WolfCore Dev가 열려 있는 동안 작동합니다',
    motivoSinCli:
      'wolf 명령이 필요합니다. 설정(wolf 명령 섹션)에서 PATH에 추가한 뒤 다시 감지하십시오.',
    notaPuente:
      '«wolf mcp» 브리지로 연결됩니다. 파일에는 실행 명령만 들어가며 토큰은 절대 들어가지 않고, 프로그램을 따로 열어도 작동합니다. WolfCore Dev가 열려 있고 MCP 서버가 켜져 있어야 합니다.',
    pestana: '어시스턴트 연결',
    explicacion:
      '연결하면 고객님의 AI 어시스턴트(Claude, Codex 등)가 WolfCore Dev 서비스를 확인하고 관리할 수 있습니다. 중요한 작업은 항상 고객님의 확인을 요청합니다.',
    alcance:
      'WolfCore Dev는 각 프로그램의 설정에 자체 항목인 "wolfcore"만 추가하거나 제거하며, 먼저 날짜가 표시된 사본을 저장하고 토큰을 해당 파일에 절대 기록하지 않습니다.',
    notaVariable:
      '작동하려면 WolfCore Dev에서 어시스턴트를 실행해 주십시오(AI › 에이전트 › "프로젝트에서 열기").',
    recargar: '다시 감지',
    conectado: '연결됨: WolfCore Dev(AI › 에이전트)에서 실행해 주십시오',
    conectadoAppGrafica: '연결될 수 있도록 WolfCore Dev(AI › 에이전트)에서 실행해 주십시오',
    noSePudoLeer: '읽을 수 없음',
    instalado: '설치됨, 연결되지 않음',
    noInstalado: '설치되지 않음',
    noCompatible: '아직 지원되지 않음',
    motivoLocales:
      '토큰을 평문으로 저장해야 하므로 지원하지 않습니다. 안전한 연결 방식이 준비되면 지원할 예정입니다.',
    motivoAppGrafica:
      '그래픽 애플리케이션이며 AI › 에이전트에서 아직 토큰과 함께 실행할 수 없습니다. 가능해질 때까지 "연결"은 비활성화됩니다.',
    motivoIlegible: {
      invalido:
        '설정이 올바르지 않아 WolfCore Dev는 건드리지 않습니다. 수정하거나 복사본에서 복원해 주십시오.',
      demasiado_grande:
        '파일이 5 MB를 넘고 설정 파일로 보이지 않아 WolfCore Dev는 건드리지 않습니다.',
      sin_acceso: '파일을 열 수 없습니다(권한이 없거나 일반 파일이 아닙니다).',
    },
    conectar: '연결',
    quitar: '연결 해제',
    copiar: '설정 복사',
    carpeta: '설정 폴더 열기',
    archivo: '설정 파일',
    cambios: '파일에서 다음 내용이 바뀝니다.',
    omitidas: (n: number) => `… 변경 없는 ${n}줄 …`,
    titulo: (n: string) => `${n} 연결`,
    tituloQuitar: (n: string) => `${n} 연결 제거`,
    aceptarConectar: '연결',
    aceptarQuitar: '연결 제거',
    preparando: '미리 보기를 준비하고 있습니다…',
    archivoNuevo: '파일이 아직 없습니다. 새로 만들어집니다.',
    sinCambios: '바꿀 내용이 없습니다. 이미 이 상태입니다.',
    copiaPrevia: '기록하기 전에 날짜가 표시된 사본을 파일 옆에 저장합니다(최근 5개를 보관합니다).',
    comentarios:
      '주의: "wolfcore" 항목 안의 주석이 사라집니다. 파일의 나머지 부분은 바뀌지 않습니다.',
    finalesMezclados:
      '주의: 파일에 줄 바꿈 형식(CRLF와 LF)이 섞여 있으며, 파일 전체를 다시 쓰면 하나로 통일됩니다.',
    hConectado: (n: string) => `${n}을(를) 연결했습니다.`,
    hQuitado: (n: string) => `${n}의 연결을 제거했습니다.`,
    hSinCambios: '바뀐 내용이 없습니다.',
    hCopia: (n: string) => `사본을 저장했습니다: ${n}`,
    hTokenEscrito:
      '파일에 토큰이 평문으로 기록되어 있었습니다. 사본에서는 가려지고 파일에서는 삭제되었습니다.',
    hTokenSigue: (donde: string) =>
      `토큰이 파일의 다른 위치("${donde}")에 평문으로 남아 있으며 건드리지 않았습니다. 직접 삭제해 주십시오. 이전 복사본에는 가려진 상태(***)로 저장됩니다.`,
    hCopiada: '설정을 복사했습니다(토큰 제외).',
  },
  avisoPlegable: {
    verDetalles: '자세히 보기',
    ocultarDetalles: '자세히 숨기기',
    tunelesRapidos: '빠른 터널의 작동 방식',
    seguridadBuzones: '수신기 및 보안 관련 참고 사항',
    sinProveedores: '아직 원격 SMTP 공급자가 없습니다',
  },
  agentes: {
    conectado: '연결됨',
    desconectar: '연결 해제',
    notaMcpTitulo: '에이전트가 MCP에 인증하는 방법',
  },
  actualizaciones: {
    titulo: '업데이트',
    dialogoTitulo: 'WolfCore Dev의 새 버전이 있습니다',
    versiones: (actual: string, nueva: string) => `설치된 버전: ${actual}. 새 버전: ${nueva}.`,
    notas: '새로운 기능',
    smartscreen:
      'WolfCore Dev가 아직 코드 서명 인증서로 서명되지 않았기 때문에 Windows가 SmartScreen 경고를 표시할 수 있습니다. 내려받은 파일은 설치 전에 체크섬(sha512)으로 검증됩니다.',
    respaldoSinBases:
      '설치하기 전에 설정 백업이 저장됩니다. 데이터베이스와 비밀번호는 포함되지 않으므로 필요하면 데이터베이스 백업을 따로 만드십시오. 확인 없이는 아무것도 설치되지 않습니다.',
    masTarde: '나중에',
    omitir: '이 버전 건너뛰기',
    actualizarAhora: '지금 업데이트',
    instalar: '설치 후 다시 시작',
    descargando: (porcentaje: number) => `내려받는 중… ${porcentaje}%`,
    lista:
      '업데이트가 다운로드되고 확인되었습니다. 설치하면 WolfCore Dev가 닫히고 마법사 없이 설치된 뒤(Windows가 관리자 권한을 요청할 수 있습니다) 자동으로 다시 열립니다.',
    ajustes: {
      sinClave:
        '업데이트가 꺼져 있습니다. 이 버전에는 배포 키가 설정되어 있지 않아 새 버전이 진짜인지 확인할 수 없습니다. GitHub에 게시된 버전을 확인하여 직접 설치할 수 있습니다.',
      abrirPagina: '버전 페이지 열기',
      reportar: '문제 신고 또는 기능 요청',
      descripcion:
        'WolfCore Dev는 GitHub에 공식 게시된 버전 중에서만 새 버전을 찾으며, 확인 없이는 설치하지 않습니다.',
      buscarAlAbrir: '시작할 때 업데이트 확인',
      buscarAhora: '지금 확인',
      alDia: 'WolfCore Dev가 최신 상태입니다.',
      ultima: (fecha: string) => `마지막 확인: ${fecha}`,
      nunca: '아직 확인하지 않았습니다.',
      omitida: (version: string) => `건너뛴 버전: ${version}`,
      volverAvisar: '다시 알림',
    },
  },
  diagramaBd: {
    boton: '다이어그램 보기',
    titulo: (base: string) => `${base} 다이어그램`,
    descripcion:
      '읽기 전용: 테이블, 키, 관계를 확대/축소와 끌기가 가능한 그림으로 표시합니다. 테이블의 데이터는 읽지 않습니다.',
    ayuda:
      '배경을 끌어 이동하고 마우스 휠로 확대하거나 축소하십시오. 테이블을 클릭하면 해당 관계가 강조됩니다.',
    calculando: '다이어그램을 계산하는 중…',
    error: '데이터베이스 다이어그램을 그릴 수 없습니다.',
    recortado: (mostradas: number, total: number) =>
      `테이블 ${total}개 중 ${mostradas}개를 표시합니다(선택한 테이블과 가까운 순). 다른 테이블을 선택하면 해당 테이블과 관계를 볼 수 있습니다.`,
    fueraDeVista: (n: number) => `화면 밖 테이블과의 관계: ${n}`,
    enfocar: '중심 테이블',
    buscar: '테이블 검색…',
    acercar: '확대',
    alejar: '축소',
    ajustar: '창에 맞춤',
    lienzo: '데이터베이스 테이블과 관계 다이어그램',
    tabla: (nombre: string, columnas: number) => `테이블 ${nombre}(열 ${columnas}개)`,
    otrasColumnas: (n: number) => `기타 열: ${n}`,
    fk: 'FK',
    leyenda:
      'PK: 기본 키. FK: 외래 키. 각 선은 필드와 그 필드가 가리키는 필드를 연결합니다. 1:N은 대상 테이블의 한 행에 관련된 행이 여러 개일 수 있다는 뜻이고, 1:1은 하나뿐이라는 뜻입니다.',
    esquema: '스키마',
    todosEsquemas: '모든 스키마',
    exportarSvg: 'SVG로 내보내기',
    exportarPng: 'PNG로 내보내기',
    exportado: '다이어그램을 저장했습니다.',
    errorExportar: '다이어그램을 내보낼 수 없습니다.',
    topeAlcanzado: (n: number) =>
      `읽을 수 있는 테이블 한도(${n}개)에 도달했습니다. 데이터베이스에 더 많은 테이블이 있지만 다이어그램에는 표시되지 않습니다.`,
  },
  /** Respaldo cifrado en una carpeta sincronizada (F9). */
  lobo: {
    abrirEnChat: '채팅에서 열기',
    abrirEnChatAyuda:
      'Zen-Pas는 WolfCore Dev에 관한 질문에만 답합니다. 이 질문은 프로그램과 프로젝트를 볼 수 없는 채팅에서 할 수 있습니다.',
    fijas: {
      saludo:
        '안녕하세요! 저는 WolfCore Dev 도우미 Zen-Pas입니다. 앱 사용법, 오류나 경고의 의미를 설명하고 개선 사항을 제안해 드릴 수 있습니다. 무엇을 도와드릴까요?',
      gracias: '별말씀을요! WolfCore Dev에 대해 더 필요하신 것이 있으면 언제든지 말씀해 주십시오.',
      despedida: '또 뵙겠습니다! 필요하실 때 늑대 아이콘으로 불러 주십시오.',
      ayuda:
        '저는 WolfCore Dev의 도우미 Zen-Pas입니다. 앱, 프로그래밍, 그 밖의 어떤 질문이든 편하게 이야기해 주세요. 저는 도구가 없어서 직접 무언가를 바꾸거나 실행하지 않고, 방법만 설명해 드립니다.',
      sinModelo:
        '답변하려면 AI 모델이 필요한데 지금은 사용할 수 있는 모델이 없습니다. 방법 1(로컬, 비공개): 서비스에서 Ollama를 켜고 AI › 로컬 모델에서 모델(예: llama3.2)을 설치하십시오. 방법 2: 아래 선택 상자에서 클라우드 공급자를 선택하십시오.',
    },
    titulo: 'Zen-Pas 어시스턴트',
    abrir: '어시스턴트 Zen-Pas 열기',
    cerrar: 'Zen-Pas 닫기',
    ayudaMover: '끌어서 옮기거나 화살표 키로 이동하세요. Esc로 패널을 닫습니다',
    soloLectura:
      '읽기 전용: Zen-Pas는 설명서와 앱 상태를 참고할 뿐 아무것도 변경하거나 실행하지 않습니다.',
    conversacion: 'Zen-Pas와의 대화',
    vacio: 'WolfCore Dev 사용법, 오류의 의미, 프로그래밍 질문 등 무엇이든 물어보세요.',
    rechazo: 'WolfCore Dev에 관한 것만 도와드릴 수 있습니다. 앱에 관해 질문해 보세요.',
    irA: (pantalla: string) => `${pantalla}(으)로 이동`,
    fuentes: '설명서 출처',
    viaLocal: (modelo: string) => `${modelo}이(가) 이 컴퓨터에서 답했습니다`,
    viaNube: (nombre: string) => `${nombre}이(가) 답했습니다(질문이 컴퓨터 밖으로 전송되었습니다)`,
    nuevaConversacion: '새 대화',
    ocultar: {
      boton: '도우미 숨기기',
      ayuda: 'Zen-Pas를 숨깁니다. «Zen-Pas에게 도움 요청»을 누르거나 설정에서 다시 나타납니다.',
      mostrar: 'Zen-Pas 도우미 표시',
      descripcion:
        '앱과 오류를 설명하는 떠다니는 늑대입니다. 보고 싶지 않으면 숨길 수 있으며, Zen-Pas에게 도움을 요청하거나 여기서 켜면 다시 나타납니다.',
    },
    pensando: '생각 중…',
    dondeSeProcesa: '처리되는 위치',
    local: '이 컴퓨터(Ollama)',
    saleDelEquipo: '컴퓨터 밖으로 전송됨',
    sinModeloLocal:
      'Ollama에 설치된 모델이 없습니다. AI › 로컬 모델에서 설치하거나 클라우드 제공업체를 선택하세요.',
    avisoNube: (nombre: string) =>
      `질문, 설명서의 일부 발췌, 이름이 없는 상태 요약이 이 컴퓨터에서 ${nombre}(으)로 전송됩니다. Zen-Pas는 키나 .env 파일을 절대 보내지 않습니다.`,
    aceptoNube: '내 질문이 이 컴퓨터 밖으로 전송됨을 이해합니다',
    pregunta: '질문',
    ejemplo: '예: 데이터베이스는 어떻게 만드나요?',
    cancelar: '취소',
    preguntar: '질문하기',
    enmascarado: '비밀 정보처럼 보여 답변의 일부를 숨겼습니다.',
  },
  copias: {
    titulo: '백업',
    integra:
      '백업 무결함: 모든 파일이 SHA-256 지문과 일치합니다. 암호화되지 않아 출처는 확인할 수 없습니다.',
    sinCifrarTitulo: '암호화되지 않은 백업',
    sinCifrarTexto:
      '암호화되지 않음: 출처를 확인할 수 없습니다. 저장 위치에 쓸 수 있는 누구나 둘 수 있었습니다. 내 백업이 확실할 때만 여세요.',
    sinCifrarAbrir: '그래도 열기',
    soloNube: (n: number) =>
      n === 1
        ? '클라우드에만 있는 파일 1개는 백업되지 않았습니다(OneDrive에 있지만 내려받지 않음).'
        : `클라우드에만 있는 파일 ${n}개는 백업되지 않았습니다(OneDrive에 있지만 내려받지 않음).`,
    configuracion: '설정',
    descripcion:
      '프로젝트, WolfCore Dev 데이터베이스, 설정을 동기화 폴더(OneDrive, Google Drive, Dropbox)나 S3 호환 저장소에 백업합니다. .env, 키, node_modules는 절대 포함하지 않습니다.',
    sinConfigurar:
      '아직 백업이 설정되지 않았습니다. 저장 위치, 포함할 항목, 실행 시점을 선택하세요.',
    configurar: '백업 설정',
    estados: {
      ok: '최신',
      error: '마지막 백업 실패',
      sin: '설정 안 됨',
      curso: '백업 중…',
      nunca: '아직 백업 없음',
    },
    estado: '상태',
    ultima: '마지막 백업',
    proxima: '다음 백업',
    nunca: '아직 없음',
    soloManual: '직접 요청할 때만',
    correcta: '성공',
    fallida: (motivo: string) => `실패: ${motivo}`,
    hacerAhora: '지금 백업',
    copiando: '백업을 만드는 중…',
    hecha: (n: number) => `백업을 저장했습니다. ${n}개를 보관합니다.`,
    omitidos: (n: number) => `${n}개 항목이 빠졌습니다(예: 서비스가 중지된 데이터베이스).`,
    destino: '저장 위치',
    incluir: '포함할 항목',
    cuando: '시점',
    cifrado: '암호화',
    cambiar: '변경',
    probar: '연결 테스트',
    probarOk: '연결 정상: 저장 위치에 쓸 수 있습니다.',
    servicios: {
      onedrive: 'OneDrive',
      'google-drive': 'Google Drive',
      mega: 'MEGA',
      pcloud: 'pCloud',
      box: 'Box',
      dropbox: 'Dropbox',
      otra: '다른 폴더',
      s3: 'S3 호환',
    },
    opciones: {
      proyectos: '프로젝트',
      git: '각 프로젝트의 .git 폴더',
      bases: 'WolfCore Dev 데이터베이스',
      config: 'WolfCore Dev 설정',
    },
    ayudas: {
      proyectos: 'node_modules와 vendor 제외. .env나 키 파일은 절대 포함하지 않습니다.',
      git: '각 프로젝트의 Git 기록(공간을 더 차지합니다).',
      bases:
        '실행 중인 WolfCore Dev 인스턴스의 덤프. 다른 프로그램의 MySQL이나 PostgreSQL은 절대 건드리지 않습니다.',
      config: '사이트, 버전, 설정(키와 비밀 정보 제외).',
    },
    nadaIncluido: '선택한 항목 없음',
    frecuencias: { manual: '수동', diaria: '매일', semanal: '매주' },
    frecuencia: '빈도',
    hora: '시각',
    dia: '요일',
    dias: ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'],
    conservar: '보관할 백업 수',
    conservarAyuda: '이 컴퓨터의 가장 오래된 백업부터 자동으로 삭제됩니다(1~100).',
    resumenCuando: (frecuencia: string, hora: string, conservar: number) =>
      `${frecuencia} ${hora} · ${conservar}개 보관`,
    resumenManual: (conservar: number) => `수동 · ${conservar}개 보관`,
    programaAyuda:
      '백업은 WolfCore Dev가 열려 있을 때 실행됩니다. 그 시각에 닫혀 있었다면 열 때 실행됩니다.',
    cifrar: '비밀번호로 암호화',
    cifrarAyuda:
      '비밀번호에서 만든 키로 AES-256-GCM 암호화합니다. 비밀번호가 없으면 복원할 수 없으니 안전한 곳에 보관하세요.',
    sinCifrar: '암호화 안 함',
    cifradaRecordada: '암호화됨 · 이 컴퓨터에 비밀번호 저장',
    cifradaSinRecordar: '암호화됨 · 백업할 때마다 비밀번호 입력',
    contrasena: '비밀번호',
    contrasenaRepetir: '비밀번호 다시 입력',
    recordar: '이 컴퓨터에 저장(시스템이 암호화)',
    recordarAyuda: '예약 백업은 저장된 비밀번호가 있어야만 실행됩니다.',
    contrasenaGuardada: '비밀번호 저장됨 ✓',
    olvidar: '삭제',
    problemaCorta: (n: number) => `비밀번호는 ${n}자 이상이어야 합니다.`,
    problemaDistinta: '두 비밀번호가 일치하지 않습니다.',
    pedirTitulo: '백업 비밀번호',
    pedirTexto: '백업을 암호화하는 비밀번호를 입력하세요. 이번에만 사용됩니다.',
    continuar: '계속',
    lista: '저장된 백업',
    listaVacia: '이 저장 위치에는 아직 백업이 없습니다.',
    actualizar: '새로 고침',
    alcances: { completa: '전체', proyecto: '프로젝트', base: '데이터베이스' },
    cifradaEtiqueta: '암호화됨',
    deOtroEquipo: '다른 컴퓨터',
    restaurar: '복원…',
    asistente: {
      titulo: '백업 설정',
      pasos: ['저장 위치', '포함할 항목', '시점과 암호화'],
      atras: '뒤로',
      siguiente: '다음',
      guardar: '저장',
      destinoAyuda:
        'WolfCore Dev는 백업마다 파일 하나를 저장 위치에 씁니다. 동기화 폴더에서는 클라우드 앱이 업로드합니다.',
      detectadas: '이 컴퓨터의 동기화 폴더',
      otraCarpeta: '다른 폴더…',
      carpetaElegida: '선택한 폴더',
      s3: 'S3 호환 저장소',
      s3Ayuda: 'AWS S3, Cloudflare R2, Backblaze B2, Wasabi, MinIO… HTTPS만 지원.',
      endpoint: '엔드포인트',
      region: '리전',
      bucket: '버킷',
      prefijo: '접두사(선택)',
      estiloRuta: '경로 방식 주소',
      estiloRutaAyuda:
        'MinIO와 대부분의 호환 서비스에서는 켜 두세요. 공급자가 bucket.domain을 요구하면 끄세요.',
      clave: '액세스 키',
      secreta: '비밀 키',
      guardada: '저장됨 ✓',
      clavesAyuda: '시스템이 암호화해 저장하며 다시 표시되지 않습니다.',
      ...r21Ko.nube.asistente,
      elegirDestino: '계속하려면 저장 위치를 선택하세요.',
      faltanClaves: '액세스 키와 비밀 키를 입력하세요.',
      incluirAyuda: '절대 포함되지 않는 항목: .env, 개인 키, 도구 자격 증명, node_modules, vendor.',
      guardado: '백업을 설정했습니다.',
    },
    restaurarTitulo: (fecha: string) => `${fecha} 백업 복원`,
    abrir: '백업 열기',
    abriendo: '백업을 내려받아 확인하는 중…',
    contrasenaCopia: '이 백업은 암호화되어 있습니다. 비밀번호를 입력하세요.',
    verificada: '백업 확인됨: 모든 파일이 SHA-256 지문과 일치합니다.',
    proyectos: '프로젝트',
    archivos: (n: number, tamano: string) => `파일 ${n}개 · ${tamano}`,
    bases: '데이터베이스',
    baseReemplaza: '이미 있음: 교체됩니다(먼저 스냅숏을 저장).',
    baseNueva: 'WolfCore Dev 인스턴스에 새로 만듭니다.',
    baseApagada: '복원하려면 WolfCore Dev 인스턴스를 시작하세요.',
    config: 'WolfCore Dev 설정',
    configAyuda:
      '.wolfperfil 프로필로 저장됩니다. 적용 전에 바뀌는 내용을 보려면 프로필에서 가져오세요.',
    carpeta: '복원할 폴더',
    elegirCarpeta: '폴더 선택…',
    sinCarpeta: '선택한 폴더 없음',
    carpetaAyuda: '각 프로젝트는 새 하위 폴더에 들어갑니다. 아무것도 덮어쓰지 않습니다.',
    nadaElegido: '복원할 항목을 선택하세요.',
    confirmarTitulo: '지금 복원할까요?',
    confirmarProyectos: (n: number) => `프로젝트 ${n}개를 새 폴더에 복원합니다.`,
    confirmarBases: (n: number) =>
      `데이터베이스 ${n}개를 WolfCore Dev 인스턴스에 복원합니다. 이미 있는 것은 먼저 스냅숏을 저장합니다.`,
    confirmarConfig: '설정은 나중에 가져올 프로필로 저장됩니다.',
    confirmar: '복원',
    restaurado: '복원을 마쳤습니다.',
    restauradoProyecto: (nombre: string, carpeta: string) => `${nombre} → ${carpeta}`,
    restauradoBase: (base: string) => `데이터베이스 ${base}를 복원했습니다.`,
    restauradoConfig: (archivo: string) => `설정 프로필: ${archivo}`,
    inicio: {
      ok: (hace: string) => `백업: 마지막 ${hace}`,
      error: (hace: string) => `백업: 마지막 백업 실패(${hace})`,
      nunca: '백업: 아직 없음',
      curso: '백업: 백업하는 중…',
      sin: '백업이 설정되지 않음',
    },
    menuProyecto: '지금 클라우드에 백업',
    menuSinConfigurar: '먼저 설정에서 백업을 설정하세요.',
    menuHecha: (nombre: string) => `${nombre} 백업을 클라우드에 저장했습니다.`,
    respaldarNube: '클라우드에도 저장',
    respaldarNubeAyuda: (destino: string) => `이 데이터베이스의 백업을 다음에도 저장: ${destino}`,
    respaldarNubeHecha: '클라우드 백업을 저장했습니다.',
    respaldarNubeFallo: '로컬 백업은 완료했지만 클라우드 백업은 실패했습니다.',
  },
  respaldoNube: {
    titulo: '클라우드 암호화 백업',
    descripcion:
      'WolfCore Dev는 Google Drive, OneDrive 또는 Dropbox가 동기화하는 폴더에 암호화된 파일을 저장합니다. 어떤 클라우드에도 로그인하지 않으며 암호 문구를 저장하지 않습니다. 암호 문구가 없으면 아무도 백업을 열 수 없습니다.',
    aviso: '암호 문구는 안전한 곳에 보관하십시오. 분실하면 백업을 복구할 수 없습니다.',
    carpeta: '동기화 폴더',
    sinCarpeta: '아직 폴더를 선택하지 않았습니다.',
    elegir: '폴더 선택…',
    sugeridas: '감지된 폴더',
    copias: '보관할 복사본 수',
    incluirBases: '데이터베이스 포함',
    incluirCa: 'CA 및 인증서 포함',
    frase: '암호화 암호 문구',
    fraseRepetida: '암호 문구를 다시 입력하십시오',
    problemas: {
      frase_corta: (min: number) => `암호 문구는 ${min}자 이상이어야 합니다.`,
      distinta: '두 암호 문구가 일치하지 않습니다.',
    },
    respaldar: '지금 백업',
    hecho: (copias: number) => `백업을 저장하고 확인했습니다. 폴더의 복사본 수: ${copias}.`,
    listaTitulo: '폴더의 백업',
    vacia: '이 폴더에는 백업이 없습니다.',
    verificar: '확인',
    restaurar: '복원…',
    verificado: '이 암호 문구로 백업을 열 수 있으며 손상되지 않았습니다.',
    pideFrase: '확인하거나 복원하려면 암호 문구를 입력하십시오.',
  },
  nav: {
    ayuda: '도움말',
    confianza: '인증서',
  },
  barra: {
    contraerBuscador: '검색을 돋보기로 줄이기',
    expandirBuscador: '검색창 전체 보기',
    plegarMenu: '메뉴 접기',
    desplegarMenu: '메뉴 펼치기',
    memoriaAyuda: '범위를 선택하세요: 가벼움, 보통 또는 깊음',
    discoEtiqueta: '디스크 공간 확보',
    discoAyuda: '삭제할 수 있는 임시 파일과 캐시를 찾아, 삭제하기 전에 목록을 보여 드립니다',
    atras: '뒤로 (Alt+←)',
    adelante: '앞으로 (Alt+→)',
    volverA: (pantalla: string) => `${pantalla}(으)로 돌아가기`,
  },
  ayuda: {
    descripcion:
      'WolfCore Dev 설명서이며 검색할 수 있습니다. 어느 화면에서든 F1 키를 누르면 해당 장이 열립니다.',
    buscar: '설명서에서 검색… (예: “포트 변경”, “데이터베이스 만들기”)',
    capitulos: '장',
    resultados: (n: number) => `결과 ${n}개`,
    sinResultados: (q: string) =>
      `설명서에서 “${q}”을(를) 찾지 못했습니다. 다른 단어로 검색하시거나 Zen-Pas에게 물어보십시오.`,
    preguntarLobo: 'Zen-Pas에게 물어보기',
    soloEspanol: '설명서는 현재 스페인어로만 제공됩니다.',
    exportar: {
      boton: '내보내기',
      capituloPdf: '이 장을 PDF로',
      capituloWord: '이 장을 Word(.docx)로',
      completoPdf: '전체 설명서를 PDF로',
      completoWord: '전체 설명서를 Word(.docx)로',
      preparando: '문서를 준비하는 중…',
      hecho: '문서를 저장했습니다',
    },
    masEnManual: '설명서에서 더 보기 →',
    capituloNoExiste: '해당 장이 없습니다. 목록에서 선택해 주세요.',
    grupoManual: '설명서',
  },
  depuracion: {
    elegirPhp: (dominio: string) => `${dominio}의 PHP 선택 →`,
  },
  selectorModelo: {
    vision: '비전',
    grupoCombos: '콤보(대체 제공업체 포함 여러 제공업체)',
    comboEtiqueta: '콤보',
    etiqueta: '모델',
    automatico: '자동(사용 가능한 첫 로컬 모델)',
    grupoLocal: '이 컴퓨터',
    grupoNube: '클라우드(질문이 컴퓨터 밖으로 나갑니다)',
    nubeEtiqueta: '클라우드',
    local: '로컬',
    nube: '클라우드',
    usando: '사용 중: {modelo}({donde})',
    ollamaApagado: 'Ollama가 실행 중이 아닙니다.',
    encender: '켜시겠습니까? (AI › 로컬)',
    sinModelos: '설치된 로컬 모델이 없습니다.',
    instalar: '설치하시겠습니까? (AI › 로컬)',
    buscar: '다시 찾기',
  },
  acercaDe: {
    queEs:
      'WolfCore Dev는 Windows의 로컬 개발 환경을 관리합니다. 서비스, HTTPS가 적용된 .test 사이트, 데이터베이스, 터널, 도구, AI를 하나의 앱에서 다룹니다.',
    licenciaPrograma: 'WolfCore Dev는 MIT 라이선스로 배포됩니다.',
    notasTitulo: (v: string) => `버전 ${v}의 새로운 기능`,
    sinNotas: '이 버전에는 노트가 없습니다.',
    anteriores: '이전 버전',
    creditosTitulo: '크레딧 및 타사 라이선스',
    creditosTexto:
      'WolfCore Dev는 자유 소프트웨어를 기반으로 합니다. 이 목록은 앱에 포함된 프로덕션 의존성과 각각의 라이선스로 생성됩니다.',
    verLicencias: (n: number) => `의존성 ${n}개 모두 보기`,
    ocultarLicencias: '목록 숨기기',
    buscarLicencia: '의존성 검색…',
    sinCoincidencias: '일치하는 항목이 없습니다.',
    abrirManual: '매뉴얼 열기',
    abrirRepositorio: '저장소 및 릴리스',
  },
  plantillas: {
    renombrar: {
      titulo: '템플릿 이름 바꾸기',
      hecha: (nombre: string) => `템플릿 이름을 “${nombre}”(으)로 바꿨습니다.`,
      error: '템플릿 이름을 바꾸지 못했습니다',
    },
    carpeta: {
      titulo: '폴더로 만든 템플릿',
      intro:
        '프로젝트 폴더를 선택하세요. 새 프로젝트를 시작할 템플릿으로 파일 사본이 저장됩니다. .env, vendor, node_modules, .git, 키, 비밀이 들어 있을 법한 파일은 절대 포함되지 않습니다.',
      elegir: '폴더 선택',
      cambiar: '폴더 변경',
      sinElegir: '아직 폴더를 선택하지 않았습니다.',
    },
    lista: {
      desdeCarpeta: '폴더에서 만들기',
      editarEtiqueta: (nombre: string) => `템플릿 ${nombre} 이름 바꾸기`,
    },
  },
  capacidadesModelo: {
    aria: '모델 기능',
    detalle: 'Ollama 기준 계열, 크기, 양자화, 컨텍스트',
    segunOllama: 'Ollama 기준입니다.',
    estimada: '모델 이름으로 추정했습니다(Ollama에서 확인되지 않음).',
    contexto: (n: string) => `컨텍스트 ${n}`,
    ayuda: (nombre: string, descripcion: string, origen: string) =>
      `${nombre}: ${descripcion}. ${origen}`,
    nombres: {
      vision: '비전',
      audio: '오디오',
      herramientas: '도구',
      codigo: '코드',
      razonamiento: '추론',
      embeddings: '임베딩',
      contextoLargo: '긴 컨텍스트',
    },
    descripciones: {
      vision: '이미지를 이해합니다',
      audio: '오디오를 이해합니다',
      herramientas: '앱의 도구(함수)를 호출할 수 있습니다',
      codigo: '프로그래밍과 코드 완성용입니다',
      razonamiento: '답하기 전에 단계별로 추론합니다',
      embeddings: '검색용으로 텍스트를 벡터로 바꿉니다(대화용 아님)',
      contextoLargo: '긴 텍스트를 한 번에 처리합니다',
    },
  },
  graficoUso: {
    titulo: (tokens: boolean) => (tokens ? '일별·제공자별 토큰' : '일별·제공자별 예상 비용'),
    metrica: '표시',
    tokens: '토큰',
    coste: '비용',
    unidadTokens: '토큰',
    dias90: '90일',
    totalPeriodo: (tokens: string, coste: string) => `기간 합계: ${tokens} · 예상 ${coste}`,
    otros: '기타',
    sinUso: '이날은 요청이 없습니다',
    solicitudes: (n: number) => `요청 ${n}건`,
    vacioTitulo: '이 기간에는 사용 기록이 없습니다',
    cargando: '사용 기록을 불러오는 중…',
  },
  panelDisco: {
    limpiezaCompleta: '추가 정리 옵션',
    buscando: '정리할 수 있는 항목을 찾는 중…',
    nada: '지금은 안전하게 정리할 항목이 없습니다.',
    recientes: '24시간이 지나지 않은 임시 파일과 사용 중인 항목은 건드리지 않습니다.',
    limpiarX: (x: string) => `${x} 정리`,
    todoEnUso:
      '확보된 공간이 없습니다. 파일이 사용 중입니다. 해당 프로그램을 닫고 다시 시도하세요.',
    soloPapelera: '모두 휴지통으로 이동했습니다. 비우면 공간이 확보됩니다.',
    ahoraLibres: (x: string) => `이제 ${x}가 비어 있습니다.`,
    usados: (u: string, t: string) => `${t} 중 ${u} 사용`,
  },
  nuevoProyecto: {
    campos: {
      nombreNormalizado: (nombre: string): string =>
        `“${nombre}”(으)로 만들어집니다(악센트 제거, 소문자, 하이픈 사용).`,
      irAVersiones: '버전으로 이동',
    },
    terminal: {
      abrir: '완료되면 폴더에서 터미널 열기',
      cual: '터미널',
    },
    faltaRuntime: (n: string) =>
      `${n}이(가) 없습니다. 프로젝트를 만들기 전에 서비스에서 설치하세요.`,
    categorias: {
      frontend: '프런트엔드',
      backend: '백엔드',
      estatico: '정적',
    },
    tipos: {
      php: { nombre: 'PHP 페이지', descripcion: '바로 쓸 수 있는 index.php, 다운로드 없음.' },
      node: { nombre: '최소 Node.js', descripcion: '내려받을 패키지가 없는 server.js입니다.' },
      rails: {
        nombre: 'Ruby on Rails',
        descripcion: 'Ruby · rails new',
      },
      dotnet: {
        nombre: '.NET',
        descripcion: '.NET · dotnet new web',
      },
      go: {
        nombre: 'Go',
        descripcion: 'Go · net/http',
      },
      rust: {
        nombre: 'Rust',
        descripcion: 'Rust · Axum 0.8',
      },
      flask: {
        nombre: 'Flask',
        descripcion: 'Python · pip install flask',
      },
      django: {
        nombre: 'Django',
        descripcion: 'Python · django-admin startproject',
      },
      nest: {
        nombre: 'NestJS',
        descripcion: 'Node · nest new',
      },
      express: {
        nombre: 'Express',
        descripcion: 'Node · Express 5',
      },
      nuxt: {
        nombre: 'Nuxt',
        descripcion: 'Node · nuxi init',
      },
      next: {
        nombre: 'Next.js',
        descripcion: 'Node · Next.js 16',
      },
      astro: {
        nombre: 'Astro',
        descripcion: 'Node · create-astro',
      },
      angular: {
        nombre: 'Angular',
        descripcion: 'Node · ng new',
      },
      svelte: {
        nombre: 'Svelte',
        descripcion: 'Node · sv create',
      },
      vue: {
        nombre: 'Vue',
        descripcion: 'Node · create-vue',
      },
      react: {
        nombre: 'React',
        descripcion: 'Node · create-vite',
      },
    },
  },
  chat: {
    pestana: '채팅',
    lista: '대화',
    nueva: '새 대화',
    listaVacia: '아직 대화가 없습니다. 첫 메시지를 입력하십시오.',
    sinTitulo: '제목 없는 대화',
    renombrar: '이름 바꾸기',
    renombrarTitulo: '대화 이름',
    borrar: '삭제',
    borrarTitulo: '이 대화를 삭제하시겠습니까?',
    borrarTexto: '이 컴퓨터에서 «{titulo}»을(를) 삭제합니다. 되돌릴 수 없습니다.',
    borrarTodo: '모두 삭제',
    borrarTodoTitulo: '채팅 기록을 모두 삭제하시겠습니까?',
    borrarTodoTexto: '이 컴퓨터에서 모든 대화를 삭제합니다. 되돌릴 수 없습니다.',
    cancelar: '취소',
    cerrar: '닫기',
    exportar: '.md로 내보내기',
    exportado: '대화를 내보냈습니다.',
    exportadoEl: 'WolfCore Dev에서 내보낸 날짜:',
    con: '사용:',
    usted: '사용자',
    modelo: '모델',
    sinAcceso:
      '이 채팅은 프로그램, 프로젝트, 파일을 볼 수 없습니다. 여기에 입력하거나 붙여 넣거나 첨부한 내용만 사용합니다. 파일과 문서를 만들고, 직접 확인하실 알림이나 메모를 준비할 수 있습니다.',
    vacioTitulo: '원하는 주제로 대화하세요',
    vacioTexto:
      '위에서 모델을 선택하고 메시지를 입력하십시오. 텍스트를 붙여 넣거나 문서(PDF, Word, Excel, 텍스트, 코드)를 첨부할 수 있으며, 비전 모델이라면 이미지도 첨부할 수 있습니다.',
    sug1: '간단한 예시로 개념을 설명해 주세요',
    sug2: '격식 있는 이메일 작성을 도와주세요',
    sug3: '이 글을 검토하고 개선해 주세요:',
    sug4: '작은 프로젝트 아이디어를 알려 주세요',
    escribir: '메시지를 입력하십시오…',
    enviar: '보내기',
    detener: '중지',
    reintentar: '다시 시도',
    copiar: '복사',
    copiado: '복사됨',
    copiarCodigo: '코드 복사',
    codigo: '코드',
    atajo: 'Enter로 전송 · Shift+Enter로 줄바꿈',
    pensando: '생각하는 중…',
    razonamiento: '모델의 추론',
    incompleta: '응답이 끝나기 전에 중지되었습니다.',
    cortada: '제공업체의 길이 제한으로 응답이 잘렸습니다.',
    respondioRespaldo: '콤보의 대체 제공업체가 응답했습니다.',
    enEsteEquipo: '이 컴퓨터에서',
    saleDelEquipo: '클라우드: 텍스트가 컴퓨터 밖으로 전송됩니다',
    adjuntar: '이미지 첨부',
    sinVision:
      '이 모델은 이미지를 지원하지 않습니다. 이미지를 첨부하려면 «비전» 표시가 있는 모델을 선택하십시오.',
    imagenTipo: 'PNG, JPEG, WebP, GIF 이미지만 사용할 수 있습니다.',
    imagenTamano: '이미지가 {mb}MB를 초과합니다.',
    imagenMaximo: '메시지 하나에 이미지를 최대 {n}개까지 첨부할 수 있습니다.',
    imagenesMax: '최대 {n}개, 각 {mb} 이하(PNG, JPEG, WebP, GIF).',
    imagenesEnviadas: '보낸 이미지: {n}개(기록에는 저장되지 않음).',
    quitarImagen: '이미지 제거',
    secretosTitulo: '메시지에 키나 비밀 정보가 포함된 것 같습니다',
    secretosTexto:
      '컴퓨터 밖으로 나간 내용은 되돌릴 수 없습니다. 보내기 전에 메시지에서 제거하거나, 알고 있는 상태로 그대로 보낼 수 있습니다.',
    secretosNota:
      '오탐일 수 있습니다(예: 긴 식별자). 기록에는 키가 저장되지 않으며 저장할 때 가려집니다.',
    secretoClave: '키 또는 토큰',
    secretoRotulado: '비밀번호 또는 비밀 값',
    secretoPrivada: '개인 키',
    secretoOpaca: '의심스러운 긴 문자열',
    secretoLargo: '{n}자',
    quitarYEnviar: '제거하고 보내기',
    enviarAsi: '그대로 보내기',
    nubeTitulo: '이 메시지는 컴퓨터 밖으로 전송됩니다',
    nubeTexto:
      '이 채팅에 입력한 내용(및 이미지)은 인터넷을 통해 {proveedores}(으)로 전송됩니다. 제공업체가 이를 보관할 수 있으며 요금제에 따라 비용이 발생할 수 있습니다. 원하지 않으면 로컬 모델을 선택하십시오.',
    nubeNota: '제공업체마다 한 번만 묻습니다. 언제든지 동의를 철회할 수 있습니다.',
    nubeAceptar: '이해했습니다. 계속',
    nubeRevocar: '클라우드 안내 동의 철회',
  },
  grabadora: {
    vista: {
      titulo: '녹화 완료',
      recuperada: '이 녹화는 끝나기 전에 닫힌 이전 세션에서 남은 것입니다.',
      topeDuracion: '시간 제한에 도달하여 중지되었습니다.',
      topeTamano: '크기 제한에 도달하여 중지되었습니다.',
      cortadaPorError: '오류로 중단되었지만 그때까지 녹화된 내용은 보존되었습니다.',
      reproductor: '녹화 재생기',
      sinVideo: '동영상을 불러올 수 없습니다.',
      duracion: '길이',
      tamano: '크기',
      formato: '형식',
      guardadaEn: '저장 위치:',
      rutaCopiada: '경로를 복사했습니다.',
      errorAccion:
        '완료하지 못했습니다. 저장 중이었다면 다른 이름이나 폴더를 선택하고 남은 공간을 확인하세요.',
      confirmarDescartar: '녹화를 삭제할까요? 삭제하면 복구할 수 없습니다.',
      descartarSi: '예, 삭제',
      no: '아니요',
      guardar: '다른 이름으로 저장…',
      copiarRuta: '경로 복사',
      abrirCarpeta: '폴더 열기',
      descartar: '삭제',
      cerrar: '닫기',
      formatoNota:
        'WebM은 브라우저와 VLC에서 열 수 있습니다. MP4로 변환하려면 ffmpeg가 필요하지만 아직 WolfCore Dev 카탈로그에 없습니다.',
    },
    titulo: '화면 녹화',
    empiezaEn: '시작까지',
    enPausa: '일시 중지됨',
    grabando: '녹화 중',
    guardando: '저장 중…',
    preparando: '준비 중…',
    pausar: '일시 중지',
    reanudar: '다시 시작',
    detener: '중지',
    cancelar: '취소',
    atajo: '중지 단축키',
    atajoOcupado: '단축키가 사용 중입니다. 중지를 사용하세요',
    cercaDuracion: '시간 제한에 가까움',
    cercaTamano: '크기 제한에 가까움',
    audioSistema: '시스템 오디오',
    microfono: '마이크',
    pantalla: '화면',
    ventana: '창',
    area: '영역',
  },
  iaUso: {
    titulo: 'AI 사용 기록',
    descripcion:
      'WolfCore Dev가 모델에 보낸 모든 요청: Zen-Pas, 채팅, Telegram, 테스트, 커밋 메시지.',
    privacidad:
      '이 컴퓨터에만 저장되며 질문과 답변의 내용, 키는 절대 포함되지 않습니다. 여기서 밖으로 나가는 것은 없습니다.',
    periodo: '기간',
    dias7: '7일',
    dias30: '30일',
    origen: '출처',
    origenTodos: '모든 출처',
    origenZenpas: 'Zen-Pas',
    origenChat: '채팅',
    origenTelegram: 'Telegram',
    origenCombo: '콤보 테스트',
    origenPrueba: '제공자 테스트',
    origenCommit: '커밋 메시지',
    actualizar: '새로 고침',
    exportar: 'CSV 내보내기',
    borrar: '기록 삭제',
    solicitudes: '요청',
    conError: '오류: {n}',
    tokens: '토큰',
    tokensEntrada: '입력',
    tokensSalida: '출력',
    tokensEstimados: '추정(토큰당 약 4자) 요청: {n}',
    coste: '비용',
    costeEstimado: '추정',
    sinPrecioN: '가격표에 없음: {n}(합계 제외)',
    duracion: '평균 소요 시간',
    vacio: '이 기간에는 아직 요청이 없습니다.',
    graficaTitulo: '일별 토큰',
    graficaAria: '일별 입력 및 출력 토큰 그래프',
    graficaDia: '{dia}: 요청 {solicitudes}건, 입력 {entrada}, 출력 {salida}',
    tablaTitulo: '제공자 및 모델별',
    colProveedor: '제공자',
    colModelo: '모델',
    colSolicitudes: '요청',
    colErrores: '오류',
    colEntrada: '입력',
    colSalida: '출력',
    colCoste: '추정 비용',
    local: '로컬',
    sinPrecio: '가격 없음',
    notaPrecios:
      '비용은 앱에 내장된 가격표(날짜: {fecha})로 추정한 값이며 100만 토큰당 미국 달러입니다. 가격은 바뀔 수 있고 계정에 따라 요금이 다를 수 있습니다. 청구서가 아닙니다. 로컬 모델은 0입니다.',
    retencion: '{dias}일 동안 보관하며 오래된 항목은 자동으로 삭제됩니다.',
    borrarTitulo: 'AI 사용 기록을 삭제할까요?',
    borrarTexto: '저장된 모든 요청이 삭제됩니다. 되돌릴 수 없습니다.',
    borrarConfirmar: '기록 삭제',
    borrado: '기록을 삭제했습니다',
    exportado: 'CSV 파일을 저장했습니다',
    errorLeer: 'AI 사용 기록을 읽을 수 없습니다',
  },
  contenedores: {
    errorDetectar: 'Docker 또는 Podman을 확인할 수 없습니다',
    compose: {
      avisoMontajeFuera:
        '이 파일은 프로젝트 폴더 밖에 있는 컴퓨터의 폴더를 마운트합니다. 컨테이너가 해당 파일을 읽고 바꿀 수 있습니다.',
      avisoCapAdd:
        '이 파일은 시스템 권한을 추가합니다(cap_add). 컨테이너가 컴퓨터에 대해 추가 권한을 갖게 됩니다.',
      avisoDispositivos: '이 파일은 컴퓨터의 장치에 대한 접근을 허용합니다(devices).',
      avisoSecurityOpt:
        '이 파일은 컨테이너 보호 기능을 끕니다(security_opt: unconfined, AppArmor 또는 seccomp).',
      avisoIpcHost: '이 파일은 컴퓨터의 프로세스 간 메모리를 공유합니다(ipc: host).',
      avisoUsernsHost:
        '이 파일은 컴퓨터의 사용자를 그대로 사용합니다(userns_mode: host). 컨테이너가 사용자와 분리되지 않습니다.',
      avisoBuildSsh: '빌드가 SSH 에이전트를 사용합니다(build.ssh). 사용자의 키를 쓸 수 있습니다.',
      avisoBuildFuera:
        '빌드가 프로젝트 폴더 밖의 파일을 사용합니다(build.context 또는 추가 컨텍스트).',
      avisoArchivoFuera: '이 파일은 프로젝트 폴더 밖에 있는 env_file, 시크릿 또는 설정을 읽습니다.',
      bloqueadoProveedor:
        '이 파일은 provider를 선언합니다. Compose가 프로젝트 폴더의 프로그램을 이 컴퓨터에서 실행하게 되므로, 안전을 위해 여기에서는 시작하거나 중지할 수 없습니다.',
      explicacion:
        'Docker Compose는 프로젝트 폴더의 compose.yaml 또는 docker-compose.yml 파일로 여러 컨테이너를 한 번에 실행합니다. “내리기”는 해당 컨테이너를 중지하고 제거하지만 볼륨(데이터)은 절대 삭제하지 않습니다.',
      vacioTitulo: 'Compose를 사용하는 프로젝트가 없습니다',
      vacioTexto:
        '폴더에 compose.yaml 또는 docker-compose.yml 파일이 있는 WolfCore Dev 프로젝트가 여기에 나타납니다.',
      servicios: '서비스',
      estadoCorriendo: '실행 중',
      estadoDetenido: '중지됨',
      estadoSinCrear: '만들어지지 않음',
      resumen: (en: number, total: number) => `${total}개 중 ${en}개 실행 중`,
      levantar: '올리기',
      bajar: '내리기',
      registros: '로그',
      archivo: (a: string) => `파일: ${a}`,
      sinCompose: (m: string) =>
        `${m}에서 Compose를 사용할 수 없습니다. 엔진의 Compose 플러그인을 설치하세요(Docker Desktop에는 이미 포함되어 있습니다).`,
      errorArchivo: 'Compose가 파일을 읽지 못했습니다:',
      confirmarLevantarTitulo: '프로젝트를 올릴까요?',
      confirmarLevantar: (n: string, a: string) =>
        `프로젝트 “${n}”의 파일 ${a}(으)로 “docker compose up -d”를 실행합니다. 해당 파일에 적힌 대로 동작하며, 인터넷에서 이미지를 내려받고 컨테이너를 만들 수 있습니다. 직접 작성한 파일이 아니라면 내용을 확인하세요.`,
      confirmarBajarTitulo: '프로젝트를 내릴까요?',
      confirmarBajar: (n: string) =>
        `프로젝트 “${n}”의 컨테이너를 중지하고 제거합니다(“docker compose down”). 볼륨과 이미지는 삭제되지 않으며 데이터는 보존됩니다.`,
      avisoSocket:
        '이 파일은 Docker 또는 Podman 소켓을 마운트합니다. 해당 컨테이너가 다른 모든 컨테이너를 제어할 수 있습니다.',
      avisoPrivilegiado:
        '이 파일은 특권 컨테이너(privileged)를 요구합니다. 컴퓨터와 거의 같은 권한을 갖게 됩니다.',
      avisoRedHost:
        '이 파일은 컴퓨터의 네트워크를 사용합니다(network_mode: host). 컨테이너가 네트워크에서 격리되지 않습니다.',
      avisoPidHost:
        '이 파일은 컴퓨터의 프로세스를 공유합니다(pid: host). 컨테이너가 다른 프로세스를 볼 수 있습니다.',
      hechoLevantar: (n: string) => `프로젝트 “${n}”을(를) 올렸습니다.`,
      hechoBajar: (n: string) => `프로젝트 “${n}”을(를) 내렸습니다.`,
    },
    volumenes: {
      aviso:
        '볼륨은 컨테이너의 데이터(예: 데이터베이스)를 보관합니다. 여기서는 목록만 보여 주며, 실수로 데이터를 잃지 않도록 WolfCore Dev는 볼륨을 삭제하지 않습니다.',
      vacio: '볼륨이 없습니다.',
      columnaNombre: '이름',
      columnaDriver: '드라이버',
    },
    imagenes: {
      vacioTitulo: '이미지가 없습니다',
      vacioTexto:
        '이미지는 컨테이너를 만드는 템플릿입니다. Docker나 Podman이 이미지를 내려받거나 빌드하면 여기에 나타납니다.',
      columnaNombre: '이름',
      columnaEtiqueta: '태그',
      columnaTamano: '크기',
      columnaEstado: '사용 여부',
      enUso: '사용 중',
      sinUso: '미사용',
      sinNombre: '(이름 없음)',
      quitar: '제거',
      quitarEnUso: '컨테이너가 사용 중이어서 제거할 수 없습니다',
      confirmarTitulo: '이미지를 제거할까요?',
      confirmar: (n: string) =>
        `이 컴퓨터에서 이미지 “${n}”을(를) 제거합니다. 다시 필요하면 다시 내려받아야 합니다. 컨테이너와 볼륨은 건드리지 않습니다.`,
      hecho: (n: string) => `이미지 “${n}”을(를) 제거했습니다.`,
    },
    queSon:
      '컨테이너는 컴퓨터에서 격리되어 실행되는 패키지된 애플리케이션입니다(데이터베이스, 테스트 서버 등). 사용하려면 Docker 또는 Podman이 필요합니다.',
    pestanaContenedores: '컨테이너',
    pestanaImagenes: '이미지',
    pestanaVolumenes: '볼륨',
    pestanaCompose: 'Compose',
    abrir: '열기',
    abrirEn: (u: string) => `브라우저에서 ${u} 열기`,
    columnaUso: 'CPU 및 메모리',
    usoCelda: (cpu: string, mem: string) => `CPU ${cpu} · ${mem}`,
    borrar: '삭제',
    borrarSoloDetenido: '중지된 컨테이너만 삭제할 수 있습니다',
    confirmarBorrarTitulo: '컨테이너를 삭제할까요?',
    confirmarBorrar: (n: string) =>
      `컨테이너 “${n}”을(를) 삭제합니다. 볼륨(저장된 데이터)은 건드리지 않습니다. 되돌릴 수 없습니다.`,
    hechoBorrado: (n: string) => `“${n}”을(를) 삭제했습니다.`,
    registroPausar: '일시정지',
    registroSeguir: '따라가기',
    registroCopiar: '복사',
    registroCopiado: '로그를 복사했습니다.',
    registroPausado: (n: number) => `일시정지됨: 새 줄 ${n}개가 대기 중입니다.`,
    registroTope: (n: number) => `최근 ${n}줄까지만 표시합니다.`,
  },
  multimedia: {
    pestana: '음성',
    adjuntar: '이미지 첨부',
    sinVision: '이 모델은 이미지를 받지 않습니다. 비전 모델(「비전」 표시)을 선택하십시오.',
    imagenesSinVision:
      '선택한 모델은 이미지를 받지 않습니다. 비전 모델을 선택하거나 이미지를 빼고 질문하십시오.',
    imagenTipo: '이 파일은 PNG, JPEG, WebP, GIF 이미지가 아닙니다.',
    imagenTamano: '이미지가 {mb}MB보다 큽니다.',
    imagenMaximo: '메시지당 이미지는 최대 {n}개입니다.',
    imagenPixeles: '이미지의 픽셀이 너무 많습니다({mp}메가픽셀 초과).',
    quitarImagen: '이미지 빼기',
    imagenAdjunta: '첨부한 이미지',
    preguntaImagen: '이 이미지는 무엇을 보여 주며 WolfCore Dev에서 무엇을 의미합니까?',
    dictar: '마이크로 받아쓰기',
    dictadoParar: '멈추고 텍스트로 변환',
    dictadoCancelar: '받아쓰기 취소',
    grabando: '녹음 중',
    transcribiendo: '변환 중…',
    muyCorto: '녹음이 너무 짧습니다.',
    sinMicrofono:
      '마이크를 사용할 수 없습니다. 연결되어 있는지, Windows가 데스크톱 앱의 마이크 사용을 허용하는지 확인하십시오.',
    configurarVoz: 'AI › 음성에서 설정',
    motivos: {
      desactivado: 'AI › 음성에서 받아쓰기가 꺼져 있습니다.',
      sinMotor:
        '로컬 변환 프로그램이 없습니다. 도구 › 음성 텍스트 변환에서 설치하거나 AI › 음성에서 공급자를 선택하십시오.',
      sinModeloLocal: '변환 모델이 없습니다. 도구 › 음성 텍스트 변환에서 설치하십시오.',
      sinProveedor: 'AI › 음성에서 변환할 공급자를 선택하십시오.',
      proveedorSinAudio: '선택한 공급자는 오디오 변환을 제공하지 않습니다.',
      sinModelo: 'AI › 음성에 공급자의 변환 모델을 입력하십시오.',
      sinClave: '선택한 공급자에 저장된 키가 없습니다. AI › 클라우드에서 추가하십시오.',
      nubeSinAceptar:
        '오디오가 이 컴퓨터에서 해당 공급자로 전송된다는 것을 AI › 음성에서 수락하십시오.',
      desconocido: '받아쓰기 상태를 확인할 수 없습니다.',
    },
    leer: '소리 내어 읽기',
    pausar: '일시 중지',
    seguir: '계속',
    parar: '중지',
    bloqueCodigo: '코드 블록',
    /** Lo que se dice con la voz de un proveedor en lugar de una ruta o una clave. */
    marcadoresLectura: { ruta: '경로', clave: '키' },
    ajustes: {
      titulo: '음성',
      intro: 'Zen-Pas와 채팅에 말로 질문하고 답변을 들으십시오. 오디오는 저장되지 않습니다.',
      dictadoTitulo: '음성 받아쓰기',
      dictadoIntro:
        '마이크에 말한 내용을 텍스트로 바꾸는 방법입니다(Telegram 봇의 음성 메시지도 포함).',
      viaLocal: '이 컴퓨터에서',
      viaProveedor: '공급자 사용',
      viaNinguna: '끔',
      localExplica: 'whisper.cpp가 이 컴퓨터에서 변환합니다. 오디오는 밖으로 나가지 않습니다.',
      faltaMotor:
        '변환 프로그램(whisper.cpp)이 없습니다. 공식 해시와 함께 도구 › 음성 텍스트 변환에서 설치합니다.',
      faltaModelo: '변환 모델이 없습니다. 도구 › 음성 텍스트 변환에서 설치하십시오.',
      abrirVozATexto: '음성 텍스트 변환 열기',
      modeloLocal: '모델',
      automatico: '자동(설치된 것 중 가장 좋은 모델)',
      proveedorExplica:
        'AI › 클라우드에서 오디오를 변환하는 공급자(OpenAI, Groq 또는 다른 호환 공급자). 주소가 이 컴퓨터가 아니면 오디오가 밖으로 전송됩니다.',
      sinProveedores:
        '오디오를 변환하는 공급자가 없습니다. AI › 클라우드에서 OpenAI 또는 호환 유형(예: Groq)을 추가하십시오.',
      proveedor: '공급자',
      modelo: '변환 모델',
      modeloEjemplo: '예: whisper-1',
      nube: '클라우드',
      enEsteEquipo: '이 컴퓨터',
      avisoNube:
        '{proveedor}을(를) 사용하면 받아쓴 오디오와 Telegram 봇의 음성 메시지가 이 컴퓨터에서 해당 서비스로 전송됩니다.',
      aceptoNube: '오디오가 이 컴퓨터 밖으로 전송된다는 것을 이해합니다',
      coste:
        '공급자가 변환 요금을 받는 경우 각 받아쓰기는 AI › 사용량에 「가격 없음」으로 표시됩니다. 앱의 표에는 오디오 분당 가격이 없습니다.',
      idioma: '받아쓰기 언어',
      idiomaApp: '앱 언어({idioma})',
      idiomaAuto: '자동 감지',
      listo: '{quien}(으)로 받아쓸 준비가 되었습니다.',
      guardar: '저장',
      guardado: '음성 설정을 저장했습니다',
      sinGuardar: '저장하지 않은 변경 사항이 있습니다.',
      lecturaTitulo: '소리 내어 읽기',
      lecturaIntroNatural:
        '답변은 자연 음성 또는 시스템 음성으로 오프라인에서 읽습니다. 코드 블록은 읽지 않습니다.',
      lecturaIntro: '답변은 Windows 음성으로 오프라인에서 읽습니다. 코드 블록은 읽지 않습니다.',
      lecturaAuto: '답변을 자동으로 읽기(Zen-Pas와 채팅)',
      voz: '음성',
      vocesNaturales: '자연스러운 음성',
      vocesSistema: '시스템 음성',
      descargarNaturales: '자연스러운 음성 다운로드',
      naturalesAyuda:
        '자연스러운 음성은 이 컴퓨터에서 생성되며 시스템 음성보다 훨씬 자연스럽습니다. 설치된 음성이 없으면 시스템 음성을 사용합니다.',
      vozAutomatica: '자동(앱 언어)',
      probar: '음성 들어 보기',
      muestra: '안녕하세요, Zen-Pas입니다. 답변은 이렇게 들립니다.',
      sinVoces:
        'Windows에 이 언어의 음성이 없어 기본 음성을 사용합니다. 설정 › 시간 및 언어 › 음성에서 음성을 추가할 수 있습니다.',
      sinSintesis: '이 컴퓨터는 음성 합성을 제공하지 않습니다.',
      comoTranscribe: '받아쓰기 방식',
      agregarProveedor: '공급자 추가',
      guardarSinProveedor: '저장하려면 제공업체를 추가하세요.',
      guardarSinModelo: '저장하려면 모델 이름을 입력하세요.',
      guardarSinAviso:
        '저장하려면 오디오가 내 컴퓨터 밖으로 전송됨을 이해했다는 항목을 선택하세요.',
      agregarAyudaDictado:
        'OpenAI와 Groq는 Whisper로 받아씁니다. “공급자 추가”에서 OpenAI를 선택하거나, Groq 템플릿으로 “호환”을 선택하세요.',
      sinAudioEtiqueta: '오디오 받아쓰기 불가',
      sinAudioNota: '오디오를 받아쓰지 않음: {nombres}.',
      nubeLecturaTitulo: '공급자 음성(선택 사항)',
      modeloVoz: '음성 모델',
      modeloVozEjemplo: '예: gpt-4o-mini-tts',
      vozNube: '공급자 음성',
      vozNubeEjemplo: '예: alloy',
      sinVozEtiqueta: '음성 없음',
      sinVozNota: '음성을 제공하지 않음: {nombres}.',
      avisoNubeLectura:
        '{proveedor}를 사용하면 소리 내어 읽는 답변의 텍스트가 컴퓨터를 떠나 해당 서비스로 전송됩니다. Zen-Pas와 채팅의 답변이 대상이며, 로컬 모델이 쓴 답변과 첨부 문서에서 가져온 내용도 포함됩니다. 경로와 키처럼 보이는 것은 전송되지 않습니다.',
      aceptoNubeLectura: '텍스트가 내 컴퓨터를 떠난다는 것을 이해합니다',
      costeLectura: '공급자가 음성에 요금을 부과하면 읽을 때마다 AI › 사용량에 기록됩니다.',
      guardarVozNube: '공급자 음성 저장',
      quitarVozNube: '공급자 음성 제거',
      vozNubeGuardada: '공급자 음성을 저장했습니다',
      vozNubeQuitada: '공급자 음성을 제거했습니다. 답변은 이 컴퓨터에서 읽어 줍니다.',
      vocesNube: '공급자 음성',
      listoLectura: '{quien}(으)로 읽을 준비가 되었습니다.',
      motivosLectura: {
        sinConfigurar: '공급자 음성이 없습니다. 답변은 이 컴퓨터에서 읽어 줍니다.',
        sinProveedor: '선택한 공급자가 더 이상 없습니다.',
        proveedorSinVoz: '선택한 공급자는 음성을 제공하지 않습니다.',
        sinModelo: '공급자의 음성 모델을 입력하세요.',
        sinVoz: '공급자의 음성을 입력하세요.',
        sinClave: '선택한 공급자에 저장된 키가 없습니다. AI › 클라우드에서 추가하세요.',
        nubeSinAceptar: '텍스트가 컴퓨터를 떠나 해당 공급자로 전송된다는 데 동의하세요.',
      },
    },
  },
  panelDiagrama: {
    ayuda:
      '배경을 끌어 이동하고 마우스 휠로 확대·축소합니다. 테이블을 클릭(또는 검색)하면 가운데로 옮겨지고 관계가 강조되며 오른쪽에 세부 정보가 표시됩니다.',
    cerrar: '패널 닫기',
    clavePrimaria: '기본 키',
    claveForanea: (destino: string) => `${destino}(으)로의 외래 키`,
    admiteNulo: 'NULL 허용',
    noNulo: 'NOT NULL',
    porDefecto: (valor: string) => `기본값 ${valor}`,
    referenciaA: '참조 대상…',
    laReferencian: '이 테이블을 참조…',
    ninguna: '없음.',
    verEnEsquema: '스키마에서 보기',
  },
  maquinaPodman: {
    sinMaquinaTitulo: 'Podman 머신이 없습니다',
    sinMaquina:
      'Windows에서 Podman은 가벼운 가상 머신(WSL 2) 안에서 컨테이너를 실행합니다. 이 컴퓨터에는 아직 머신이 없어서 Podman이 응답하지 않습니다.',
    avisoCrear:
      'Podman 머신의 공식 이미지(약 1GB)를 내려받아 WSL 2로 만듭니다. WSL이 설치되어 있지 않으면 Podman이 설치를 시도하며, Windows가 관리자 권한이나 재시작을 요청할 수 있습니다.',
    crear: 'Podman 머신 만들고 시작',
    confirmarCrearTitulo: 'Podman 머신을 만드시겠습니까?',
    confirmarCrear:
      'Podman 기본 설정으로 “podman machine init --now”를 실행합니다. 몇 분 걸릴 수 있으며 취소할 수 있습니다.',
    apagadaTitulo: (nombre: string) => `Podman 머신 “${nombre}”이(가) 중지되어 있습니다`,
    apagada: '중지되어 있는 동안 Podman은 컨테이너를 나열하거나 실행할 수 없습니다.',
    encender: '머신 시작',
    encendida: '머신 실행 중',
    apagar: '머신 중지',
    confirmarApagarTitulo: 'Podman 머신을 중지하시겠습니까?',
    confirmarApagar: (nombre: string) =>
      `머신 “${nombre}”과(와) 그 안에서 실행 중인 모든 컨테이너가 중지됩니다.`,
    encendidaSinRespuesta:
      '머신은 실행 중이지만 Podman이 아직 응답하지 않습니다. 몇 초 기다린 뒤 “새로 고침”을 클릭하세요.',
    desconocidoTitulo: 'Podman 머신 상태를 읽을 수 없습니다',
    desconocido:
      'Podman이 “podman machine list”에 응답하지 않았습니다. 설치를 확인하고 다시 시도하세요.',
    reintentar: '다시 시도',
    cancelar: '취소',
    paciencia: '처음에는 약 1GB를 내려받으므로 몇 분 걸릴 수 있습니다.',
    operacion: {
      crear: 'Podman 머신을 만드는 중…',
      encender: 'Podman 머신을 시작하는 중…',
      apagar: 'Podman 머신을 중지하는 중…',
    },
    hecho: {
      crear: 'Podman 머신을 만들고 시작했습니다.',
      encender: 'Podman 머신을 시작했습니다.',
      apagar: 'Podman 머신을 중지했습니다.',
    },
    cpus: (n: number) => `CPU ${n}개`,
    memoria: (gb: number) => `메모리 ${gb}GB`,
    disco: (gb: number) => `디스크 ${gb}GB`,
  },
  versionesAntiguas: {
    compilacion: {
      ts: 'TS',
      nts: 'NTS',
      ayuda: {
        ts: 'Thread Safe: PHP를 Apache 모듈로 불러올 때 쓰는 빌드입니다. WolfCore Dev는 PHP를 FastCGI(php-cgi)로 실행합니다. 잘 모르겠다면 NTS를 설치하세요. 둘은 같은 폴더에 들어가며, 하나를 설치하면 다른 하나가 대체됩니다.',
        nts: 'Non Thread Safe: WolfCore Dev가 사용하는 빌드입니다(php-cgi를 통한 FastCGI). 둘은 같은 폴더에 들어가며, 하나를 설치하면 다른 하나가 대체됩니다.',
      },
    },
    notas: {
      php74:
        'PHP 7.4는 2022-11-28부터 보안 패치를 받지 않습니다. Windows에 64비트 Visual C++ 2015–2022(VC15)가 설치되어 있어야 합니다. 이 컴퓨터에서 오래된 프로젝트를 유지할 때만 사용하세요.',
    },
    mostrar: '이전 버전 표시',
    aviso:
      '지원이 끝난 버전도 표시됩니다. 더 이상 보안 패치를 받지 않습니다. 테스트하거나 해당 버전이 필요한 프로젝트를 유지할 때만 사용하고, 외부에 공개되는 곳에는 절대 사용하지 마십시오.',
  },
  servidorWebSitio: {
    puertoOcupado: (nombre: string, pid: number, puerto: number) =>
      `포트 ${puerto}을(를) ${nombre}(PID ${pid})이(가) 사용 중입니다. 비워질 때까지 Apache를 시작할 수 없습니다.`,
    etiqueta: '웹 서버',
    nginx: 'Nginx',
    apache: 'Apache',
    resumenNginx: 'Nginx',
    resumenApache: 'Apache (.htaccess 사용, Nginx 뒤)',
    mostrar: '설정',
    ocultar: '숨기기',
    elegir: '사이트 웹 서버',
    explicacionNginx: 'Nginx가 사이트를 직접 제공합니다. 가장 빠르며 권장됩니다.',
    explicacionApache:
      'Apache가 프로젝트의 .htaccess 파일을 읽습니다. Nginx는 앞단에 그대로 있으므로 도메인, HTTPS, 하위 도메인, 포트는 바뀌지 않습니다. Apache는 이 컴퓨터(127.0.0.1)에서만 수신합니다.',
    noInstalado:
      'Apache가 설치되어 있지 않습니다. 서비스 › 설치에서 설치하세요(Apache Lounge, 공식 SHA-256 해시로 검증, Microsoft Visual C++ 재배포 가능 패키지 필요).',
    irAServicios: '서비스로 이동',
    estadoApache: (version: string, puerto: number) => `Apache ${version} · 127.0.0.1:${puerto}`,
    encendido: '실행 중',
    apagado: '중지됨',
    verVista: 'Apache 설정 보기',
    ocultarVista: '설정 숨기기',
    vistaAyuda: (ruta: string) =>
      `“httpd -t”가 허용할 때만 ${ruta}에 기록하며, 이전 설정은 사본으로 보관합니다.`,
    copiar: '복사',
    copiado: '설정을 복사했습니다',
    aplicar: '적용',
    confirmarTitulo: '웹 서버 변경',
    confirmarApache: (dominio: string) =>
      `${dominio}은(는) Apache로 제공되며 .htaccess 파일이 적용되기 시작합니다. Nginx가 실행 중이면 Apache도 시작합니다.`,
    confirmarNginx: (dominio: string) =>
      `${dominio}은(는) 다시 Nginx만으로 제공되며 .htaccess 파일은 더 이상 적용되지 않습니다.`,
    confirmar: '변경',
    cambiado: '웹 서버를 변경했습니다.',
    falloApache: 'Apache가 설정을 거부했습니다',
    errorCargar: '사이트 웹 서버를 읽을 수 없습니다',
  },
  pruebasSitio: {
    scripts: '실행되는 내용 (package.json)',
    codigoRepo: '저장소의 코드가 실행됩니다: 테스트와 테스트가 불러오는 모든 것.',
    corepack: '처음에는 corepack이 프로젝트의 패키지 관리자를 내려받을 수 있습니다.',
    noConfiado: p12Ko.confianza.pruebas,
    etiqueta: '테스트',
    sinEjecutar: '실행 안 함',
    sinPruebas: '찾을 수 없음',
    enCurso: '실행 중…',
    mostrar: '보기',
    ocultar: '숨기기',
    ejecutor: '실행기',
    ejecutores: {
      pest: 'Pest',
      artisan: 'Laravel (artisan test)',
      phpunit: 'PHPUnit',
      npm: 'npm',
      pnpm: 'pnpm',
      yarn: 'Yarn',
      pytest: 'pytest',
    },
    comando: '명령',
    ayuda:
      '프로젝트 폴더에서 프로젝트의 PHP, Node 또는 Python으로 실행합니다. 버튼을 누르기 전에는 아무것도 실행되지 않습니다.',
    vacio:
      '테스트를 찾을 수 없습니다. Pest와 PHPUnit(vendor/bin), php artisan test, package.json의 “test” 스크립트, pytest를 찾습니다.',
    ejecutar: '테스트 실행',
    cancelar: '취소',
    salida: '테스트 출력',
    sinSalida: '아직 출력이 없습니다.',
    enmascarado: '출력에서 비밀번호와 토큰은 숨겨집니다.',
    pasadas: (n: number) => `${n}개 통과`,
    fallidas: (n: number) => `${n}개 실패`,
    duracion: (d: string) => `소요 시간: ${d}`,
    ultimo: (fecha: string) => `마지막: ${fecha}`,
    estado: { ok: '통과', fallo: '실패 있음', cancelada: '취소됨', error: '실행할 수 없음' },
    errorCargar: '테스트 상태를 읽을 수 없습니다',
  },
  insigniaCalidad: {
    baja: '품질 낮음',
    media: '품질 보통',
    alta: '품질 높음',
  },
  vocesTts: {
    licencias: {
      'public-domain': '퍼블릭 도메인',
      'no-card': '공개된 설명 카드 없음',
      'see-card': '음성 설명 카드 참조',
      'all-rights-reserved': '모든 권리 보유',
    },
    retirada: '카탈로그에서 제외됨',
    noComercial: '비상업적 용도 전용',
    niveles: {
      natural: '자연스러움',
      alta: '높음',
      media: '보통',
      basica: '기본',
    },
    generos: {
      f: '여성 음성',
      m: '남성 음성',
    },
    licencia: '라이선스: {licencia}',
    kokoroTitulo: 'Kokoro 음성',
    masNatural: '가장 자연스러움',
    kokoroNombre: 'Kokoro 음성 팩',
    kokoroDetalle: '음성 {n}개({idiomas}). 한 번 다운로드로 모두 사용할 수 있습니다.',
    vocesIncluidas: '포함된 음성',
    piperTitulo: 'Piper 음성',
    piperAyuda:
      '음성마다 따로 다운로드합니다. 색 라벨은 품질을 나타냅니다: 초록은 높음, 주황은 보통, 빨강은 낮음.',
    filtroIdioma: '음성 언어',
    todos: '모든 언어',
  },
  exploradorIa: {
    nube: {
      gratis: '무료',
      creditos: '크레딧 포함',
      pago: '유료',
      urlBase: '주소',
      modelo: '모델',
      crearClave: '키 만들기',
      cuenta: '주소의 ID_DE_CUENTA를 본인의 Cloudflare 계정 ID로 바꾸세요.',
      verificado: (fecha: string) => `공식 문서에서 주소를 확인한 날짜: ${fecha}.`,
      limites: {
        gemini: 'AI Studio 무료 등급, 카드 불필요, 분당·일일 한도는 모델마다 다릅니다.',
        groq: '무료 요금제이며 모델마다 분당·일일 한도가 있습니다. 현재 한도는 콘솔에서 확인하세요.',
        openrouter:
          '무료 모델(“openrouter/free”가 하나를 골라 줍니다): 분당 20회, 하루 50회(크레딧 10 이상 구매 시 하루 1000회).',
        mistral:
          'API 무료 사용이 없어졌습니다. 키는 선불 크레딧이나 Pro 또는 Team 요금제에서만 동작합니다.',
        cerebras:
          '30일 뒤 만료되는 5 USD 체험 크레딧이며, 먼저 인증된 결제 수단을 추가해야 합니다.',
        huggingface:
          '사용량 기반 결제이며, 무료 계정은 크레딧을 구매하고 PRO 및 팀 계정에는 매달 2 USD가 포함됩니다.',
        cloudflare:
          '하루 10,000 뉴런 무료(00:00 UTC에 초기화), 일부 모델은 결제 수단이 필요합니다.',
        nvidia:
          'NVIDIA Developer Program으로 테스트와 프로토타입용 무료 이용이 가능하며, 현재 한도는 build.nvidia.com에서 확인하세요.',
      },
    },
    explorador: {
      equipo: '내 컴퓨터',
      libre: '모델용 여유 공간',
      discoModelos: '모델 디스크',
      discoLibre: '{libre} 여유',
      queSignifica: '각 라벨의 의미',
      significados: {
        conversar: '대화할 수 있는 모델: 질문, 글쓰기, 요약, 번역.',
        codigo: '프로그래밍용으로 훈련된 모델: 코드를 작성하고 설명하고 고칩니다.',
        vision: '텍스트뿐 아니라 이미지(사진, 스크린샷, 스캔한 문서)도 이해합니다.',
        herramientas:
          '함수나 프로그램을 호출할 수 있습니다(검색, 파일 읽기 등). 에이전트에 필요합니다.',
        razonamiento: '답하기 전에 단계별로 생각합니다. 느리지만 어려운 문제에서 더 정확합니다.',
        embeddings: '대화하지 않습니다. 텍스트를 숫자로 바꿔 의미로 검색합니다(시맨틱 검색, RAG).',
      },
      recomendados: '내 컴퓨터에 추천',
      recomendadosAyuda: '컴퓨터 메모리에 넉넉히 들어가 원활하게 실행됩니다. 종류별로 하나씩.',
      campoOllama: '모델 이름',
      placeholderOllama: '이름을 입력하세요(예: llama3.2:3b)',
      campoLmStudio: 'Hugging Face 검색',
      placeholderLmStudio: '예: qwen3 또는 gemma',
      autores: '작성자(쉼표로 구분)',
      ordenar: '정렬 기준',
      orden: {
        popularidad: '인기순',
        tamano: '크기순',
      },
      filtrar: '모델 필터',
      filtros: {
        conversar: '대화용',
        codigo: '코드',
        vision: '비전',
        herramientas: '도구',
        razonamiento: '추론',
        embeddings: '임베딩',
        cabe: '내 컴퓨터에 맞음',
      },
      veredicto: {
        fluido: '원활하게 실행',
        lento: '실행되지만 느림',
        no: '권장하지 않음',
        desconocido: '데이터 없음',
      },
      descripcionOriginal: '원문 설명(영어)',
      tamanos: (n: number) => `${n}가지 크기`,
      sinTamano: '크기를 알 수 없음',
      aprox: '약',
      cuantizacion: '양자화',
      descargar: '다운로드',
      confirmarGrande: (tam: string) => `크기가 ${tam}입니다. 다운로드할까요?`,
      confirmarDisco: (tam: string, libre: string) =>
        `크기가 ${tam}이며 여유 공간이 ${libre}만 남습니다. 다운로드할까요?`,
      mostrando: (n: number, total: number) => `${total}개 중 ${n}개 표시`,
      sinResultadosTitulo: '검색 결과가 없습니다',
      sinResultados: '필터에 맞는 모델이 없습니다.',
      mostrarMas: '더 보기',
      cargando: '카탈로그를 준비하는 중…',
      errorBusqueda: 'Hugging Face를 검색하지 못했습니다. 연결을 확인하고 다시 시도하세요.',
      reintentar: '다시 시도',
      catalogoIncluido: (fecha: string, dias: number) =>
        `앱에 포함된 카탈로그, ${fecha}에 조회(${dias}일 전).`,
      catalogoActualizado: (fecha: string, dias: number) =>
        `카탈로그를 ${fecha}에 업데이트(${dias}일 전).`,
      actualizarCatalogo: '카탈로그 업데이트',
      catalogoListo: '카탈로그를 업데이트했습니다.',
      catalogoFallo: '카탈로그를 업데이트하지 못했습니다.',
      archivoDescartado: '저장된 카탈로그가 올바르지 않아 폐기했습니다.',
    },
  },
  sugerenciasIa: {
    titulo: '추천',
    capacidades: '기능',
    categorias: {
      general: '대화용',
      codigo: '프로그래밍용',
      vision: '이미지 이해',
      razonamiento: '단계별 추론',
      embeddings: '임베딩: 검색과 RAG(대화 불가)',
    },
    datos: (tam: string, ram: string) => `다운로드 약 ${tam} · 권장 RAM 약 ${ram}`,
    instalado: '설치됨',
    descargando: '다운로드 중…',
    elegir: '선택',
    elegirDe: (n: string) => `${n} 선택해 다운로드`,
    fueraDeLista: '이 모델은 추천 목록에 없습니다. 기능은 다운로드한 뒤에 알 수 있습니다.',
  },
  lmStudio: {
    titulo: 'LM Studio',
    encendido: '감지됨',
    apagado: '감지되지 않음',
    local: '이 컴퓨터',
    comprobar: '다시 확인',
    descripcionEncendido:
      'LM Studio 로컬 서버가 127.0.0.1:1234에서 응답합니다. 모델은 이미 채팅과 Zen-Pas에서 사용할 수 있으며, 콤보에서 쓰려면 로컬 제공자로 추가하세요.',
    descripcionApagado: 'LM Studio 로컬 서버가 127.0.0.1:1234에서 응답하지 않습니다.',
    sinModelos:
      'LM Studio에 사용할 수 있는 모델이 없습니다. LM Studio에서 다운로드하거나 로드하세요.',
    modelos: (n: number) => `LM Studio 모델 ${n}개`,
    embedding: '임베딩',
    usarEnCombos: '콤보에서 사용',
    anadido: 'LM Studio를 로컬 제공자로 추가했습니다. 이제 콤보에서 선택할 수 있습니다.',
    yaEstaba: 'LM Studio는 이미 제공자 목록에 있습니다.',
    irACombos: '콤보로 이동',
    soloLectura:
      '모델은 여기서 LM Studio CLI(lms)로 다운로드합니다. 불러오거나 삭제하려면 LM Studio를 사용하세요.',
  },
  reglasIa: {
    explicacion:
      'WolfCore는 Claude나 Cursor 같은 AI 도우미를 위한 지침 블록을 프로젝트에 추가합니다. 사용자의 텍스트는 건드리지 않습니다.',
    estado: '상태',
    estados: {
      sin: '규칙 없음',
      alDia: '규칙 최신',
      nueva: '새 버전이 있습니다',
      rotas: '표시가 손상됨',
    },
    anadir: 'WolfCore 규칙 추가',
    actualizar: '규칙 업데이트',
    quitar: 'WolfCore 규칙 제거',
    abrirEditor: '편집기에서 파일 열기',
    cerrarEditor: '편집기 닫기',
    ayudaAlDia: '이 파일의 규칙은 이미 이 버전의 WolfCore Dev 규칙입니다.',
    ayudaRotas:
      'WolfCore Dev 블록의 표시가 불완전하거나 중복되었습니다. 규칙을 추가하거나 제거하기 전에 편집기에서 고치세요.',
  },
  terminalRemota: terminalRemotaKo.ui,
  agenda: agendaKo.ui.agenda,
  reloj: agendaKo.ui.reloj,
  editorPdf: editoresKo.pdf,
  editorCodigoExt: editoresKo.codigo,
  instalaciones: instalacionesKo.ui,
  exportarProyecto: exportarProyectoKo.ui,
  piezasTerminal: {
    ui: piezasTerminalKo.ui,
    piezas: piezasTerminalKo.piezas,
    integraciones: piezasTerminalKo.integraciones,
  },
  p6: {
    grabacion: {
      nombrePantalla: (nombre: string, ancho: number, alto: number, principal: boolean) =>
        `${nombre} · ${ancho}×${alto}${principal ? ' · 주' : ''}`,
      pantallaAyuda:
        '모니터 전체를 그 위에 보이는 모든 것과 함께 녹화합니다. 모니터가 여러 대이면 미리보기 그림으로 원하는 것을 고르세요.',
      ventanaAyuda:
        '선택한 창만 녹화하며 나머지 바탕 화면은 포함하지 않습니다. 모니터 전체를 녹화하려면 전체 화면 옵션을 고르세요.',
      sinMiniatura: '미리보기 없음',
    },
    captura: {
      seleccionar: '선택',
      seleccionarAyuda: '선택: 주석을 골라 이동하거나 크기를 바꾸거나 삭제합니다',
      pincel: '브러시',
      pincelAyuda: '브러시: 손으로 자유롭게 그립니다',
      resaltarZona: '영역 강조',
      eliminar: '선택한 주석 삭제(Del)',
      ayudaSeleccion: '끌어서 이동 · 핸들로 크기 변경 · Del로 삭제',
    },
    wsl: {
      reqHyperV: 'Hyper-V(WSL 2에는 필요 없음)',
      reqHipervisor: 'Windows 하이퍼바이저 플랫폼(WSL 2에는 필요 없음)',
      guiaTitulo: 'WSL 첫 설치, 단계별 안내',
      guiaPaso1:
        '“Linux용 Windows 하위 시스템”과 “가상 머신 플랫폼”을 선택하세요. WSL 2에는 두 가지가 모두 필요합니다.',
      guiaPaso2:
        'Hyper-V와 “Windows 하이퍼바이저 플랫폼”은 WSL 2에 필요하지 않습니다. Hyper-V를 쓰는 Docker나 가상 머신에만 쓰이며, Windows Home에는 Hyper-V가 없습니다.',
      guiaPaso3: '확인을 누르고 Windows가 요청하면 컴퓨터를 다시 시작하세요.',
      guiaUac:
        '이 창을 열면 Windows가 관리자 권한을 요청합니다. 정상이며 WolfCore Dev가 아니라 Windows가 처리합니다.',
    },
    apariencia: {
      forzarTitulo: 'Windows에서 애니메이션을 꺼 두어도 애니메이션 표시',
      forzarAyuda:
        '기본적으로 Windows 설정을 따릅니다. “애니메이션 효과”가 꺼져 있으면(접근성 › 시각 효과) 시작 애니메이션은 짧은 페이드만 나옵니다. 새 컴퓨터나 원격 데스크톱·AnyDesk 사용 시 흔합니다. 켜면 시작 애니메이션 전체를 볼 수 있습니다.',
    },
  },
  topologia: topologiaKo,
  q5b: q5bKo,
  q10: q10Ko,
  q8: q8Ko,
  q11: q11Ko,
  qa022: { ...qa022Ko, palabrasClave: { ...qa022Ko.palabrasClave, ...p8Ko.palabrasClave } },
  r11: r11Ko,
  p8: p8Ko,
  r17: r17Ko,
  r18: r18Ko,
  r19: r19Ko,
  traslado: trasladoKo,
  p10: p10Ko,
  p4voz: p4vozKo,
  p4: p4Ko,
  p5: p5Ko,
  p11a: p11aKo,
  p11d: p11dKo,
  r20: r20Ko,
  r21: r21Ko,
  p11c: p11cKo.ui,
  p2: p2Ko,
  p3: p3Ko,
  prepararIa: p6Ko,
  p7: p7Ko.ui,
  p11b: p11bKo,
  p11e: p11eKo,
  reporte: reporteKo,
  telegramPantalla: telegramPantallaKo,
  github: githubKo.ui,
  primerosPasos: {
    titulo: '시작 도우미',
    pasoDe: (n: number, total: number) => `${total}단계 중 ${n}단계`,
    etiquetas: {
      bienvenida: '환영',
      empezar: '시작',
      servidor: '서버',
      stack: '구성',
      https: 'HTTPS',
      sitio: '사이트',
    },
    hecho: '완료',
    atras: '이전',
    omitir: '이 단계 건너뛰기',
    luego: '나중에 하기',
    continuar: '계속',
    cerrar: '도우미 닫기',
    recomendado: '추천',
    tardaMas: '시간이 더 걸립니다',
    yaHecho: '이미 완료됨',
    salir: {
      titulo: '도우미를 종료할까요?',
      texto: '설치된 항목은 그대로 남습니다. 「설정 › 일반」에서 다시 열 수 있습니다.',
      seguir: '계속 진행',
      salir: '종료',
    },
    bienvenida: {
      titulo: 'WolfCore Dev에 오신 것을 환영합니다',
      texto:
        '몇 분이면 웹 서버, 사용할 언어, 원하시면 데이터베이스까지 갖추고 https://my-site.test 에서 첫 사이트를 열 수 있습니다. 어느 단계든 건너뛸 수 있습니다.',
      idioma: '언어',
      tema: '테마',
      nota: '각 단계의 버튼을 누르기 전에는 아무것도 설치하거나 변경하지 않습니다.',
      empezar: '시작',
    },
    empezar: {
      titulo: '어떻게 시작하시겠습니까?',
      texto:
        '첫 프로젝트를 시작하는 방법을 선택하세요: 처음부터, 다른 프로그램에서 가져오기 또는 프로필 복원.',
      cero: '처음부터 시작',
      ceroTexto: '선택한 것만 설치합니다.',
      importar: '내 프로젝트 가져오기',
      importarTexto:
        'Laragon, XAMPP, Herd, FlyEnv, WampServer, ServBay 또는 EnvKit에서. 가져오기 전에 목록을 확인합니다.',
      encontrado: (programa: string, n: number) => `발견됨: ${programa} · 프로젝트 ${n}개`,
      ninguno:
        '이 컴퓨터에서 Laragon, XAMPP, Herd, FlyEnv, WampServer, ServBay 또는 EnvKit을 찾지 못했습니다.',
      abrirImportador: '가져오기 도구 열기',
      perfil: '프로필 복원',
      perfilTexto: '다른 컴퓨터에서 내보낸 .wolfperfil 파일입니다.',
      abrirPerfil: '프로필 선택',
      otraPila: (programa: string) =>
        `${programa}이(가) 80번과 3306번 포트를 사용 중일 수 있습니다. WolfCore Dev는 이를 중지하지 않습니다. 직접 종료하거나 다음 단계에서 다른 포트를 사용하세요.`,
    },
    servidor: {
      titulo: '웹 서버',
      texto: '.test 사이트를 제공합니다. 이 컴퓨터(127.0.0.1)에서만 응답합니다.',
      nginx: '빠르고 가볍습니다. 대부분의 프로젝트에 적합합니다.',
      apache: '.htaccess를 쓰는 사이트용입니다. Nginx 뒤에서 실행됩니다.',
      puertoOcupado: (puerto: number, programa: string) =>
        `${puerto}번 포트를 ${programa}이(가) 사용 중입니다. WolfCore Dev는 이를 중지하지 않습니다.`,
      usarOtroPuerto: '다른 포트 사용',
      sinArreglo: '자동으로 해결할 수 없습니다. 해당 프로그램을 종료하거나 Doctor에서 확인하세요.',
      puertoCambiado: '완료: WolfCore Dev가 다른 포트를 사용합니다.',
      carpeta: '프로젝트 폴더',
      cambiar: '변경…',
      vigilar: '이 폴더의 새 프로젝트를 자동으로 추가',
      instalar: (nombre: string) => `${nombre} 설치`,
    },
    stack: {
      titulo: '구성 선택',
      texto: '프로필을 고르면 자주 쓰는 항목이 선택됩니다. 선택은 자유롭게 바꿀 수 있습니다.',
      perfiles: {
        php: 'PHP / Laravel',
        wordpress: 'WordPress',
        node: 'Node / JS',
        python: 'Python',
        go: 'Go',
        rust: 'Rust',
        personalizado: '사용자 지정',
      },
      lenguajes: '언어 및 도구',
      base: '데이터베이스',
      ninguna: '없음',
      componentes: {
        php: 'Laravel, WordPress, PHP',
        composer: 'PHP 패키지',
        node: 'JavaScript 및 TypeScript',
        python: '스크립트, Django, FastAPI',
        go: 'Go 서버와 도구',
        rust: 'Rust로 빠르고 안전한 서버',
        mailpit: '테스트용 이메일',
        redis: '캐시와 큐',
      },
      bases: {
        mysql: '호환성이 가장 높음(8.4 LTS)',
        mariadb: 'MySQL과 호환',
        postgresql: '복잡한 데이터용',
      },
      sinVersion: '공식 체크섬이 있는 버전이 없어 제공하지 않습니다.',
      total: (tamano: string) =>
        `공식 출처에서 약 ${tamano}를 다운로드합니다. 각 파일은 SHA-256 체크섬으로 검증합니다.`,
      totalSinTamano: '공식 출처에서 다운로드합니다. 각 파일은 SHA-256 체크섬으로 검증합니다.',
      nada: '선택한 항목이 모두 이미 설치되어 있습니다.',
      instalar: (n: number) => `설치(${n})`,
    },
    plan: {
      listo: '준비됨',
      seInstalara: '설치 예정',
      cargando: '카탈로그를 읽는 중…',
    },
    progreso: {
      fases: {
        esperando: '대기 중',
        descargando: '다운로드 중',
        verificando: '체크섬 검증 중',
        extrayendo: '압축 해제 중',
        compilando: '컴파일 중',
        listo: '준비됨',
        error: '오류',
        cancelado: '취소됨',
      },
      cancelar: '취소',
      reintentar: '다시 시도',
      reintentarFallidos: '실패한 항목 다시 시도',
      anuncio: (nombre: string, fase: string) => `${nombre}: ${fase}`,
    },
    https: {
      titulo: '.test 도메인과 HTTPS',
      texto: 'WolfCore Dev가 이 컴퓨터 전용이며 .test 이름으로만 제한된 인증 기관을 만듭니다.',
      instalada: '이 컴퓨터에서 신뢰됨',
      noInstalada: '아직 신뢰되지 않음',
      instalar: '로컬 인증 기관 설치',
      confirmarTitulo: '로컬 인증 기관 설치',
      confirmarTexto:
        'Windows가 보안 경고를 표시합니다. 「WolfCore Dev」를 신뢰하는지 확인하세요. .test 이름에서만 작동합니다.',
      firefox: 'Firefox에도 적용(먼저 종료하세요)',
      node: 'Node.js에도 적용(모든 터미널)',
      hosts:
        '사이트마다 hosts 파일에 「127.0.0.1 이름.test」 줄을 추가합니다. 변경할 때 Windows가 관리자 권한을 요청합니다.',
      omitido:
        '설정하지 않으면 사이트를 열 때 브라우저 경고가 표시됩니다. 「설정 › HTTPS」에서 나중에 설정할 수 있습니다.',
    },
    sitio: {
      titulo: '첫 번째 사이트',
      texto: '지금 만들고 브라우저에서 엽니다.',
      opciones: {
        php: {
          titulo: 'PHP 시작 페이지',
          texto: 'PHP 버전을 보여 주는 index.php입니다.',
          coste: '다운로드 없음 · 몇 초',
        },
        laravel: {
          titulo: 'Laravel',
          texto: '새 Laravel 애플리케이션입니다.',
          coste: '패키지 다운로드 · 몇 분',
        },
        node: {
          titulo: 'Node.js',
          texto: 'server.js의 작은 서버입니다.',
          coste: '다운로드 없음 · 몇 초',
        },
        react: {
          titulo: 'Vite + React',
          texto: 'Vite를 사용하는 React 프로젝트입니다.',
          coste: '패키지 다운로드 · 몇 분',
        },
      },
      existente: '이미 프로젝트가 있습니다',
      existenteTexto:
        '「프로젝트」에서 폴더를 선택하세요. 있는 위치에서 그대로 제공되며 복사하지 않습니다.',
      elegirCarpeta: '내 폴더 선택',
      nombre: '이름',
      url: (url: string) => `${url} 에서 열립니다`,
      nombreInvalido: '소문자, 숫자, 하이픈을 사용하세요(최대 40자).',
      nombreUsado: '같은 이름의 사이트가 이미 있습니다.',
      antes: '만들기 전',
      sinCarpeta: '먼저 「웹 서버」 단계에서 프로젝트 폴더를 선택하세요.',
      crear: (dominio: string) => `${dominio} 만들기`,
      creando: '사이트를 만드는 중…',
      fallo: '사이트를 만들 수 없습니다.',
      deshacer: '만든 항목 되돌리기',
      deshacerTitulo: '만든 항목 되돌리기',
      deshacerTexto:
        '사이트와 hosts 파일의 해당 줄이 삭제됩니다. 폴더에 도우미가 만든 것만 있으면 휴지통으로 이동합니다.',
      deshecho: '사이트를 삭제했습니다.',
      deshechoCarpeta: '사이트를 삭제했습니다. 폴더는 휴지통에 있습니다.',
    },
    final: {
      titulo: '준비가 끝났습니다',
      comprobando: '사이트를 확인하는 중…',
      ok: (url: string) => `${url} 이(가) 응답하고 있습니다.`,
      abrir: '브라우저에서 열기',
      irProyectos: '프로젝트로 이동',
      bloqueado: '다음 문제로 사이트를 열 수 없습니다:',
      bloqueos: {
        servicio: (nombre: string) => `${nombre}이(가) 꺼져 있습니다.`,
        puerto: (puerto: number, programa: string) =>
          `${puerto}번 포트를 ${programa}이(가) 사용 중입니다.`,
        ca: '브라우저가 아직 로컬 인증 기관을 신뢰하지 않습니다.',
        noResponde: (puerto: number) => `${puerto}번 포트에서 응답이 없습니다.`,
      },
      encender: '켜기',
      encenderTitulo: (nombre: string) => `${nombre} 켜기`,
      encenderTexto: '이 컴퓨터(127.0.0.1)에서만 실행됩니다.',
      comprobar: '다시 확인',
      sinSitio: '사이트를 만들지 않았습니다. 「프로젝트」에서 언제든 만들 수 있습니다.',
      cambios: '컴퓨터에서 바뀐 내용',
      sinCambios: '컴퓨터에서 바뀐 내용이 없습니다.',
      cambio: {
        instalado: (nombre: string, version: string) =>
          `${nombre} ${version}, WolfCore Dev 데이터 폴더에 설치`,
        phpDefecto: (rama: string) => `PHP ${rama}을(를) 터미널의 PHP로 설정`,
        carpeta: (ruta: string) => `프로젝트 폴더: ${ruta}`,
        ca: '로컬 인증 기관(사용자 인증서에 등록)',
        firefox: 'Firefox가 로컬 인증 기관을 신뢰',
        node: '사용자의 NODE_EXTRA_CA_CERTS 변수',
        sitio: (dominio: string) => `사이트 ${dominio}와 hosts 파일의 해당 줄`,
        puerto: '다른 프로그램을 피하려고 WolfCore Dev 포트를 변경',
      },
      recorrido: '각 기능의 위치를 안내해 드릴까요?',
      verRecorrido: '둘러보기(1분)',
      terminar: '마치기',
    },
    reabrir: {
      ajustes: '시작 도우미',
      ajustesAyuda: '웹 서버, 언어, HTTPS, 첫 사이트를 설정합니다. 이미 끝낸 항목은 표시됩니다.',
      abrir: '열기',
      paleta: '시작 도우미 열기',
      vacio: '처음이신가요? 몇 분이면 환경을 설정할 수 있습니다.',
      vacioBoton: '내 환경 설정',
    },
  },
  adjuntos: {
    adjuntar: '이미지 또는 문서 첨부',
    adjuntarDocumentos: '문서 첨부(이 모델은 이미지를 지원하지 않음)',
    leyendo: '문서를 읽는 중…',
    quitar: '제거',
    paginasUsadas: '전체 {total}페이지 중 처음 {n}페이지를 사용했습니다',
    caracteresUsados: '처음 {n}자를 사용했습니다',
    maximo: '메시지당 최대 {n}개의 문서를 첨부할 수 있습니다.',
    tipoNoAdmitido:
      '«{nombre}»은(는) 첨부할 수 없습니다. PDF, DOCX, XLSX, 텍스트 또는 코드를 사용하세요.',
    grande: '«{nombre}»이(가) 너무 큽니다(최대 {tamano}).',
    ayuda: '문서: PDF, DOCX, XLSX, 텍스트 또는 코드(최대 {n}개), 이 컴퓨터에서 읽습니다.',
    soltar: '이미지나 문서를 여기에 놓으세요',
    enviados: '첨부된 문서',
    nubeTitulo: '문서를 클라우드로 보내기',
    nubeUno: '«{nombre}»의 내용이 {proveedor}(으)로 전송됩니다.',
    nubeVarios: '다음 문서의 내용이 {proveedor}(으)로 전송됩니다:',
    nubeNota:
      '텍스트는 이 컴퓨터에서 추출되었습니다. 공급자는 이를 받아 자체 약관에 따라 처리합니다.',
    recordar: '이 대화에서 내 선택 기억',
    enviar: '보내기',
    cancelar: '취소',
    preguntaDocumento: '이 문서를 요약해 주세요.',
  },

  p12: p12Ko,
};
