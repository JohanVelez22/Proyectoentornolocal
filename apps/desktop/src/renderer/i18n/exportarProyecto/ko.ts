import type { TextosExportarProyecto } from './es';

export const exportarProyectoKo: TextosExportarProyecto = {
  codigos: {
    'portable.destino_invalido': '대화 상자에서 .wolfcore 파일을 저장할 위치를 선택하세요.',
    'portable.sin_carpeta': '프로젝트 폴더가 더 이상 존재하지 않습니다.',
    'portable.clave_requerida':
      '암호가 필요합니다. .env와 암호화된 데이터베이스는 암호가 있어야만 옮기거나 열 수 있습니다.',
    'portable.clave_incorrecta':
      '이 파일의 암호가 아닙니다. 이 컴퓨터에는 아무것도 변경되지 않았습니다.',
    'portable.no_existe': '선택한 위치에 파일이 더 이상 없습니다.',
    'portable.danado':
      '올바른 WolfCore Dev 프로젝트 파일이 아니거나 손상되었습니다. 아무것도 변경되지 않았습니다.',
    'portable.version_no_soportada':
      '이 파일은 더 최신 버전의 WolfCore Dev(형식 {version})로 만들어졌습니다. 가져오려면 애플리케이션을 업데이트하세요.',
    'portable.demasiado_grande': '프로젝트가 허용되는 최대 크기({maximo})를 초과합니다.',
    'portable.demasiados_archivos': '프로젝트에 파일이 너무 많습니다(최대 {maximo}개).',
    'portable.sin_confirmar': '가져오기 확인이 필요합니다.',
    'portable.dominio_ocupado':
      '도메인 {dominio}은(는) 이미 다른 프로젝트에서 사용 중입니다. 다른 도메인을 선택하세요.',
    'portable.origen_invalido': '이 파일은 해당 방식으로 파일을 가져오는 것을 지원하지 않습니다.',
    'portable.carpeta_invalida':
      '사용할 수 없는 폴더입니다. 시스템 폴더가 아닌 폴더를 선택하고, 이름에 슬래시나 끝에 마침표를 넣지 마세요.',
    'portable.carpeta_en_uso': '이 폴더는 이미 다른 프로젝트의 폴더입니다.',
    'portable.carpeta_no_vacia':
      '대상 폴더가 이미 존재하며 비어 있지 않습니다. 다른 이름이나 다른 폴더를 선택하세요.',
    'portable.sin_puerto': '프로젝트에 포트가 필요하지만 파일에 포함되어 있지 않습니다.',
    'portable.base_invalida': '데이터베이스 이름이 올바르지 않습니다.',
    'portable.base_existe':
      '{nombre}(이)라는 데이터베이스가 이미 있습니다. 덮어쓰지 않도록 다른 이름을 입력하세요.',
    'portable.en_curso': '프로젝트 내보내기 또는 가져오기가 이미 진행 중입니다.',
  },
  ui: {
    menu: '프로젝트 내보내기…',
    exportar: {
      titulo: (nombre: string) => `'${nombre}' 내보내기`,
      intro:
        '하나의 .wolfcore 파일로 저장합니다. WolfCore Dev가 설치된 다른 컴퓨터에서 이 프로젝트를 열 수 있습니다.',
      siempre: '항상 포함되는 항목',
      siempreTexto:
        '이름, 도메인, 확장자, 유형과 프레임워크, PHP 및 Node 버전과 PHP 확장, 웹 서버, 공개 폴더, 사이트 옵션(HTTPS, 하위 도메인, Xdebug, 전용 php.ini), 데이터베이스 엔진과 버전.',
      nunca: 'WolfCore Dev의 키, 토큰, 서비스 암호는 절대 포함되지 않습니다.',
      opcional: '추가로 포함할 항목을 선택하세요',
      base: '데이터베이스 덤프',
      baseDetalle: (nombre: string, tamano: string) => `데이터베이스 ${nombre}(${tamano}).`,
      baseApagada:
        '데이터베이스가 실행 중인 WolfCore Dev 서버에 없습니다. 포함하려면 서버를 켜세요.',
      sinBase: '이 프로젝트에는 연결된 데이터베이스가 없습니다.',
      archivos: '프로젝트 파일',
      archivosDetalle: (total: number, tamano: string, fuera: number) =>
        `파일 ${total}개(${tamano}). ${fuera}개는 제외됩니다: vendor, node_modules, 캐시, 로그, 비밀 정보가 담긴 파일.`,
      gitConRepositorio: 'Git 원격 저장소가 없으므로 .git 폴더가 파일과 함께 옮겨집니다.',
      gitSinRepositorio: (remoto: string, rama: string) =>
        `.git 폴더는 옮겨지지 않습니다. 원격 저장소 주소(${remoto})와 브랜치(${rama})만 저장됩니다.`,
      env: '암호로 암호화한 .env 파일',
      envAviso:
        '.env에는 암호와 키가 들어 있을 수 있습니다. 여기에 입력한 암호로 암호화한 경우에만 옮겨지며, 파일을 받는 사람도 그 암호가 필요합니다.',
      envSinMarcar: {
        archivo: '선택하지 않으면 .env.example 템플릿을 내보냅니다.',
        claves: '선택하지 않으면 값 없이 변수 이름만 내보냅니다.',
        ninguno: '이 프로젝트에는 .env가 없습니다.',
      },
      clave: '암호',
      claveOpcional: '암호(선택 사항)',
      claveRepetir: '암호 다시 입력',
      claveAyuda:
        '10자 이상이어야 합니다. 암호는 어디에도 저장되지 않으므로, 잊어버리면 암호화된 내용을 복구할 수 없습니다.',
      claveBase: '암호를 설정하면 데이터베이스 덤프도 암호화되어 옮겨집니다.',
      claveCorta: '암호는 10자 이상이어야 합니다.',
      claveDistinta: '두 암호가 일치하지 않습니다.',
      vista: '미리 보기',
      calculando: '계산하는 중…',
      tamano: (tamano: string) => `예상 크기: 압축 전 ${tamano}.`,
      entra: {
        datos: '프로젝트 데이터 및 설정',
        base: '데이터베이스 덤프',
        baseCifrada: '데이터베이스 덤프(암호화됨)',
        archivos: (total: number) => `프로젝트 파일 ${total}개`,
        repositorio: '.git 폴더',
        envCifrado: '암호화된 .env',
        envEjemplo: '.env 템플릿(비밀 정보 없음)',
      },
      exportarBoton: '내보내기…',
      exportando: '내보내는 중…',
      fases: {
        archivos: '파일을 모으는 중…',
        base: '데이터베이스를 덤프하는 중…',
        empaquetar: '파일을 만드는 중…',
      },
      hecho: (archivo: string, tamano: string) =>
        `프로젝트를 ${archivo}(으)로 내보냈습니다(${tamano}).`,
      avisos: {
        base_no_incluida: '데이터베이스를 사용할 수 없어 포함하지 않았습니다.',
        base_fallo: '데이터베이스를 덤프하지 못했습니다. 데이터베이스 없이 파일을 만들었습니다.',
        env_no_incluido: '프로젝트에 .env가 없어 포함하지 않았습니다.',
      },
    },
    importar: {
      boton: 'WolfCore 프로젝트 가져오기…',
      titulo: 'WolfCore 프로젝트 가져오기',
      soltar: '가져오려면 .wolfcore 파일을 여기에 놓으세요',
      pasos: {
        archivo: '파일',
        archivos: '프로젝트 파일',
        dominio: '도메인',
        requisitos: '요구 사항',
        opciones: '옵션',
        resumen: '요약',
      },
      archivo: {
        texto:
          '다른 컴퓨터에서 내보낸 .wolfcore 파일을 선택하세요. 변경하기 전에 파일 전체를 검사하며, 파일에 들어 있는 어떤 것도 실행하지 않습니다.',
        elegir: '파일 선택…',
        cambiar: '다른 파일 선택',
        ninguno: '선택한 파일이 없습니다.',
        leyendo: '파일을 읽고 확인하는 중…',
        origen: (fecha: string, version: string) =>
          `${fecha}에 WolfCore Dev ${version}(으)로 내보냈습니다.`,
        ignoradas: (n: number) => `프로젝트에 속하지 않는 항목 ${n}개는 무시됩니다.`,
        trae: '포함된 내용',
        proyecto: (nombre: string, tipo: string) => `프로젝트 ${nombre}(${tipo})`,
        php: (version: string) => `PHP ${version}`,
        node: (version: string) => `Node.js ${version}`,
        base: (motor: string, nombre: string) => `데이터베이스 ${nombre}(${motor})`,
        baseSinVolcado: '덤프 없음',
        baseCifrada: '암호화된 덤프',
        baseEnClaro: '덤프 포함',
        archivos: (total: number, tamano: string) => `파일 ${total}개(${tamano})`,
        sinArchivos: '프로젝트 파일이 포함되어 있지 않습니다.',
        remoto: (remoto: string) => `Git 원격 저장소: ${remoto}`,
        env: {
          cifrado: '암호로 암호화된 .env',
          ejemplo: '.env 템플릿(비밀 정보 없음)',
          ninguno: '.env 없음',
        },
      },
      archivos: {
        titulo: '프로젝트 파일을 어디에서 가져올까요?',
        origenes: {
          paquete: '파일에서 추출',
          clonar: '저장된 Git 원격 저장소에서 복제',
          carpeta: '이 컴퓨터의 폴더에 이미 있음',
        },
        gitClonarDetalle: (remoto: string, rama: string) => `${remoto}(브랜치 ${rama})`,
        carpetaPadre: '프로젝트를 만들 폴더',
        carpetaExistente: '프로젝트 폴더',
        elegirCarpeta: '폴더 선택…',
        sinCarpeta: '선택한 폴더가 없습니다.',
        nombre: '새 폴더 이름',
        nombreInvalido: '슬래시와 콜론이 없고 마침표로 끝나지 않는 폴더 이름을 입력하세요.',
        destino: (ruta: string) => `${ruta}을(를) 만듭니다.`,
        noSeToca: '해당 폴더에 이미 있는 파일은 삭제하거나 덮어쓰지 않습니다.',
      },
      dominio: {
        titulo: '이 컴퓨터에서 사용할 도메인',
        nombre: '이름',
        ocupado: (original: string) =>
          `${original}은(는) 이 컴퓨터의 다른 프로젝트에서 이미 사용 중이므로 다른 이름을 제안합니다.`,
        resultado: (dominio: string) => `프로젝트가 ${dominio}에서 열립니다.`,
        invalido: '문자, 숫자 또는 하이픈으로 된 이름을 입력하세요.',
        faltaConfirmar: '해당 확장자를 확인하려면 확인란을 선택하세요.',
      },
      requisitos: {
        texto:
          '이 컴퓨터에서 프로젝트에 필요한 항목입니다. 부족한 항목은 지금 설치하거나, 계속 진행한 뒤 나중에 서비스에서 설치할 수 있습니다.',
        seguirSin:
          '설치되지 않은 항목이 있습니다. 프로젝트는 만들어지지만 설치하기 전에는 열리지 않습니다.',
      },
      opciones: {
        titulo: '가져올 때 수행할 작업',
        base: '데이터베이스 복원',
        baseNombre: '이 컴퓨터에서 사용할 데이터베이스 이름',
        baseNoSePisa: '이미 있는 데이터베이스는 절대 덮어쓰지 않습니다.',
        baseNombreInvalido: '문자, 숫자, 하이픈, 밑줄만 사용할 수 있습니다(최대 64자).',
        env: '파일에 있는 .env 사용',
        envAjuste:
          '.env는 이 컴퓨터에 맞게 조정됩니다(사이트 주소, 데이터베이스 서버와 포트). 이미 .env가 있으면 먼저 사본을 만듭니다.',
        envEjemplo: '파일의 .env를 사용하지 않으면 템플릿이 사용되므로 값을 직접 입력해야 합니다.',
        clave: '파일 암호',
        claveAyuda: '내보낼 때 입력한 암호입니다. .env와 암호화된 데이터베이스에 필요합니다.',
        composer: 'composer install 실행',
        npm: 'npm install 실행',
        sinScripts:
          '보안을 위해 프로젝트의 스크립트를 실행하지 않고 설치합니다. 코드를 검토한 뒤 신뢰할 수 있다면 직접 실행하세요.',
        confirmar:
          '파일에 들어 있는 내용으로 이 컴퓨터에 프로젝트가 만들어진다는 점을 이해했습니다.',
        importarBoton: '프로젝트 가져오기',
        faltaClave: '파일 암호를 입력하거나 .env와 데이터베이스 선택을 해제하세요.',
        faltaConfirmar: '확인란을 선택하세요.',
      },
      progreso: {
        titulo: '프로젝트를 가져오는 중…',
        noCierre: '완료될 때까지 WolfCore Dev를 닫지 마세요.',
        fases: {
          validar: '파일을 확인하는 중…',
          archivos: '파일을 준비하는 중…',
          env: '.env를 준비하는 중…',
          sitio: '사이트를 만드는 중…',
          base: '데이터베이스를 복원하는 중…',
          dependencias: '종속성을 설치하는 중…',
        },
      },
      resumen: {
        listo: (dominio: string) => `프로젝트를 ${dominio}(으)로 가져왔습니다.`,
        parcial: '가져오기가 완료되었지만 확인할 항목이 있습니다.',
        sinSitio: '파일은 해당 폴더에 저장되었지만 사이트를 만들지 못했습니다.',
        carpeta: (ruta: string) => `폴더: ${ruta}`,
        copiaEnv: (ruta: string) => `이전 .env 사본: ${ruta}`,
        hecho: '완료된 항목',
        falta: '남은 항목',
        nadaPendiente: '남은 항목이 없습니다.',
        pasos: {
          archivos: '프로젝트 파일',
          env: '.env 파일',
          sitio: '사이트 및 도메인',
          base: '데이터베이스',
          composer: 'composer install',
          npm: 'npm install',
        },
        estados: { listo: '완료', omitido: '수행 안 함', fallo: '실패' },
        motivos: {
          no_pedido: '요청하지 않음',
          no_viene: '파일에 포함되어 있지 않음',
          sin_servidor: '해당 엔진의 서버가 설치되어 있지 않음',
          base_existe: '같은 이름의 데이터베이스가 이미 있어 건드리지 않음',
          sin_sitio: '사이트가 만들어지지 않음',
          sin_env: '프로젝트에 .env가 없음',
          ya_habia_env: '폴더에 이미 .env가 있어 그대로 유지함',
          sin_composer_json: 'composer.json이 없음',
          sin_package_json: 'package.json이 없음',
          error: '오류가 발생함',
        },
        pendientes: {
          confiar:
            '이 프로젝트는 다른 컴퓨터에서 왔으며 아직 신뢰되지 않았습니다. 코드를 검토한 뒤 신뢰할 수 있는 프로젝트로 표시해야 명령과 프로세스를 사용할 수 있습니다.',
          subdominios: '하위 도메인이 만들어지지 않았습니다. 프로젝트 편집에서 추가하세요.',
          extensiones_php: (lista: string) =>
            `프로젝트에서 사용하던 다음 PHP 확장을 활성화하세요: ${lista}.`,
          php_ini:
            '보안을 위해 파일에 있는 php.ini 설정 중 일부는 적용되지 않았습니다. 프로젝트 편집에서 확인하세요.',
          xdebug: 'Xdebug가 꺼진 상태로 가져와졌습니다. 필요하면 프로젝트 편집에서 켜세요.',
          apache: '프로젝트에서 Apache를 사용했지만 설치되어 있지 않아 Nginx로 만들었습니다.',
          env_revisar: '.env의 값을 입력하세요. 템플릿으로 만들어졌습니다.',
          wp_config: 'wp-config.php의 데이터베이스 정보를 확인하세요.',
          dependencias: '프로젝트의 종속성(Composer 또는 npm)을 설치하세요.',
          sin_scripts:
            '종속성을 스크립트 실행 없이 설치했습니다. 프로젝트를 신뢰할 수 있다면 직접 실행하세요.',
          usuario_bd:
            '데이터베이스 전용 사용자를 만들지 못했습니다. .env에는 이전 사용자가 유지됩니다.',
          repositorio_sin_remoto:
            'Git 저장소가 원격 저장소와 훅 없이 가져와졌습니다. 필요하면 원격 저장소를 설정하세요.',
        },
        abrir: '사이트 열기',
      },
      siguiente: '다음',
      atras: '이전',
    },
  },
};
