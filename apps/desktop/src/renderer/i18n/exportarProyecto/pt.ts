import type { TextosExportarProyecto } from './es';

export const exportarProyectoPt: TextosExportarProyecto = {
  codigos: {
    'portable.destino_invalido': 'Escolha, na caixa de diálogo, onde guardar o arquivo .wolfcore.',
    'portable.sin_carpeta': 'A pasta do projeto já não existe.',
    'portable.clave_requerida':
      'É necessária uma senha: o .env e o banco de dados cifrado só são transportados ou abertos com ela.',
    'portable.clave_incorrecta':
      'A senha não é a deste arquivo. Nada foi alterado neste computador.',
    'portable.no_existe': 'O arquivo já não está no local escolhido.',
    'portable.danado':
      'O arquivo não é um projeto válido do WolfCore Dev ou está danificado. Nada foi alterado.',
    'portable.version_no_soportada':
      'O arquivo foi criado com uma versão mais recente do WolfCore Dev (formato {version}). Atualize o aplicativo para importá-lo.',
    'portable.demasiado_grande': 'O projeto excede o tamanho máximo permitido ({maximo}).',
    'portable.demasiados_archivos': 'O projeto tem arquivos demais (máximo de {maximo}).',
    'portable.sin_confirmar': 'Falta confirmar a importação.',
    'portable.dominio_ocupado': 'O domínio {dominio} já é usado por outro projeto: escolha outro.',
    'portable.origen_invalido': 'Este arquivo não permite trazer os arquivos dessa forma.',
    'portable.carpeta_invalida':
      'Essa pasta não serve: escolha outra que não seja do sistema e um nome sem barras nem pontos no final.',
    'portable.carpeta_en_uso': 'Essa pasta já pertence a outro projeto.',
    'portable.carpeta_no_vacia':
      'A pasta de destino já existe e não está vazia: escolha outro nome ou outra pasta.',
    'portable.sin_puerto': 'O projeto precisa de uma porta e o arquivo não a inclui.',
    'portable.base_invalida': 'O nome do banco de dados não é válido.',
    'portable.base_existe':
      'Já existe um banco de dados chamado {nombre}: digite outro nome para não sobrescrevê-lo.',
    'portable.en_curso': 'Já há uma exportação ou importação de projeto em andamento.',
  },
  ui: {
    menu: 'Exportar projeto…',
    exportar: {
      titulo: (nombre: string) => `Exportar «${nombre}»`,
      intro:
        'É guardado um único arquivo .wolfcore para abrir este projeto em outro computador com o WolfCore Dev.',
      siempre: 'Sempre incluído',
      siempreTexto:
        'Nome, domínio e extensão; tipo e framework; versão do PHP e do Node e extensões do PHP; servidor web, pasta pública e opções do site (HTTPS, subdomínios, Xdebug, php.ini próprio); mecanismo e versão do banco de dados.',
      nunca:
        'Nunca são incluídas as chaves do WolfCore Dev, os seus tokens nem as senhas dos seus serviços.',
      opcional: 'Escolha o que mais incluir',
      base: 'Despejo do banco de dados',
      baseDetalle: (nombre: string, tamano: string) => `Banco ${nombre} (${tamano}).`,
      baseApagada:
        'O banco de dados não está em um servidor ligado do WolfCore Dev: ligue-o para poder incluí-lo.',
      sinBase: 'Este projeto não tem um banco de dados relacionado.',
      archivos: 'Arquivos do projeto',
      archivosDetalle: (total: number, tamano: string, fuera: number) =>
        `${total} arquivos (${tamano}). Ficam de fora ${fuera}: vendor, node_modules, caches, registros e arquivos com segredos.`,
      gitConRepositorio: 'Não há um remoto do Git: a pasta .git viaja com os arquivos.',
      gitSinRepositorio: (remoto: string, rama: string) =>
        `A pasta .git não viaja: são guardados o endereço do remoto (${remoto}) e o branch (${rama}).`,
      env: 'Arquivo .env, cifrado com senha',
      envAviso:
        'O .env pode conter senhas e chaves. Só viaja cifrado com a senha que digitar aqui; quem receber o arquivo vai precisar dela.',
      envSinMarcar: {
        archivo: 'Sem marcar, é exportado o modelo .env.example.',
        claves: 'Sem marcar, são exportados apenas os nomes das variáveis, sem os seus valores.',
        ninguno: 'Este projeto não tem .env.',
      },
      clave: 'Senha',
      claveOpcional: 'Senha (opcional)',
      claveRepetir: 'Repita a senha',
      claveAyuda:
        'Mínimo de 10 caracteres. Não é guardada em lugar nenhum: se a esquecer, o conteúdo cifrado não poderá ser recuperado.',
      claveBase: 'Com senha, o despejo do banco de dados também viaja cifrado.',
      claveCorta: 'A senha deve ter pelo menos 10 caracteres.',
      claveDistinta: 'As duas senhas não coincidem.',
      vista: 'Pré-visualização',
      calculando: 'Calculando…',
      tamano: (tamano: string) => `Tamanho aproximado: ${tamano} sem compactar.`,
      entra: {
        datos: 'Dados e configuração do projeto',
        base: 'Despejo do banco de dados',
        baseCifrada: 'Despejo do banco de dados (cifrado)',
        archivos: (total: number) => `${total} arquivos do projeto`,
        repositorio: 'Pasta .git',
        envCifrado: '.env cifrado',
        envEjemplo: 'Modelo do .env, sem segredos',
      },
      exportarBoton: 'Exportar…',
      exportando: 'Exportando…',
      fases: {
        archivos: 'Reunindo os arquivos…',
        base: 'Despejando o banco de dados…',
        empaquetar: 'Criando o arquivo…',
      },
      hecho: (archivo: string, tamano: string) => `Projeto exportado em ${archivo} (${tamano}).`,
      avisos: {
        base_no_incluida: 'O banco de dados não foi incluído: não estava disponível.',
        base_fallo: 'Não foi possível despejar o banco de dados; o arquivo foi criado sem ele.',
        env_no_incluido: 'O .env não foi incluído: o projeto não tem um.',
      },
    },
    importar: {
      boton: 'Importar projeto WolfCore…',
      titulo: 'Importar um projeto WolfCore',
      soltar: 'Solte aqui o arquivo .wolfcore para importá-lo',
      pasos: {
        archivo: 'Arquivo',
        archivos: 'Arquivos',
        dominio: 'Domínio',
        requisitos: 'Requisitos',
        opciones: 'Opções',
        resumen: 'Resumo',
      },
      archivo: {
        texto:
          'Escolha o arquivo .wolfcore que foi exportado em outro computador. Ele é verificado por inteiro antes de alterar qualquer coisa e nada do que ele contém é executado.',
        elegir: 'Escolher arquivo…',
        cambiar: 'Escolher outro arquivo',
        ninguno: 'Nenhum arquivo escolhido.',
        leyendo: 'Lendo e verificando o arquivo…',
        origen: (fecha: string, version: string) =>
          `Exportado em ${fecha} com o WolfCore Dev ${version}.`,
        ignoradas: (n: number) =>
          `Serão ignoradas ${n} entradas do arquivo que não pertencem a um projeto.`,
        trae: 'O que ele contém',
        proyecto: (nombre: string, tipo: string) => `Projeto ${nombre} (${tipo})`,
        php: (version: string) => `PHP ${version}`,
        node: (version: string) => `Node.js ${version}`,
        base: (motor: string, nombre: string) => `Banco de dados ${nombre} (${motor})`,
        baseSinVolcado: 'sem despejo',
        baseCifrada: 'despejo cifrado',
        baseEnClaro: 'com despejo',
        archivos: (total: number, tamano: string) => `${total} arquivos (${tamano})`,
        sinArchivos: 'Não inclui os arquivos do projeto.',
        remoto: (remoto: string) => `Remoto do Git: ${remoto}`,
        env: {
          cifrado: '.env cifrado com senha',
          ejemplo: 'Modelo do .env, sem segredos',
          ninguno: 'Sem .env',
        },
      },
      archivos: {
        titulo: 'De onde vêm os arquivos do projeto?',
        origenes: {
          paquete: 'Extraí-los do arquivo',
          clonar: 'Cloná-los do remoto do Git guardado',
          carpeta: 'Já os tenho em uma pasta deste computador',
        },
        gitClonarDetalle: (remoto: string, rama: string) => `${remoto} (branch ${rama})`,
        carpetaPadre: 'Pasta onde o projeto será criado',
        carpetaExistente: 'Pasta do projeto',
        elegirCarpeta: 'Escolher pasta…',
        sinCarpeta: 'Nenhuma pasta escolhida.',
        nombre: 'Nome da nova pasta',
        nombreInvalido: 'Digite um nome de pasta sem barras, sem dois-pontos e sem ponto final.',
        destino: (ruta: string) => `Será criada ${ruta}.`,
        noSeToca: 'Nenhum arquivo que já exista nessa pasta é apagado nem sobrescrito.',
      },
      dominio: {
        titulo: 'Domínio neste computador',
        nombre: 'Nome',
        ocupado: (original: string) =>
          `${original} já é usado por outro projeto deste computador: é sugerido outro nome.`,
        resultado: (dominio: string) => `O projeto será aberto em ${dominio}.`,
        invalido: 'Digite um nome com letras, números ou hifens.',
        faltaConfirmar: 'Marque a caixa para confirmar essa extensão.',
      },
      requisitos: {
        texto:
          'Isto é o que o projeto precisa neste computador. Você pode instalar agora o que falta ou continuar e instalar depois em Serviços.',
        seguirSin:
          'Falta instalar algo: o projeto será criado, mas não abrirá até que seja instalado.',
      },
      opciones: {
        titulo: 'O que fazer ao importar',
        base: 'Restaurar o banco de dados',
        baseNombre: 'Nome do banco neste computador',
        baseNoSePisa: 'Um banco de dados que já exista nunca é sobrescrito.',
        baseNombreInvalido: 'Use apenas letras, números, hifens e sublinhado (máximo de 64).',
        env: 'Usar o .env do arquivo',
        envAjuste:
          'O .env é ajustado a este computador (endereço do site e servidor e porta do banco de dados), com uma cópia prévia se já existia.',
        envEjemplo:
          'Sem o .env do arquivo, é usado o modelo e você terá de preencher os respectivos valores.',
        clave: 'Senha do arquivo',
        claveAyuda:
          'A que foi digitada ao exportar. É necessária para o .env e para o banco de dados cifrado.',
        composer: 'Executar composer install',
        npm: 'Executar npm install',
        sinScripts:
          'Por segurança, são instalados sem executar os scripts do projeto. Revise o código e execute-os você mesmo se confiar nele.',
        confirmar: 'Entendo que o projeto será criado neste computador com o que o arquivo contém.',
        importarBoton: 'Importar projeto',
        faltaClave: 'Digite a senha do arquivo ou desmarque o .env e o banco de dados.',
        faltaConfirmar: 'Marque a caixa de confirmação.',
      },
      progreso: {
        titulo: 'Importando o projeto…',
        noCierre: 'Não feche o WolfCore Dev até que termine.',
        fases: {
          validar: 'Verificando o arquivo…',
          archivos: 'Preparando os arquivos…',
          env: 'Preparando o .env…',
          sitio: 'Criando o site…',
          base: 'Restaurando o banco de dados…',
          dependencias: 'Instalando dependências…',
        },
      },
      resumen: {
        listo: (dominio: string) => `O projeto foi importado em ${dominio}.`,
        parcial: 'A importação terminou com itens a revisar.',
        sinSitio: 'Os arquivos ficaram na pasta deles, mas não foi possível criar o site.',
        carpeta: (ruta: string) => `Pasta: ${ruta}`,
        copiaEnv: (ruta: string) => `Cópia do .env anterior: ${ruta}`,
        hecho: 'O que ficou pronto',
        falta: 'O que falta fazer',
        nadaPendiente: 'Não resta nada pendente.',
        pasos: {
          archivos: 'Arquivos do projeto',
          env: 'Arquivo .env',
          sitio: 'Site e domínio',
          base: 'Banco de dados',
          composer: 'composer install',
          npm: 'npm install',
        },
        estados: { listo: 'Concluído', omitido: 'Não feito', fallo: 'Falhou' },
        motivos: {
          no_pedido: 'não foi solicitado',
          no_viene: 'o arquivo não o inclui',
          sin_servidor: 'não há um servidor desse mecanismo instalado',
          base_existe: 'já existia um banco de dados com esse nome e não foi alterado',
          sin_sitio: 'o site não foi criado',
          sin_env: 'o projeto não tem .env',
          ya_habia_env: 'a pasta já tinha um .env e ele foi mantido',
          sin_composer_json: 'não há composer.json',
          sin_package_json: 'não há package.json',
          error: 'ocorreu um erro',
        },
        pendientes: {
          confiar:
            'O projeto veio de outro computador e não é confiável: revise o código dele e marque-o como confiável para usar os seus comandos e processos.',
          subdominios: 'Os subdomínios não foram criados: adicione-os em Editar projeto.',
          extensiones_php: (lista: string) =>
            `Ative estas extensões do PHP que o projeto usava: ${lista}.`,
          php_ini:
            'Algumas configurações do php.ini do arquivo não foram aplicadas por segurança: revise-as em Editar projeto.',
          xdebug: 'O Xdebug chegou desativado: ative-o em Editar projeto se precisar dele.',
          apache: 'O projeto usava Apache, que não está instalado: foi criado com Nginx.',
          env_revisar: 'Preencha os valores do .env: ele foi criado a partir do modelo.',
          wp_config: 'Revise os dados do banco de dados em wp-config.php.',
          dependencias: 'Instale as dependências do projeto (Composer ou npm).',
          sin_scripts:
            'As dependências foram instaladas sem executar scripts: execute-os você mesmo se confiar no projeto.',
          usuario_bd:
            'Não foi possível criar o usuário próprio do banco de dados: o .env mantém o anterior.',
          repositorio_sin_remoto:
            'O repositório Git chegou sem remoto nem hooks: configure o remoto se precisar dele.',
        },
        abrir: 'Abrir o site',
      },
      siguiente: 'Avançar',
      atras: 'Voltar',
    },
  },
};
