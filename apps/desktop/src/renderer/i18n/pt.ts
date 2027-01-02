/**
 * Textos da interface em português do Brasil (pt-BR). Mesmas chaves e mesmas assinaturas de função
 * que es.ts (um teste confere). Glossário fixo: serviço, instância, site, túnel, backup, aviso;
 * Doctor e WolfCore Dev não se traduzem. Tratamento por "você" (imperativo), sem "tu".
 */
import type { Textos } from './es';
import { githubPt } from './github/pt';
import { terminalRemotaPt } from './terminalRemota/pt';
import { agendaPt } from './agenda/pt';
import { editoresPt } from './editores/pt';
import { piezasTerminalPt } from './piezasTerminal/pt';
import { instalacionesPt } from './instalaciones/pt';
import { exportarProyectoPt } from './exportarProyecto/pt';
import { topologiaPt } from './topologia/pt';
import { q10Pt } from './q10/pt';
import { q8Pt } from './q8/pt';
import { q11Pt } from './q11/pt';
import { qa022Pt } from './qa022/pt';
import { r11Pt } from './r11/pt';
import { textosP8 } from './p8';
import { r17Pt } from './r17';
import { r18Pt } from './r18';
import { r19Pt } from './r19';
import { r22Pt } from './r22';
import { r23Pt } from './r23';
import { r24Pt } from './r24';
import { r25Pt } from './r25';
import { r26Pt } from './r26';
import { r27Pt } from './r27';
import { r28Pt } from './r28';
import { r29Pt } from './r29';
import { trasladoPt } from './traslado/pt';
import { p10Pt } from './p10/pt';
import { p4vozPt } from './p4voz/pt';
import { p4Pt } from './p4/pt';
import { p5Pt } from './p5/pt';
import { p11aPt } from './p11a/pt';
import { p11dPt } from './p11d/pt';
import { r20Pt } from './r20/pt';
import { r21Pt } from './r21/pt';
import { p11cPt } from './p11c/pt';
import { p2Pt } from './p2/pt';
import { p3Pt } from './p3/pt';
import { p6Pt } from './p6/pt';
import { p7Pt } from './p7/pt';
import { p11bPt } from './p11b/pt';
import { p11ePt } from './p11e/pt';
import { reportePt } from './reporte/pt';
import { q5bPt } from './q5b/pt';
import { telegramPantallaPt } from './telegramPantalla/pt';
import { p12Pt } from './p12/pt';

const plural = (n: number, uno: string, varios: string): string => `${n} ${n === 1 ? uno : varios}`;

const p8Pt = textosP8('pt');

export const pt: Textos = {
  app: {
    nombre: 'WolfCore Dev',
    /** Desplegable con búsqueda: nada coincide con lo escrito. */
    desplegableSinResultados: (q: string) => `Nenhum resultado para “${q}”.`,
    lema: 'Seu ambiente local, pronto para trabalhar',
    version: 'Versão',
  },
  copiaCliente: {
    titulo: 'Nova cópia para um cliente',
    abrir: 'Nova cópia para um cliente',
    descripcion: (nombre: string): string =>
      `Cria um projeto novo com o código de «${nombre}», com uma base de dados vazia e um .env novo.`,
    origen: 'Projeto de origem',
    avisoDatos:
      'Copia-se apenas o código. Não vão os dados, os envios, os segredos nem o .env: o cliente começa do zero.',
    conBase: 'Criar uma base de dados nova e vazia',
    sinBase: 'Sem base de dados: configure-a depois no gestor de .env.',
    instalarDependencias: 'Instalar as dependências (Composer, npm) depois de copiar',
    crear: 'Criar a cópia',
    creando: 'A copiar…',
    errorSinProyecto: 'Escolha um projeto de origem.',
    publicarSubdominio: 'Publicar com subdomínio…',
    corregir: 'Corrigir',
    reanudar: 'Retomar a cópia',
    deshacer: {
      boton: 'Desfazer o que foi criado',
      titulo: 'Desfazer a cópia?',
      texto:
        'A pasta, o banco de dados e o projeto que esta cópia criou serão excluídos. O projeto de origem não é alterado. Não é possível desfazer.',
      confirmar: 'Desfazer o que foi criado',
      hecho: 'A cópia foi desfeita.',
    },
  },
  dominios: {
    descripcion:
      'Todos os seus projetos com o seu domínio, subdomínios, fornecedor do túnel e estado. A partir daqui pode ligar «Abrir ao iniciar» e gerir os subdomínios. Os projetos com dados reais não aparecem aqui: não são publicados.',
    cuenta: {
      conectada: 'Conta de Cloudflare ligada',
      noConectada: 'Sem conta de Cloudflare ligada',
      gestionar: 'Gerir em Túneis',
    },
    limitesTitulo: 'Limites do plano gratuito da Cloudflare',
    limites:
      'Até 200 subdomínios por domínio e 1.000 túneis por conta. Os limites exatos e o uso da sua conta veem-se no painel da Cloudflare.',
    columnas: {
      proyecto: 'Projeto',
      subdominios: 'Subdomínios',
      proveedor: 'Fornecedor',
      direccionPublica: 'Endereço público',
      estado: 'Estado',
      abrirAlIniciar: 'Abrir ao iniciar',
      acciones: 'Ações',
    },
    proveedor: {
      cloudflareNombre: 'Cloudflare (domínio próprio)',
      cloudflareRapido: 'Cloudflare rápido',
      ngrok: 'ngrok',
      expose: 'Expose',
      tailscale: 'Tailscale',
      ninguno: 'Sem túnel',
    },
    estadoApagado: 'Desligado',
    abrirAlIniciar: 'Abrir ao iniciar',
    soloDominioPropio: 'Só para túneis de domínio próprio (Cloudflare com nome).',
    configurarTunel: 'Configurar o túnel',
    configEnProyectos:
      '«Configurar o túnel» abre esse projeto em Projetos, onde se ajustam o túnel e o seu provedor.',
    vacioTitulo: 'Ainda não há domínios',
    vacio: 'Crie um projeto com um domínio para o ver aqui e poder publicá-lo com um túnel.',
    irAProyectos: 'Ir para Projetos',
  },
  nav: {
    dominios: 'Domínios',
    ayuda: 'Ajuda',
    inicio: 'Início',
    proyectos: 'Projetos',
    agentes: 'Agentes',
    servicios: 'Serviços',
    basesDeDatos: 'Bancos de dados',
    correo: 'E-mail',
    php: 'PHP',
    ia: 'IA',
    tuneles: 'Túneis',
    contenedores: 'Contêineres',
    herramientas: 'Ferramentas',
    doctor: 'Doctor',
    depuracion: 'Depuração',
    confianza: 'Certificados',
    registros: 'Registros',
    ajustes: 'Configurações',
    telegram: 'Controle remoto',
    contraer: 'Recolher menu',
    expandir: 'Expandir menu',
  },
  resumenGlobal: {
    servicios: (n: number) => plural(n, 'serviço ligado', 'serviços ligados'),
    tuneles: (n: number) => plural(n, 'túnel ativo', 'túneis ativos'),
    cargando: 'Conectando ao núcleo…',
    conErrores: 'com erros',
    sinConexion: 'Sem conexão com o núcleo',
    /** Texto curto da pílula (sempre visível, no máximo 14 caracteres). */
    cortoApagado: 'Tudo desligado',
    cortoEncendidos: (n: number) => plural(n, 'ligado', 'ligados'),
    cortoErrores: (n: number) => plural(n, 'com erro', 'com erros'),
    cortoCargando: 'Conectando…',
    cortoSinConexion: 'Sem conexão',
    irAServicios: 'Abrir Serviços',
    /** Texto largo de la pastilla (D54c): con un solo error nombra el servicio. */
    errorServicio: (nombre: string) => `${nombre}: erro`,
    variosErrores: (n: number) => `${n} serviços com erro`,
    irAlServicio: 'Ir para o serviço',
    problemasInicio: (n: number) => plural(n, 'problema no Início', 'problemas no Início'),
  },
  estado: {
    encendido: 'Ligado',
    apagado: 'Desligado',
    iniciando: 'Iniciando…',
    error: 'Erro',
    externo: 'Externo',
    activo: 'Ativo',
    aviso: 'Atenção',
  },
  acciones: {
    aumentar: 'Aumentar',
    disminuir: 'Diminuir',
    irA: (destino: string) => `Ir para ${destino}`,
    elegirOpcion: 'Escolha uma opção',
    ejemploPrefijo: 'Ex.:',
    encender: 'Ligar',
    apagar: 'Desligar',
    iniciarTodo: 'Iniciar tudo',
    detenerTodo: 'Parar tudo',
    abrir: 'Abrir',
    copiar: 'Copiar',
    copiado: 'Copiado para a área de transferência',
    copiarCompleto: 'Copiar o texto completo',
    guardar: 'Salvar',
    cerrar: 'Fechar',
    abrirCarpeta: 'Abrir pasta',
    abrirCarpetaFallo:
      'Não foi possível abrir a pasta: o arquivo pode ter sido movido ou excluído.',
    instalar: 'Instalar',
    reintentar: 'Tentar de novo',
    cancelar: 'Cancelar',
    borrar: 'Apagar',
    editar: 'Editar',
    duplicar: 'Duplicar',
    renovar: 'Renovar',
    masAcciones: 'Mais ações',
    actualizar: 'Atualizar',
    quitar: 'Remover',
    reinstalar: 'Reinstalar',
  },
  errores: {
    titulo: 'Não foi possível concluir a ação',
    arranque: 'Não foi possível ler o estado do ambiente',
    desconocido: 'Ocorreu um erro inesperado.',
    uacHuerfano:
      'Se aparecer uma janela de permissão do Windows, você pode cancelá-la: ela já não faz nada.',
    /** Detalhes que o núcleo manda como código dentro de um erro. */
    detalles: {
      'sintaxis.comillas_sin_cerrar': 'aspas sem fechar',
      'sintaxis.tras_comillas': 'falta um espaço ou «;» depois das aspas',
      'sintaxis.punto_y_coma_inesperado': '«;» sem diretiva',
      'sintaxis.llave_inesperada': '«{» sem diretiva',
      'sintaxis.falta_punto_y_coma': 'falta «;» no fim da diretiva',
      'sintaxis.sobra_llave': 'há uma «}» a mais',
      'sintaxis.falta_llave': 'falta uma «}»',
    },
    codigos: {
      'acme.fallo': 'Não foi possível concluir a solicitação ao Let’s Encrypt.',
      'acme.dns_sin_verificar':
        'O Let’s Encrypt ainda não vê o registro TXT «_acme-challenge». Verifique se o criou no DNS do seu domínio e tente novamente em alguns minutos.',
      'acme.pedido_caducado': 'A solicitação ao Let’s Encrypt expirou. Comece de novo.',
      ...terminalRemotaPt.codigos,
      ...agendaPt.codigos,
      ...p7Pt.codigos,
      ...editoresPt.codigos,
      ...githubPt.codigos,
      ...p11dPt.codigos,
      ...r20Pt.codigos,
      ...r21Pt.codigos,
      ...r28Pt.codigos,
      ...piezasTerminalPt.codigos,
      ...instalacionesPt.codigos,
      ...exportarProyectoPt.codigos,
      ...p11cPt.codigos,
      'sitios.servidor_web_invalido': 'Escolha Nginx ou Apache.',
      'sitios.servidor_web_tipo':
        'Este tipo de projeto não pode ser servido pelo Apache: só PHP e estáticos.',
      'sitios.servidor_web_sin_confirmar': 'Confirme a mudança do servidor web do site.',
      'pruebas.sin_confirmar': 'Clique em «Executar testes» para confirmar o comando.',
      'pruebas.sin_ejecutor': 'Não foi encontrado como executar os testes deste projeto.',
      'pruebas.comando_cambio':
        'O comando dos testes mudou desde que foi mostrado: revise-o de novo.',
      'pruebas.en_curso': 'Os testes deste projeto já estão em execução.',
      'pruebas.sin_gestor':
        'O Node deste projeto não traz o corepack para executar {gestor}: use o npm ou instale outra versão do Node.',
      'revision.sin_confirmar': 'Falta confirmar a correção.',
      'revision.sin_copia':
        'Não foi possível copiar o banco, então nada foi alterado. Verifique se está ligado em Serviços e se há espaço em disco.',
      'revision.opcion_invalida': 'As opções da revisão não são válidas.',
      'revision.no_disponible':
        'A revisão não está disponível agora. Feche e abra o WolfCore Dev e tente de novo.',
      'revision.en_curso': 'Já há uma revisão em andamento. Espere terminar ou pare-a.',
      'contenedores.compose_proyecto_ajeno':
        'Já existem contêineres com o nome deste projeto do Compose iniciados a partir de outra pasta. Nada é alterado, para não misturar projetos.',
      'contenedores.compose_proveedor':
        'Este arquivo do Compose declara um provedor (provider): o Compose executaria no seu computador um programa da pasta do projeto. Ele não será iniciado nem encerrado.',
      'contenedores.no_detenido': 'Só é possível apagar um contêiner parado. Pare-o primeiro.',
      'contenedores.imagen_en_uso': 'Um contêiner usa esta imagem: não é possível removê-la.',
      'contenedores.sin_archivo_compose':
        'Este projeto não tem um arquivo compose.yaml nem docker-compose.yml na sua pasta.',
      'contenedores.sin_compose':
        '{motor} não tem o Compose disponível. Instale o complemento Compose do motor (o Docker Desktop já o inclui).',
      'ia.uso_destino_existe':
        'Já existe um arquivo com esse nome (foi acrescentado .csv). Escolha outro nome para não o sobrescrever.',
      'ia.uso_no_guardado':
        'Não foi possível guardar o histórico de uso de IA. Verifique o espaço em disco e as permissões da pasta de dados.',
      'ia.uso_sin_confirmar':
        'Confirme antes de apagar o histórico de uso de IA: não pode ser desfeito.',
      'herramientas.juego_invalido': 'Dado inválido no fragmento: {campo}.',
      'herramientas.juego_sin_runtime': '{lenguaje} não está instalado. Instale-o em Versões.',
      'herramientas.juego_ocupado': 'Já há um fragmento em execução.',
      'herramientas.juego_no_lanza':
        'Não foi possível iniciar o interpretador. Verifique se a versão continua instalada.',
      'herramientas.voz_ruta_voz':
        'A pasta onde a voz está instalada tem caracteres que o programa de voz não aceita (por exemplo, letras de outro alfabeto). Mude a pasta de dados do aplicativo para um caminho sem esses caracteres.',
      'herramientas.transcripcion_ruta_modelo':
        'A pasta onde o modelo está instalado tem caracteres que o programa de transcrição não aceita (por exemplo, letras de outro alfabeto). Mude a pasta de dados do aplicativo para um caminho sem esses caracteres.',
      'herramientas.motor_sin_confirmar': 'É preciso confirmar o download antes de instalar.',
      'herramientas.motor_desconocido': 'Esse pacote não existe no catálogo ou não está instalado.',
      'herramientas.motor_ocupado': 'Já há uma instalação em andamento. Espere terminar.',
      'herramientas.salida_invalida': 'Isso não pode ser salvo com esse tipo de arquivo.',
      'herramientas.ocr_fallo': 'Não foi possível ler o texto da imagem.',
      'herramientas.ocr_ocupada': 'Já há uma leitura em andamento. Espere terminar.',
      'herramientas.ocr_sin_motor': 'A leitura de imagens não está disponível nesta janela.',
      'herramientas.ocr_imagen_grande':
        'A imagem é grande demais para ler ({ancho}×{alto} px; máximo {maximo}).',
      'herramientas.ocr_idioma': 'Escolha entre um e três dos idiomas instalados.',
      'herramientas.ocr_idioma_no_instalado':
        'O idioma «{idioma}» não está instalado. Instale-o antes de ler.',
      'herramientas.ocr_plazo': 'A leitura demorou mais de {segundos} s e foi cancelada.',
      'herramientas.ocr_cancelada': 'Leitura cancelada.',
      'herramientas.ocr_opciones': 'As opções de leitura não são válidas.',
      'herramientas.voz_fallo': 'Não foi possível converter o texto em voz.',
      'herramientas.voz_ocupada': 'Já há uma conversão em andamento. Espere terminar.',
      'herramientas.voz_sin_motor': 'O programa de voz não está instalado.',
      'herramientas.voz_no_instalada': 'Essa voz não está instalada.',
      'herramientas.voz_texto_vacio': 'Escreva o texto que quer ouvir.',
      'herramientas.voz_texto_largo':
        'O texto é longo demais para converter de uma vez (máximo {maximo} caracteres).',
      'herramientas.voz_plazo': 'A conversão demorou mais de {segundos} s e foi cancelada.',
      'herramientas.voz_cancelada': 'Conversão cancelada.',
      'herramientas.transcripcion_fallo': 'Não foi possível transcrever o áudio.',
      'herramientas.transcripcion_ocupada': 'Já há uma transcrição em andamento. Espere terminar.',
      'herramientas.transcripcion_sin_motor': 'O programa de transcrição não está instalado.',
      'herramientas.transcripcion_sin_modelo': 'O modelo escolhido não está instalado.',
      'herramientas.transcripcion_formato':
        'Esse formato de áudio não pode ser transcrito. Formatos aceitos: {formatos}.',
      'herramientas.transcripcion_archivo': 'Não foi possível ler esse áudio.',
      'herramientas.transcripcion_grande': 'O áudio é longo ou pesado demais (máximo {maximo}).',
      'herramientas.transcripcion_vacia': 'O áudio está vazio ou não tem voz.',
      'herramientas.transcripcion_plazo':
        'A transcrição demorou mais de {segundos} s e foi cancelada.',
      'herramientas.transcripcion_cancelada': 'Transcrição cancelada.',
      'grabacion.config_invalida': 'As configurações da gravação não são válidas.',
      'grabacion.sin_confirmar': 'Falta confirmar o que será gravado.',
      'grabacion.ocupada': 'Já há uma gravação em andamento.',
      'grabacion.fuente_invalida':
        'Essa tela ou janela não está mais disponível. Atualize a lista.',
      'grabacion.area_invalida': 'A área escolhida não é válida. Escolha-a novamente.',
      'grabacion.no_disponible': 'Não é possível gravar a tela neste computador.',
      'grabacion.permiso_denegado':
        'O sistema não permite gravar a tela. Conceda a permissão nas configurações do sistema.',
      'grabacion.sin_grabacion': 'Não há nenhuma gravação para salvar.',
      'grabacion.trozo_invalido': 'O gravador enviou dados inválidos e parou.',
      'grabacion.escritura_fallo':
        'Não foi possível gravar a gravação no disco. Verifique o espaço livre.',
      'grabacion.destino_invalido': 'Não é possível salvar nesse destino.',
      'grabacion.destino_existe': 'Já existe um arquivo com esse nome; ele não é sobrescrito.',
      'herramientas.wsl_faltan_requisitos':
        'Faltam programas na distribuição ({faltan}). Instale-os com os comandos do guia (pedem a sua senha do Linux) e tente de novo.',
      'herramientas.wsl_instalacion_fallo':
        'O instalador oficial não terminou bem (código {codigo}). Nenhum arquivo seu foi alterado; verifique a conexão com a internet e tente de novo.',
      'herramientas.config_sin_confirmar':
        'Confirme a alteração antes de continuar: nada foi gravado.',
      'herramientas.tema_invalido':
        'O tema do Oh My Posh não é válido ou mudou desde que foi baixado. Baixe os temas novamente.',
      'herramientas.path_respaldo_distinto':
        'A cópia de segurança mudou desde que foi mostrada, por isso não foi aplicada. Abra-a de novo e reveja-a.',
      'herramientas.path_respaldo_ajeno':
        'Essa cópia não é desta sessão: não é aplicada com um clique. Abra-a como proposta e guarde-a pelo caminho normal.',
      'herramientas.path_invalido':
        'A entrada {entrada} do PATH não é válida ({razon}). Nada foi salvo.',
      'herramientas.path_largo':
        'O PATH resultante tem {longitud} caracteres e o máximo permitido é {maximo}. Remova entradas e tente de novo.',
      'herramientas.path_cambiado':
        'O PATH mudou enquanto você o editava (outro programa o modificou). Recarregue e repita a alteração.',
      'herramientas.path_sin_confirmar': 'Falta a confirmação para alterar o PATH.',
      'herramientas.path_sin_respaldo':
        'Não há cópia de segurança para restaurar, ou não foi possível salvar a cópia prévia. Nada foi alterado.',
      'herramientas.path_cancelado':
        'A permissão de administrador foi cancelada: o PATH do sistema não mudou.',
      'herramientas.path_no_guardado': 'Não foi possível salvar o PATH ({motivo}).',
      'herramientas.descomprimir_invalido':
        'O arquivo está danificado ou não é um arquivo compactado válido.',
      'herramientas.descomprimir_necesita_7zip':
        'Este formato (.gz, .bz2 ou .xz avulsos, .cab, .iso…) não pode ser aberto aqui. ZIP, 7z, RAR, tar.gz, tar.bz2 e tar.xz podem.',
      'herramientas.descomprimir_formato':
        'Este Windows não consegue abrir com segurança arquivos {formato}: o programa «tar» dele não os aceita ou não foi possível ler o conteúdo. Tente outro formato ou atualize o Windows.',
      'herramientas.descomprimir_sin_confirmar': 'Falta a confirmação para extrair.',
      'herramientas.descomprimir_peligroso':
        'O arquivo traz caminhos perigosos ou está adulterado: nada foi extraído ({nombre}).',
      'herramientas.descomprimir_cifrado':
        'O arquivo é protegido por senha e esta ferramenta não consegue abri-lo.',
      'herramientas.descomprimir_metodo':
        'O arquivo usa um método de compressão que esta ferramenta não suporta.',
      'herramientas.descomprimir_demasiado':
        'O arquivo excede um limite de segurança ({limite}, máximo {maximo}). Você pode aumentá-lo em Avançado se confiar no arquivo.',
      'herramientas.descomprimir_pisa':
        'Há arquivos que já existem e seriam sobrescritos ({cantidad}): {lista}. Falta a confirmação para sobrescrever.',
      'herramientas.descomprimir_conflicto':
        'Há um arquivo onde iria uma pasta (ou o contrário): {nombre}.',
      'herramientas.descomprimir_destino': 'A pasta de destino não é válida (é um arquivo).',
      'herramientas.descomprimir_ocupado': 'Já há uma extração em andamento.',
      ...p11aPt.errores,
      ...p11ePt.errores,
      'chat.argumento_invalido': 'Argumento inválido: {campo}.',
      'chat.no_existe': 'Essa conversa não existe mais.',
      'chat.no_guardado':
        'Não foi possível salvar o histórico do Chat. Verifique o espaço em disco e as permissões da pasta de dados.',
      'chat.mensaje_vacio': 'Escreva uma mensagem ou anexe uma imagem.',
      'chat.mensaje_largo': 'A mensagem é longa demais (máximo de {maximo} caracteres).',
      'chat.datos_sensibles':
        'A mensagem parece conter chaves ou segredos ({cantidad}). Decida se os remove antes de enviar.',
      'chat.nube_sin_aceptar': 'Antes de enviar, aceite o aviso da nuvem de: {proveedores}.',
      'chat.sin_modelo':
        'Não há nenhum modelo local disponível. Instale um em IA › Local ou escolha um provedor na nuvem.',
      'chat.sin_vision':
        'Este modelo não aceita imagens. Escolha um com visão ou remova as imagens.',
      'chat.imagen_invalida': 'A imagem não é válida: use PNG, JPEG ou WebP de até 5 MB.',
      'chat.imagen_grande': 'A imagem tem pixels demais: no máximo {megapixeles} megapixels.',
      'chat.demasiadas_imagenes': 'São aceitas até {maximo} imagens por mensagem.',
      'chat.reservado':
        'Essa informação não é permitida: eu a reservo para respeitar a integridade do projeto. Explico com prazer como usar qualquer parte do WolfCore Dev.',
      'chat.nombre_archivo':
        'O nome de um arquivo não pode ser usado neste computador. Peça ao modelo um nome mais simples.',
      'chat.fuera_de_normas':
        'Esta pergunta está fora das regras do Chat. Para ajuda com o WolfCore Dev, pergunte ao Zen-Pas.',
      'chat.ocupado': 'Esta conversa já está aguardando uma resposta.',
      'chat.demasiadas': 'Há respostas demais em andamento. Aguarde ou interrompa alguma.',
      'chat.sin_respuesta':
        'O modelo não devolveu nenhuma resposta. Tente novamente ou escolha outro modelo.',
      'chat.combo_sin_opciones':
        'Nenhum provedor do combo pode ser usado agora (falta a chave ou o modelo).',
      'voz.sin_via': 'O ditado por voz está desativado. Ative-o em IA › Voz.',
      'voz.audio_invalido': 'O áudio gravado não é válido. Tente de novo.',
      'voz.audio_largo': 'O áudio dura mais de {segundos} segundos.',
      'voz.sin_texto': 'Não foi possível entender nada no áudio.',
      'voz.formato_local':
        'A transcrição local não aceita este formato de áudio: escolha um provedor em IA › Voz.',
      'voz.nube_sin_aceptar': 'Aceite em IA › Voz que o áudio sai do seu computador.',
      'voz.nube_sin_confirmar':
        'Marque que entende que o áudio sai do seu computador antes de salvar.',
      'voz.sin_modelo': 'Informe o modelo de transcrição em IA › Voz.',
      'voz.proveedor_sin_audio': 'Esse provedor não oferece transcrição de áudio.',
      'voz.argumento_invalido': 'Dado inválido nas configurações de voz: {campo}.',
      'voz.ocupado': 'Um ditado já está sendo transcrito: aguarde até terminar.',
      'voz.proveedor_sin_voz': 'Esse provedor não oferece vozes (texto para fala).',
      'voz.texto_invalido': 'O texto para ler em voz alta não é válido.',
      'voz.lectura_sin_proveedor': 'Não há uma voz de provedor escolhida em IA › Voz.',
      'voz.lectura_nube_sin_aceptar': 'Aceite em IA › Voz que o texto sai do seu computador.',
      'voz.lectura_nube_sin_confirmar': 'Aceite o aviso antes: o texto lido sai do seu computador.',
      'telegram.archivo_grande': 'O arquivo do Telegram é grande demais.',
      'telegram.pin_formato': 'O PIN deve ter entre 6 e 12 dígitos.',
      'telegram.pin_incorrecto':
        'O PIN não está correto. Restam {restantes} tentativas antes do bloqueio.',
      'telegram.pin_bloqueado':
        'As ações remotas estão bloqueadas por PIN incorretos. Tente novamente em {minutos} minutos ou redefina o PIN.',
      'telegram.pin_existe': 'Já existe um PIN. Para alterá-lo, use “Alterar PIN” com o atual.',
      'telegram.sin_pin': 'Primeiro crie um PIN em Segurança (PIN).',
      'telegram.codigo_incorrecto': 'O código não está correto. Restam {restantes} tentativas.',
      'telegram.codigo_caducado':
        'O código expirou, já foi usado ou esgotou as tentativas. Peça um novo.',
      'telegram.codigo_limite':
        'Já foram pedidos 3 códigos na última hora. Espere {minutos} minutos.',
      'telegram.codigo_requerido': 'Digite o código enviado ao seu e-mail de recuperação.',
      'telegram.sin_correo': 'Não há um e-mail de recuperação vinculado.',
      'telegram.correo_envio': 'Não foi possível enviar o e-mail. Revise o provedor em Correio.',
      'telegram.seguridad_no_guardada':
        'Não foi possível salvar a tentativa no disco: por segurança, o PIN não foi verificado. Revise o espaço e as permissões da pasta de dados.',
      'telegram.autorizacion_requerida':
        'Para alterar ou remover o e-mail de recuperação, digite o seu PIN atual ou o código enviado a esse e-mail.',
      'chat.sin_confirmar': 'Confirme a ação na janela antes de continuar.',
      'chat.documento_tipo':
        'Esse tipo de arquivo não pode ser anexado: use PDF, DOCX, XLSX, texto ou código.',
      'chat.documento_grande': 'O documento é grande demais (até {maximo}).',
      'chat.documento_invalido': 'O documento está danificado ou não é do tipo que o nome indica.',
      'chat.documento_peligroso':
        'O documento parece adulterado (uma bomba ZIP ou conteúdo não permitido) e não foi aberto.',
      'chat.documento_cifrado':
        'O PDF está protegido por senha: remova a proteção e anexe-o de novo.',
      'chat.documento_complejo':
        'O documento é grande ou complexo demais para ser lido: tente com uma parte.',
      'chat.documento_vacio':
        'O documento não tem texto legível. Se for uma digitalização, use «Imagem para texto» em Ferramentas.',
      'chat.documento_ocupado':
        'Outro documento está sendo lido ou há uma conversão em andamento: aguarde um momento.',
      'chat.documento_caducado': 'O documento já não está preparado: remova-o e anexe-o outra vez.',
      'chat.demasiados_documentos': 'Há documentos demais: até {maximo} por mensagem.',
      'chat.documentos_sin_confirmar':
        'Confirme antes que o conteúdo dos documentos será enviado para {proveedores}.',
      'telegram.token_invalido':
        'Esse texto não parece um token do Telegram. Deve ser algo como 123456789:AAH… (entregue pelo @BotFather).',
      'telegram.token_rechazado':
        'O Telegram não aceita esse token. Verifique se o copiou inteiro ou peça um novo ao @BotFather.',
      'telegram.sin_chat': 'Primeiro vincule um chat: envie /start ao bot e aprove-o aqui.',
      'telegram.sin_token': 'Primeiro salve o token do bot.',
      'telegram.sin_red':
        'Não foi possível conectar ao Telegram. Verifique sua conexão com a internet.',
      'telegram.plazo': 'O Telegram não respondeu a tempo. Tente novamente.',
      'telegram.respuesta_rara': 'O Telegram respondeu algo inesperado (código {estado}).',
      'telegram.limite': 'O Telegram pede para aguardar {segundos} segundos antes de continuar.',
      'telegram.conflicto':
        'Outro programa está lendo as mensagens deste bot (ou há um webhook ativo). Use um bot só para o WolfCore Dev.',
      'telegram.sin_confirmar': 'Confirme a ação na janela antes de continuar.',
      'telegram.chat_no_pendiente':
        'Esse chat não está mais na lista de pendentes. Peça que enviem /start ao bot novamente.',
      'telegram.ya_vinculado': 'Já há um chat vinculado. Desvincule-o antes de aprovar outro.',
      'telegram.argumento_invalido': 'Argumento inválido: {campo}.',
      'wsl.sin_confirmar': 'Confirme a ação na janela antes de continuar.',
      'wsl.virtualizacion_apagada':
        'A virtualização está desativada no firmware (BIOS/UEFI) deste computador. Ative-a lá e tente novamente.',
      'wsl.ocupado': 'Já há uma instalação do WSL em andamento.',
      'wsl.reinicio_fallo':
        'Não foi possível agendar nem cancelar a reinicialização. Se não havia nenhuma agendada, não há o que cancelar.',
      'edicion.sin_confirmar': 'Confirme a ação na janela antes de continuar.',
      'edicion.sin_entender': 'Marque a caixa que confirma que o Windows ficará sem ativação.',
      'edicion.no_es_home': 'Este Windows já não consta como edição Home, então nada foi alterado.',
      'edicion.no_leida': 'Não foi possível ler a edição do Windows, então nada foi alterado.',
      'edicion.ocupado': 'Já há uma ação de edição em andamento.',
      'red.red_cambio':
        'A rede mudou durante a busca, então ela foi interrompida. Busque novamente.',
      'proyectos.paso_generar_no_omitible':
        'As etapas que criam o projeto com o comando oficial não podem ser ignoradas.',
      'proyectos.sin_venv':
        'Falta o ambiente virtual .venv: execute antes «Criar o ambiente virtual».',
      'ia.reglas_bloque_alterado':
        'O bloco do WolfCore Dev (entre as suas marcas) não pode ser alterado, removido nem adicionado aqui: edite só o que está fora.',
      'ia.reglas_secreto':
        'O novo texto parece conter uma chave ou um segredo: não é guardado. Estes arquivos costumam ir para o repositório.',
      'ia.plantillas_grande':
        'O ficheiro tem mais de {maximo} KB: não parece um ficheiro de modelos e nada foi importado.',
      'ia.plantillas_clave':
        'O ficheiro traz um campo de chave («{campo}»): por segurança nada foi importado. Os modelos nunca levam chaves.',
      'ia.plantillas_url':
        'O endereço de «{nombre}» não é http(s) seguro ou não é o oficial do seu tipo: nada foi importado.',
      'ia.plantillas_nombre_repetido':
        'O nome «{nombre}» aparece duas vezes: altere-o para importar.',
      'ia.plantillas_nombre_existe':
        'Já existe um fornecedor chamado «{nombre}»: dê-lhe outro nome para o importar.',
      'ia.plantillas_invalidas':
        'O arquivo de predefinições não é válido ou traz algo indevido (uma chave, um endereço inseguro ou campos a mais): nada foi importado.',
      'ia.plantillas_sin_confirmar': 'Confirme que quer importar as predefinições de provedor.',
      'conversor.rango_invalido':
        'As páginas indicadas não são válidas: use números dentro do documento, como 1-3, 5.',
      'conversor.pocos_pdf': 'São necessários entre 2 e 50 PDFs para unir.',
      'herramientas.fuente_no_es_tuya':
        'Essa fonte não está instalada para o seu usuário: só é possível remover as de usuário.',
      'plantillas.sin_archivos':
        'A pasta não tem arquivos para guardar: tudo o que havia ficou de fora (por exemplo .env, vendor ou node_modules).',
      'herramientas.politica_directiva':
        'Uma diretiva da sua organização define a política de execução do PowerShell: não pode ser alterada daqui.',
      'herramientas.fuente_fallo':
        'Não foi possível instalar a fonte. Verifique a sua ligação à internet e tente novamente.',
      'doctor.puerto_huerfano':
        'A porta {puerto} de {servicio} está presa por um processo do WolfCore Dev que ficou solto ({proceso}).',
      'doctor.puerto_mismo':
        'O {servicio} já está aberto fora do WolfCore Dev ({programa}). Você pode usá-lo como está ou fechá-lo para que o WolfCore Dev o gerencie.',
      'herramientas.mejora_sin_gpu':
        'Não há uma GPU compatível com Vulkan: usa-se o método clássico, que não é IA.',
      'herramientas.redimension_medida': 'A medida para redimensionar não é válida.',
      'herramientas.redimension_salida':
        'O resultado ({ancho}×{alto} px) passaria do limite seguro ({maximo}).',
      'herramientas.svg_invalido': 'O SVG contém elementos que não podem ser guardados.',
      'herramientas.mejora_entrada_grande':
        'A imagem ({ancho}×{alto} px) é grande demais para ser melhorada com esse fator: o resultado passaria de {maximo}.',
      'herramientas.mejora_no_instalada': 'O programa de melhoria com IA não está instalado.',
      'herramientas.ohmyposh_no_instalado': 'O Oh My Posh não está instalado: instale-o primeiro.',
      'herramientas.ohmyposh_alterado':
        'O programa do Oh My Posh mudou desde a instalação, então o seu perfil não é gravado. Instale-o novamente.',
      'herramientas.mejora_fallo': 'O programa de melhoria não conseguiu processar a imagem.',
      'herramientas.mejora_plazo': 'A melhoria demorou mais de {segundos} s e foi cancelada.',
      'herramientas.mejora_cancelada': 'Melhoria cancelada.',
      'herramientas.mejora_ocupada': 'Já há uma melhoria em curso: aguarde até que termine.',
      'bd.diagrama_invalido': 'Não foi possível salvar o diagrama: o conteúdo não é válido.',
      'ia.combo_cambio':
        'O .env mudou desde a pré-visualização: veja-a de novo antes de aplicar o combo.',
      'ia.combo_quita_clave':
        'O bloco de IA do .env tem uma chave guardada: aplicar o combo a removeria. Confirme à parte que quer removê-la.',
      'ia.reglas_sin_confirmar': 'Confirme que quer escrever as regras no arquivo do projeto.',
      'ia.reglas_cambio':
        'O arquivo mudou desde a pré-visualização: veja-a de novo antes de escrever.',
      'ia.reglas_marcas_rotas':
        'As marcas do WolfCore Dev no arquivo estão incompletas ou repetidas: corrija-as manualmente; nada foi alterado.',
      'ia.reglas_demasiado_grande': 'O arquivo é grande demais (mais de 1 MiB): não foi alterado.',
      'ia.combo_invalido':
        'O combo não é válido: revise o nome, o provedor, o modelo, o agente e os reservas.',
      'ia.combo_no_existe': 'O combo não existe mais.',
      'lobo.pregunta_invalida': 'Escreva uma pergunta de até 800 caracteres.',
      'lobo.datos_sensibles': 'A pergunta parece conter uma chave ou um segredo: nada foi enviado.',
      'lobo.nube_sin_confirmar':
        'Para usar um provedor na nuvem, aceite antes o aviso: a pergunta sai do seu computador.',
      'lobo.sin_modelo_local':
        'Não há um modelo local do Ollama disponível: ligue o Ollama e instale um modelo, ou escolha um provedor na nuvem.',
      'lobo.sin_respuesta': 'O assistente não devolveu nenhuma resposta. Tente de novo.',
      'lobo.demasiadas':
        'O Zen-Pas já tem perguntas em andamento: espere terminarem ou cancele-as.',
      'lobo.argumento_invalido': 'Dado inválido ({campo}).',
      'ia.combo_sin_confirmar': 'Confirme que quer aplicar o combo ao arquivo .env do projeto.',
      'ia.combo_datos_sensibles':
        'O texto parece conter uma chave ou um segredo: nada foi enviado ao provedor.',
      'asistentes.no_existe': 'Esse assistente não é compatível.',
      'asistentes.no_instalado': '{asistente} não está instalado.',
      'asistentes.no_compatible': '{asistente} ainda não pode ser conectado.',
      'asistentes.enlace_rechazado':
        '{archivo} é um link (simbólico ou junção): não foi modificado.',
      'asistentes.vista_desfasada':
        'O arquivo mudou depois da pré-visualização. Revise-a novamente.',
      'asistentes.sin_carpeta': 'A pasta de configuração de {asistente} não existe.',
      'asistentes.entrada_no_editable':
        'A entrada wolfcore de {archivo} tem um formato que não pode ser editado sem risco; edite-a manualmente.',
      'git.cambios_locales':
        'Há alterações não salvas na pasta: salve-as (commit) ou descarte-as antes de trazer mudanças. Nada foi alterado.',
      'git.divergencia':
        'O branch divergiu do remoto (há commits locais e remotos diferentes): resolva manualmente. Nada foi alterado.',
      'git.sin_upstream':
        'O branch atual não acompanha nenhum branch remoto: não há de onde trazer mudanças.',
      'git.sin_rama': 'O repositório está em um commit solto (sem branch): nada foi alterado.',
      'git.traer_fallo': 'Não foi possível trazer as alterações: {detalle}',
      'git.traer_sin_red':
        'Não foi possível trazer as alterações: parece não haver conexão. Verifique sua internet e tente de novo.',
      'github.sin_sesion':
        'Não há uma sessão do GitHub com permissão para este repositório. Entre no GitHub e tente de novo.',
      'git.no_repositorio': 'A pasta não é um repositório git.',
      'git.destino_no_vacio': 'A pasta de destino não está vazia.',
      'git.destino_es_archivo': 'O destino é um arquivo, não uma pasta.',
      'git.no_encontrado': 'O git não foi encontrado: instale-o primeiro.',
      'git.gh_no_encontrado': 'O GitHub CLI (gh) não foi encontrado: instale-o primeiro.',
      'git.plazo': 'O clone passou do prazo de {minutos} min e foi cancelado.',
      'git.token_invalido': 'O token do GitHub não é válido.',
      'git.url_con_credenciales': 'A URL não deve conter usuário nem senha: use um token separado.',
      'servicios.desconocido': 'Serviço desconhecido: {id}.',
      'servicios.no_instalado': '{nombre} não está instalado. Instale-o em Serviços.',
      'servicios.puerto_invalido': 'A porta deve ser um número entre 1024 e 65535.',
      'servicios.puerto_web_rango': 'A porta deve ser 80, 443 ou um número entre 1024 e 65535.',
      'servicios.puerto_privilegiado':
        'A porta {puerto} exige permissões de administrador neste sistema e o WolfCore Dev não as pede. Use a {alternativo}.',
      'servicios.puerto_web_repetido': 'A porta HTTP e a HTTPS não podem ser a mesma.',
      'servicios.puerto_reservado_web':
        'A porta {puerto} está reservada pelo sistema: escolha outra.',
      'arranque.servicio_invalido': 'O serviço «{id}» não admite a inicialização automática.',
      'arranque.proceso_no_existe': 'O processo «{id}» não existe mais.',
      'arranque.grupo_no_existe': 'O grupo de inicialização «{id}» não existe mais.',
      'servicios.puerto_asignado': 'A porta {puerto} já está atribuída a {otro}.',
      'servicios.puerto_ocupado':
        'A porta {puerto} está sendo usada por {nombre} (PID {pid}). Feche-o ou escolha outra porta.',
      'servicios.confirmacion_borrado': 'Para apagar os dados de {nombre}, digite "{id}".',
      'servicios.ftp_no_disponible': 'O servidor FTP não está disponível.',
      'sistema.sin_cliente_ftp':
        'Não há um cliente FTP associado neste computador. Instale um (por exemplo, o FileZilla) ou copie o endereço.',
      'servicios.mailpit_no_responde': 'O Mailpit não responde. Inicie-o em Serviços.',
      'servicios.no_encendio': '{nombre} não chegou a ligar. Confira Serviços e os registros dele.',
      'servicios.iniciar_todo_fallos':
        'Iniciar tudo não conseguiu ligar: {nombres}. Confira Serviços e os registros deles.',
      'servicios.respaldo_fallo':
        '{nombre} não foi atualizado: o backup prévio falhou e nada foi alterado.',
      'servicios.espacio_insuficiente':
        'Não há espaço para copiar os dados: são necessários {necesarios} MB e há {libres} MB livres.',
      'servicios.actualizacion_revertida':
        'A versão {version} não iniciou; {nombre} voltou para {anterior}. O backup foi mantido.',
      'servicios.restauracion_fallo':
        'A nova versão não iniciou e não foi possível devolver os dados de {nombre}. Nada foi ligado: os dados afetados estão em {fallida} e o backup em {respaldo}.',
      'servicios.otra_rama':
        '{nombre} {version} é de uma versão principal diferente: crie-a como uma nova instância.',
      'servicios.misma_version': '{id} já usa a versão {version}.',
      'servicios.respaldo_sin_cambio':
        'O conda-forge ainda não tem {nombre} {version}; {id} continua em {anterior}. Tente mais tarde.',
      'servicios.instancia_bloqueada':
        '{nombre} está bloqueada: uma atualização não conseguiu devolver os dados dela. Os dados afetados estão em {fallida} e o backup em {respaldo}. Resolva em Serviços → Versões antes de ligá-la.',
      'servicios.datos_apartados':
        '{nombre} não tem dados na pasta, mas há dados separados de uma atualização: nenhuma pasta vazia será criada. Confira Serviços → Versões.',
      'servicios.puerto_reservado':
        'A porta {puerto} está reservada pelo sistema ({desde}–{hasta}): escolha outra.',
      'servicios.clave_insuficiente':
        'A chave mestra de {nombre} é curta demais: não inicia sem uma chave segura.',
      'servicios.borrado_con_bloqueo':
        '{nombre} tem uma instância bloqueada depois de uma atualização: resolva isso antes de apagar os dados.',
      'servicios.config_no_revertida':
        '{nombre} {version} não iniciou e não foi possível voltar para {anterior} na configuração. Escolha {anterior} de novo em Serviços → Versões.',
      'servicios.puerto_revertido_apagada':
        '{nombre} não iniciou na nova porta; voltou para a {anterior}, mas também não iniciou ali: ficou desligada na porta {anterior}.',
      'servicios.puerto_no_revertido':
        '{nombre} não iniciou na porta {nuevo} e não foi possível voltar para a {anterior} na configuração: ficou desligada.',
      'instancias.id_invalido': 'O identificador da instância não é válido.',
      'instancias.no_existe': 'A instância {id} não existe.',
      'instancias.existe': 'A instância {id} já existe.',
      'instancias.una_sola': '{nombre} admite uma única instância.',
      'instancias.ultima': '{id} é a única instância: não é possível removê-la.',
      'instancias.sin_puerto_libre': 'Não foi encontrada uma porta livre para a instância.',
      'instancias.confirmacion': 'Para continuar, digite "{id}".',
      'instancias.sin_datos': '{id} não tem dados na pasta: escolha um backup para restaurar.',
      'instancias.respaldo_no_existe': 'Esse backup de {id} não existe.',
      'instancias.respaldo_en_uso':
        'Essa cópia é necessária para {id}, que está bloqueada: resolva isso antes.',
      'instancias.version_requerida':
        'Não se sabe a qual versão voltar {id}: escolha uma versão instalada da mesma versão principal.',
      'instalador.version_en_uso':
        'Não é possível desinstalar {servicio} {version}: a instância {instancia} a usa.',
      'limpieza.sin_confirmar': 'É preciso confirmar para limpar versões.',
      'limpieza.seleccion_invalida': 'A seleção de versões não é válida.',
      'limpieza.en_curso': 'Já há uma limpeza de versões em andamento.',
      'limpieza.no_existe': '{servicio} {version} já não está instalada.',
      'limpieza.en_uso': '{servicio} {version} passou a estar em uso: não foi removida.',
      'limpieza.ruta_insegura':
        'A pasta de {servicio} {version} não é segura (um link ou um caminho fora de bin): não foi tocada.',
      'limpieza.version_bloqueada':
        '{servicio} {version} tem arquivos em uso ou bloqueados: não foi removida nem deixada pela metade.',
      'limpieza.otro_volumen':
        '{servicio} {version} está em outro disco que a pasta temporária de dados: não deu para movê-la inteira e não foi tocada.',
      'limpieza.contenido_ajeno':
        '{servicio} {version} tem pacotes instalados por você (npm, pip…): é preciso aceitar perdê-los para removê-la.',
      'limpieza.destino_ocupado':
        'Já existe uma pasta de {servicio} {version} em bin: não é sobrescrita. Remova-a antes de recuperar a outra.',
      'bd.encender_servicio': 'Ligue {nombre} para administrar os bancos dele.',
      'bd.sin_credenciales': 'Não há credenciais salvas de {nombre}.',
      'bd.confirmacion_borrado': 'Para apagar o banco {nombre}, digite o nome exato dele.',
      'bd.vector_sin_bases': 'Escolha pelo menos um banco.',
      'bd.vector_demasiadas': 'Há bancos demais em uma única operação.',
      'bd.vector_ocupado': 'Já há outra operação do pgvector em andamento. Aguarde o término.',
      'bd.vector_confirmacion': 'Confirme a operação para continuar.',
      'bd.vector_no_instalado':
        'O pgvector não está instalado: use "Instalar pgvector" em Bancos de dados.',
      'bd.usuario_privilegiado':
        'O usuário {usuario} é um administrador ou uma função do sistema: escolha um usuário próprio para o projeto.',
      'bd.env_sin_confirmar': 'Confirme a alteração do .env antes de gravá-la.',
      'bd.env_cambio':
        'O .env mudou desde que a prévia foi mostrada. Revise as alterações de novo e confirme outra vez.',
      'bd.env_enlace':
        'O .env deste projeto é um link ou está fora da pasta dele. Não foi modificado: mude a porta manualmente.',
      'bd.env_no_aplicable':
        'O .env deste projeto não pode ser alterado automaticamente. Mude a porta manualmente.',
      'bd.env_no_confiado': p12Pt.codigos['bd.env_no_confiado'],
      'bd.env_instancias':
        'As instâncias indicadas não são duas instâncias diferentes do mesmo motor.',
      'bd.env_base_no_copiada':
        'O banco de dados {base} não está em {destino}. O .env não foi alterado.',
      'bd.usuario_en_uso':
        'Outro projeto já usa o usuário {usuario}: a senha dele não é alterada para não deixá-lo sem conexão. Nada foi criado.',
      'bd.rol_sin_login':
        'O usuário {usuario} existe, mas não pode fazer login (função sem LOGIN ou regra de acesso do servidor). Nada foi alterado.',
      'bd.usuario_clave_distinta':
        'O usuário {usuario} já existe com outra senha. Use a senha atual dele: ela não é alterada para não deixar outros projetos sem conexão.',
      'bd.mongosh_faltante': 'Falta o mongosh: instale-o em Serviços para administrar o MongoDB.',
      'tuneles.sitio_no_encontrado': 'O projeto não foi encontrado.',
      'tuneles.sitio_no_confiable': p12Pt.codigos['tuneles.sitio_no_confiable'],
      'tuneles.confirmacion_requerida':
        'Publicar {dominio} na internet exige confirmação no WolfCore Dev.',
      'tuneles.confirmacion_obsoleta':
        'O túnel de {dominio} mudou depois de confirmado: confirme de novo.',
      'tuneles.cloudflared_no_instalado':
        'O cloudflared não está instalado. Instale-o em Serviços.',
      'tuneles.proveedor_no_disponible': 'O provedor de túnel {proveedor} não está disponível.',
      'tuneles.cloudflare_sin_cuenta':
        'Conecte primeiro a sua conta da Cloudflare nas opções do túnel.',
      'tuneles.cloudflare_sin_credencial':
        'Este túnel não tem credencial salva: crie-o de novo nas opções do túnel.',
      'tuneles.cloudflare_datos_invalidos':
        'O nome do túnel (minúsculas, números e hífens) ou o domínio público não são válidos.',
      'tuneles.cloudflare_conexion_en_curso': 'Já há uma conexão com a Cloudflare em andamento.',
      'tuneles.cloudflare_dominio_distinto':
        'A Cloudflare registrou {registrado} em vez de {dominio}: o domínio não pertence à zona que você autorizou. Apague esse registro no painel da Cloudflare.',
      'tuneles.cloudflare_conexiones_activas':
        'O túnel {nombre} tem conexões ativas (o cloudflared exige -f para apagá-lo). Feche-o em todos os computadores onde esteja aberto e tente de novo, ou use «Esquecer só aqui».',
      'tuneles.nombre_en_uso': 'O túnel {nombre} já é usado por outro site.',
      'tuneles.abrir_al_iniciar_no_aplica':
        'Só os túneis do Cloudflare com nome (o seu domínio) podem abrir ao iniciar.',
      'tuneles.dominio_en_uso': 'O domínio {dominio} já é usado por outro site.',
      'tuneles.confirmacion_olvidar': 'Esquecer ou recriar o túnel {nombre} exige confirmação.',
      'tuneles.cloudflare_fallo': 'O cloudflared não conseguiu concluir a operação: {detalle}',
      'tuneles.credencial_no_protegida':
        'Não foi possível restringir a credencial ao usuário, por isso não foi usada.',
      'tuneles.sin_cifrado':
        'A criptografia do sistema não está disponível: não é possível salvar credenciais.',
      'tuneles.token_invalido':
        'O token não é válido: apenas letras, números e _ . - (de 8 a 200 caracteres). Guarde-o novamente nas opções do túnel.',
      'tuneles.binario_alterado':
        'O ficheiro do {nombre} instalado já não é o que foi verificado na instalação, por isso não será utilizado. Reinstale-o em Serviços.',
      'tuneles.ngrok_no_instalado':
        'O ngrok não está instalado neste computador. Instale-o em ngrok.com e tente novamente.',
      'tuneles.ngrok_sin_token': 'Falta o token do ngrok: guarde-o nas opções do túnel.',
      'tuneles.expose_sin_token': 'Falta o token do Expose: guarde-o nas opções do túnel.',
      'tuneles.tailscale_no_instalado':
        'O Tailscale não está instalado neste computador. O WolfCore Dev não o instala: obtenha-o em tailscale.com.',
      'tuneles.tailscale_sin_sesion':
        'O Tailscale não tem a sessão iniciada: inicie sessão no Tailscale e tente novamente.',
      'tuneles.tailscale_puerto_ocupado':
        'O Tailscale já publica algo na porta HTTPS {puerto}. O WolfCore Dev não a substitui: retire-o com o Tailscale e tente novamente.',
      'lan.sitio_no_encontrado': 'O site não foi encontrado.',
      'lan.confirmacion_requerida':
        'Compartilhar {dominio} na rede local exige confirmação no WolfCore Dev.',
      'lan.datos_reales':
        '{dominio} tem dados reais: não é compartilhado na rede local, nem com confirmação. Use uma cópia sem dados de clientes.',
      'lan.sin_red':
        'Não há uma rede local conectada (Wi-Fi ou Ethernet). Conecte-se a uma rede e tente novamente.',
      'lan.ip_no_valida':
        'O endereço {ip} já não é um da sua rede local. Abra o diálogo novamente e confirme de novo.',
      'lan.requiere_https': '{dominio} redireciona para HTTPS: compartilhe-o com a opção HTTPS.',
      'lan.sin_puertos':
        'Não há portas livres entre 8100 e 8199 para a rede local (os sites compartilhados e o link da CA usam essa faixa). Pare de compartilhar um site ou feche o diálogo da CA e tente novamente.',
      'tuneles.expose_no_instalado':
        'O Expose não está instalado. No Windows só funciona com o expose.phar: coloque-o em {carpeta}.',
      'tuneles.expose_datos_reales':
        'O Expose não se usa com sites com dados reais: o seu inspetor de pedidos fica visível em toda a rede local. Use outro provedor.',
      'tuneles.datos_reales':
        '{dominio}: tem dados de clientes; desative «dados reais» no seu cartão para poder expô-lo.',
      'tuneles.confirmacion_requerida_tailnet':
        'Partilhar {dominio} com a sua tailnet exige confirmação no WolfCore Dev.',
      'tuneles.tailscale_estado_ilegible':
        'Não foi possível ler o que o Tailscale já publica neste computador, por isso nada foi aberto para não o substituir. Verifique se o Tailscale está em execução e tente novamente.',
      'tuneles.tailscale_no_habilitado':
        'O Serve ou o Funnel não está ativado na sua tailnet. Ative-o em {enlace} e tente novamente.',
      'tuneles.ngrok_desactualizado':
        'O seu ngrok é uma versão antiga que não suporta o que o WolfCore Dev precisa. Atualize-o (ngrok update) e tente novamente.',
      'hosts.dominio_invalido': 'Há um domínio inválido.',
      'hosts.tiempo_agotado':
        'Não houve resposta à permissão de administrador em {segundos} s; o arquivo hosts ficou como estava.',
      'https.sin_dominio': 'Um certificado precisa de pelo menos um domínio.',
      'https.sin_autoridad':
        'A autoridade certificadora do WolfCore Dev não existe. Instale a CA em Configurações › HTTPS antes de emitir certificados.',
      'clientehttp.peticion_invalida': 'Dado inválido na requisição: {campo}.',
      'clientehttp.variable_sin_definir':
        'A variável «{nombre}» não está definida no ambiente ativo.',
      'clientehttp.secreto_faltante':
        'Falta um valor secreto guardado: digite-o de novo e salve a requisição ou o ambiente.',
      'clientehttp.secreto_no_guardado':
        'Não foi possível guardar um valor secreto: ele não pode ter quebras de linha nem passar de 16 KB, e a criptografia do sistema deve estar disponível.',
      'clientehttp.url_invalida': 'A URL não é válida.',
      'clientehttp.url_con_credenciales':
        'A URL não pode levar usuário nem senha: use a aba de autenticação.',
      'clientehttp.protocolo': 'Somente URLs http:// e https:// são aceitas.',
      'clientehttp.cabecera_invalida': 'O cabeçalho «{nombre}» não é válido.',
      'clientehttp.cuerpo_grande': 'O corpo da requisição passa de 1 MB.',
      'clientehttp.plazo': 'A requisição excedeu o prazo de {segundos} s.',
      'clientehttp.cancelado': 'Requisição cancelada.',
      'clientehttp.sin_conexion':
        'Não foi possível conectar ({motivo}). Confira o endereço, a porta e se o servidor está ligado.',
      'clientehttp.certificado': 'Não foi possível verificar o certificado do servidor ({motivo}).',
      'clientehttp.demasiadas_redirecciones': 'Mais de {max} redirecionamentos seguidos.',
      'clientehttp.curl_invalido': 'O texto não é um comando curl válido.',
      'clientehttp.curl_grande': 'O texto do curl é grande demais (máximo de 64 KB).',
      'clientehttp.no_existe': 'O item não existe mais.',
      'clientehttp.limite': 'O limite de itens guardados foi atingido.',
      'ejemplohttp.no_arranca': 'Não foi possível iniciar o servidor de exemplo.',
      'laboratoriogit.sin_git': 'Não há git instalado neste computador.',
      'laboratoriogit.orden_invalida': 'Esse comando não está na lista do laboratório.',
      'laboratoriogit.nombre_invalido':
        'O nome só pode ter letras, números, hífen e sublinhado (até 30 caracteres).',
      'laboratoriogit.mensaje_invalido':
        'A mensagem deve ter uma linha, até 200 caracteres e não começar por «-».',
      'laboratoriogit.archivo_invalido': 'Esse arquivo não é um dos de prática.',
      'laboratoriogit.contenido_invalido': 'O conteúdo deve ser texto de até 2000 caracteres.',
      'laboratoriogit.ruta_insegura':
        'A pasta do laboratório não é a esperada, então não será tocada.',
      'laboratoriogit.fallo_sistema':
        'O sistema não permitiu preparar ou usar a pasta do laboratório. Experimente «Reiniciar laboratório».',
      'herramientas.pid_invalido': 'O PID não é válido.',
      'herramientas.pid_sistema': 'O PID {pid} é do sistema e não pode ser encerrado.',
      'herramientas.proceso_propio':
        'Não é possível encerrar o WolfCore Dev nem o processo que o iniciou.',
      'herramientas.proceso_inexistente': 'O processo {pid} não existe mais.',
      'procesos.acceso_denegado':
        'Não foi possível encerrar {nombre} (PID {pid}): acesso negado. Ele foi aberto com permissões de administrador ou com outra conta.',
      'procesos.no_elevable':
        '{nombre} (PID {pid}) não é um servidor do WolfCore Dev: não se oferece encerrá-lo com permissões de administrador.',
      'procesos.sin_confirmar': 'Falta a confirmação para encerrar o processo.',
      'procesos.elevado_cancelado':
        'A permissão de administrador foi cancelada; nada foi encerrado.',
      'procesos.elevado_tiempo':
        'Ninguém aceitou a permissão de administrador a tempo; nada foi encerrado.',
      'procesos.elevado_cambio':
        'O processo {pid} mudou desde que foi listado; nada foi encerrado. Atualize a lista.',
      'procesos.elevado_fallo':
        'Não foi possível encerrar {nombre} (PID {pid}) nem com permissões de administrador. Reinicie o computador para liberá-lo.',
      'procesos.elevado_no_disponible':
        'Encerrar com permissões de administrador não está disponível aqui.',
      'herramientas.sin_editor':
        'Nenhum editor de código foi encontrado. Instale um (VS Code, Cursor, PhpStorm, Sublime Text…).',
      'herramientas.editor_no_instalado':
        '{nombre} não está instalado. Escolha outro editor em Configurações.',
      'herramientas.editor_invalido': 'Esse editor não é válido.',
      'herramientas.carpeta_sitio_inexistente': 'A pasta do projeto não existe.',
      'herramientas.ruta_no_absoluta': 'O caminho deve ser absoluto.',
      'herramientas.sin_seleccion': 'Escolha pelo menos um item.',
      'herramientas.dominio_invalido': 'Há um domínio ou IP inválido.',
      'herramientas.demasiados_dominios':
        'Um certificado admite no máximo {maximo} domínios ou IPs.',
      'buscar.consulta_invalida': 'Digite o que buscar (até 500 caracteres).',
      'buscar.raiz_invalida': 'A pasta ou o arquivo não existe ou não é válido.',
      'buscar.regex_invalida': 'A expressão regular não é válida.',
      'buscar.regex_lenta':
        'A expressão regular demora demais: simplifique-a ou use texto literal.',
      'buscar.demasiadas': 'Já há {maximo} buscas em andamento: cancele uma ou aguarde.',
      'buscar.ruta_vetada': 'Essa pasta é de dados do WolfCore Dev: não é pesquisada.',
      'buscar.resultado_caducado': 'Esse resultado não está mais disponível: busque de novo.',
      'buscar.resultado_invalido': 'Esse resultado não pode ser aberto.',
      'diff.raiz_invalida': 'Escolha duas pastas que existam e não sejam links.',
      'diff.ruta_vetada': 'Essa pasta é de dados do WolfCore Dev: não é comparada.',
      'diff.cancelado': 'Comparação cancelada.',
      'diff.plazo': 'A comparação levou mais de {segundos} s e foi cancelada.',
      'diff.memoria': 'A comparação precisa de memória demais (mais de {maximo}) e foi cancelada.',
      'diff.ocupado': 'Já há uma comparação em andamento: cancele-a ou aguarde.',
      'diff.caducado': 'Essa comparação não está mais disponível: compare de novo.',
      'diff.archivo_invalido': 'Esse arquivo não pode mais ser comparado: mudou ou desapareceu.',
      'diff.fallo': 'A comparação falhou.',
      'red.sin_confirmar': 'Confirme a ação na janela antes de continuar.',
      'red.rango_no_permitido':
        'Só são exploradas redes privadas (10.x, 172.16 a 172.31 e 192.168.x), de até 254 computadores.',
      'red.sin_adaptador': 'Não há uma rede ativa para explorar.',
      'red.red_publica': 'Em redes públicas, outros computadores não são explorados.',
      'red.perfil_desconocido':
        'Não foi possível verificar se a rede é privada ou pública, então outros computadores não são explorados.',
      'red.ocupado': 'Já há outra operação de Minha rede em andamento: aguarde o término.',
      'red.equipo_no_valido': 'Só são aceitos endereços IPv4 privados da rede local.',
      'red.equipo_desconocido': 'Esse computador não está na lista: leia a rede novamente.',
      'red.mac_invalida': 'O endereço MAC não é válido.',
      'red.alias_invalido': 'Esse nome de dispositivo não é válido.',
      'red.conocidos_llenos': 'Há demasiados dispositivos guardados.',
      'red.recurso_no_valido': 'Esse recurso não está na lista do computador.',
      'red.carpeta_no_valida': 'Essa pasta compartilhada não pode ser removida daqui.',
      'red.lectura_fallo': 'Não foi possível ler a rede deste computador.',
      'red.quitar_fallo': 'Não foi possível parar de compartilhar a pasta.',
      'red.velocidad_fallo': 'Não foi possível medir a velocidade: verifique a conexão.',
      'red.ip_publica_fallo': 'Não foi possível consultar o IP público: verifique a ligação.',
      'compartir.confirmacion_requerida':
        'Compartilhar na internet exige confirmação na janela do WolfCore Dev.',
      'compartir.topes_invalidos':
        'Os limites não são válidos: o limite por arquivo vai de 1 a 4096 MB, o total de 1 a 16384 MB, e o limite por arquivo não pode ser maior que o total.',
      'compartir.ftp_sin_red':
        'Este computador não está conectado a uma rede local: não há com quem compartilhar por FTP.',
      'compartir.ftp_sin_puerto':
        'Não há uma porta livre para o FTP de Compartilhar (2122–2141): feche o programa que as usa.',
      'contenedores.sin_maquina': 'O Podman não tem uma máquina: crie-a primeiro em Contêineres.',
      'contenedores.maquina_existe': 'O Podman já tem uma máquina: não é criada outra.',
      'contenedores.maquina_ocupada': 'Já há uma operação em andamento com a máquina do Podman.',
      'contenedores.maquina_fallo':
        'O Podman não conseguiu concluir a operação com a máquina (código {codigo}). Verifique as mensagens do Podman mostradas.',
      'contenedores.maquina_plazo':
        'A operação com a máquina do Podman demorou demais e foi interrompida.',
      'contenedores.maquina_cancelada': 'Operação com a máquina do Podman cancelada.',
      'compartir.ftp_subir_archivo':
        'Para permitir envios, compartilhe uma pasta (não um arquivo).',
      'compartir.destino_sitio':
        'A pasta de um site ou projeto (nem nada dentro dela) não serve para receber arquivos: escolha outra.',
      'ia.ollama_ajeno':
        'Ligue o Ollama do WolfCore Dev para baixar ou apagar modelos: este Ollama é gerido por outro programa.',
      'compartir.ocupado': 'Já há algo compartilhado: deixe de compartilhar primeiro.',
      'compartir.ruta_invalida': 'Escolha uma pasta ou um arquivo que exista.',
      'compartir.duracion_invalida': 'Escolha 15 minutos, 1 hora, 24 horas ou 7 dias.',
      'compartir.proveedor_invalido': 'Esse túnel não é aceito: use Cloudflare ou ngrok.',
      'compartir.raiz_unidad':
        'A raiz de uma unidade não é compartilhada. Escolha uma pasta dentro dela.',
      'compartir.carpeta_usuario':
        'A pasta pessoal inteira (ou uma que a contenha) não é compartilhada. Escolha uma subpasta.',
      'compartir.carpeta_datos': 'A pasta de dados do WolfCore Dev não é compartilhada.',
      'compartir.sitio_datos_reales':
        'Um site com dados reais (nem nada dentro dele) não é compartilhado.',
      'compartir.carpeta_secretos':
        'Essa pasta guarda chaves (.ssh, .aws, .git…) e não é compartilhada.',
      'compartir.carpeta_sistema': 'As pastas do sistema não são compartilhadas.',
      'compartir.archivo_sensible':
        'Esse arquivo parece guardar um segredo ou dados reais e não é compartilhado.',
      'compartir.carpeta_perfil':
        'Os dados dos programas do usuário (AppData, .claude, .config…) não são compartilhados.',
      'compartir.archivo_grande':
        'Esse arquivo é grande demais para ser revisado e não é uma mídia nem um pacote: não é compartilhado.',
      'compartir.tunel_sin_url': 'O túnel não deu o seu endereço em {segundos} s. Tente de novo.',
      'compartir.tunel_cerrado': 'O túnel foi fechado antes de terminar de abrir.',
      'compartir.fallo': 'Não foi possível compartilhar.',
      'inspector.puerto_invalido':
        'Escolha uma porta entre {min} e 65535, ou deixe vazio para usar uma livre.',
      'inspector.puerto_ocupado':
        'A porta {puerto} já está em uso. Escolha outra ou deixe vazio para usar uma livre.',
      'inspector.inactivo': 'O inspetor não está escutando. Clique em «Iniciar» primeiro.',
      'inspector.peticion_no_existe':
        'Essa requisição não está mais aqui: foi limpa ou saiu pelo limite de memória.',
      'inspector.respuesta_invalida':
        'A resposta não é válida ({campo}). Revise o código (200-599), os cabeçalhos e o corpo (até 64 KB).',
      'inspector.metodo_no_reenviable': 'O método {metodo} não pode ser reenviado.',
      'inspector.cuerpo_no_reenviable':
        'O corpo está truncado ou é binário: não pode ser reenviado como está.',
      'inspector.confirmacion_requerida':
        'Expor o inspetor na internet precisa ser confirmado na janela. Nada foi aberto.',
      'inspector.secreto_invalido': 'Cole o segredo do webhook (de 1 a 1024 caracteres).',
      'inspector.fallo': 'Não foi possível concluir a ação do inspetor.',
      'disco.raiz_invalida': 'Escolha uma pasta ou unidade que exista e possa ser lida.',
      'disco.cancelado': 'Análise cancelada.',
      'info.ruta_invalida': 'O caminho não é válido: deve ser absoluto e local.',
      'info.no_existe': 'O arquivo ou a pasta não existe.',
      'info.sin_ruta':
        'Este item não é um arquivo do disco (por exemplo, um anexo ou algo dentro de um zip): salve-o primeiro numa pasta.',
      'info.enlace': 'É um link: escolha o arquivo ou a pasta de destino.',
      'info.hash_grande': 'O arquivo tem mais de {maximo} MB: os hashes não são calculados.',
      'disco.plazo': 'A análise demorou mais de {minutos} min e foi cancelada.',
      'disco.memoria': 'A análise precisa de memória demais (mais de {maximo}).',
      'disco.ocupado': 'Já há uma análise em andamento: cancele-a ou aguarde.',
      'disco.caducado': 'Essa análise não está mais disponível: analise novamente.',
      'disco.entrada_invalida': 'Essa pasta não existe mais ou mudou: analise novamente.',
      'disco.fallo': 'A análise falhou.',
      'terminal.no_abrio': 'Não foi possível abrir o terminal.',
      'terminal.no_instalada':
        '{nombre} não está instalado. Escolha outro terminal em Configurações.',
      'wsl.no_disponible': 'O WSL não está disponível neste computador.',
      'wsl.distro_invalida': 'Essa distribuição não existe ou não pode ser aberta.',
      'terminal.invalida': 'Esse terminal não é válido.',
      'terminal.powershell_restringido':
        'O PowerShell está em modo de linguagem restrito neste computador (política da organização ou AppLocker): o WolfCore Dev não consegue abrir o terminal. Abra-o você mesmo na pasta do projeto.',
      'proyectos.no_existe': 'O projeto não existe.',
      'sitios.subdominios_cambiaron':
        'Os subdomínios ou o arquivo hosts mudaram desde a pré-visualização: revise-os e salve de novo.',
      'sitios.bajo_demanda_invalido':
        'Início sob demanda inválido: os minutos devem estar entre 5 e 1440.',
      'sitios.subdominio_invalido':
        'Subdomínio inválido: use letras, números e hífens, sem pontos nem espaços.',
      'sitios.dominio_invalido':
        'O domínio {dominio} não é válido: use letras, números, hifens e pontos, com uma extensão como .test.',
      'sitios.dominio_publico_sin_confirmar':
        '{dominio} existe na internet: confirme que este site encobrirá o real neste computador para usá-lo.',
      'sitios.subdominio_ocupado': '{dominio} já é um domínio do site {sitio}.',
      'sitios.subdominios_sin_confirmar':
        'Confirme a alteração do arquivo hosts antes de salvar os subdomínios.',
      'sitios.datos_reales_sin_confirmar':
        'Desativar «dados reais» de «{nombre}» exige confirmá-lo no WolfCore Dev.',
      'sitios.datos_reales_borrar_sin_confirmar':
        'Apagar «{nombre}», que tem dados de clientes, exige confirmá-lo no WolfCore Dev.',
      'sitios.datos_reales_cancelado': '«Dados reais» ficou ativado em «{nombre}».',
      'sandbox.no_disponible': 'O Windows Sandbox não está disponível neste computador.',
      'sandbox.cambio':
        'A configuração ou o projeto mudaram desde que foram mostrados. Carregue de novo em «Abrir no Windows Sandbox».',
      'sandbox.externas_sin_confirmar':
        'O projeto tem ligações a pastas de fora: confirme à parte que também serão visíveis.',
      'sandbox.arbol_grande':
        'A pasta do projeto é grande demais para verificar as ligações (mais de {entradas} entradas ou {segundos} s). Nada foi aberto.',
      'sandbox.carpeta_protegida':
        'Essa pasta é o seu perfil de utilizador, uma das pastas principais dele ou uma pasta do sistema: não é aberta no Windows Sandbox.',
      'sandbox.carpeta_no_existe': 'Essa pasta não existe mais. Escolha-a novamente.',
      'sandbox.sin_confirmar': 'Confirme a ação na janela do WolfCore Dev antes de continuar.',
      'sandbox.ocupado': 'O Windows Sandbox já está sendo ativado. Aguarde a conclusão.',
      'sandbox.no_activable':
        'Não é possível ativar o Windows Sandbox daqui neste momento. Verifique o estado novamente.',
      'sandbox.reinicio_fallo':
        'Não foi possível agendar nem cancelar a reinicialização. Faça isso pelo menu Iniciar do Windows.',
      'sandbox.confirmacion_requerida':
        'Abrir no Windows Sandbox exige confirmação na janela do WolfCore Dev. Nada foi aberto.',
      'proyectos.no_confiado': p12Pt.codigos['proyectos.no_confiado'],
      'proyectos.receta_en_curso': 'Já há uma receita em andamento para este projeto.',
      'proyectos.paso_no_omitible': 'A etapa "Criar o site" não pode ser pulada.',
      'workspaces.no_existe': 'Esse workspace não existe.',
      'workspaces.invalido': 'O workspace não é válido: revise o nome e os itens.',
      'workspaces.captadores_exclusivos':
        'Dois captadores de e-mail não podem ficar ligados ao mesmo tempo: só um roda.',
      'workspaces.elemento_fallo':
        'Não foi possível concluir a operação com {elemento}. Veja Serviços e os registros.',
      'workspaces.base_no_responde':
        '{elemento} não foi iniciado porque o banco de dados desse projeto não responde.',
      'reverb.no_laravel': 'O Reverb só está disponível em projetos Laravel.',
      'reverb.no_confiado': p12Pt.codigos['reverb.no_confiado'],
      'reverb.sin_paquete':
        'Falta o pacote laravel/reverb: instale-o com composer require laravel/reverb.',
      'reverb.sin_confirmar': 'Confirme que quer ligar o Reverb.',
      'reverb.sin_activar': 'Ligue o Reverb no projeto primeiro.',
      'tareas.cron_invalida':
        'A expressão cron não é válida. Use 5 campos: minuto, hora, dia do mês, mês e dia da semana (por exemplo, 0 3 * * *).',
      'tareas.comando_invalido':
        'Esse comando não é permitido. Use php, node, npm run ou python com um arquivo do projeto, sem código na linha de comando (-r, -e, -c).',
      'tareas.invalida': 'A tarefa não é válida: revise o nome, o horário e o comando.',
      'tareas.no_existe': 'Essa tarefa já não existe.',
      'tareas.sin_confirmar': 'Confirme o comando da tarefa para poder executá-la.',
      'tareas.sitio_no_confiado': p12Pt.codigos['tareas.sitio_no_confiado'],
      'tareas.receta_cambio': p12Pt.codigos['tareas.receta_cambio'],
      'tareas.aislado':
        'Esta é uma pasta de dados de teste (WOLFCORE_DATOS): permita as tarefas agendadas para executá-las.',
      'tareas.carpeta': 'A pasta do projeto não existe: a tarefa não pode ser executada.',
      'tareas.en_curso': 'A tarefa já está em execução.',
      'tareas.demasiadas': 'Há tarefas demais neste projeto (máximo {maximo}).',
      'cli.no_autorizado':
        'O comando da CLI não está autorizado: execute-o de novo com o app WolfCore Dev aberto.',
      'cli.orden_desconocida': 'O WolfCore Dev não conhece esse comando da CLI.',
      'cli.argumentos_invalidos': 'Os argumentos do comando não são válidos.',
      'cli.solicitud_grande': 'A solicitação é grande demais (máximo de {maximo} bytes).',
      'cli.formato_no_admitido': 'A solicitação não tem o formato que a CLI aceita.',
      'cli.plazo':
        'O comando demorou demais: pode ainda estar em andamento. Veja o estado no WolfCore Dev.',
      'cli.ocupado': 'O WolfCore Dev está atendendo comandos da CLI demais: aguarde um momento.',
      'cli.requiere_confirmacion':
        'Este comando publica ou altera algo e exige confirmação (--si) em {sitio}.',
      'cli.requiere_confirmacion_datos_reales':
        '{sitio} tem dados reais: confirme também com a opção de dados reais do comando (o domínio do site).',
      'cli.requiere_confirmacion_global':
        'Alterar o PHP de todos os terminais exige confirmação (--si).',
      'cli.confirmacion_rechazada':
        'A confirmação na janela do WolfCore Dev foi rejeitada ou não estava disponível: nada foi feito.',
      'cli.confirmacion_vencida':
        'Ninguém confirmou a tempo na janela do WolfCore Dev: nada foi feito.',
      'cli.tunel_fallo': 'Não foi possível abrir o túnel. Veja o registro dele no WolfCore Dev.',
      'cli.inicio_fallo':
        'Não foi possível iniciar tudo o que foi pedido. Veja os registros no WolfCore Dev.',
      'cli.parada_fallo':
        'Não foi possível parar tudo o que foi pedido. Veja os registros no WolfCore Dev.',
      'cli.interno': 'Erro interno do servidor da CLI.',
      'cli.proveedor_distinto':
        'O site usa outro provedor de túnel ({proveedor}). Revise e confirme de novo.',
      'cli.sitio_no_encontrado': 'O site {sitio} não existe.',
      'cli.carpeta_invalida':
        'A pasta não existe, é do sistema ou é a pasta de dados do WolfCore Dev.',
      'cli.carpeta_sin_sitio':
        'Essa pasta não pertence a nenhum site do WolfCore Dev: vincule-a primeiro.',
      'cli.ya_vinculada': 'Essa pasta já é o site {sitio}.',
      'cli.tipo_no_soportado':
        'Projetos do tipo {tipo} são criados pela interface do WolfCore Dev.',
      'cli.sitio_sin_php': 'O site {sitio} não usa PHP.',
      'cli.version_no_instalada': '{servicio} {version} não está instalado. Instale-o em Serviços.',
      'cli.fuente_no_existe': 'Esse registro ainda não existe.',
      'cli.token_no_protegido':
        'Não foi possível restringir o arquivo do token ao usuário atual: a CLI não é ativada.',
      'cli.carpeta_ajena':
        'A pasta run/ da pasta de dados pertence a outro usuário: a CLI não é ativada.',
      'cli.ruta_invalida': 'O caminho do WolfCore Dev tem caracteres que o wolf.cmd não aceita.',
      'cli.path_aislado':
        'Com uma pasta de dados de teste (WOLFCORE_DATOS) o PATH do usuário não é alterado.',
      'cli.sin_cliente': 'Esta versão do WolfCore Dev não traz o cliente wolf (falta compilá-lo).',
      'cli.demasiados_dialogos':
        'Confirmações demais no último minuto: aguarde um momento e tente de novo.',
      'cli.error': 'Não foi possível concluir o comando: {detalle}',
      'proyectos.carpeta_no_vacia':
        'A pasta do projeto já tem arquivos: escolha outra ou esvazie-a.',
      'secretos.sin_cifrado':
        'A criptografia do sistema não está disponível: não é possível guardar a senha do usuário próprio. Nada foi alterado.',
      'proyectos.clave_bd_falta':
        'Falta a senha guardada do usuário {usuario}: nada foi gravado. No gerenciador de .env, "Usar usuário próprio" gera uma senha nova.',
      'env.archivo_grande': 'O arquivo de variáveis é grande demais (máximo {maximo}).',
      'env.no_regular': 'O .env não é um arquivo normal: não é lido nem modificado.',
      'env.clave_inexistente': 'A variável {clave} não existe.',
      'env.cambio_invalido': 'Uma alteração do .env não é válida.',
      'env.variable_invalida': 'A alteração da variável {clave} não é válida.',
      'env.solo_lectura': 'A variável {clave} ocupa várias linhas: edite-a à mão no arquivo.',
      'env.usuario_compartido':
        'O banco {base} também é usado pelo projeto {proyecto}: confirme se quer compartilhar o usuário dele.',
      'env.cambio_externo':
        'O .env mudou depois que a pré-visualização foi mostrada: revise-o de novo antes de salvar.',
      'env.meilisearch_no_disponible': 'O Meilisearch não está instalado: instale-o em Serviços.',
      'env.redis_no_disponible': 'O Redis não está instalado: instale-o em Serviços.',
      'env.sin_confirmar': 'Confirme que quer salvar as alterações do .env.',
      'env.versionado':
        'O git já acompanha o .env deste projeto: o próximo commit enviaria seus valores. Confirme à parte para continuar.',
      'env.versionado_desconocido':
        'Não foi possível verificar se o git acompanha o .env deste projeto: confirme à parte para continuar.',
      'env.copia_invalida': 'A cópia do .env não é válida ou não existe mais.',
      'env.sin_base': 'O .env deste projeto não tem conexão com um banco de dados.',
      'env.base_no_resuelta':
        'O banco deste projeto não é de um servidor local do WolfCore Dev: nada foi alterado.',
      'env.motor_no_soportado': 'Por enquanto "Usar usuário próprio" funciona com MySQL e MariaDB.',
      'env.ya_usa_usuario_propio': 'Este projeto já usa um usuário próprio.',
      'plantillas.id_invalido': 'O identificador do modelo não é válido.',
      'plantillas.no_existe': 'O modelo não existe.',
      'plantillas.danada':
        'O modelo está danificado ou foi modificado: não será usado. Apague-o e salve-o de novo.',
      'plantillas.demasiado_grande':
        'O projeto tem arquivos demais ou é grande demais para salvar como modelo (até {maximo} arquivos). Exclua pastas grandes.',
      'plantillas.demasiado_pesada':
        'O projeto é pesado demais para salvar como modelo (até {maximo}). Exclua pastas grandes.',
      'plantillas.exclusion_invalida':
        'Uma das exclusões não é válida (use nomes ou caminhos relativos, sem "..").',
      'plantillas.nombre_invalido': 'O nome do modelo não é válido (de 1 a 60 caracteres).',
      'plantillas.esquema_fallo':
        'Não foi possível ler o esquema do banco do projeto: verifique se o serviço está ligado.',
      'plantillas.base_no_resuelta':
        'Não é possível salvar o modelo: o servidor do banco é remoto ou nenhum serviço local usa essa porta.',
      'plantillas.sin_generador_base':
        'Este tipo de projeto não tem um gerador base: o modelo precisa incluir os arquivos do projeto.',
      'plantillas.exclusiones_nuevas':
        'O modelo traz um arquivo que agora é excluído ({archivo}): salve-o de novo a partir do projeto ou apague-o.',
      'plantillas.motor_distinto':
        'O esquema do modelo é do MySQL e o servidor escolhido é o MariaDB (ou o contrário): pode haver diferenças. Confirme que quer continuar.',
      'bd.sql_no_permitido':
        'O esquema traz uma instrução que não é de estrutura e nada foi executado: {sentencia}',
      'bd.extension_no_permitida':
        'O esquema pede a extensão {nombre}, que não está na lista permitida: nada foi restaurado.',
      'bd.esquema_fallo': 'Não foi possível restaurar o esquema completo: nada ficou pela metade.',
      'bd.datos_no_permitidos':
        'O despejo de dados traz algo que não são dados (só se aceitam INSERT, LOCK TABLES e SET): nada foi importado.',
      'bd.datos_fallo':
        'Não foi possível importar os dados: o banco ficou como estava, sem nada pela metade.',
      'bd.lentas_confirmar':
        'Alterar o registro de consultas lentas afeta todo o servidor: é preciso confirmar. Nada foi alterado.',
      'bd.lentas_umbral_invalido': 'O tempo deve estar entre 0,1 e 60 segundos.',
      'bd.lentas_motor_no_soportado':
        'As consultas lentas só podem ser alteradas no MySQL, MariaDB e PostgreSQL gerenciados pelo WolfCore Dev.',
      'bd.lentas_literal_no_permitido':
        'O SQL não é mostrado com seus valores: o banco tem dados reais ou a consulta não pode ser atribuída a um banco conhecido.',
      'bd.lentas_entrada_no_existe': 'Essa consulta não está mais no registro. Leia-o novamente.',
      'bd.lentas_fallo':
        'Não foi possível ler ou alterar o registro de consultas lentas. Verifique se o servidor está ligado.',
      'bd.registro_confirmar':
        'O registro de consultas afeta todo o servidor: é preciso confirmar. Nada foi alterado.',
      'bd.registro_motor_no_soportado':
        'O registro de consultas é para MySQL, MariaDB e PostgreSQL.',
      'bd.registro_no_gestionada':
        'Só pode ser usado em um servidor gerenciado pelo WolfCore Dev: em um externo, mudaria a configuração de outro programa.',
      'bd.registro_minutos_invalidos':
        'O desligamento automático deve ficar entre {min} e {max} minutos.',
      'bd.registro_fallo':
        'Não foi possível ler ou alterar o registro de consultas. Verifique se o servidor está ligado.',
      'bd.esquema_base_no_existe': 'O banco não existe nesse servidor.',
      'bd.esquema_motor_no_soportado': 'O visor de esquema é para MySQL, MariaDB e PostgreSQL.',
      'bd.esquema_lectura_fallo':
        'Não foi possível ler o esquema do banco. Verifique se o servidor está ligado.',
      'bd.explorador_motor_no_soportado':
        'O explorador de dados é para MySQL, MariaDB e PostgreSQL.',
      'bd.explorador_base_no_existe': 'O banco não existe nesse servidor.',
      'bd.explorador_tabla_no_valida': 'Escolha uma tabela para explorar.',
      'bd.explorador_tabla_no_existe': 'A tabela não existe nesse banco.',
      'bd.explorador_filtro_no_valido': 'O filtro ou a ordenação não são válidos.',
      'bd.explorador_sql_vacio': 'Escreva uma consulta.',
      'bd.explorador_una_sentencia': 'Execute uma única instrução por gravação.',
      'bd.explorador_solo_lectura':
        'No modo leitura só são permitidas consultas (SELECT, WITH, SHOW, DESCRIBE, EXPLAIN, TABLE ou VALUES). Use o modo escrita para alterar dados.',
      'bd.lector_no_disponible':
        'Não é possível abrir o modo leitura: o usuário somente leitura está indisponível.',
      'bd.pgadmin_no_disponible': 'Não é possível abrir o pgAdmin a partir daqui.',
      'bd.pgadmin_no_reparado':
        'Não foi possível reparar o pgAdmin. Se estiver aberto, feche-o e tente de novo.',
      'bd.pgadmin_clave_perdida':
        'A senha do pgAdmin foi perdida. Use «Redefinir pgAdmin» para começar de novo.',
      'bd.pgadmin_restablecer_innecesario':
        'O pgAdmin só pode ser redefinido quando a senha foi perdida.',
      'herramienta.dbeaver_no_disponible': 'Não é possível abrir o DBeaver a partir daqui.',
      'perfiles.destino_invalido': 'Escolha onde salvar o perfil (um arquivo .wolfperfil).',
      'perfiles.frase_debil': 'A frase da CA deve ter pelo menos {minimo} caracteres.',
      'respaldo_nube.carpeta_invalida':
        'Não é possível usar essa pasta: escolha uma pasta comum que exista (não um link, nem a raiz de uma unidade, nem a pasta de dados do WolfCore Dev).',
      'respaldo_nube.no_escribe':
        'Não foi possível gravar na pasta escolhida. Verifique se ela existe e se você tem permissão de escrita.',
      'respaldo_nube.verificacion':
        'O backup não passou na verificação e, por isso, não foi salvo. Nenhuma cópia anterior foi apagada.',
      'respaldo_nube.archivo_invalido': 'Esse arquivo não é um backup do WolfCore Dev.',
      'copias.sin_destino': 'Escolha onde guardar as cópias de segurança.',
      'copias.en_curso': 'Já há uma cópia em curso. Espere que termine.',
      'copias.fallo': 'Não foi possível fazer a cópia de segurança.',
      'copias.nada_que_copiar': 'Com o que escolheu não há nada para copiar.',
      'copias.nada_que_restaurar': 'Escolha o que restaurar.',
      'copias.proyecto_sin_carpeta': 'A pasta do projeto não existe.',
      'copias.demasiado_grande': 'A cópia seria demasiado grande (até {maximo} GB).',
      'copias.no_escribe':
        'Não foi possível escrever na pasta das cópias. Verifique se existe e se tem permissão de escrita.',
      'copias.verificacion': 'A cópia não passou na verificação e não foi guardada.',
      'copias.no_encontrada': 'Essa cópia já não está no destino.',
      'copias.copia_danada': 'A cópia está danificada ou foi modificada: nada foi restaurado.',
      'copias.contrasena_requerida': 'Escreva a senha das cópias.',
      'copias.contrasena_incorrecta': 'A senha não está correta: nada foi restaurado.',
      'copias.contrasena_debil': 'A senha deve ter pelo menos {minimo} caracteres.',
      'copias.clave_ilegible':
        'Não foi possível ler uma chave guardada das cópias: escreva-a de novo.',
      'copias.sin_cifrado_sistema':
        'Este computador não pode guardar chaves cifradas (a cifragem do sistema não está disponível).',
      'copias.confirmacion': 'Confirme a restauração para continuar.',
      'copias.no_preparada': 'Abra a cópia de novo para restaurá-la.',
      'copias.sin_carpeta': 'Escolha a pasta onde restaurar.',
      'copias.destino_existe':
        'Já existe uma pasta ou um arquivo com esse nome no destino: nada foi escrito.',
      'copias.instancia_apagada':
        'Ligue a instância {instancia} do WolfCore Dev para usar a sua base.',
      'copias.instancia_incompatible': 'A base é de outro motor que a instância {instancia}.',
      'copias.s3_invalido': 'O dado «{campo}» do armazenamento S3 não é válido.',
      'copias.s3_sin_https':
        'O endpoint S3 deve usar HTTPS (só 127.0.0.1 ou [::1] podem ir sem ele).',
      'copias.s3_sin_claves': 'Falta a chave de acesso ou a chave secreta do S3.',
      'copias.s3_credenciales': 'O armazenamento recusou as chaves de acesso.',
      'copias.s3_no_existe': 'O bucket não existe nesse armazenamento.',
      'copias.s3_red': 'Não foi possível ligar ao armazenamento S3. Verifique o endpoint e a rede.',
      'copias.s3_respuesta': 'O armazenamento S3 respondeu com um erro ({estado}).',
      'copias.sin_cifrar':
        'Esta cópia não está cifrada e as cópias são cifradas: não é possível comprovar a sua origem.',
      'copias.nombre_no_coincide':
        'A cópia não corresponde ao seu nome (data, computador ou tipo diferentes): nada foi restaurado.',
      'perfiles.frase_incorrecta': 'A frase não está correta: nada foi importado.',
      'perfiles.certificados_sin_ca':
        'Os certificados dos sites só viajam junto com a CA cifrada: inclua a CA com uma frase.',
      'perfiles.no_existe': 'O arquivo do perfil não existe.',
      'perfiles.danado': 'O perfil está danificado ou foi modificado: nada foi importado.',
      'perfiles.demasiado_grande': 'O perfil é grande demais (até {maximo}).',
      'perfiles.version_no_soportada':
        'O perfil é de uma versão mais nova do WolfCore Dev (formato {version}): atualize o app para importá-lo.',
      'perfiles.sin_confirmar': 'Confirme que deseja importar o perfil.',
      'perfiles.vista_previa_vieja':
        'A pasta de dados ou o perfil mudaram desde a pré-visualização: revise-a novamente.',
      'perfiles.carpeta_datos_invalida':
        'WOLFCORE_DATOS não é uma pasta de dados válida: deve ser absoluta, não do sistema e diferente da pasta real.',
      'perfiles.confirmar_reemplazar_ca':
        'O perfil traz uma CA e este computador já tem a sua: compare a impressão digital e confirme à parte que deseja substituí-la (somente se for a sua própria CA).',
      'herramientas.imagen_tipo':
        'Esse arquivo não é uma imagem compatível (PNG, JPG, WebP, GIF, BMP ou ICO) ou o conteúdo não corresponde ao tipo.',
      'herramientas.imagen_grande': 'A imagem é grande demais (até {maximo}).',
      'herramientas.imagen_dimensiones':
        'A imagem é grande demais ({ancho}×{alto} px; até {maximo} px por lado) e não é aberta por segurança.',
      'herramientas.zip_sin_archivos':
        'Não há arquivos para comprimir (os links não são seguidos).',
      'herramientas.zip_demasiados': 'Há arquivos demais para comprimir (até {maximo}).',
      'herramientas.zip_grande': 'O que você quer comprimir é grande demais (até {maximo}).',
      'herramientas.pdf_invalido': 'O arquivo não é um PDF que possa ser otimizado.',
      'herramientas.pdf_grande': 'O PDF é grande demais (até {maximo}).',
      'herramientas.pdf_cifrado': 'O PDF está protegido por senha e não pode ser otimizado.',
      'herramientas.pdf_plazo': 'O PDF demorou mais de {segundos} s e foi cancelado.',
      'herramientas.salida_ocupada': 'Não foi encontrado um nome livre para o novo arquivo.',
      'captura.atajo_invalido':
        'Esse atalho não é válido: use Ctrl, Alt, Shift ou Super com uma letra, um número ou uma tecla F.',
      'captura.atajo_no_permitido':
        'Esse atalho não é permitido: use Ctrl ou Super com outro modificador (Ctrl+Alt sem Shift é AltGr e tira o @) e evite atalhos comuns como Ctrl+C ou Alt+F4.',
      'captura.atajo_ocupado': 'O atalho {atajo} já é usado por outro programa.',
      'captura.no_disponible': 'A captura de tela não está disponível neste computador.',
      'captura.permiso_denegado': 'Falta a permissão de gravação de tela.',
      'captura.sin_imagen': 'Não há nenhuma imagem para capturar.',
      'captura.imagen_invalida': 'A imagem da captura não é válida.',
      'conversor.formato': 'Essa conversão não está disponível.',
      'disco.sin_confirmar': 'Confirme a limpeza na caixa de diálogo antes de continuar.',
      'disco.categoria_invalida': 'Essa categoria de limpeza não existe.',
      'disco.ruta_vetada':
        'A categoria toca um caminho protegido (dados, backups, projetos ou FlyEnv); nada foi limpo.',
      'disco.sin_analisis': 'Analise de novo antes de limpar: a análise expirou ou não existe.',
      'disco.ocupada': 'Já há uma análise ou limpeza em andamento.',
      'disco.sin_registro': 'Não foi possível criar o registro da limpeza; nada foi apagado.',
      'apps.sin_confirmar': 'Confirme a desinstalação na caixa de diálogo antes de continuar.',
      'apps.id_invalido': 'Esse aplicativo não está na lista dos que podem ser desinstalados.',
      'dns.sin_confirmar': 'Confirme a mudança de DNS no diálogo antes de continuar.',
      'dns.id_invalido': 'Essa conexão de rede não é válida.',
      'dns.proveedor_invalido': 'Esse provedor de DNS não está disponível.',
      'editor.sin_confirmar': 'Confirme o salvamento antes de continuar.',
      'editor.confirmacion_reforzada':
        'Este arquivo parece guardar segredos ou é de um site com dados reais: confirme com reforço para salvá-lo.',
      'editor.ruta_invalida': 'O caminho do arquivo não é válido.',
      'editor.no_existe': 'O arquivo não existe.',
      'editor.no_regular': 'Só arquivos normais podem ser editados.',
      'editor.ruta_vetada':
        'Esse arquivo está na pasta de dados do WolfCore Dev: não é aberto nem salvo pelo editor.',
      'editor.archivo_env':
        'Os arquivos .env são gerenciados pelas variáveis do projeto, não pelo editor.',
      'editor.demasiado_grande': 'O arquivo é grande demais para o editor (máximo {maximo}).',
      'editor.binario': 'O arquivo não é de texto (é binário): não pode ser editado aqui.',
      'editor.codificacion':
        'O arquivo não está em UTF-8: o editor não o abre para não danificá-lo.',
      'editor.no_abierto':
        'Esse arquivo não foi aberto no editor (ou a versão mudou): abra-o novamente.',
      'editor.eol_mixto': 'O arquivo mistura quebras de linha: confirme normalizá-las para salvar.',
      'editor.contenido_invalido': 'O conteúdo não é um texto válido.',
      'editor.huella_invalida': 'Falta a impressão digital do arquivo aberto: abra-o novamente.',
      'editor.archivo_cambiado':
        'O arquivo mudou fora do editor desde que foi aberto. Recarregue-o ou confirme a sobrescrita.',
      'editor.copia_fallo': 'Não foi possível fazer a cópia prévia ({codigo}); nada foi salvo.',
      'editor.lectura_fallo': 'Não foi possível ler o arquivo ({codigo}).',
      'editor.escritura_fallo':
        'Não foi possível salvar o arquivo ({codigo}). O original não foi alterado.',
      'memoria.sin_confirmar': 'Confirme a ação no diálogo antes de continuar.',
      'memoria.modo_invalido': 'Esse nível de liberação não existe.',
      'memoria.no_disponible':
        'Liberar memória não está disponível aqui ou não conseguiu ler o sistema.',
      'conversor.archivo_invalido':
        'O arquivo está danificado ou não é do tipo indicado pela extensão.',
      'conversor.archivo_grande': 'O arquivo é grande demais (até {maximo}).',
      'conversor.archivo_peligroso':
        'O arquivo parece uma bomba ZIP ou foi manipulado (conteúdo demais, entidades XML ou nomes inválidos) e não é aberto por segurança.',
      'conversor.limite_filas': 'A tabela tem linhas demais (até {maximo}).',
      'conversor.limite_columnas': 'A tabela tem colunas demais (até {maximo}).',
      'conversor.limite_paginas': 'O PDF tem páginas demais (até {maximo}).',
      'conversor.pdf_cifrado': 'O PDF está protegido por senha e não pode ser convertido.',
      'conversor.plazo': 'A conversão levou mais de {segundos} s e foi cancelada.',
      'conversor.ocupado': 'Já há uma conversão em andamento e outra em espera: aguarde o término.',
      'conversor.cancelado': 'Conversão cancelada.',
      'conversor.libreoffice_ausente':
        'Essa conversão precisa do LibreOffice, que não está instalado neste computador (o WolfCore Dev não o instala).',
      'conversor.libreoffice_fallo': 'O LibreOffice não conseguiu converter o documento.',
      'conversor.limite_celdas': 'A tabela tem células demais (até {maximo}).',
      'conversor.memoria':
        'O arquivo precisa de memória demais (mais de {maximo}) e foi cancelado.',
      'conversor.pdf_no_disponible': 'A impressão em PDF não está disponível no momento.',
      'herramientas.imagen_pixeles':
        'A imagem tem pixels demais no total ({ancho}×{alto} px; até {maximo}) e não é aberta por segurança.',
      'herramientas.zip_cambio': 'Um arquivo mudou enquanto era comprimido: tente de novo.',
      'herramientas.pdf_demasiado_complejo':
        'O PDF é complexo demais (inflaria mais memória do que o permitido) e foi cancelado.',
      'herramientas.salida_denegada':
        'Não é possível gravar nesse local: verifique a permissão ou se a pasta existe.',
      'herramientas.fuera_de_la_ca':
        'A CA do WolfCore Dev só assina domínios .test, localhost e endereços locais: {dominio} não pode ser incluído.',
      'perfiles.frase_requerida':
        'Digite a frase do perfil para importar os seus bancos ou a sua CA (ou importe sem os bancos).',
      'perfiles.sin_espacio':
        'Não há espaço livre suficiente para importar o perfil: são necessários {necesarios} e há {libres}.',
      'perfiles.ca_sin_restricciones':
        'Esta CA pode assinar qualquer site: importe-a somente se for sua e compare a impressão digital. Confirme à parte para continuar.',
      'perfiles.ca_restricciones_ajenas':
        'A CA do perfil tem restrições de nome que não são as do WolfCore Dev: não é importada.',
      'perfiles.instantanea_fallo':
        'Não foi possível guardar a cópia prévia do ambiente: nada foi alterado. Verifique o espaço em disco e as permissões da pasta de dados.',
      'perfiles.en_curso': 'Já há uma importação de perfil em andamento: aguarde o término.',
      'importar.origen_apagado':
        'Não foi possível conectar ao servidor de banco de dados do outro programa: ligue-o a partir desse programa e tente de novo. Os sites foram importados mesmo assim.',
      'importar.origen_no_local': 'O servidor de origem deve estar neste computador (127.0.0.1).',
      'importar.origen_rechazado': 'O servidor de origem recusou o usuário ou a senha.',
      'importar.origen_version':
        'A versão do servidor de origem não pode ser importada com o que o WolfCore Dev tem instalado.',
      'importar.volcado_enorme':
        'Os dados do banco pesam mais de {maximo} MB: não são importados de uma vez.',
      'importar.motor_no_soportado': 'Só se importam bancos MySQL e MariaDB de outros programas.',
      'importar.ruta_fuera':
        'Uma pasta ou arquivo que aponta para fora da instalação ou para uma pasta do sistema foi descartado.',
      'importar.carpeta_invalida':
        'Uma pasta que não existe mais ou não é uma pasta foi descartada.',
      'importar.archivo_grande':
        'Um arquivo de configuração pesa mais de {maximo} KB e não foi lido.',
      'importar.archivo_ilegible':
        'Um arquivo de configuração não é de texto ou não pôde ser lido.',
      'importar.demasiados':
        'Há sites ou arquivos de configuração demais: só os primeiros foram lidos.',
      'importar.candidato_desconocido':
        'Esse site não aparece mais no programa de origem: busque de novo.',
      'importar.ya_vinculado': 'Essa pasta já é um site do WolfCore Dev.',
      'importar.dominio_existe':
        'Já existe um site com o domínio {dominio}: altere-o antes de importar.',
      'importar.sin_php':
        'Este site precisa de PHP e nenhuma versão está instalada: instale uma em Serviços.',
      'importar.base_existe':
        'O banco {nombre} já existe no destino e não foi alterado. Confirme a substituição para importá-lo (antes é feita uma cópia).',
      'importar.base_fallo':
        'Não foi possível importar o banco {nombre}: ficou como estava, sem nada pela metade.',
      'importar.sitio_fallo': 'Não foi possível criar o site.',
      'importar.origen_invalido':
        'Os dados do servidor de origem não são válidos (usuário, senha ou porta).',
      'importar.sin_seleccion': 'Escolha pelo menos um site para importar.',
      'importar.en_curso': 'Já há uma importação em andamento: aguarde terminar.',
      'importar.cancelado': 'Importação cancelada: o que estava sendo importado ficou como estava.',
      'importar.origen_estancado':
        'O servidor do outro programa parou de responder durante a exportação: o banco não foi importado.',
      'importar.sin_espacio':
        'Não há espaço livre suficiente para importar o banco: são necessários cerca de {necesarios} MB e há {libres} MB.',
      'importar.origen_fallo': 'Não foi possível exportar o banco do outro programa.',
      'importar.clave_no_ascii':
        'A senha tem acentos ou símbolos que não podem ser passados à exportação: use uma senha só com caracteres ASCII.',
      'plantillas.sin_esquema': 'O modelo não traz o esquema de um banco de dados.',
      'proyectos.carpeta_invalida': 'A pasta do projeto não é válida.',
      'proyectos.nombre_invalido':
        'O nome do projeto só pode ter letras minúsculas, números e hifens (até 40).',
      'proyectos.argumento_invalido': 'Um dado do projeto não é válido (campo: {campo}).',
      'proyectos.base_existe': 'O banco {nombre} já existe: escolha outro nome.',
      'proyectos.dominio_existe': 'Já existe um site com o domínio {dominio}.',
      'proyectos.carpeta_de_otro_sitio':
        'Essa pasta é a do projeto {dominio} ou está dentro dela: escolha outra.',
      'proyectos.sin_python': 'Não há Python instalado: instale-o em Serviços.',
      'proyectos.venv_ajeno':
        'O projeto traz seu próprio .venv e o WolfCore Dev não executa o Python de um repositório alheio: apague-o e crie o ambiente de novo.',
      'proyectos.paso_base_no_omitible':
        'A etapa "Criar o banco de dados" de um projeto novo não pode ser pulada.',
      'proyectos.sin_composer':
        'O Composer não está instalado: instale-o com «Instalar o que falta» ou em Serviços.',
      'proyectos.sin_php': 'Não há PHP instalado: instale-o em Serviços.',
      'proyectos.php_no_instalado': 'O PHP {version} não está instalado: instale-o em Serviços.',
      'proyectos.python_no_instalado':
        'O Python {version} não está instalado: instale-o em Serviços.',
      'mcp.token_invalido': 'O token do servidor MCP não é válido.',
      'mcp.solicitud_cancelada': 'O cliente MCP cancelou a solicitação: a ação não foi executada.',
      'doctor.puerto_ocupado':
        'A porta {puerto} de {servicio} está sendo usada por outro programa ({proceso}).',
      'doctor.puerto_iis': 'O IIS ({programa}) ocupa a porta {puerto} de {servicio}.',
      'doctor.puerto_http_sys':
        'Um serviço do Windows ({programa}) ocupa a porta {puerto} de {servicio}.',
      'doctor.puerto_flyenv':
        '{programa} ocupa a porta {puerto} de {servicio}. Feche-o ou mude a porta do WolfCore Dev.',
      'doctor.puerto_xampp': '{programa} ocupa a porta {puerto} de {servicio}.',
      'doctor.puerto_skype': '{programa} ocupa a porta {puerto} de {servicio}.',
      'doctor.puerto_reservado':
        'A porta {puerto} de {servicio} está em um intervalo reservado pelo Windows ({desde}-{hasta}: Hyper-V, WSL ou Docker).',
      'doctor.ca_por_vencer': 'A autoridade certificadora do WolfCore Dev vence em {dias} dias.',
      'doctor.ca_vencida': 'A autoridade certificadora do WolfCore Dev venceu.',
      'doctor.certificado_por_vencer': 'O certificado de {dominio} vence em {dias} dias.',
      'doctor.certificado_vencido': 'O certificado de {dominio} venceu.',
      'doctor.hosts_ilegible': 'Não foi possível ler o arquivo hosts.',
      'doctor.hosts_utf16':
        'O arquivo hosts está salvo em UTF-16: o Windows pode não ler as entradas dele.',
      'doctor.hosts_bloque_duplicado':
        'O arquivo hosts tem {bloques} blocos do WolfCore Dev; deve haver um.',
      'doctor.hosts_bloque_sin_cierre':
        'Um bloco do WolfCore Dev no arquivo hosts ficou sem a marca de fechamento.',
      'doctor.hosts_dominios_faltantes':
        'Faltam {cantidad} domínios dos seus sites no arquivo hosts.',
      'doctor.hosts_solo_lectura':
        'O arquivo hosts é somente leitura (costuma ser definido por um antivírus). Mesmo assim, o WolfCore Dev pode gravá-lo com permissão de administrador.',
      'doctor.path_duplicados':
        'O PATH do usuário tem {cantidad} entradas repetidas do WolfCore Dev.',
      'doctor.path_ajeno_delante':
        'Outra pasta com {programa} ({origen}) está antes do WolfCore Dev no PATH: nos terminais, essa será a usada.',
      'discos.sin_lectura': 'Não foi possível ler a saúde dos discos. Tente novamente.',
      'discos.sin_eventos': 'Não foi possível ler os eventos do disco.',
      'discos.admin_cancelado': 'A permissão de administrador foi cancelada: nada foi lido.',
      'discos.admin_tiempo':
        'Não houve resposta à permissão de administrador a tempo: nada foi lido.',
      'discos.admin_fallo':
        'Não foi possível ler a saúde dos discos com permissões de administrador.',
      'doctor.disco_atencion': 'O disco {modelo} precisa de atenção.',
      'doctor.disco_critico':
        'O disco {modelo} está em estado crítico: faça um backup o quanto antes.',
      'doctor.entorno_virtualizado':
        'O WolfCore Dev está em execução dentro de uma cópia isolada (pacote MSIX), por exemplo iniciado a partir do terminal de outro aplicativo: os dados são guardados numa cópia isolada e não na pasta real. Feche-o e abra-o pelo menu Iniciar.',
      'actualizador.sin_actualizacion':
        'Não há uma atualização pronta para essa ação. Procure atualizações novamente.',
      'actualizador.version_invalida': 'A versão indicada não é válida.',
      'actualizador.integridad':
        'O download não coincide com a impressão digital publicada (sha512): foi descartado e nada foi instalado.',
      'actualizador.sin_red':
        'Não foi possível conectar ao GitHub para procurar ou baixar a atualização. Verifique a sua conexão.',
      'actualizador.respaldo':
        'Não foi possível fazer o backup prévio, então nada foi instalado. Libere espaço e tente novamente.',
      'actualizador.fallo': 'Não foi possível concluir a atualização. Tente novamente mais tarde.',
      'cli.mcp_apagado':
        'O servidor MCP do WolfCore Dev está desligado. Ligue-o em Configurações › Servidor MCP e tente novamente.',
      'asistentes.cli_inactiva':
        'Para conectar o {asistente} é preciso o comando wolf: adicione-o ao PATH em Configurações e tente novamente.',
      'actualizador.sin_clave':
        'As atualizações estão desativadas: esta versão não traz uma chave de publicação configurada.',
      'actualizador.firma_invalida':
        'Não foi possível verificar a assinatura da versão nova (falta, não coincide ou é de outra chave): nada foi baixado nem instalado.',
      'actualizador.url_no_permitida':
        'A versão nova aponta para um download fora do GitHub: foi rejeitada e nada foi instalado.',
      'doctor.copia_aislada_antigua':
        'Há uma cópia isolada dos dados do WolfCore Dev (de uma vez em que foi executado dentro de um pacote MSIX): não é a pasta real e pode ter dados antigos. Revise-a e apague-a manualmente se não precisar dela.',
      'doctor.vcredist_ausente':
        'Falta o Microsoft Visual C++ 2015-2022 (x64): o PHP e outros serviços não iniciam sem ele.',
      'doctor.enlazador_msvc_ausente':
        'O Rust está instalado, mas faltam as ferramentas C++ do Visual Studio Build Tools (vinculador MSVC): o cargo não conseguirá vincular os programas.',
      'doctor.antivirus_sin_exclusion':
        'O antivírus verifica a pasta de dados do WolfCore Dev: o PHP e os serviços podem iniciar devagar.',
      'doctor.firewall_reglas':
        'O Windows deixa entrar da rede {cantidad|regra|regras} de programas do WolfCore Dev (nginx, PHP ou bancos de dados) nos perfis {perfiles}: esses programas ficam abertos à rede.',
      'doctor.firewall_no_comprobado':
        'Não foi possível verificar o firewall do Windows (pode ser preciso ser administrador).',
      'doctor.firewall_reglas_ajenas':
        'Há {cantidad|regra|regras} de entrada de outros programas (FlyEnv, Laragon, XAMPP ou outros) para nginx, PHP ou bancos de dados nos perfis {perfiles}. Não são do WolfCore Dev: só são mostradas e nunca removidas daqui.',
      'doctor.firewall_reglas_acotadas':
        'Há {cantidad|regra|regras} de programas do WolfCore Dev com alcance limitado à rede local (só perfil privado, sub-rede local e portas específicas), como as que o próprio aplicativo recomenda para compartilhar um site. Só são mostradas: não são removidas daqui.',
      'doctor.firewall_almacen_inseguro':
        'A cópia protegida das regras não é confiável (permissões ou conteúdo diferentes do que foi mostrado): nenhuma regra foi criada nem alterada.',
      'doctor.firewall_quitadas':
        'O WolfCore Dev removeu antes {cantidad|regra|regras} do firewall e guardou uma cópia: você pode recriar o que precisar.',
      'doctor.firewall_parcial':
        'Algumas regras foram removidas, mas outras não: mudaram desde que a lista foi mostrada, não eram do WolfCore Dev ou o Windows não deixou removê-las. Confira a lista.',
      'doctor.firewall_sin_cambios':
        'Nenhuma regra foi alterada: elas já não coincidem com o que foi mostrado ou não puderam ser alteradas.',
      'doctor.firewall_registro_fallido':
        'Não foi possível salvar a cópia das regras no registro protegido HKLM\\SOFTWARE\\WolfCoreDev\\Cortafuegos: nada foi alterado.',
      'doctor.proyecto_con_fallos': 'O projeto {proyecto} não consegue abrir: {detalle}.',
      'doctor.servicio_en_error': '{servicio} está com erro.',
      'doctor.revision_fallida': 'Não foi possível concluir a verificação {revision}.',
      'doctor.confirmacion_requerida': 'Confirme o reparo antes de aplicá-lo.',
      'doctor.hallazgo_desconocido': 'Esse achado não existe mais: verifique de novo.',
      'doctor.solo_informa': 'Este achado não tem reparo automático: siga as instruções.',
      'doctor.reparacion_fallida': 'Não foi possível aplicar o reparo.',
      'doctor.reparacion_cancelada':
        'A permissão de administrador foi cancelada: nada foi alterado.',
      'doctor.reparacion_tiempo':
        'Não houve resposta à permissão de administrador a tempo: nada foi alterado.',
      'doctor.reparacion_denegada': 'O Windows ou um antivírus negou o acesso: nada foi alterado.',
      'doctor.ya_resuelto': 'O problema já não existia: não foi preciso alterar nada.',
      'doctor.ca_vieja_sin_quitar':
        'A nova autoridade certificadora já está em uso, mas não foi possível remover a anterior do repositório do Windows. Você pode removê-la na seção HTTPS.',
      'doctor.sin_puerto_libre': 'Não foi encontrada uma porta livre para mover o serviço.',
      'doctor.ca_vuelta_atras_incompleta':
        'Não foi possível aplicar a nova autoridade e a reversão ficou incompleta. Confira a seção HTTPS; há uma cópia com data em etc/respaldos.',
      'doctor.firefox_sin_confianza':
        'O Firefox não confia na autoridade do WolfCore Dev em {cantidad} perfis (ele usa o próprio repositório).',
      'confianza.sin_ca': 'Ainda não há autoridade certificadora: crie uma em HTTPS.',
      'confianza.sin_raices':
        'Não foram encontradas raízes de confiança para o Python (nem certifi nem as do Windows): nada foi alterado.',
      'confianza.node_variable_ajena':
        'Você já tem a sua própria NODE_EXTRA_CA_CERTS: o WolfCore Dev não a substitui.',
      'confianza.variable_fallida': 'Não foi possível alterar a variável do usuário.',
      'firefox.abierto': 'O Firefox está aberto: feche-o e tente de novo.',
      'firefox.error': 'Não foi possível alterar o user.js desse perfil; ele ficou como estava.',
      'firefox.fuera':
        'Há perfis fora da pasta do Firefox: ative-os em Confiança da CA, com a confirmação separada.',
      'confianza.node_variable_cambiada':
        'NODE_EXTRA_CA_CERTS não aponta mais para a autoridade do WolfCore Dev (foi alterada à mão): ela não foi apagada.',
      'ia.clave_invalida': 'O provedor recusou a chave: confira-a ou gere uma nova.',
      'ia.sin_saldo': 'A conta do provedor não tem saldo nem cota disponível.',
      'ia.limite': 'O provedor limitou as requisições: aguarde um momento e tente de novo.',
      'ia.region': 'O provedor não atende a partir do seu país ou região.',
      'ia.sin_red': 'Não foi possível conectar ao provedor: confira a rede ou a URL base.',
      'ia.url_invalida':
        'A URL base não é válida: use https:// (ou http:// somente para 127.0.0.1 ou [::1]), sem usuário nem senha.',
      'ia.plazo': 'O provedor não respondeu em {segundos} s.',
      'ia.respuesta_rara': 'O provedor respondeu algo inesperado.',
      'ia.cancelado': 'A requisição ao provedor foi cancelada.',
      'ia.sin_clave': 'Este provedor precisa de uma chave: salve-a primeiro.',
      'ia.clave_mal_formada':
        'A chave não tem um formato válido (sem espaços nem quebras de linha).',
      'ia.modelo_invalido': 'O nome do modelo não é válido.',
      'ia.modelo_no_disponible': 'O modelo não existe ou a sua conta não tem acesso a ele.',
      'ia.proveedor_invalido': 'A configuração do provedor não é válida.',
      'ia.env_conflicto':
        'O .env já define {claves} com outro valor: confirme se quer substituí-lo.',
      'ia.env_sin_confirmar':
        'Confirme que quer gravar a chave no .env (ela fica em texto simples).',
      'ia.env_versionado':
        'O Git já acompanha o .env deste projeto: o próximo commit enviaria a chave mesmo que ela esteja no .gitignore. Tire-o do índice com git rm --cached .env.',
      'ia.env_versionado_desconocido':
        'Não foi possível verificar se o Git já acompanha o .env deste projeto: confirme à parte que quer gravar a chave.',
      'ia.proveedor_no_existe': 'O provedor de IA não existe mais.',
      'ia.omniroute_sin_confirmar': 'Confirme a ação no OmniRoute antes de continuar.',
      'ia.omniroute_no_instalado':
        'O OmniRoute não está instalado: instale-o com o botão «Instalar o OmniRoute».',
      'ia.omniroute_sin_node':
        'Não foi encontrado Node para executar o OmniRoute. Instale o Node em Serviços ou no seu sistema.',
      'ia.omniroute_ya_escucha':
        'Já há algo escutando em 127.0.0.1:{puerto}: outro OmniRoute não é iniciado. Se for o seu, você já pode usá-lo.',
      'ia.omniroute_no_gestionado':
        'Este OmniRoute não foi iniciado pelo WolfCore Dev: pare-o onde você o iniciou.',
      'ia.omniroute_fallo': 'Não foi possível iniciar o OmniRoute: {detalle}',
      'ia.url_cambia_con_clave':
        'O provedor tem uma chave salva: confirme que quer enviá-la para a nova URL.',
      'ia.mensaje_sin_confirmar':
        'Confirme o envio da mensagem de teste (isso gasta tokens da sua conta).',
      'ia.clave_ilegible':
        'Não foi possível ler a chave salva do provedor: apague-a e salve-a de novo.',
      'ia.argumento_invalido': 'Dado inválido ({campo}).',
      'correo.auth': 'O provedor rejeitou o usuário ou a chave.',
      'correo.conexion': 'Não foi possível conectar ao servidor SMTP: confira o host e a porta.',
      'correo.tls':
        'Não foi possível estabelecer uma conexão criptografada e válida com o servidor (certificado, nome ou STARTTLS). Nada foi enviado.',
      'correo.rechazado':
        'O servidor rejeitou a mensagem ou um endereço. Confira o remetente: muitos provedores só aceitam um remetente ou domínio verificado.',
      'correo.plazo': 'O servidor não respondeu a tempo (20 s).',
      'correo.host_invalido':
        'O servidor SMTP deve ser um nome de host ou um IP, sem esquema, porta nem caminho.',
      'correo.host_local':
        'Esse servidor aponta para este computador ou para a rede local: confirme para usá-lo.',
      'correo.destinatario_invalido': 'O endereço de destino não é válido.',
      'correo.proveedor_invalido': 'Os dados do provedor não são válidos.',
      'correo.proveedor_no_existe': 'O provedor de e-mail não existe mais.',
      'correo.sin_clave': 'O provedor não tem uma chave salva.',
      'correo.clave_ilegible':
        'Não foi possível ler a chave salva do provedor: apague-a e salve-a de novo.',
      'correo.cambia_con_clave':
        'O provedor tem uma chave salva: confirme que quer enviá-la ao novo servidor.',
      'correo.env_sin_confirmar': 'Confirme que quer escrever as variáveis de e-mail no .env.',
      'correo.ocupado': 'Já há um teste de envio em andamento.',
      'correo.limite': 'Aguarde {segundos} s antes de outro teste de envio.',
      'correo.clave_mal_formada':
        'A chave não é válida: apenas caracteres imprimíveis, sem quebras de linha e com até 4096 caracteres.',
      'correo.argumento_invalido': 'Dado inválido ({campo}).',
      'agentes.no_existe': 'Esse agente não é suportado.',
      'agentes.sin_confirmar': 'Confirme a ação na janela antes de continuar.',
      'agentes.no_instalable':
        'Este agente não é instalado pelo WolfCore Dev: siga o guia oficial ({guia}).',
      'agentes.sin_node': 'Instale o Node em Serviços para poder instalar o agente.',
      'agentes.node_antiguo':
        '{agente} precisa do Node {requerida} ou superior e o que seria usado é o {actual}. Instale um Node mais novo em Serviços.',
      'agentes.node_version_desconocida':
        'Não foi possível saber a versão do Node e {agente} precisa do Node {requerida} ou superior. Confira o Node em Serviços.',
      'instalador.zip_demasiado_grande':
        'O pacote baixado é grande demais ou tem arquivos demais: não será instalado.',
      'rust.rustup_init_fallo': 'O rustup-init não terminou bem (código {codigo}): {detalle}',
      'rust.toolchain_fallo':
        'Não foi possível instalar o Rust {version} (código {codigo}): {detalle}',
      'rust.desinstalar_fallo': 'Não foi possível desinstalar o Rust {version}: {detalle}',
      'rust.descarga_fallo': 'Não foi possível baixar o rustup (HTTP {estado}).',
      'agentes.instalacion_fallo': 'Não foi possível instalar o agente: {detalle}',
      'agentes.no_instalado': '{agente} não está instalado.',
      'agentes.mcp_no_soportado':
        '{agente} não documenta como pegar o token de uma variável de ambiente: o MCP não é registrado nele.',
      'agentes.config_ilegible':
        'Não foi possível interpretar {archivo}; ele não foi modificado. Revise-o à mão.',
      'agentes.config_en_uso':
        '{archivo} mudou enquanto o WolfCore Dev o editava: feche o agente e tente de novo. Ele não foi modificado.',
      'agentes.proveedor_incompatible': '{agente} não pode usar esse provedor de IA.',
      'agentes.sin_cambios_preparados': 'Não há alterações preparadas (git add) para descrever.',
      'agentes.argumento_invalido': 'Dado inválido ({campo}).',
      'git.commit_fallo': 'Não foi possível fazer o commit: {detalle}',
      'git.mensaje_invalido': 'A mensagem do commit está vazia ou não é válida.',
      'php.rama_no_instalada': 'O PHP {rama} não está instalado.',
      'php.argumento_invalido': 'Dado inválido ({campo}).',
      'php.valor_invalido': 'O valor de {clave} não é válido.',
      'php.ini_invalido': 'O PHP não inicia com esse php.ini; nada foi salvo. Saída: {salida}',
      'php.no_arranco':
        'O PHP {rama} não voltou a iniciar com a alteração; o estado anterior foi restaurado e ele responde como antes.',
      'php.caido_tras_restaurar':
        'O PHP {rama} não voltou a iniciar; o estado anterior foi restaurado, mas ele continua sem responder. Confira Serviços e os registros do PHP.',
      'php.respaldo_no_existe': 'Essa cópia do php.ini não existe.',
      'php.extension_no_existe': 'A extensão {nombre} não está na pasta ext desta versão.',
      'php.extension_no_catalogo': 'A extensão {nombre} não está no catálogo para esta versão.',
      'php.variante_desconocida': 'Não foi possível saber como este PHP foi compilado.',
      'php.sin_variante': 'O catálogo não tem {nombre} para a compilação {variante}.',
      'php.huella_distinta': 'O download não confere com o checksum publicado; nada foi instalado.',
      'php.descarga_fallida': 'Não foi possível baixar a extensão: {detalle}',
      'php.extension_en_uso': 'A DLL de {nombre} está em uso. Pare o PHP {rama} e tente de novo.',
      'php.extension_sin_dll':
        'Não foi possível trocar a DLL de {nombre} e a pasta ext do PHP {rama} ficou sem ela. Pare o PHP {rama} e tente de novo: a anterior volta ao lugar ao iniciar.',
      'php.sitio_sin_php': 'Esse site não usa PHP.',
      'php.sitio_no_arranco':
        'O PHP próprio de {sitio} não respondeu com a alteração; o estado anterior foi restaurado.',
      'php.sin_puertos_sitio': 'Não restam portas livres para os PHPs próprios dos sites.',
      'php.parche_destino_invalido':
        'A pasta da atualização do PHP não é válida; nada foi instalado.',
      'php.parche_sin_novedad': 'O PHP {rama} já está no último patch disponível.',
      'php.parche_no_arranca':
        'O novo patch do PHP {rama} não arranca com o seu php.ini; foi descartado e tudo continua como antes.',
      'php.parche_sin_espacio':
        'Não há espaço livre suficiente para preparar a atualização do PHP: são precisos ≈{necesarios} MB e restam {libres} MB.',
      'php.parche_sin_confirmar': 'Falta a confirmação da mudança do PHP; nada foi alterado.',
      'php.parche_no_preparado':
        'Ainda não há um patch preparado para o PHP {rama}. Prepare-o primeiro.',
      'php.parche_sin_anterior':
        'O PHP {rama} não tem uma versão anterior guardada para a qual voltar.',
      'php.parche_en_uso':
        'Ainda há processos do PHP {rama} em execução (por exemplo, de um projeto). Feche-os e tente novamente; nada foi alterado.',
      'php.parche_revertido':
        'Não foi possível concluir a mudança do PHP {rama}; tudo foi desfeito e a versão anterior continua a funcionar.',
      'php.parche_no_revertido':
        'Não foi possível concluir a mudança do PHP {rama} nem voltar totalmente atrás. Verifique Serviços e os registos do PHP.',
      'php.parche_rama_en_cambio':
        'O PHP {rama} está a mudar de versão neste momento. Aguarde que termine e tente novamente.',
      'php.parche_procesos_ilegibles':
        'Não foi possível verificar se há processos do PHP em execução; nada foi alterado.',
      'php.parche_espacio_ilegible':
        'Não foi possível verificar o espaço livre no disco; a atualização não foi preparada.',
      'xdebug.launch_invalido':
        'O .vscode/launch.json do projeto não pode ser interpretado; nada foi alterado.',
      'xdebug.launch_no_seguro':
        'A pasta .vscode ou o launch.json dela são um link ou outra coisa: nada é gravado ali.',
      'xdebug.sin_configurar': 'Configure o Xdebug no site antes de gerar o launch.json.',
      'nginx.sitio_no_existe': 'Esse site não existe mais.',
      'nginx.texto_invalido':
        'O texto do vhost é longo demais, está vazio ou tem caracteres de controle.',
      'sitios.config_rechazada': 'O Nginx recusou a configuração regenerada: {detalle}',
      'nginx.sintaxis': 'Linha {linea}: {detalle}. Nada foi alterado.',
      'nginx.directiva_prohibida':
        'Linha {linea}: «{directiva}» não é permitida no vhost de um site (poderia afetar outros sites ou arquivos fora do projeto). Nada foi alterado.',
      'nginx.ruta_fuera':
        'Linha {linea}: «{directiva}» aponta para fora da pasta do projeto ou de seus registros e certificados. Nada foi alterado.',
      'nginx.fuera_de_server':
        'Linha {linea}: o vhost completo só pode ter blocos «server»; «{directiva}» ficou de fora. Nada foi alterado.',
      'nginx.dominio_ajeno':
        'Linha {linea}: «{nombre}» não é um domínio deste site. Adicione-o antes como alias do site.',
      'nginx.puerto_ajeno':
        'Linha {linea}: o site só pode escutar nas portas do Nginx configuradas em Configurações.',
      'nginx.version_no_existe': 'Essa versão do vhost não está mais no histórico.',
      'nginx.argumento_invalido': 'Argumento inválido: {campo}',
      'nginx.destino_interno':
        'Linha {linea}: «{directiva}» aponta para um serviço interno do WolfCore Dev (Adminer, Mailpit, bancos de dados, PHP de outros sites…) e o exporia na rede e nos túneis. Nada foi alterado.',
      'nginx.caido_tras_restaurar':
        'O Nginx não voltou a responder: o vhost anterior foi restaurado, mas ele continua sem responder. Confira Serviços e o registro do Nginx. {salida}',
      'depuracion.puerto_ocupado':
        'A porta {puerto} já está em uso: a captura de dumps não consegue escutar. Feche o programa que a usa (p. ex., um server:dump do Symfony).',
      'depuracion.no_iniciado': 'A captura de dumps está desligada.',
      'depuracion.tipo_no_soportado': 'A captura de dumps é para sites PHP e FastAPI.',
      'depuracion.confirmacion': 'Confirme a captura de dumps na janela.',
      'depuracion.argumento_invalido': 'Argumento inválido: {campo}',
      'depuracion.archivo_fuera_del_sitio':
        'Esse arquivo não está dentro da pasta do site: ele não é aberto no editor.',
      'contenedores.motor_invalido': 'Mecanismo de contêineres desconhecido.',
      'contenedores.id_invalido': 'O id do contêiner não é válido.',
      'contenedores.argumento_invalido': 'Argumento inválido: {campo}',
      'contenedores.sin_motor': '{motor} não está instalado neste computador.',
      'contenedores.no_responde':
        '{motor} não responde. Abra o Docker Desktop ou inicie a máquina do Podman e tente de novo.',
      'contenedores.remoto':
        'A conexão padrão de {motor} aponta para outro computador: o WolfCore Dev só usa mecanismos locais.',
      'contenedores.no_existe': 'O contêiner não existe mais. Atualize a lista.',
      'contenedores.accion_fallo': 'O mecanismo não conseguiu fazer isso: {detalle}',
      'contenedores.demasiados_registros':
        'Só é possível acompanhar no máximo {maximo} registros de contêineres ao mesmo tempo.',
      'contenedores.sin_confirmar': 'Confirme a ação na janela.',
      'catalogo.indice_invalido':
        'O índice de versões de {servicio} não passou na validação; a lista salva é usada.',
      'catalogo.sin_huella':
        '{servicio} {version} não tem checksum publicado: confirme a instalação na janela.',
      'catalogo.huella_debil':
        '{servicio} {version} só tem um checksum fraco (MD5 ou SHA-1): confirme a instalação na janela.',
      'catalogo.huella_no_coincide': 'O download não confere com o checksum publicado.',
      'catalogo.paquete_invalido':
        'O pacote baixado não é seguro (caminhos fora da pasta, links ou tamanho excessivo).',
      'catalogo.extraccion_fallo': 'Não foi possível ler ou extrair o pacote .7z baixado.',
      'runtimes.falta_runtime':
        '{nombre} não está instalado para este projeto: instale-o em Serviços.',
      'runtimes.falta_jdk':
        'Não há um JDK instalado para este projeto: instale o Java em Serviços.',
      'runtimes.instalacion_incompleta':
        'A instalação de {nombre} está incompleta: reinstale-a em Serviços.',
      'procesos.escucha_publica':
        'O processo escuta em {direccion}:{puerto} ({programa}), aberto à rede. Foi interrompido: só pode escutar em 127.0.0.1.',
      'procesos.escucha_publica_livereload':
        'O processo escuta em {direccion}:{puerto} ({programa}), aberto à rede. Foi interrompido: só pode escutar em 127.0.0.1. É o LiveReload do Spring DevTools: desative-o com spring.devtools.livereload.enabled=false.',
      'procesos.escucha_publica_inspector':
        'O processo escuta em {direccion}:{puerto} ({programa}), aberto à rede. Foi interrompido: só pode escutar em 127.0.0.1. É o inspetor do Node: use --inspect=127.0.0.1.',
      'catalogo.redireccion_ajena': 'O download tentou ir para um site não permitido ({host}).',
      'catalogo.demasiadas_redirecciones':
        'O download fez redirecionamentos demais (mais de {maximo}).',
      'catalogo.respuesta_grande': 'A resposta do servidor é grande demais.',
      'catalogo.version_no_encontrada': 'A versão {version} de {servicio} não está no catálogo.',
      'catalogo.huella_no_disponible':
        'Não foi possível obter o checksum de {servicio} {version} (sem conexão ou a fonte não respondeu). Tente de novo.',
      'catalogo.firma_invalida':
        'A assinatura PGP de {servicio} {version} não é válida ou não foi publicada: nada foi instalado.',
      'catalogo.firma_no_soportada':
        'A assinatura PGP de {servicio} {version} usa um formato que o WolfCore Dev não verifica: nada foi instalado.',
      'catalogo.clave_desconocida':
        'A assinatura de {servicio} {version} é de uma chave que não está entre as chaves fixadas no app: nada foi instalado.',
      'catalogo.firma_vencida':
        'A assinatura de {servicio} {version} ou sua chave expirou: nada foi instalado. Atualize o WolfCore Dev para ter as chaves em dia.',
      'catalogo.reloj_atrasado':
        'A assinatura de {servicio} {version} tem data futura: verifique a data e a hora do computador e tente de novo.',
      'acceso_bd.datos_invalidos': 'Os dados de acesso ao banco não são válidos.',
      'acceso_bd.sin_base': 'O .env deste projeto não aponta para um banco de dados.',
      'acceso_bd.motor_no_soportado':
        'O phpMyAdmin só abre bancos MySQL e MariaDB; use o Adminer para PostgreSQL.',
      'acceso_bd.servidor_no_resuelto':
        'O banco deste projeto não é de um servidor local do WolfCore Dev.',
      'acceso_bd.no_listo': 'A ferramenta não está pronta: instale-a em Serviços e ligue o PHP.',
      'auditoria.tabla_invalida': 'A tabela não existe nessa base.',
      'auditoria.columna_invalida':
        'A coluna não existe nessa tabela (e as colunas do usuário e do hash devem ser diferentes).',
      'auditoria.usuario_no_encontrado': 'Nenhuma conta tem esse usuário.',
      'auditoria.usuario_repetido':
        'Há mais de uma conta com esse usuário: nada foi redefinido, para não tocar na errada.',
      'auditoria.formato_no_soportado':
        'O formato do hash atual não pode ser reproduzido: nada foi redefinido.',
      'auditoria.clave_larga':
        'O bcrypt só usa os primeiros 72 bytes da senha: escolha uma mais curta.',
      'auditoria.clave_invalida': 'A nova senha não é válida.',
      'auditoria.sin_confirmar': 'Confirme que quer redefinir esta senha.',
      'auditoria.respaldo_previo_fallo':
        'Não foi possível guardar uma cópia da base antes de redefinir: nada foi alterado.',
      'auditoria.copia_fallo': 'Não foi possível guardar a cópia da linha: nada foi alterado.',
      'auditoria.motor_no_soportado': 'A auditoria de senhas é para MySQL, MariaDB e PostgreSQL.',
      'auditoria.cancelada': 'Auditoria cancelada.',
      'auditoria.usuario_invalido': 'O usuário deve ter entre 1 e 256 caracteres.',
      'auditoria.en_curso': 'Já há uma auditoria em curso: espere que termine ou cancele-a.',
      'auditoria.sin_sitio': 'Não foi encontrado o projeto a auditar.',
      'recorridos.sin_sitio': 'O projeto do percurso não foi encontrado.',
      'recorridos.sin_recorrido': 'O percurso não foi encontrado.',
      'recorridos.invalido': 'O percurso não é válido.',
      'recorridos.origen_externo':
        'Um percurso só pode ser executado contra um site local, não um externo.',
      'recorridos.en_curso': 'Já há um percurso em andamento: aguarde terminar ou cancele.',
      'recorridos.sin_navegador': 'O navegador de percursos ainda não está pronto.',
      'recorridos.sin_almacen': 'O armazenamento de segredos ainda não está pronto.',
      'recorridos.credencial_invalida': 'O nome da credencial de teste não é válido.',
      'auditoria.base_sistema': 'Uma base do sistema não é auditada: escolha a base de um projeto.',
      'auditoria.esquema_invalido': 'O esquema não existe nessa base.',
      'auditoria.fila_cambio': 'A conta mudou entretanto: nada foi redefinido. Tente de novo.',
      'auditoria.verificacion_fallo':
        'A base não guardou a senha como esperado: a alteração foi desfeita.',
      'auditoria.columna_corta':
        'A coluna do hash admite {largo} caracteres e o novo hash precisa de {necesario}: nada foi alterado. Aumente a coluna.',
      'auditoria.datos_reales_sin_confirmar':
        'Esta base tem dados reais de clientes: redefinir uma senha exige a confirmação reforçada.',
      'instantaneas.id_invalido': 'O instantâneo não é válido.',
      'instantaneas.no_encontrada':
        'O instantâneo não foi encontrado; talvez já tenha sido apagado.',
      'instantaneas.otra_base': 'Este instantâneo é de outra base: não pode ser aplicado a esta.',
      'instantaneas.sin_confirmar': 'Confirme que quer voltar a este instantâneo.',
      'instantaneas.motor_no_soportado': 'Os instantâneos são para MySQL, MariaDB e PostgreSQL.',
      'instantaneas.demasiado_grande':
        'A base pesa mais de {maximo} MB, o máximo que um instantâneo guarda.',
      'instantaneas.sin_espacio':
        'Não há espaço livre suficiente para o instantâneo: são necessários {necesarios} MB e há {libres} MB.',
      'instantaneas.limite':
        'Já existem {maximo} instantâneos desta base: apague algum para tirar outro.',
      'instantaneas.tomar_fallo': 'Não foi possível tirar o instantâneo. A base não foi tocada.',
      'instantaneas.huella_no_coincide':
        'O arquivo do instantâneo mudou ou está danificado: nada foi restaurado.',
      'instantaneas.respaldo_previo_fallo':
        'Não foi possível guardar o estado atual da base: nada foi restaurado.',
      'instantaneas.restauracion_fallo':
        'Não foi possível restaurar o instantâneo. A base voltou a como estava antes. Motivo: {detalle}',
      'instantaneas.restauracion_sin_copia':
        'Não foi possível restaurar o instantâneo e o estado anterior não tinha sido guardado: a base pode ter ficado vazia ou pela metade. Motivo: {detalle}',
      'instantaneas.restauracion_sin_revertir':
        'Não foi possível restaurar o instantâneo nem voltar ao estado anterior. Esse estado está guardado no instantâneo automático {respaldo}: volte a ele em Instantâneos.',
    },
  },
  instantaneas: {
    abrir: 'Instantâneos',
    titulo: (base: string) => `Instantâneos de ${base}`,
    ayuda:
      'Um instantâneo guarda a base exatamente como está agora. Você pode voltar a ele quando quiser: antes de voltar, um instantâneo do estado atual é guardado automaticamente.',
    ubicacion:
      'Ficam na pasta de dados do WolfCore Dev, legíveis só pelo seu usuário. Os serviços e seus dados não são tocados.',
    notaEtiqueta: 'Nota (opcional)',
    notaMarcador: 'Por exemplo: antes de migrar',
    tomar: 'Tirar instantâneo',
    tomada: 'Instantâneo guardado',
    cargando: 'Lendo instantâneos…',
    vacio: 'Esta base ainda não tem instantâneos.',
    automatica: 'Automático',
    sinNota: 'Sem nota',
    detalle: (tablas: number, tamano: string) =>
      `${tablas} ${tablas === 1 ? 'tabela' : 'tabelas'} · ${tamano}`,
    volver: 'Voltar a este instantâneo',
    borrar: 'Apagar',
    borrada: 'Instantâneo movido para a lixeira',
    papelera:
      'Os instantâneos apagados podem ser recuperados por 7 dias na lixeira do WolfCore Dev.',
    cerrar: 'Fechar',
    papeleraTitulo: 'Lixeira',
    papeleraVacia: 'Não há instantâneos na lixeira.',
    recuperar: 'Recuperar',
    recuperada: 'Instantâneo recuperado',
    borradaEl: (fecha: string) => `Apagado em ${fecha}`,
    borrarPregunta: 'Mover este instantâneo para a lixeira?',
    borrarSi: 'Mover para a lixeira',
    notaAutomatica: (fecha: string) =>
      `Estado anterior, guardado antes de voltar ao instantâneo de ${fecha}`,
    notaAutomaticaSinOrigen: 'Estado anterior, guardado antes de voltar a outro instantâneo',
    extensionesAviso: (lista: string) =>
      `Traz extensões do PostgreSQL (${lista}) que só são restauradas com o registro de impressões deste computador.`,
    limites:
      'Nos instantâneos de MySQL e MariaDB também ficam as rotinas, os gatilhos e os eventos. No PostgreSQL é um despejo comprimido de uma única base: não inclui os papéis nem os usuários do servidor. Um instantâneo que não possa ser verificado como feito neste computador é restaurado com um usuário limitado à base, que não admite visões, rotinas nem gatilhos de outros usuários.',
    basesBorradas: 'Instantâneos de bases que já não existem',
    basesBorradasAyuda: 'Escolha uma base para criá-la de novo a partir do seu instantâneo.',
    dialogoVolver: {
      titulo: (base: string) => `Voltar a um instantâneo de ${base}`,
      cargando: 'Preparando a pré-visualização…',
      base: 'Base',
      instantanea: 'Instantâneo',
      ahora: 'Agora',
      tamano: 'Tamanho',
      tablas: 'Tabelas',
      nota: 'Nota',
      aviso: (base: string) =>
        `A base ${base} será substituída por completo por este instantâneo: o que mudou desde então se perde da base. Antes, um instantâneo automático do estado atual é guardado; se algo falhar, a base volta sozinha a esse estado.`,
      pedir: (base: string) => `Para confirmar, digite ${base}`,
      confirmar: 'Voltar a este instantâneo',
      trabajando: (base: string) => `Restaurando ${base}… Não feche o programa até terminar.`,
      hecho: (base: string) => `A base ${base} voltou ao instantâneo`,
      respaldoPrevio: 'O estado anterior ficou guardado no instantâneo automático de',
      advertencias: 'A restauração terminou com avisos:',
      hechoConAvisos: (base: string) => `A base ${base} voltou ao instantâneo, com avisos`,
      baseVacia: 'A base não existe ou está vazia: não há nada para guardar antes de voltar.',
      sinGuardarTitulo: 'Não foi possível guardar o estado atual',
      sinGuardarTexto:
        'O WolfCore Dev não conseguiu guardar o estado atual da base antes de voltar. Se continuar SEM guardá-lo e a restauração falhar, os dados atuais da base se perdem.',
      sinGuardarConfirmar: 'Entendo que os dados atuais da base serão perdidos',
      sinGuardarBoton: 'Voltar sem guardar o estado atual',
    },
  },
  avisoInicio: {
    titulo: 'Aviso do WolfCore Dev',
  },
  tareas: {
    repoEjecutaResumen: 'O que está no repositório é executado tal como está',
    titulo: 'Tarefas agendadas',
    resumen: (n: number) => (n === 0 ? 'Sem tarefas' : n === 1 ? '1 tarefa' : `${n} tarefas`),
    mostrar: 'Ver tarefas',
    ocultar: 'Ocultar',
    cargando: 'A carregar as tarefas',
    errorCargar: 'Não foi possível carregar as tarefas',
    soloAbierta:
      'As tarefas só correm enquanto o WolfCore Dev está aberto. Não usam o Agendador de Tarefas do Windows: com a aplicação fechada ou o computador em repouso não são executadas, e uma execução perdida não é recuperada.',
    repoEjecuta:
      'Num projeto confiável, o que está dentro do repositório é executado tal como está: o arquivo que a tarefa nomeia, `artisan`, os scripts do `package.json`, `.venv`… Se mudarem após um `git pull`, a tarefa executará a versão nova.',
    vacio:
      'Este projeto não tem tarefas agendadas. Crie uma (por exemplo «php artisan schedule:run» a cada minuto num Laravel).',
    nueva: 'Nova tarefa',
    pausada: 'em pausa',
    enCurso: 'A executar…',
    nunca: 'Ainda não foi executada',
    ultima: (f: string) => `Última: ${f}`,
    proxima: (f: string) => `próxima: ${f}`,
    codigo: (n: number) => `código ${n}`,
    resultadoTitulo: (n: string) => `«${n}»`,
    origen: { usuario: 'escrita aqui', 'wolfcore.yml': 'do wolfcore.yml' },
    describir: {
      cadaMinuto: 'A cada minuto',
      cadaN: (n: number) => `A cada ${n} minutos`,
      cadaHora: 'A cada hora, em ponto',
      diaria: (h: string) => `Todos os dias às ${h}`,
      laborables: (h: string) => `De segunda a sexta às ${h}`,
      personalizada: (e: string) => `Cron ${e}`,
    },
    estado: {
      ok: 'Correta',
      fallo: 'Falhou',
      tiempo: 'Excedeu o tempo máximo',
      cancelada: 'Cancelada',
      omitida: 'Ignorada',
      bloqueada: 'Não foi executada',
    },
    motivo: {
      aislado:
        'É uma pasta de dados de teste (WOLFCORE_DATOS): não corre até permitir as tarefas nesta sessão.',
      no_confiado: p12Pt.confianza.tareaNoConfiado,
      receta_cambio: p12Pt.codigos['tareas.receta_cambio'],
      sin_confirmar: 'Falta confirmar o comando: não é executada até que o reveja e confirme.',
      comando_invalido: 'O comando não é permitido (só php, node, npm run e python).',
      cron_invalida: 'O horário não é uma expressão cron válida.',
      carpeta: 'A pasta do projeto não existe.',
      solapada: 'A anterior ainda estava a correr: esta foi ignorada.',
      retraso: 'Chegou tarde (a aplicação estava suspensa): não é recuperada.',
      error: 'Não foi possível executar o programa.',
    },
    acciones: {
      ejecutar: 'Executar agora',
      editar: 'Editar',
      borrar: 'Apagar',
      verRegistro: 'Ver registro',
      revisarConfirmar: 'Rever e confirmar',
      activar: (n: string) => `Ativar a tarefa ${n}`,
    },
    borrar: {
      titulo: (n: string) => `Apagar «${n}»?`,
      texto:
        'A tarefa e o seu histórico são removidos. O que já executou não é desfeito e os arquivos do projeto não são tocados.',
      confirmar: 'Apagar',
      hecho: (n: string) => `Tarefa «${n}» apagada.`,
    },
    aislado: {
      titulo: 'Pasta de dados de teste.',
      texto:
        'Com WOLFCORE_DATOS nenhuma tarefa corre sozinha. Permita-as só se quiser testá-las nesta sessão.',
      permitir: 'Permitir nesta sessão',
      confirmarTitulo: 'Permitir as tarefas nesta pasta de teste?',
      confirmarTexto:
        'As tarefas ativas dos projetos confiáveis começarão a ser executadas até fechar a aplicação. Os comandos são os de cada projeto e correm na sua pasta real.',
      permitido: 'Tarefas permitidas nesta sessão.',
    },
    yml: {
      titulo: 'Sugestões do wolfcore.yml',
      texto:
        'O arquivo do projeto sugere estas tarefas. Nada corre só por estar escrito ali: reveja o comando e confirme-o para a adotar.',
      estado: { nueva: 'Nova', adoptada: 'Adotada', cambiada: 'Mudou' },
      revisar: 'Rever e adotar',
      cambiada:
        'O comando do wolfcore.yml mudou desde que a adotou. A tarefa do projeto continua com o comando que confirmou; adote a versão nova se a reconhecer.',
      guardarEn: 'Guardar no wolfcore.yml',
      escribirTitulo: 'Escrever a tarefa no wolfcore.yml?',
      escribirTexto:
        'A tarefa é adicionada ou atualizada no arquivo do projeto (sem tocar no resto) para viajar com o repositório. Quem o clonar terá de a confirmar no seu computador.',
      escribir: 'Escrever',
      escrita: 'Tarefa guardada no wolfcore.yml.',
    },
    registro: {
      titulo: (n: string) => `Registro de «${n}»`,
      historial: 'Últimas execuções',
      sinHistorial: 'Ainda não há execuções.',
      salida: 'Saída da última execução',
      sinSalida: 'Sem saída guardada.',
      enmascarado:
        'Os registros escondem palavras-passe e chaves, têm um tamanho máximo e rodam sozinhos.',
      origen: { programada: 'agendada', manual: 'manual' },
    },
    dialogo: {
      tituloNueva: 'Nova tarefa agendada',
      tituloEditar: 'Editar tarefa agendada',
      tituloAdoptar: 'Adotar a tarefa do wolfcore.yml',
      tituloConfirmar: 'Confirmar o comando da tarefa',
      nombre: 'Nome',
      nombrePlaceholder: 'Tarefas do Laravel',
      horario: 'Quando',
      preset: {
        cadaMinuto: 'A cada minuto',
        cadaN: 'A cada alguns minutos',
        cadaHora: 'A cada hora',
        diaria: 'Todos os dias a uma hora',
        laborables: 'De segunda a sexta a uma hora',
        personalizada: 'Expressão cron própria',
      },
      cadaNOpcion: (n: number) => `A cada ${n} minutos`,
      hora: 'Hora',
      horaPlaceholder: '03:00',
      horaInvalida: 'Escreva uma hora válida, por exemplo 03:00.',
      expresion: 'Expressão cron',
      cronEquivale: 'Expressão cron:',
      expresionAyuda:
        '5 campos: minuto, hora, dia do mês, mês e dia da semana (* , - /). No mínimo, uma vez por minuto.',
      proximas: 'Próximas execuções:',
      comando: 'Comando',
      comandoPlaceholder: 'php artisan schedule:run',
      comandoAyuda:
        'Só php, node, npm run e python, com um arquivo do projeto. Corre na pasta do projeto, sem shell e sem código na linha (-r, -e, -c).',
      comandoFijo:
        'Este comando tem argumentos com aspas que não se podem escrever como texto: é mantido tal como está e não se edita aqui (apague-o e crie outro se precisar de o mudar).',
      argumentos: 'Será executado com estes argumentos:',
      comillasSinCerrar: 'Falta fechar umas aspas.',
      tiempo: 'Tempo máximo',
      minutos: 'minutos',
      tiempoAyuda: 'Se demorar mais, para sozinha (só esse processo e o que ele lançou).',
      activa: 'Ativa (corre sozinha enquanto a aplicação estiver aberta)',
      advertencia:
        'Ao aceitar autoriza este comando exato: será executado sozinho, na pasta deste projeto, sempre que chegar a hora. Se o mudar, terá de o confirmar de novo.',
      revise: 'Revi este comando e reconheço-o.',
      guardar: 'Guardar e confirmar o comando',
      adoptar: 'Confirmar e adotar',
      confirmar: 'Confirmar o comando',
      guardada: 'Tarefa guardada.',
      adoptada: 'Tarefa adotada.',
      confirmada: 'Comando confirmado.',
    },
  },
  workspaces: {
    titulo: 'Workspaces',
    descripcion:
      'Conjuntos com nome de bancos de dados, serviços e processos que ligam e desligam juntos.',
    nuevo: 'Novo workspace',
    vacio:
      'Ainda não há workspaces. Crie um, por exemplo «Bot FastAPI» com PostgreSQL, Redis, Ollama e o processo do seu projeto.',
    elementos: (n: number) => (n === 1 ? '1 item' : `${n} itens`),
    sinElementos: 'Sem itens',
    estado: { apagado: 'Desligado', parcial: 'Em parte', encendido: 'Ligado' },
    acciones: {
      iniciar: 'Ligar',
      detener: 'Desligar',
      editar: 'Editar',
      borrar: 'Excluir',
      cerrar: 'Fechar',
    },
    borrar: {
      titulo: (n: string) => `Excluir «${n}»?`,
      texto:
        'Excluir o workspace não desliga nem apaga nada: só remove o conjunto. O que está ligado continua ligado.',
      confirmar: 'Excluir',
      hecho: (n: string) => `Workspace «${n}» excluído.`,
    },
    dialogo: {
      tituloNuevo: 'Novo workspace',
      tituloEditar: 'Editar workspace',
      nombre: 'Nome',
      nombrePlaceholder: 'Bot FastAPI',
      nombreVacio: 'Digite um nome.',
      aviso:
        'Um workspace só guarda o que ligar. Não abre túneis, não compartilha na rede local e não liga os processos de um projeto em que você não confia.',
      secciones: {
        instancias: 'Bancos de dados',
        servicios: 'Serviços',
        procesos: 'Processos de projetos',
      },
      sinOpciones: 'Não há nada para escolher aqui.',
      captadorUnico: 'Só um captador de e-mail por vez: escolher outro substitui o anterior.',
      yaNoExisten: (lista: string) => `Não existem mais e serão removidos ao salvar: ${lista}`,
      guardar: 'Salvar',
      guardado: (n: string) => `Workspace «${n}» salvo.`,
    },
    resultado: {
      tituloIniciar: (n: string) => `«${n}»: como ficou ao ligar`,
      tituloDetener: (n: string) => `«${n}»: como ficou ao desligar`,
      encendido: 'Ligado',
      apagado: 'Desligado',
      yaEncendido: 'Já estava ligado',
      yaApagado: 'Já estava desligado',
      noExiste: 'Não existe mais: foi ignorado',
      compartido: 'Continua ligado: outro workspace ligado o usa',
      reemplaza: (otro: string) => `Ligado; desligou ${otro}, do mesmo grupo de e-mail`,
      fallo: 'Não ficou ligado',
      falloApagar: 'Continua ligado',
      ok: (n: string) => `«${n}» pronto.`,
      parcial: (n: string, encendidos: number, total: number) =>
        `«${n}»: ${encendidos} de ${total} ficaram ligados. Veja o que não iniciou.`,
      parcialApagar: (n: string, siguen: number) =>
        `«${n}»: ${siguen} continuam ligados. Veja o que não desligou.`,
    },
  },
  inicio: {
    titulo: 'Início',
    bienvenida: 'O seu ambiente de desenvolvimento, de relance.',
    paneles: {
      prototipo: 'Protótipo',
      nota: 'Início em painéis, para comparar. O Início habitual não muda.',
      verTodo: 'Ver tudo',
      proyectosRecientes: 'Projetos recentes',
      sinProyectos: 'Ainda não há projetos.',
      sinServicios: 'Ainda não há serviços instalados.',
      copias: 'Cópias de segurança',
      avisosRecientes: 'Avisos recentes',
      sinAvisos: 'Não há avisos.',
    },
    tiles: {
      hostsSinRegistrar: (n: number) =>
        n === 1 ? 'domínio sem registro' : 'domínios sem registro',
      servicios: 'Serviços ligados',
      serviciosDe: (total: number) => `de ${total}`,
      sitios: 'Projetos',
      tuneles: 'Túneis ativos',
      hosts: 'Hosts pendentes',
      hostsOk: 'Tudo em ordem',
    },
    hosts: {
      titulo: 'Há domínios não registrados no arquivo hosts',
      texto:
        'Esses domínios ainda não apontam para o seu computador. Ao corrigir, o Windows vai pedir permissão de administrador.',
      corregir: 'Corrigir',
      reintentarPermiso: 'Tentar de novo com permissão',
      corregido: 'Arquivo hosts atualizado',
      fallo: 'Não foi possível atualizar o arquivo hosts',
      verInstrucciones: 'Ver instruções',
      duplicados:
        'Esses domínios já estão no hosts fora do bloco do WolfCore Dev (eles são mantidos):',
      motivos: {
        cancelado: 'A permissão de administrador foi cancelada. O arquivo hosts ficou como estava.',
        tiempo:
          'Ninguém respondeu à permissão de administrador a tempo. O site foi salvo; o arquivo hosts ficou como estava. Se ainda vir o aviso do Windows, cancele-o (ele não fará mais nada). Aplique os pendentes quando puder (uma única permissão para todos).',
        denegado:
          'O Windows não permitiu gravar o arquivo hosts. É possível que um antivírus o esteja bloqueando.',
      } as Record<string, string>,
      modalTitulo: 'Corrigir o hosts manualmente',
      modalTexto:
        'Abra o PowerShell como administrador (clique com o botão direito em Iniciar → Terminal (administrador)), cole este comando e pressione Enter.',
    },
    servicios: {
      titulo: 'Serviços',
      ver: 'Ver serviços',
      irA: (nombre: string) => `Ir ao serviço ${nombre}`,
      vacio: 'Ainda não há serviços instalados.',
    },
    tuneles: {
      titulo: 'Túneis ativos',
      vacio: 'Não há túneis abertos. Você pode abrir um em Projetos.',
      sitioDesconocido: 'Site sem nome',
      irA: (nombre: string) => `Ir ao projeto ${nombre}`,
    },
  },
  servicios: {
    estadoConProceso: (estado: string, pid: number) => `${estado} (processo ${pid})`,
    titulo: 'Serviços',
    descripcion:
      'Ligue e desligue o servidor web, o PHP, os bancos de dados e as ferramentas. O estado é atualizado sozinho.',
    grupos: {
      web: 'Web',
      php: 'PHP',
      bd: 'Bancos de dados',
      correo: 'E-mail',
      ia: 'IA',
      complementos: 'Complementos',
    },
    gruposAyuda: {
      web: 'Servidor que atende os domínios .test.',
      php: 'Uma instalação por versão (8.3, 8.4…); cada site usa a sua.',
      bd: 'Escutam somente em 127.0.0.1.',
      correo: 'Captura os e-mails que os seus projetos enviam, sem que saiam para a internet.',
      ia: 'Modelos de linguagem no seu computador.',
      complementos:
        'Programas que acompanham os serviços: FTP e administradores de bases de dados.',
    },
    puerto: 'Porta',
    /** «Iniciar tudo» sem nada para iniciar. */
    sinParaEncenderTodo:
      'Não há nada pendente: o Nginx, o PHP e os bancos de dados dos seus projetos já estão ligados ou não estão instalados. Os demais serviços são ligados com o botão «Ligar» de cada um.',
    /** Faixa quando só existem motores externos (D54a). */
    franjaExternos: {
      texto:
        'Você ainda não instalou o servidor web nem o PHP. Os motores externos foram detectados sozinhos.',
      accion: 'Instalar Nginx e PHP',
    },
    externos: {
      titulo: 'Detectados no seu computador',
      ayuda: 'Outro programa os gerencia; o WolfCore Dev apenas os mostra.',
    },
    cambiarPuerto: 'Mudar porta',
    cambiarPuertoDe: (nombre: string) => `Mudar a porta de ${nombre}`,
    versionesDe: (nombre: string) => `Versões de ${nombre}`,
    instancias: (n: number, encendidas: number) => `${n} instâncias, ${encendidas} ligadas`,
    usarPuerto: (p: number) => `Usar a porta ${p}`,
    puertoCambiado: (nombre: string, p: number) => `${nombre} agora usa a porta ${p}`,
    conflicto: 'Porta ocupada',
    autoIniciar: 'Ligar ao iniciar o WolfCore Dev',
    autoIniciarActivado: (nombre: string) => `${nombre} será ligado ao iniciar o WolfCore Dev`,
    autoIniciarDesactivado: (nombre: string) =>
      `${nombre} não será mais ligado ao iniciar o WolfCore Dev`,
    puertosWeb: {
      http: 'Porta HTTP',
      https: 'Porta HTTPS',
      resumen: 'HTTP {http} · HTTPS {https}',
      cambiar: 'Alterar portas',
      titulo: 'Portas do {nombre}',
      ayuda:
        'Sempre em 127.0.0.1: só este computador as vê. São aceitas a 80, a 443 e de 1024 a 65535.',
      ayudaCambio:
        'Ao salvar, os sites são atualizados (endereços e HTTPS). Se o {nombre} estiver ligado, ele reinicia.',
      ocupado:
        'A porta {puerto} está sendo usada por {proceso} (PID {pid}). O WolfCore Dev não a fecha: escolha outra.',
      asignado: 'A porta {puerto} já é usada por {otro} no WolfCore Dev.',
      privilegios:
        'As portas abaixo de 1024 exigem permissões de administrador neste sistema e o WolfCore Dev não as pede.',
      rango: 'Use 80, 443 ou um número entre 1024 e 65535.',
      reservado: 'O sistema reservou a porta {puerto}.',
      repetido: 'A porta HTTP e a HTTPS não podem ser a mesma.',
      usar: 'Usar a {puerto}',
      guardar: 'Salvar e aplicar',
      hechoNginx: 'O Nginx agora usa HTTP {http} e HTTPS {https}.',
      hechoApache: 'O Apache agora usa a porta {puerto}.',
      direcciones: 'Os sites agora abrem com a porta, por exemplo {ejemplo}.',
    },
    dialogoPuerto: {
      titulo: (nombre: string) => `Porta de ${nombre}`,
      etiqueta: 'Nova porta',
      ayuda:
        'Entre 1024 e 65535 e livre. Se o serviço estiver ligado, ele é reiniciado. Atualize o .env dos seus projetos.',
      rango: 'Use um número entre 1024 e 65535',
      igual: 'É a porta atual',
      guardar: 'Mudar porta',
    },
    borrarDatos: {
      opcion: 'Apagar dados',
      titulo: (nombre: string) => `Apagar os dados de ${nombre}`,
      copias: (n: number, tam: string) =>
        `Também ${n === 1 ? 'será apagada uma cópia' : `serão apagadas ${n} cópias`} das atualizações (${tam}). Se quiser guardá-las, copie-as antes a partir da pasta de dados.`,
      /** O que se perde, conforme o serviço. */
      que: {
        mysql: 'todos os bancos e usuários do MySQL',
        mariadb: 'todos os bancos e usuários do MariaDB',
        postgresql: 'todos os bancos e usuários do PostgreSQL',
        redis: 'todas as chaves e dados guardados no Redis',
        mongodb: 'todos os bancos, coleções e dados do MongoDB',
        mailpit: 'todos os e-mails capturados pelo Mailpit',
        smtp4dev: 'todos os e-mails capturados pelo smtp4dev',
        inbucket: 'todos os e-mails capturados pelo Inbucket',
        papercut: 'todos os e-mails capturados pelo Papercut SMTP',
        ollama: 'todos os modelos baixados do Ollama',
        meilisearch: 'todos os índices do Meilisearch',
      } as Record<string, string>,
      texto: (que: string) =>
        `Serão apagados ${que}. Não é possível desfazer. O programa continua instalado.`,
      generico: (nombre: string) => `todos os dados de ${nombre}`,
      pedir: (id: string) => `Para confirmar, digite ${id}`,
      boton: 'Apagar dados',
      hecho: (nombre: string) => `Dados de ${nombre} apagados`,
    },
    ftp: {
      interruptor: 'Servidor FTP',
      redLocal: 'Permitir conexões da rede local',
      redLocalAyuda:
        'Desligado, só este computador pode se conectar (127.0.0.1). Cada projeto ativa o próprio acesso em Projetos.',
      avisoTitulo: 'Abrir o FTP para a rede local',
      avisoTexto:
        'O FTP envia usuários, senhas e arquivos sem criptografia. Qualquer computador da sua rede poderá tentar se conectar. Use-o somente em uma rede de confiança.',
      avisoConfirmar: 'Permitir',
      redLocalActivada: 'O FTP aceita conexões da rede local',
      redLocalDesactivada: 'O FTP só aceita conexões deste computador',
      compartir: {
        enlace: 'Compartilhar pasta ou arquivo…',
        ayuda:
          'O FTP não é compartilhado por túnel: vai sem criptografia e o túnel só deixa passar HTTP. Para publicar algo na internet use «Compartilhar pasta ou arquivo» (HTTP, somente leitura); o FTP fica para a rede local.',
      },
    },
    composer: {
      nombre: 'Composer',
      detalle: 'Gerenciador de dependências do PHP',
      instalado: 'Instalado',
      noInstalado: 'Não instalado',
      uso: 'Uso',
      usoTexto: 'composer',
      ayuda: 'Use «Terminal» em um projeto ou adicione o WolfCore Dev ao PATH em Configurações.',
      instaladoOk: 'Composer instalado',
      sinPhp: 'Instale o PHP primeiro',
      actualizado: (v: string) => `Composer atualizado: ${v}`,
    },
    adminer: {
      nombre: 'Adminer',
      detalle: 'Administrador web de bancos de dados',
      direccion: 'Endereço',
      disponible: 'Pronto',
      noInstalado: 'Não instalado',
      sinPhp: 'Falta o PHP',
      abrir: 'Abrir o Adminer',
      instaladoOk: 'Adminer instalado',
    },
    phpmyadmin: {
      nombre: 'phpMyAdmin',
      detalle: 'Administrador web de MySQL e MariaDB',
      direccion: 'Endereço',
      disponible: 'Pronto',
      noInstalado: 'Não instalado',
      sinPhp: 'Falta o PHP',
      abrirDesdeProyecto: 'Abre-se a partir do cartão de cada projeto, já autenticado.',
      faltaExtension: (ext: string, rama: string) =>
        `O PHP ${rama} não tem a extensão ${ext} ativa. Reinicie o PHP ou ative-a no php.ini dele.`,
      phpFueraDeRango: (rama: string) =>
        `O phpMyAdmin declara suporte até o PHP 8.3 e está sendo usado o PHP ${rama}: pode mostrar erros. Ligue uma versão do PHP de 7.2 a 8.3 se algo falhar.`,
      instalarPrimero: 'Instale o phpMyAdmin para usá-lo.',
      encenderPhp: 'Ligue o PHP para usar o phpMyAdmin.',
      instaladoOk: 'phpMyAdmin instalado',
    },
    puertos: 'Portas',
    pid: 'PID',
    sinVersion: 'sem versão',
    datosConexion: 'Dados de conexão',
    avisoPanel:
      'O painel guarda neste navegador a chave que colar nele. Use-o numa janela privada ou apague os dados do site no fim, e não o use num navegador partilhado.',
    abrirPanel: 'Abrir painel web',
    sinPuertos: '—',
    terminado: 'Terminou sem erros',
    externo: 'Administrado fora do WolfCore Dev',
    verDetalle: 'Ver detalhes do erro',
    vacioTitulo: 'Ainda não há serviços',
    vacio:
      'Ainda não há serviços instalados. Comece pelo Nginx e pelo PHP para os seus sites, ou por um banco de dados.',
    irAInstalar: 'Ir para instalar',
  },
  bd: {
    descripcion:
      'Crie, faça backup e restaure os bancos dos seus projetos. Os servidores escutam somente em 127.0.0.1.',
    motores: {
      mysql: 'MySQL',
      mariadb: 'MariaDB',
      postgresql: 'PostgreSQL',
      mongodb: 'MongoDB',
    } as Record<string, string>,
    nueva: 'Novo banco',
    restaurar: 'Restaurar em um banco novo…',
    importar: 'Importar de outro servidor',
    soloSql: 'Disponível no MySQL, MariaDB e PostgreSQL',
    enCursoAyuda: 'Aguarde o fim da operação em andamento',
    encenderPrimero: (motor: string) => `Ligue o ${motor} primeiro`,
    cargando: 'Carregando bancos…',
    recargar: 'Recarregar a lista',
    vacioTitulo: 'Não há nenhum servidor de banco de dados instalado',
    vacio:
      'Instale o MySQL, MariaDB, PostgreSQL ou MongoDB em Serviços para administrar os seus bancos.',
    irAServicios: 'Ir para Serviços',
    apagado: {
      titulo: (motor: string) => `${motor} está desligado`,
      texto: (motor: string) => `Ligue o ${motor} para ver e administrar os bancos dele.`,
      iniciando: (motor: string) => `${motor} está ligando…`,
      error: (motor: string) => `${motor} não conseguiu ligar`,
      encender: (motor: string) => `Ligar ${motor}`,
      verServicios: 'Ver em Serviços',
    },
    errorLista: 'Não foi possível ler a lista de bancos',
    sinBases: 'Este servidor ainda não tem bancos próprios.',
    total: (n: number) => plural(n, 'banco', 'bancos'),
    columnas: { nombre: 'Banco', tamano: 'Tamanho', acciones: 'Ações' },
    acciones: {
      respaldar: 'Fazer backup',
      restaurarAqui: 'Restaurar sobre este banco…',
      adminer: 'Abrir no Adminer',
      conexion: 'Dados de conexão',
      vector: 'Ativar vector',
      carpetaServidor: 'Abrir a pasta de dados do servidor…',
      borrar: 'Apagar',
      de: (accion: string, base: string) => `${accion}: ${base}`,
    },
    carpetaDatos: {
      titulo: 'Pasta de dados do servidor',
      texto:
        'São os arquivos internos do motor de banco de dados. Não os edite nem os mova: o servidor pode deixar de iniciar. Para copiar um banco, use «Fazer backup».',
      boton: 'Abrir a pasta',
    },
    adminerNoDisponible: 'Instale o Adminer e o PHP em Serviços para abri-lo',
    vectorSinInstalar: 'Instale o pgvector mais abaixo para ativá-lo em um banco',
    vectorActivado: (base: string) => `Vector ativado em ${base}`,
    formatos: {
      sql: 'SQL simples',
      pgdump: 'Backup do PostgreSQL (pg_dump, formato personalizado)',
      gz: 'SQL compactado (.gz)',
      zip: 'Arquivo .zip (é descompactado antes de restaurar)',
      rar: 'Arquivo .rar (tenta-se descompactar com o Windows)',
      '7z': 'Arquivo .7z (tenta-se descompactar com o Windows)',
      desconocido: 'Formato não reconhecido',
    } as Record<string, string>,
    formatoDesconocido:
      'O formato não é reconhecido. Se for um arquivo compactado, descompacte-o e escolha o .sql ou .dump que ele contém.',
    formatoIncompatible: 'Este arquivo é um backup do PostgreSQL: restaure-o na aba PostgreSQL.',
    nombre: {
      etiqueta: 'Nome do banco',
      vacio: 'Digite um nome',
      largo: 'O nome é longo demais',
      caracteres: {
        mysql: 'Use somente letras, números e sublinhado',
        mariadb: 'Use somente letras, números e sublinhado',
        postgresql: 'Use minúsculas, números e sublinhado',
        mongodb: 'Use somente letras, números, hífen e sublinhado',
      } as Record<string, string>,
      inicio: 'No PostgreSQL o nome não pode começar com um número',
    },
    reemplazo: {
      titulo: (base: string) => `O banco ${base} já tem tabelas`,
      texto: (base: string) =>
        `Se continuar, o banco ${base} atual será SUBSTITUÍDO por completo. Primeiro é salvo um backup automático; depois o banco é apagado e recriado com o conteúdo novo.`,
      donde: 'O backup é salvo em',
      carpetaPorDefecto: 'Documentos\\WolfCore Dev\\Respaldos',
      otraBase:
        'Se não quiser substituí-lo, volte e escolha outro nome: será criado um banco novo.',
      pedir: (base: string) => `Para confirmar, digite ${base}`,
      volver: 'Voltar',
      confirmar: 'Substituir o banco',
    },
    resultado: {
      restaurada: (base: string) => `Banco ${base} restaurado`,
      importada: (base: string) => `Banco ${base} importado`,
      respaldada: (base: string) => `Backup de ${base} salvo`,
      archivo: 'Arquivo',
      respaldoPrevio: 'Backup do banco anterior',
      advertencias: (n: number) => plural(n, 'advertência', 'advertências'),
      advertenciasAyuda:
        'A operação terminou. Confira estes avisos; normalmente são funções ou permissões que não existem neste computador.',
      fallo: {
        restaurar: 'Não foi possível restaurar',
        importar: 'Não foi possível importar',
        respaldar: 'Não foi possível fazer o backup',
      } as Record<string, string>,
      trasReemplazo: 'O banco original foi substituído e a restauração não terminou',
      trasReemplazoAyuda:
        'Os seus dados anteriores estão no backup indicado. Você pode restaurá-lo com «Restaurar backup».',
    },
    progreso: {
      titulo: 'Registro',
      corriendo: {
        restaurar: (base: string) => `Restaurando ${base}…`,
        importar: (base: string) => `Importando ${base}…`,
        respaldar: (base: string) => `Fazendo backup de ${base}…`,
      } as Record<string, (base: string) => string>,
      vacio: 'Aguardando a saída da ferramenta…',
      limitado: (n: number) => `São mostradas as últimas ${n} linhas.`,
      noCierre:
        'Não feche o programa até terminar. Você pode sair desta tela e voltar: aqui verá o resultado.',
      otraEnCurso: 'Já há uma operação em andamento; aguarde o fim dela.',
      ver: 'Ver detalhes',
      descartar: 'Descartar',
    },
    dialogoRestaurar: {
      titulo: (motor: string) => `Restaurar backup no ${motor}`,
      confianza:
        'Restaure somente backups de confiança: um backup pode executar ações no servidor.',
      archivo: 'Arquivo de backup',
      elegir: 'Escolher arquivo…',
      cambiar: 'Trocar',
      sinArchivo: 'Nenhum arquivo escolhido',
      formato: 'Formato detectado',
      detectando: 'Detectando o formato…',
      destino: 'Banco de destino',
      destinoAyuda:
        'Se não existir, ele é criado. Se existir e estiver vazio, é usado. Se tiver tabelas, será pedida uma confirmação.',
      restaurar: 'Restaurar',
    },
    dialogoImportar: {
      titulo: (motor: string) => `Importar para o ${motor} de outro servidor`,
      soloLectura:
        'Só o servidor de origem é lido: o banco dele é copiado para este computador e a origem não é modificada.',
      detectado: (puerto: number) =>
        `Foi detectado outro servidor na porta ${puerto} (por exemplo, o do FlyEnv).`,
      origen: 'Servidor de origem',
      host: 'Servidor',
      puerto: 'Porta',
      usuario: 'Usuário',
      clave: 'Senha',
      claveAyuda: 'É usada somente para esta cópia e não é salva.',
      baseOrigen: 'Banco de origem',
      destino: 'Banco de destino neste computador',
      destinoAyuda:
        'Se não existir, ele é criado. Se tiver tabelas, será pedida uma confirmação antes de substituí-lo.',
      faltaHost: 'Digite o servidor',
      faltaPuerto: 'Use uma porta entre 1 e 65535',
      faltaUsuario: 'Digite o usuário',
      faltaBase: 'Digite o banco de origem',
      importar: 'Importar',
    },
    dialogoNueva: {
      titulo: (motor: string) => `Novo banco no ${motor}`,
      codificacion: 'Codificação',
      codificacionValor: {
        mysql: 'utf8mb4 (aceita emojis e todos os acentos)',
        mariadb: 'utf8mb4 (aceita emojis e todos os acentos)',
        postgresql: 'UTF8',
        mongodb: 'UTF-8',
      } as Record<string, string>,
      usuarioPropio: 'Criar um usuário próprio para este banco',
      usuarioPropioAyuda:
        'Opcional. Se não, os seus projetos usam o usuário administrador do servidor.',
      usuario: 'Usuário',
      clave: 'Senha',
      faltaClave: 'Digite uma senha',
      crear: 'Criar banco',
      creada: (base: string) => `Banco ${base} criado`,
      mongo: 'No MongoDB o banco é criado com uma coleção inicial (_pel_init).',
      cambiarClave: 'Alterar a senha',
      cambiarClaveTitulo: (u: string) => `O usuário ${u} já existe com outra senha`,
      cambiarClaveTexto: (u: string) =>
        `Se você alterar a senha de ${u}, os projetos que já a usam deixarão de conectar até você atualizar o .env deles. O normal é usar a senha atual. Alterar mesmo assim?`,
    },
    dialogoBorrar: {
      titulo: (base: string) => `Apagar o banco ${base}?`,
      texto: (base: string, motor: string) =>
        `O banco ${base} do ${motor} e todos os dados dele serão apagados. Não é possível desfazer. Se precisar dele, faça backup antes.`,
      pedir: (base: string) => `Para confirmar, digite ${base}`,
      boton: 'Apagar banco',
      hecho: (base: string) => `Banco ${base} apagado`,
    },
    dialogoRespaldar: {
      titulo: (base: string) => `Fazer backup de ${base}`,
      destino: 'Será salvo em',
      porDefecto: 'Documentos\\WolfCore Dev\\Respaldos (pasta padrão)',
      porDefectoEn: (carpeta: string) => `${carpeta} (pasta padrão)`,
      cambiar: 'Escolher outra pasta…',
      porDefectoVolver: 'Usar a pasta padrão',
      formato: {
        mysql: 'Arquivo .sql (mysqldump com rotinas e gatilhos)',
        mariadb: 'Arquivo .sql (mysqldump com rotinas e gatilhos)',
        postgresql: 'Arquivo .dump (pg_dump, formato personalizado)',
      } as Record<string, string>,
      boton: 'Fazer backup',
    },
    dialogoConexion: {
      tituloServicio: 'Conexão com o Meilisearch',
      notaMeilisearch:
        'Para usá-la em um projeto: Variáveis (.env) → Adicionar um bloco → Meilisearch. Mostra-se uma prévia com a chave mascarada e pede-se confirmação. A chave é só deste computador.',
      sitio: 'Projeto',
      sitioAyuda:
        'O .env do site é lido para usar as variáveis que ele já tem (por exemplo, CodeIgniter 4). O conteúdo não é exibido nem copiado.',
      generico: 'Genérico (formato Laravel)',
      titulo: (base: string) => `Conexão com ${base}`,
      host: 'Servidor',
      puerto: 'Porta',
      usuario: 'Usuário',
      clave: 'Senha',
      base: 'Banco',
      sinClave: 'Sem senha (escuta somente em 127.0.0.1)',
      mostrar: 'Mostrar senha',
      ocultar: 'Ocultar senha',
      copiarDato: (dato: string) => `Copiar ${dato}`,
      env: 'Bloco para o arquivo .env',
      envAyuda: 'Cole-o no .env do seu projeto. O WolfCore Dev não grava nos seus projetos.',
      copiarEnv: 'Copiar bloco',
      cargando: 'Lendo os dados de conexão…',
    },
    pgvector: {
      ayuda:
        'O pgvector permite guardar e buscar "vetores" (listas de números que representam o significado de um texto ou de uma imagem), útil para buscas com IA. No PostgreSQL ele é ativado banco por banco, porque cada banco tem as suas próprias extensões.',
      variasBoton: 'Ativar em vários bancos',
      variasTitulo: 'Ativar o pgvector em vários bancos',
      variasTexto:
        'Escolha os bancos desta instância nos quais criar a extensão. Os que já a têm não mudam.',
      truncado:
        'Somente os 200 primeiros bancos são exibidos: há mais do que cabem em uma operação.',
      variasVacio: 'Esta instância ainda não tem bancos.',
      seleccionarTodas: 'Selecionar todos',
      quitarSeleccion: 'Limpar a seleção',
      yaLaTiene: 'Já tem',
      datosReales: 'Dados reais',
      variasConfirmarTitulo: 'Confirmar a ativação',
      variasConfirmarTexto: (n: number) =>
        `A extensão pgvector será criada nos bancos escolhidos (${n}). Nenhum dado é apagado nem alterado.`,
      variasActivar: (n: number) => `Ativar nos bancos escolhidos (${n})`,
      informeTitulo: 'Resultado por banco',
      estados: {
        activada: 'Ativada',
        yaEstaba: 'Já estava ativada',
        error: 'Erro',
        quitada: 'Removida',
        requiereAviso: 'Não alterado: dados reais',
      },
      motivos: {
        dependencias: 'Há objetos que usam a extensão',
        sistema: 'É um banco do sistema',
        nombreNoValido:
          'O nome não é válido para o WolfCore Dev (somente minúsculas, números e sublinhado)',
        sinPgvector: 'O pgvector não está instalado',
        noExiste: 'O banco não existe mais',
        permiso: 'Permissão negada',
        conexion: 'A conexão com o PostgreSQL foi perdida',
        enUso: 'O banco está em uso',
        otro: 'O PostgreSQL recusou a operação',
      },
      realesTexto: (n: number) =>
        `Entre os bancos escolhidos, ${n} têm dados reais e não foram alterados. Se quiser ativar o pgvector neles também, confirme expressamente. A extensão não apaga dados, mas convém ter um backup recente.`,
      realesBoton: 'Ativar também nos bancos com dados reais',
      cerrar: 'Fechar',
      plantilla: {
        titulo: 'Bancos novos',
        explicacion:
          'Cria a extensão no template1, o modelo do PostgreSQL: os bancos criados depois terão a extensão; os existentes não mudam.',
        estadoSi: 'Ativada: os bancos novos terão o pgvector',
        noSePudo: 'Não foi possível verificar',
        estadoNo: 'Não ativada: os bancos novos não terão o pgvector',
        activar: 'Ativar também nos bancos novos',
        quitar: 'Remover dos bancos novos',
        confirmarActivarTitulo: 'Ativar o pgvector nos bancos novos',
        confirmarActivarTexto:
          'A extensão será criada no template1. Os bancos que você criar a partir de agora a terão; os existentes não mudam. Você pode removê-la quando quiser.',
        confirmarQuitarTitulo: 'Remover o pgvector dos bancos novos',
        confirmarQuitarTexto:
          'A extensão será removida do template1. Os bancos novos deixarão de tê-la; os que já a usam não mudam.',
        activadaOk: 'pgvector ativado nos bancos novos',
        quitadaOk: 'pgvector removido dos bancos novos',
        yaEstaba: 'Nada mudou: já estava assim',
      },
      errorBases: 'Não foi possível ler o estado dos bancos',
      titulo: 'pgvector',
      enCurso: 'Já há uma instalação do pgvector em andamento.',
      descripcion:
        'Busca por similaridade (embeddings) dentro do PostgreSQL. É compilado a partir do código oficial.',
      instalado: (v: string | null) => (v ? `Instalado (versão ${v})` : 'Instalado'),
      noInstalado: 'Não instalado',
      herramientas: 'Ferramentas de compilação',
      herramientasSi: 'Prontas',
      herramientasNo: 'Faltam',
      instalar: 'Instalar o pgvector',
      reinstalar: 'Compilar de novo',
      instalarHerramientas: 'Instalar ferramentas de compilação',
      dialogoHerramientasTitulo: 'Instalar ferramentas de compilação',
      dialogoHerramientas:
        'Para compilar o pgvector são necessárias as Build Tools do Visual Studio. Serão baixados ~6 GB e o Windows vai pedir permissão de administrador. Pode demorar bastante; deixe o WolfCore Dev aberto.',
      dialogoCompilarTitulo: 'Compilar e instalar o pgvector',
      dialogoCompilar:
        'O código oficial do pgvector é baixado, compilado e instalado no seu PostgreSQL. O PostgreSQL é parado por alguns segundos enquanto a extensão é copiada e depois volta a ligar.',
      continuar: 'Continuar',
      instalando: 'Instalando as ferramentas de compilação…',
      compilando: 'Compilando o pgvector…',
      herramientasOk: 'Ferramentas de compilação instaladas',
      instaladoOk: (v: string) => `pgvector ${v} instalado`,
      sinWinget:
        'Este computador não tem o winget. Instale as «Build Tools para Visual Studio 2022» em visualstudio.microsoft.com com a carga de trabalho «Desenvolvimento para desktop com C++» e tente de novo.',
      falloHerramientas: 'Não foi possível instalar as ferramentas de compilação',
      activarAyuda: 'Depois, use «Ativar vector» em cada banco que precisar.',
      errorEstado: 'Não foi possível ler o estado do pgvector',
    },
  },
  instalar: {
    catalogoFijo: 'Sem conexão: lista incluída no WolfCore Dev; pode faltar alguma versão nova.',
    catalogoCache: (h: number) =>
      h < 1
        ? 'Sem conexão: lista guardada há menos de 1 h; pode faltar alguma versão nova.'
        : `Sem conexão: lista guardada há ${h} h; pode faltar alguma versão nova.`,
    titulo: 'Instalar',
    descripcion:
      'Baixe versões oficiais. Cada arquivo é verificado com o checksum SHA-256 antes de ser usado.',
    servicios: {
      apache: { nombre: 'Apache', detalle: 'Servidor web com .htaccess (apachelounge.com)' },
      nginx: { nombre: 'Nginx', detalle: 'Servidor web (nginx.org)' },
      php: { nombre: 'PHP', detalle: 'NTS x64 (windows.php.net)' },
      cloudflared: { nombre: 'cloudflared', detalle: 'Túneis públicos (Cloudflare)' },
      ngrok: { nombre: 'ngrok', detalle: 'Túneis públicos com a sua conta (ngrok)' },
      mysql: { nombre: 'MySQL', detalle: 'Banco de dados, 8.4 LTS (dev.mysql.com)' },
      mariadb: { nombre: 'MariaDB', detalle: 'Banco de dados, 11.4 LTS (mariadb.org)' },
      postgresql: { nombre: 'PostgreSQL', detalle: 'Banco de dados (enterprisedb.com)' },
      redis: { nombre: 'Redis', detalle: 'Cache e filas em memória (redis-windows)' },
      mongodb: { nombre: 'MongoDB', detalle: 'Banco de dados de documentos (mongodb.com)' },
      mongosh: { nombre: 'mongosh', detalle: 'Console do MongoDB (mongodb.com)' },
      mailpit: { nombre: 'Mailpit', detalle: 'E-mail de teste (github.com/axllent)' },
      smtp4dev: { nombre: 'smtp4dev', detalle: 'E-mail de teste (github.com/smtp4dev)' },
      inbucket: { nombre: 'Inbucket', detalle: 'E-mail de teste (github.com/inbucket)' },
      papercut: {
        nombre: 'Papercut SMTP',
        detalle: 'E-mail de teste (github.com/ChangemakerStudios)',
      },
      ollama: { nombre: 'Ollama', detalle: 'IA local (ollama.com)' },
      meilisearch: {
        nombre: 'Meilisearch',
        detalle: 'Busca para o Laravel Scout (github.com/meilisearch)',
      },
      composer: { nombre: 'Composer', detalle: 'Dependências do PHP (getcomposer.org)' },
      adminer: { nombre: 'Adminer', detalle: 'Administrador web de bancos de dados' },
      phpmyadmin: { nombre: 'phpMyAdmin', detalle: 'Administrador web de MySQL (phpmyadmin.net)' },
    },
    grupos: {
      web: 'Web e PHP',
      bd: 'Bancos de dados',
      otros: 'E-mail, IA e túneis',
    },
    instalados: 'Instalado',
    ninguno: 'Nenhuma versão instalada',
    elegir: 'Escolha uma versão',
    buscando: 'Buscando versões…',
    sinVersiones: 'Nenhuma versão encontrada',
    rama: (rama: string) => rama,
    yaInstalada: 'já instalada',
    ngrokCuenta: {
      titulo: 'Conectar a sua conta do ngrok',
      intro: 'O ngrok precisa do authtoken da sua conta para abrir túneis.',
      paso1: 'Entre no painel do ngrok e copie o seu authtoken.',
      abrirPanel: 'Abrir o painel do ngrok',
      paso2: 'Cole-o neste campo.',
      etiqueta: 'Authtoken do ngrok',
      marcador: 'Cole aqui o authtoken',
      paso3: 'Guarde-o: fica cifrado neste computador.',
      guardar: 'Guardar o authtoken',
      borrar: 'Apagar o authtoken',
      guardado: (f: string) => `Authtoken guardado (termina em ${f}).`,
      sinGuardar: 'Ainda não há um authtoken guardado.',
      nota: 'O WolfCore Dev entrega-o ao ngrok apenas pela variável de ambiente NGROK_AUTHTOKEN do processo do túnel, com uma configuração própria dentro da sua pasta de dados. Nunca escreve no ngrok.yml do seu utilizador nem usa a linha de comandos.',
    },
    fases: {
      descargando: 'Baixando',
      verificando: 'Verificando SHA-256',
      extrayendo: 'Extraindo',
      compilando: 'Compilando',
      listo: 'Instalado',
      error: 'A instalação falhou',
    },
    exito: (nombre: string, version: string) => `${nombre} ${version} instalado`,
    respaldoVersion: (nombre: string, instalada: string, pedida: string) =>
      `${nombre} ${instalada} instalado: a ${pedida} ainda não está disponível para baixar`,
  },
  sitios: {
    titulo: 'Sites',
    descripcion: 'Cada site é uma pasta servida pelo Nginx no próprio domínio .test.',
    nuevo: 'Novo site',
    buscar: 'Buscar por nome ou domínio',
    sinResultados: (q: string) => `Nenhum site corresponde a «${q}».`,
    vacioTitulo: 'Ainda não há sites',
    vacio:
      'Escolha a pasta de um projeto e o WolfCore Dev detecta se é Laravel, CodeIgniter ou estático.',
    agregar: 'Adicionar site',
    total: (n: number) => plural(n, 'site', 'sites'),
    abrirSitio: (dominio: string) => `Abrir ${dominio} no navegador`,
    carpeta: 'Pasta',
    abrirCarpeta: 'Abrir a pasta do projeto',
    alias: (n: number) => `+${plural(n, 'alias', 'aliases')}`,
    tipos: {
      laravel: 'Laravel',
      codeigniter3: 'CodeIgniter 3',
      estatico: 'Estático',
      proxy: 'Proxy (porta local)',
      personalizado: 'Personalizado',
      codeigniter4: 'CodeIgniter 4',
      wordpress: 'WordPress',
      fastapi: 'FastAPI (porta local)',
      node: 'Node / Vite (porta local)',
      rails: 'Rails (porta local)',
      springboot: 'Spring Boot (porta local)',
      aspnet: 'ASP.NET Core (porta local)',
      go: 'Go (porta local)',
      rust: 'Rust (porta local)',
      bun: 'Bun (porta local)',
      deno: 'Deno (porta local)',
    } as Record<string, string>,
    tiposCortos: {
      laravel: 'Laravel',
      codeigniter3: 'CI3',
      estatico: 'Estático',
      proxy: 'Proxy',
      personalizado: 'PHP',
      codeigniter4: 'CI4',
      wordpress: 'WP',
      fastapi: 'FastAPI',
      node: 'Node',
      rails: 'Rails',
      springboot: 'Spring Boot',
      aspnet: 'ASP.NET',
      go: 'Go',
      rust: 'Rust',
      bun: 'Bun',
      deno: 'Deno',
    } as Record<string, string>,
    php: (v: string) => `PHP ${v}`,
    puerto: (p: number) => `→ :${p}`,
    datosReales: 'Dados reais',
    datosRealesAyuda: 'Contém dados reais de clientes: tenha cuidado ao publicá-lo.',
    faltaHosts: 'Falta no hosts',
    faltaHostsAyuda: (dominios: string) =>
      `${dominios} ainda não aponta para este computador. Corrija o arquivo hosts com o aviso acima.`,
    estado: {
      enLinea: 'Online',
      faltaHosts: 'Falta no hosts',
      iniciando: 'Nginx iniciando…',
      errorNginx: 'Erro no Nginx',
      nginxExterno: 'Nginx externo',
      nginxApagado: 'Nginx desligado',
    },
    borrar: {
      titulo: (nombre: string) => `Apagar o site ${nombre}?`,
      texto: 'A pasta do projeto não é tocada.',
      hecho: (nombre: string) => `Site ${nombre} apagado`,
      nginxFallo: 'O site foi apagado, mas o Nginx não aceitou a nova configuração',
    },
  },
  formSitio: {
    tituloNuevo: 'Novo site',
    tituloEditar: 'Editar site',
    tituloDuplicar: 'Duplicar site',
    paso: 'Comece pela pasta do projeto',
    pasoAyuda:
      'São detectados o tipo de projeto, a versão do PHP e um domínio sugerido. Depois você pode mudar tudo.',
    elegirCarpeta: 'Escolher pasta',
    cambiarCarpeta: 'Trocar',
    detectando: 'Analisando o projeto…',
    detectado: (tipo: string) => `Detectado: ${tipo}`,
    sinDeteccionAlEditar: 'A detecção automática só se aplica ao criar; confira o tipo e o PHP.',
    nombre: 'Nome',
    nombreAyuda: 'Só para reconhecê-lo na lista.',
    nombreCopia: (nombre: string) => `${nombre} (cópia)`,
    duplicarProxy:
      'A cópia aponta para a mesma porta local do original e não copia os processos dele: mude a porta ou adicione um processo próprio.',
    dominio: 'Domínio',
    dominioPlaceholder: 'meu-projeto',
    alias: 'Alias',
    aliasAyuda: 'Outros domínios .test que abrem o mesmo site. Digite e pressione Enter.',
    aliasAgregar: 'Adicionar alias',
    carpeta: 'Pasta do projeto',
    tipo: 'Tipo de projeto',
    php: 'Versão do PHP',
    phpElegir: 'Escolha uma versão',
    phpNinguno: 'Não há nenhuma versão do PHP instalada.',
    phpInstalar: 'Instalar o PHP',
    phpNoInstalada: (pedida: string, elegida: string) =>
      `O projeto pede o PHP ${pedida}, que não está instalado. Foi escolhido o PHP ${elegida}.`,
    puertoProxy: 'Porta local',
    puertoProxyAyuda:
      'O Nginx vai encaminhar as requisições para http://127.0.0.1:<porta> (por exemplo, Vite ou Node).',
    urlBaseVar: 'Variável de URL base',
    urlBaseVarAyuda:
      'Ao abrir um túnel, o link público é gravado nesta variável do .env e, ao fechá-lo, ela é restaurada.',
    urlBaseVarNinguna: 'Nenhuma (não mexer no .env)',
    datosReales: 'Tem dados reais de clientes',
    datosRealesAyuda:
      'Fica marcado na lista e uma confirmação é pedida antes de publicá-lo com um túnel.',
    avanzado: 'Avançado',
    reglasExtra: 'Regras extras do Nginx',
    reglasExtraAyuda:
      'São inseridas dentro do bloco server (cabeçalhos de segurança, deny próprios…). São validadas com nginx -t ao salvar.',
    reglasExtraEjemplo: 'add_header X-Frame-Options "SAMEORIGIN";',
    nota: 'Nota',
    notaPlaceholder: 'Algo que você queira lembrar deste site',
    guardar: 'Salvar site',
    guardado: (nombre: string) => `Site ${nombre} salvo`,
    errorGuardar: 'Não foi possível salvar o site',
    nginxFallo: 'O site foi salvo, mas o Nginx rejeitou a configuração',
    nginxFalloAyuda:
      'A configuração anterior do Nginx foi restaurada. Revise as regras extras e salve de novo.',
    errores: {
      carpeta: 'Escolha a pasta do projeto',
      sufijo: 'O domínio deve terminar em .test',
      caracteres: 'Use somente letras, números, hífens e pontos',
      aliasIgualDominio: (d: string) => `O alias ${d} é igual ao domínio do site`,
      aliasRepetido: (d: string) => `O alias ${d} está repetido`,
      ocupado: (d: string) => `Já existe um site com o domínio ${d}`,
      puertoFalta: 'Um site proxy precisa de uma porta',
      puertoRango: 'A porta deve estar entre 1 e 65535',
      php: 'Selecione uma versão do PHP para este site',
      urlBaseVar: 'Use letras, números e sublinhado (por exemplo, APP_URL)',
    },
  },
  tunel: {
    datosReales: 'Tem dados de clientes: nunca se publica',
    tokenCambiar: 'Alterar',
    tokenGuardadoOk: 'Token guardado neste computador (cifrado).',
    guardarSinToken: 'Falta o token: cole-o para poder guardar.',
    guardarSinCuenta: 'Ligue a sua conta Cloudflare para poder guardar.',
    sinAtar: 'Não vinculado',
    sinAtarAyuda:
      'Não foi possível vincular este túnel ao encerramento do WolfCore Dev: se o aplicativo travar, ele pode ficar aberto. Ao abrir o aplicativo novamente, será fechado sozinho.',
    interruptor: (dominio: string) => `Túnel público para ${dominio}`,
    etiqueta: 'Túnel',
    apagadoAyuda: 'Compartilhe este site com um link público temporário.',
    abriendo: 'Abrindo túnel…',
    cerrando: 'Fechando túnel…',
    error: 'O túnel falhou',
    sinNginx: 'Ligue o Nginx primeiro',
    sinCloudflared: 'Instale o cloudflared em Serviços',
    sinConfianza: p12Pt.confianza.tunel,
    abrirUrl: 'Abrir o link público',
    copiarUrl: 'Copiar o link público',
    verQr: 'Mostrar o código QR do link',
    qrTitulo: 'Link público deste site',
    renovar: 'Renovar (novo link)',
    cerrar: 'Fechar túnel',
    confirmarTitulo: 'Publicar um site com dados reais',
    confirmarRealesTexto: (dominio: string, destino: string) =>
      `${dominio} tem dados reais de clientes e seria publicado na internet com ${destino}: qualquer pessoa com o link poderá vê-lo enquanto continuar aberto. Publicar?`,
    confirmarExposeTexto: (dominio: string) =>
      `${dominio} será publicado na internet com o Expose: qualquer pessoa com o link poderá entrar enquanto continuar aberto. Além disso, o inspetor de pedidos do Expose fica visível para qualquer dispositivo da sua rede local. Publicar?`,
    compartir: 'Partilhar',
    confirmar: 'Publicar',
    confirmarPublicoTitulo: 'Publicar o site na internet',
    confirmarPublicoTexto: (dominio: string) =>
      `Será aberto um túnel público da Cloudflare para ${dominio}: qualquer pessoa com o link poderá entrar enquanto ele estiver aberto. Publicar?`,
    opciones: 'Opções do túnel',
    abrirAlIniciar: 'Abrir ao iniciar',
    abrirAlIniciarAyuda:
      'Reabre este túnel quando o WolfCore Dev inicia, no mesmo domínio, e tenta de novo se cair. Apenas para túneis com nome.',
    abrirAlIniciarConfirmTitulo: 'Abrir este túnel ao iniciar?',
    abrirAlIniciarConfirmTexto: (dominio: string) =>
      `${dominio} será publicado na internet sempre que abrir o WolfCore Dev, sem perguntar de novo, até que o desative aqui. Continuar?`,
    abrirAlIniciarConfirmar: 'Sim, abrir ao iniciar',
    abrirAlIniciarOk: 'Será aberto ao iniciar.',
    abrirAlIniciarApagadoOk: 'Já não será aberto ao iniciar.',
    reintentoLento: 'Não foi possível reabrir; a tentar de novo a cada 5 minutos.',
    reintentoRapido: 'Não foi possível reabrir; a tentar de novo…',
    reintentarAhora: 'Tentar de novo agora',
    opcionesDe: (dominio: string) => `Opções do túnel de ${dominio}`,
    proveedor: 'Provedor',
    proveedorRapido: 'Rápido (sem conta)',
    proveedorRapidoAyuda: 'Um link trycloudflare.com que muda a cada abertura.',
    proveedorNombre: 'Com nome (seu domínio)',
    proveedorNombreAyuda:
      'Um link fixo em um domínio seu na Cloudflare. Precisa de uma conta da Cloudflare.',
    cuentaConectada: 'Conta da Cloudflare conectada.',
    cuentaSinConectar: 'Ainda não há uma conta da Cloudflare conectada.',
    conectar: 'Conectar com a Cloudflare',
    conectando: 'Aguardando a autorização no seu navegador…',
    conectarAyuda:
      'Seu navegador abre para autorizar o WolfCore Dev na sua conta. O certificado fica só na sua pasta de dados.',
    autorizacion: 'Autorização da Cloudflare',
    abrirAutorizacion: 'Abrir a página de autorização',
    copiarAutorizacion: 'Copiar o link de autorização',
    cancelarConexion: 'Cancelar',
    recrear: 'Recriar o túnel',
    olvidar: 'Esquecer o túnel',
    recrearTitulo: 'Recriar o túnel',
    recrearTexto: (n: string) =>
      `O túnel «${n}» será apagado na Cloudflare e um novo será criado com o mesmo nome. Os sites que o usam são fechados.`,
    olvidarTitulo: 'Esquecer o túnel',
    olvidarTexto: (n: string) =>
      `O túnel «${n}» será apagado na Cloudflare, junto com a credencial salva. Os sites que o usam voltam ao túnel rápido.`,
    olvidarAqui: 'Esquecer só aqui',
    olvidarAquiTitulo: 'Esquecer o túnel só neste computador',
    olvidarAquiTexto: (n: string) =>
      `A credencial salva do túnel «${n}» será apagada neste computador; o túnel continuará existindo na Cloudflare. Os sites que o usam voltam ao túnel rápido.`,
    desconectar: 'Desconectar',
    nombreTunel: 'Nome do túnel',
    nombreTunelAyuda: 'Minúsculas, números e hífens.',
    dominioPublico: 'Domínio público',
    dominioPublicoAyuda:
      'Um subdomínio de um domínio seu na Cloudflare, p. ex. demo.meudominio.com.',
    crear: 'Criar e rotear',
    guardadoNombre: 'Túnel com nome pronto. Ao abri-lo será pedida confirmação.',
    guardadoRapido: 'Este site volta a usar o túnel rápido.',
    cambiarCierra: 'Ao trocar de provedor, o túnel aberto deste site é fechado.',
    usarRapido: 'Usar o túnel rápido',
    nombreActual: (nombre: string, dominio: string) => `Túnel «${nombre}» em ${dominio}`,
    confirmarPublicoNombreTexto: (dominio: string, publico: string) =>
      `${dominio} será publicado em ${publico} por um túnel da Cloudflare: qualquer pessoa com o link poderá acessar enquanto estiver aberto. Publicar?`,
    proveedorNgrokAyuda:
      'Com a sua conta do ngrok. Precisa do programa ngrok já instalado neste computador.',
    proveedorExposeAyuda:
      'Com a sua conta do Expose. Precisa do Expose já instalado neste computador; no Windows só funciona com o expose.phar. O seu inspetor fica visível na rede local, por isso não se usa com sites com dados reais.',
    proveedorTailscaleAyuda:
      'Pela sua rede privada do Tailscale. Precisa do Tailscale instalado e com sessão iniciada.',
    tokenGuardado: (f: string) => `Token guardado (termina em ${f}).`,
    tokenSinGuardar: 'Ainda não há um token guardado.',
    tokenNgrok: 'Token do ngrok',
    tokenExpose: 'Token do Expose',
    tokenAyuda:
      'É guardado cifrado neste computador e só é entregue ao programa ao abrir o túnel; nunca é mostrado.',
    tokenPlaceholder: 'Cole aqui o token',
    guardarToken: 'Guardar o token',
    borrarToken: 'Apagar o token',
    usarProveedor: 'Usar este provedor',
    guardadoProveedor: 'Provedor guardado. Ao abrir o túnel será pedida confirmação.',
    ngrokAyuda:
      'Instale o ngrok em Serviços (transferência oficial com a impressão digital SHA-256 verificada) ou use o que já tiver neste computador. O authtoken também se guarda aí, em «Conectar a sua conta do ngrok». A sua configuração global não é alterada.',
    exposeAyudaInstalacion:
      'O Expose já deve estar instalado ou ter o seu expose.phar na pasta bin/expose dos dados do WolfCore Dev (no Windows só funciona com o phar; não há download com checksum). O seu inspetor de pedidos fica visível em toda a rede local, por isso não se usa com sites com dados reais. A sua configuração global não é tocada.',
    tailscaleAlcance: 'Até onde chega',
    tailscaleServe: 'Serve: só a sua tailnet',
    tailscaleServeAyuda: 'Só os dispositivos da sua rede Tailscale. Não chega à internet.',
    tailscaleFunnel: 'Funnel: toda a internet',
    tailscaleFunnelAyuda: 'Qualquer pessoa com o link pode entrar, esteja ou não na sua tailnet.',
    tailscaleFunnelAviso:
      'O Funnel publica este site na internet: qualquer pessoa com o link poderá entrar enquanto estiver aberto.',
    tailscaleAyudaInstalacion:
      'O WolfCore Dev não instala o Tailscale (é um serviço do sistema): deve estar instalado e com sessão iniciada. Nada do que já publica com o Tailscale é alterado; o site usa a porta HTTPS 8443.',
    confirmarTailnetTitulo: 'Partilhar com a sua tailnet',
    confirmarTailnetTexto: (dominio: string) =>
      `${dominio} será partilhado com o Tailscale Serve: só os dispositivos da sua tailnet poderão entrar; não é publicado na internet. Partilhar?`,
    confirmarTailnetRealesTexto: (dominio: string) =>
      `${dominio} tem dados reais de clientes. Com o Tailscale Serve só os dispositivos da sua tailnet o poderão ver (não é publicado na internet). Partilhar?`,
    confirmarFunnelTexto: (dominio: string) =>
      `${dominio} será publicado na internet com o Tailscale Funnel: qualquer pessoa com o link poderá entrar enquanto continuar aberto. Publicar?`,
    confirmarProveedorTexto: (dominio: string, proveedor: string) =>
      `${dominio} será publicado na internet com ${proveedor}: qualquer pessoa com o link poderá entrar enquanto continuar aberto. Publicar?`,
    tituloError: 'Não foi possível abrir o túnel',
  },
  tuneles: {
    compartido: {
      titulo: 'Pasta ou arquivo compartilhado agora',
      dejar: 'Parar de compartilhar',
    },
    manuales: 'Túneis manuais: pasta e FTP…',
    manualesAyuda: 'Guia passo a passo com cloudflared e ngrok, com os avisos sobre FTP e TCP.',
    dominiosAyuda: 'Visão geral dos domínios e subdomínios de todos os seus projetos.',
    titulo: 'Túneis',
    descripcion: 'Links públicos temporários da Cloudflare para mostrar um site fora da sua rede.',
    explicacion:
      'Os túneis rápidos mudam de endereço a cada vez que são abertos ou renovados e só funcionam enquanto este computador estiver ligado e os processos dele estiverem vivos (se você sair do WolfCore Dev deixando-os ligados, eles continuam ativos).',
    columnas: { sitio: 'Site', estado: 'Estado', url: 'Link', acciones: 'Ações' },
    vacioTitulo: 'Não há túneis abertos',
    vacio: 'Ligue o interruptor de túnel de um site para obter um link público.',
    irAProyectos: 'Ir para Projetos',
    sinNombre: 'Site apagado',
    compartir: {
      enlace: 'Compartilhar pasta ou arquivo…',
      ayuda: 'Publica uma pasta ou um arquivo avulso (somente leitura), sem precisar de um site.',
    },
  },
  ajustes: {
    telegram: {
      activoAyudaConectado:
        'Ligado: o WolfCore Dev está conectado ao Telegram. Só sai para o Telegram, não abre portas.',
      activoAyudaSinConexion: 'Ligado, mas ainda sem conexão com o Telegram.',
      vinculoTitulo: 'Chat vinculado',
      vinculoAyuda:
        'Somente um chat privado pode usar o bot. Da sua conta do Telegram, envie /start ao bot: ele aparecerá aqui para você aprovar. Enquanto não aprovar nenhum, o bot não faz nada.',
      esperando: 'Aguardando alguém enviar /start ao bot…',
      pendientesTitulo: 'Chats que enviaram /start',
      sinUsuario: 'sem @usuário',
      aprobar: 'Aprovar',
      descartar: 'Descartar',
      aprobarTitulo: 'Vincular este chat?',
      aprobarTexto:
        '{nombre} ({usuario}, id {id}) poderá ver o estado dos seus serviços, ligá-los e desligá-los (com confirmação) e fazer perguntas ao Zen-Pas. Aprove somente se for você.',
      aprobarConfirmar: 'Sim, é o meu chat',
      vinculado: 'Vinculado a {nombre} ({usuario}, id {id}).',
      desvincular: 'Desvincular',
      desvincularTitulo: 'Desvincular este chat?',
      desvincularTexto:
        'O bot deixará de responder e de enviar avisos a ele. Você poderá vincular outro chat depois.',
      desvincularConfirmar: 'Desvincular',
      avisosTitulo: 'Avisos enviados ao Telegram',
      avisosAyuda:
        'Os mesmos do sino, só os que você marcar. No máximo um por minuto do mesmo tipo e 20 por hora; o texto nunca inclui caminhos nem chaves.',
      iaTitulo: 'Perguntas ao Zen-Pas',
      iaAyuda:
        'O texto livre que você escrever no chat é respondido pelo Zen-Pas, com as mesmas regras e a mesma proteção de segredos.',
      iaModelo: 'Modelo para responder',
      iaLocal: 'Modelo local (Ollama)',
      iaNube:
        'Este modelo funciona na nuvem: o texto das suas perguntas sairá do seu computador. O bot avisará na primeira vez e aguardará o seu “Sim”.',
      iaNubeAceptada: 'Você já aceitou esse aviso para este modelo.',
      ignorados: 'Mensagens ignoradas de outros chats: {n}',
      registroTitulo: 'Registro local',
      registroAyuda:
        'O que foi recebido e enviado pelo chat vinculado, sem o token nem chaves. Fica guardado só neste computador.',
      registroVacio: 'Ainda não há movimentos.',
      registroBorrar: 'Apagar registro',
      sentidoRecibido: 'Recebido',
      sentidoEnviado: 'Enviado',
      sentidoSistema: 'Sistema',
      errorGuardar: 'Não foi possível salvar a alteração do Telegram',
      titulo: 'Telegram',
      descripcion:
        'Receba avisos do WolfCore Dev no celular e controle seus serviços a partir de um chat privado. Não abre portas: o app só se conecta ao Telegram.',
      estadoConectado: 'Conectado',
      estadoDesconectado: 'Desconectado',
      estadoError: 'Erro',
      estadoSinConfigurar: 'Não configurado',
      pasosTitulo: 'Como criar seu bot (uma única vez)',
      paso1: '1. No Telegram, procure @BotFather (tem o selo azul de verificação) e envie /newbot.',
      paso2:
        '2. Escolha um nome para o bot e depois um usuário terminado em “bot”, por exemplo meu_wolfcore_bot.',
      paso3:
        '3. O @BotFather responderá com um token, uma linha como 123456789:AAH… Copie-a. Quem tiver esse token controla o bot: não a compartilhe.',
      paso4:
        '4. Cole-a abaixo e clique em “Salvar e testar”. Ela fica guardada criptografada neste computador e não é mostrada de novo.',
      tokenEtiqueta: 'Token do bot',
      tokenPlaceholder: '123456789:AAH…',
      tokenFormato: 'Não parece um token do Telegram: números, dois-pontos e letras, sem espaços.',
      guardarProbar: 'Salvar e testar',
      cambiar: 'Alterar',
      probar: 'Testar',
      quitar: 'Remover token',
      cancelar: 'Cancelar',
      tokenGuardado: 'Token salvo (criptografado)',
      botEs: 'Seu bot é @{usuario}.',
      abrirBot: 'Abra t.me/{usuario} no Telegram e envie /start.',
      probarOk: 'O Telegram respondeu: o bot @{usuario} funciona.',
      quitarTitulo: 'Remover o token do Telegram?',
      quitarTexto:
        'O token criptografado é apagado, o chat é desvinculado e o bot para de funcionar. Para usá-lo de novo, será preciso colar o token outra vez.',
      quitarConfirmar: 'Remover token',
      activo: 'Telegram ativado',
      activoAyuda: 'Desligado, o WolfCore Dev não se conecta ao Telegram.',
    },
    indiceAria: 'Secções das Configurações',
    titulo: 'Configurações',
    descripcion: 'Preferências do ambiente.',
    general: 'Geral',
    carpetaDatos: 'Pasta de dados',
    carpetaDatosAyuda: 'Binários, configuração e registros. Pode ser aberta, não alterada.',
    servicios: 'Serviços',
    puertoNginx: 'Porta do Nginx',
    puertoNginxAyuda:
      'Normalmente 80. Se não for 80, as URLs locais levarão a porta. Os túneis abertos continuam na porta anterior: renove-os.',
    trabajadores: 'Workers do PHP',
    trabajadoresAyuda:
      'Processos php-cgi por versão. Mais workers atendem mais requisições ao mesmo tempo.',
    nota: 'Ao salvar, os sites são regenerados com a nova porta. Se o Nginx estiver ligado, ele é reiniciado (ou recarregado se a porta não mudou), e as versões do PHP ligadas são reiniciadas se os workers mudarem.',
    guardado: (reiniciados: string[]) =>
      reiniciados.length
        ? `Configurações salvas e aplicadas. Reiniciado: ${reiniciados.join(', ')}.`
        : 'Configurações salvas e aplicadas.',
    errorAplicar: 'Configurações salvas, mas não foi possível aplicá-las por completo',
    errorSeccion: (detalle: string) => `Não foi possível ler este dado: ${detalle}`,
    arranque: {
      titulo: 'Inicialização',
      descripcion:
        'Escolha o que é ligado quando você abre o WolfCore Dev ou liga o computador. Tudo roda na sua sessão: sem serviços do Windows e sem permissões de administrador.',
      alEncender: 'Iniciar o WolfCore Dev ao ligar o computador',
      alEncenderAyuda:
        'Abre quando você entra na sua conta e pode ser removido quando quiser. Não instala nenhum serviço nem pede permissões de administrador.',
      simulado: 'Esta é uma versão de desenvolvimento: a mudança não é salva no sistema.',
      enBandeja: 'Abrir minimizado na bandeja',
      enBandejaAyuda:
        'Ao abrir com o computador, não mostra a janela: fica junto ao relógio até você abri-la.',
      queSeEnciende: 'O que é ligado ao abrir o WolfCore Dev',
      orden:
        'É ligado nesta ordem: bancos de dados, PHP, Apache, Nginx, processos de projeto e, no fim, o grupo de inicialização.',
      datos: 'Bancos de dados e serviços',
      php: 'PHP',
      web: 'Servidor web',
      procesos: 'Processos de projeto',
      procesosAyuda: 'Iniciam depois dos serviços e só se o banco de dados que usam responder.',
      grupo: 'Grupo de inicialização',
      grupoAyuda: 'Um grupo da tela Início (por exemplo «Trabalho PHP») que é ligado por último.',
      grupoNinguno: 'Nenhum',
      sinServicios: 'Ainda não há serviços instalados. Instale-os em Serviços.',
      sinProcesos: 'Nenhum projeto tem processos ainda.',
      sinGrupos: 'Ainda não há grupos de inicialização. Crie um em Início.',
      errorGuardar: 'Não foi possível salvar a mudança',
      procesoDe: '{proceso} · {proyecto}',
    },
    acerca: 'Sobre',
    avisos: {
      titulo: 'Avisos',
      descripcion:
        'Quais avisos são guardados no sino e se o Windows mostra uma notificação quando a janela não está à vista.',
      nativas: 'Notificações do Windows',
      nativasAyuda:
        'Somente quando o WolfCore Dev não está em primeiro plano; no máximo uma por tipo a cada 5 min.',
      tiposTitulo: 'Tipos de aviso',
      versionesTitulo: 'Novas versões por serviço',
      versionesAyuda:
        'Desative um serviço para não receber avisos das novas versões dele (a aba Versões continua marcando as atualizações).',
      versionesDe: (s: string) => `Avisar sobre novas versões de ${s}`,
      tipos: {
        'servicio-caido': 'Um serviço parou com um erro',
        'puerto-ocupado': 'Porta ocupada ao iniciar um serviço',
        'certificado-por-vencer': 'Certificados prestes a vencer',
        'tunel-caido': 'Um túnel caiu',
        'proceso-error': 'Um processo de projeto falhou',
        'proceso-terminado': 'Um processo de projeto terminou',
        'receta-terminada': 'Uma receita de projeto terminou',
        doctor: 'Diagnóstico (Doctor)',
        'contenedor-detenido': 'Um contêiner parou',
        'salud-disco': 'Avisos de saúde do disco',
        'copia-seguridad': 'Avisos de cópias de segurança',
        github: githubPt.tipoAviso,
        'version-nueva': 'Há uma nova versão de um serviço instalado',
      } as Record<string, string>,
      errorGuardar: 'Não foi possível salvar os avisos',
    },
    versionPrograma: 'Versão do programa',
    https: {
      titulo: 'HTTPS',
      autoridad: 'Autoridade local',
      autoridadAyuda:
        'O WolfCore Dev assina os certificados dos seus sites .test com uma autoridade própria. Ela é instalada no repositório do seu usuário do Windows, sem permissões de administrador.',
      instalada: 'Instalada no Windows',
      noInstalada: 'Não instalada',
      instalar: 'Instalar autoridade',
      reinstalar: 'Reinstalar',
      quitar: 'Remover',
      aisladoNoDisponible: 'Não disponível no modo isolado',
      instaladaOk: 'Autoridade HTTPS instalada',
      quitadaOk: 'Autoridade HTTPS removida',
      cancelado: 'A confirmação do Windows foi cancelada. Nada foi alterado.',
      fallo: 'Não foi possível alterar a autoridade HTTPS',
      quitarTitulo: 'Remover a autoridade HTTPS?',
      quitarTexto:
        'Os navegadores deixarão de confiar nos certificados dos seus sites .test até você instalá-la de novo.',
      puerto: 'Porta HTTPS',
      puertoAyuda:
        'Normalmente 443. Se outro programa a usa, escolha uma entre 1024 e 65535; as URLs levarão a porta.',
      puertoRango: 'Use 443 ou um número entre 1024 e 65535',
      puertoGuardado: (p: number) => `O HTTPS agora usa a porta ${p}`,
      puertoAplicarFallo: 'Porta salva, mas o Nginx não aceitou a nova configuração',
      firefox:
        'O Firefox usa o próprio repositório de certificados. Para que ele confie na autoridade, abra about:config e ative',
    },
    herramientas: {
      pathAbrirVariables: 'Abrir Variáveis de ambiente',
      titulo: 'Terminal e ferramentas',
      phpPorDefecto: 'PHP padrão',
      phpPorDefectoAyuda:
        'A versão do php e do composer no terminal e nos atalhos do WolfCore Dev. «Terminal» usa o PHP de cada projeto.',
      phpMasReciente: 'A mais recente instalada',
      phpSinInstalar: 'Instale o PHP em Serviços para escolher uma versão',
      phpGuardado: 'PHP padrão atualizado',
      path: 'PATH do usuário',
      pathAyuda:
        'Adiciona o php e o composer do WolfCore Dev ao PATH do seu usuário para usá-los em qualquer terminal.',
      pathActivo: 'Adicionado ao PATH',
      pathInactivo: 'Não está no PATH',
      pathAgregar: 'Adicionar ao PATH do usuário',
      pathQuitar: 'Remover do PATH',
      pathTitulo: 'PATH atualizado',
      pathAviso: 'Abra um terminal novo para ver a mudança: os terminais já abertos não a veem.',
      pathQuitarTitulo: 'Remover o WolfCore Dev do PATH?',
      pathQuitarTexto:
        'O php e o composer do WolfCore Dev deixarão de estar disponíveis nos novos terminais. Os terminais abertos não mudam.',
      adminer: 'Porta do Adminer',
      adminerAyuda: 'O Adminer é servido somente neste computador, neste endereço fixo.',
      terminal: 'Terminal padrão',
      terminalSistema: 'O do sistema (PowerShell)',
      terminalAyuda:
        'O que o «Terminal» abre nos projetos. Se o projeto precisa de variáveis próprias (o PHP dele no PATH, a chave de um agente), com o «Windows Terminal» o PowerShell é aberto dentro do terminal padrão do Windows: um Windows Terminal já aberto não receberia essas variáveis.',
      terminalGuardada: 'Terminal padrão atualizado',
      editor: 'Editor padrão',
      editorPrimero: 'O primeiro detectado',
      editorAyuda:
        'O que o «Editor» abre nos projetos e «Abrir no editor» nas buscas e nos erros. São detectados VS Code, Cursor, Windsurf, PhpStorm, Sublime Text, Zed e Notepad++.',
      editorGuardado: 'Editor padrão atualizado',
      editorNinguno: 'Nenhum editor foi detectado.',
    },
  },
  /* ───────────── HTTPS, terminal e FTP em sites; E-mail; IA local ───────────── */
  sitioHttps: {
    etiqueta: 'HTTPS',
    candado: 'HTTPS ativo',
    candadoAyuda: 'Este site também responde por HTTPS com um certificado do WolfCore Dev.',
    redirige: 'Redireciona http → https',
    abrirHttp: (dominio: string) => `Abrir http://${dominio} no navegador`,
    abrirHttps: (url: string) => `Abrir ${url} no navegador`,
    pendiente: (motivo: string) => `HTTPS pendente: ${motivo}`,
    pendienteCorto: 'HTTPS pendente',
    ocupado: (puerto: number, nombre: string, pid: number) =>
      `a porta ${puerto} está sendo usada por ${nombre} (PID ${pid}).`,
    sinAutoridad: 'falta a autoridade certificadora. Instale-a em Configurações.',
    pendienteAyuda:
      'O site continua funcionando por HTTP. Feche esse programa ou escolha outra porta HTTPS em Configurações.',
    sinConfianza: 'Autoridade não instalada',
    sinConfianzaAyuda:
      'O navegador vai mostrar um aviso de segurança até você instalar a autoridade do WolfCore Dev (Configurações → HTTPS).',
  },
  formSitioHttps: {
    titulo: 'HTTPS',
    https: 'Servir também por HTTPS',
    httpsAyuda:
      'Com um certificado próprio para o domínio e os aliases dele, assinado pelo WolfCore Dev.',
    redirigir: 'Redirecionar para HTTPS',
    redirigirAyuda: 'As visitas por http passam para https. Os túneis públicos não são afetados.',
    redirigirDeshabilitado: 'Ative o HTTPS primeiro',
    sinAutoridadTitulo: 'A autoridade HTTPS não está instalada',
    sinAutoridadTexto:
      'Sem ela, o navegador vai mostrar um aviso de segurança. O Windows vai pedir para confirmar a instalação.',
    instalar: 'Instalar autoridade',
    instalada: 'Autoridade HTTPS instalada',
    cancelado: 'A confirmação do Windows foi cancelada. Nada foi alterado.',
    fallo: 'Não foi possível instalar a autoridade HTTPS',
  },
  terminalSitio: {
    boton: 'Terminal',
    ayuda: 'Abre um terminal na pasta do projeto, com o PHP e o Composer dele no PATH.',
    elegir: 'Escolher terminal',
    predeterminada: 'padrão',
  },
  editorSitio: {
    ayuda: 'Abre a pasta do projeto no editor padrão.',
    elegir: 'Abrir com…',
    predeterminada: 'padrão',
    sustituido: (pred: string, usado: string) =>
      '{pred} não está instalado: aberto com {usado}.'
        .replace('{pred}', pred)
        .replace('{usado}', usado),
    error: 'Não foi possível abrir o editor',
  },
  dominiosSitio: {
    etiqueta: 'Domínios',
    mostrar: 'Ver domínios',
    ocultar: 'Ocultar',
    localTitulo: 'Domínio local',
    localAyuda: (dominio: string) =>
      `${dominio} resolve para 127.0.0.1 neste computador (arquivo hosts). HTTPS com a autoridade local; não sai do computador.`,
    copiar: 'Copiar o domínio',
    realesAviso: 'Este projeto tem dados de clientes: não pode ser publicado na internet.',
    irCertificados: 'Certificados HTTPS',
    irTuneles: 'Compartilhar na internet',
    guiaTitulo: 'Como funcionam os domínios?',
    guiaLocal:
      'Local (.test): funciona só neste computador, sem configurar nada, com HTTPS da autoridade local.',
    guiaSubdominios:
      'Subdomínios curinga *.domínio para APIs, painéis ou versões: configure-os aqui mesmo.',
    guiaPublico:
      'Domínio público próprio: para abri-lo à internet com HTTPS de verdade, emita um certificado Let’s Encrypt em Certificados (validação por DNS) e publique-o com um túnel com nome.',
  },
  subdominiosSitio: {
    etiqueta: 'Subdomínios',
    desactivados: 'Sem subdomínios',
    enHosts: (n: number) => (n === 1 ? '1 no hosts' : `${n} no hosts`),
    mostrar: 'Configurar',
    ocultar: 'Ocultar',
    interruptor: (dominio: string) => `Aceitar subdomínios *.${dominio}`,
    ayuda: (dominio: string) =>
      `O Nginx responderá a qualquer subdomínio de ${dominio} e, com HTTPS, o certificado da CA local incluirá *.${dominio}.`,
    lista: 'Subdomínios no arquivo hosts',
    hostsAyuda:
      'O arquivo hosts do Windows não aceita curingas: anote os subdomínios que vai usar e eles serão escritos no hosts (o Windows pedirá permissão de administrador).',
    sinComodin: 'Ative os subdomínios para anotar nomes concretos.',
    nuevo: 'Novo subdomínio',
    placeholder: 'api',
    agregar: 'Adicionar',
    vacia: 'Ainda não há subdomínios no hosts.',
    etiquetaInvalida: (etiqueta: string) =>
      `«${etiqueta}» não é válido: use letras, números e hífens, sem pontos nem espaços.`,
    repetido: (dominio: string) => `${dominio} já está na lista.`,
    maximo: (n: number) => `No máximo ${n} subdomínios.`,
    guardar: 'Salvar subdomínios',
    guardados: 'Subdomínios salvos.',
    confirmarTitulo: 'Alterar o arquivo hosts',
    confirmarTexto:
      'Para que estes nomes funcionem neste computador, o bloco do WolfCore Dev no arquivo hosts do Windows será alterado. O Windows pedirá permissão de administrador.',
    seAgregan: 'Serão adicionadas',
    seQuitan: 'Serão removidas',
    nginx: 'Nginx',
    certificado: (nombres: string) => `Certificado HTTPS: ${nombres}`,
    confirmar: 'Alterar hosts e salvar',
  },
  servidorWebSitio: {
    puertoOcupado: (nombre: string, pid: number, puerto: number) =>
      `A porta ${puerto} está em uso por ${nombre} (PID ${pid}): o Apache não poderá ser ligado até ela ser liberada.`,
    etiqueta: 'Servidor web',
    nginx: 'Nginx',
    apache: 'Apache',
    resumenNginx: 'Nginx',
    resumenApache: 'Apache (com .htaccess, atrás do Nginx)',
    mostrar: 'Configurar',
    ocultar: 'Ocultar',
    elegir: 'Servidor web do site',
    explicacionNginx: 'O Nginx serve o site diretamente: é o mais rápido e o recomendado.',
    explicacionApache:
      'O Apache lê os arquivos .htaccess do projeto. O Nginx continua na frente: o domínio, o HTTPS, os subdomínios e as portas não mudam. O Apache só escuta neste computador (127.0.0.1).',
    noInstalado:
      'O Apache não está instalado. Instale-o em Serviços › Instalar (Apache Lounge, verificado com o hash SHA-256 oficial; precisa do Visual C++ Redistributable da Microsoft).',
    irAServicios: 'Ir para Serviços',
    estadoApache: (version: string, puerto: number) => `Apache ${version} · 127.0.0.1:${puerto}`,
    encendido: 'ligado',
    apagado: 'desligado',
    verVista: 'Ver a configuração do Apache',
    ocultarVista: 'Ocultar a configuração',
    vistaAyuda: (ruta: string) =>
      `É gravada em ${ruta} só se o «httpd -t» a aceitar; a anterior fica guardada como cópia.`,
    copiar: 'Copiar',
    copiado: 'Configuração copiada',
    aplicar: 'Aplicar',
    confirmarTitulo: 'Mudar o servidor web',
    confirmarApache: (dominio: string) =>
      `${dominio} passará a ser servido pelo Apache e os seus .htaccess começarão a valer. Se o Nginx estiver ligado, o Apache também será ligado.`,
    confirmarNginx: (dominio: string) =>
      `${dominio} voltará a ser servido só pelo Nginx e os seus .htaccess deixarão de valer.`,
    confirmar: 'Mudar',
    cambiado: 'Servidor web alterado.',
    falloApache: 'O Apache não aceitou a configuração',
    errorCargar: 'Não foi possível ler o servidor web do site',
  },
  pruebasSitio: {
    scripts: 'O que é executado (package.json)',
    codigoRepo: 'É executado código do repositório: os testes e o que eles carregarem.',
    corepack: 'Na primeira vez, o corepack pode baixar o gerenciador do projeto.',
    noConfiado: p12Pt.confianza.pruebas,
    etiqueta: 'Testes',
    sinEjecutar: 'Não executados',
    sinPruebas: 'Nenhum encontrado',
    enCurso: 'Executando…',
    mostrar: 'Mostrar',
    ocultar: 'Ocultar',
    ejecutor: 'Executor',
    ejecutores: {
      pest: 'Pest',
      artisan: 'Laravel (artisan test)',
      phpunit: 'PHPUnit',
      npm: 'npm',
      pnpm: 'pnpm',
      yarn: 'Yarn',
      pytest: 'pytest',
    },
    comando: 'Comando',
    ayuda:
      'É executado na pasta do projeto com o PHP, Node ou Python dele. Nada é executado até você clicar no botão.',
    vacio:
      'Nenhum teste encontrado. São procurados Pest e PHPUnit (vendor/bin), php artisan test, o script «test» do package.json e pytest.',
    ejecutar: 'Executar testes',
    cancelar: 'Cancelar',
    salida: 'Saída dos testes',
    sinSalida: 'Ainda não há saída.',
    enmascarado: 'Senhas e tokens ficam ocultos na saída.',
    pasadas: (n: number) => `${n} aprovados`,
    fallidas: (n: number) => `${n} com falha`,
    duracion: (d: string) => `Duração: ${d}`,
    ultimo: (fecha: string) => `Última: ${fecha}`,
    estado: {
      ok: 'Aprovados',
      fallo: 'Com falhas',
      cancelada: 'Cancelado',
      error: 'Não foi possível executar',
    },
    errorCargar: 'Não foi possível ler o estado dos testes',
  },
  sandbox: {
    etiqueta: 'Máquina de testes',
    resumen: 'Teste o projeto numa máquina descartável',
    noDisponible: 'Não disponível neste computador',
    mostrar: 'Opções',
    ocultar: 'Ocultar',
    explicacion:
      'Abre uma máquina Windows descartável com a pasta do projeto só de leitura e nenhuma outra pasta sua. Ao fechá-la, tudo o que aconteceu lá dentro é apagado.',
    avisoEnlaces:
      'Se o projeto tiver junções ou ligações a pastas de fora, também seriam visíveis lá dentro: o WolfCore Dev procura-as e mostra-lhas antes de abrir.',
    configuracionExacta: 'Configuração exata que será aberta (.wsb):',
    externasTitulo: 'Pastas fora do projeto.',
    externasTexto:
      'Estas ligações do projeto levam a pastas externas, que também serão visíveis dentro do Sandbox (só de leitura):',
    externasConfirmar: 'Compreendo que estas pastas externas também serão visíveis',
    destinoRoto: '(destino indisponível)',
    arbolGrande: (entradas: number, segundos: number) =>
      `Não foi possível verificar toda a pasta do projeto (mais de ${entradas} entradas ou ${segundos} s), por isso não se sabe se tem ligações a pastas de fora. Por segurança, não é aberta no Windows Sandbox.`,
    dondeEsta: 'Lá dentro, o projeto está na Área de Trabalho, pasta «Proyecto».',
    red: 'Permitir acesso à rede',
    avisoRed:
      'Com a rede ativada, o que executar lá dentro pode ligar-se à internet e à sua rede local. Ative-a só se precisar.',
    verConfiguracion: 'Ver configuração (.wsb)',
    ocultarConfiguracion: 'Ocultar configuração',
    abrir: 'Abrir na máquina de testes',
    confirmarTitulo: 'Abrir na máquina de testes?',
    confirmarTexto: (proyecto: string) =>
      `O Windows Sandbox vai abrir com a pasta de «${proyecto}» só de leitura.`,
    confirmarSinRed: 'Sem acesso à rede.',
    confirmarConRed:
      'COM acesso à rede: o que executar lá dentro poderá ligar-se à internet e à sua rede local.',
    abriendo: 'Abrindo a máquina de testes…',
    motivos: {
      'edicion-home':
        'O Windows Sandbox só existe no Windows Pro, Enterprise e Education. O seu computador tem Windows Home, onde não está disponível.',
      'no-activada':
        'O Windows Sandbox não está ativado neste computador. Requer Windows Pro, Enterprise ou Education, a virtualização ativada e a funcionalidade «Windows Sandbox» ativada nas Funcionalidades do Windows.',
      'no-windows': 'No Linux e no macOS a máquina de testes usa QEMU (ou UTM no Mac).',
    },
  },
  bajoDemanda: {
    etiqueta: 'Início',
    aMano: 'Manual',
    alAbrirResumen: 'Ao abrir o projeto',
    conApagado: (minutos: number) => `Ao abrir · desliga após ${minutos} min sem uso`,
    mostrar: 'Configurar',
    ocultar: 'Ocultar',
    alAbrir: 'Ligar ao abrir o projeto',
    queConPhp: (rama: string) =>
      `Ao abri-lo pelo WolfCore Dev (Abrir, editor ou terminal), ligam-se, se estiverem desligados, o banco de dados local, o PHP ${rama} e o Nginx.`,
    queSinPhp:
      'Ao abri-lo pelo WolfCore Dev (Abrir, editor ou terminal), ligam-se, se estiverem desligados, o banco de dados local e o Nginx.',
    apagarTras: 'Desligar após',
    minutos: 'Minutos sem uso',
    minutosSinUso: 'minutos sem uso',
    ayudaApagar:
      'Só se desliga o que foi ligado assim, quando nenhum site que o usa recebe requisições nesse tempo. O que você ligar ou parar à mão e os serviços externos não são tocados.',
    guardar: 'Salvar início',
    guardado: 'Início do projeto salvo.',
    encendidos: (nombres: string) => `Ligado para o projeto: ${nombres}`,
    fallo: (nombre: string) => `Não foi possível ligar ${nombre}`,
    notaBases:
      'Um banco de dados, além disso, só é desligado se não tiver conexões abertas (um processo ou um cliente SQL o mantém ligado).',
    sinRegistro:
      'Este site usa um vhost próprio ou sem registro de acesso: não é possível saber se recebe requisições, por isso o Nginx e o PHP ligam ao abri-lo mas não desligam sozinhos.',
  },
  phpSitio: {
    ramaXdebugTitulo: 'Xdebug da versão',
    ramaXdebugActivo: (rama: string) =>
      `O Xdebug está ativo no PHP ${rama} para todos os seus sites.`,
    ramaXdebugApagado: (rama: string) => `O Xdebug está desligado no PHP ${rama}.`,
    ramaXdebugGestionar: 'Abrir o Xdebug da versão',
    ramaXdebugCopiar: 'Copiar launch.json',
    etiqueta: 'PHP',
    compartido: (rama: string) => `PHP ${rama} compartilhado`,
    propio: (rama: string) => `PHP ${rama} próprio deste site`,
    conXdebug: 'Xdebug ativo',
    mostrar: 'Configurações do PHP',
    ocultar: 'Ocultar configurações do PHP',
    cargando: 'Lendo as configurações do PHP…',
    apagadoRama: (rama: string) =>
      `O PHP ${rama} está desligado: o PHP próprio deste site inicia junto com ele.`,
    ajustesTitulo: 'php.ini próprio',
    ajustesAyuda: (rama: string) =>
      `São somados ao php.ini do PHP ${rama} somente para este site. Com algum (ou com o Xdebug), o site usa o próprio PHP de 1 ou 2 processos; os demais sites não mudam.`,
    clave: 'Diretiva',
    valor: 'Valor',
    clavePlaceholder: 'memory_limit',
    valorPlaceholder: '512M',
    quitarAjuste: (clave: string) => `Remover ${clave || 'configuração'}`,
    agregar: 'Adicionar configuração',
    guardarAjustes: 'Testar e salvar',
    ajustesGuardados: 'Configurações do PHP do site aplicadas',
    sinAjustes: 'Sem configurações próprias: usa o php.ini compartilhado como está.',
    xdebugTitulo: 'Xdebug',
    xdebugInterruptor: (dominio: string) => `Xdebug para ${dominio}`,
    xdebugAyuda:
      'É carregado somente no PHP deste site, nunca no PHP compartilhado: os demais sites continuam igualmente rápidos.',
    xdebugDescarga:
      'O Xdebug não está instalado nesta versão do PHP: ele será baixado do catálogo (xdebug.org, checksum SHA-256 verificado).',
    modo: 'Modos',
    modos: {
      debug: 'debug (pontos de interrupção)',
      develop: 'develop (erros melhores)',
      coverage: 'coverage (cobertura)',
      profile: 'profile (perfilamento)',
      trace: 'trace (rastreamento)',
    },
    puerto: 'Porta do editor',
    inicio: 'Quando conecta',
    inicioTrigger: 'Somente com XDEBUG_TRIGGER',
    inicioYes: 'A cada requisição',
    inicioAyuda:
      'Com «Somente com XDEBUG_TRIGGER», a depuração começa quando a requisição traz o cookie, o parâmetro GET/POST ou a extensão do navegador (Xdebug Helper).',
    guardarXdebug: 'Salvar Xdebug',
    xdebugPuertoEnUso: (puerto: number) =>
      `A porta ${puerto} já é usada por um PHP ou outro serviço do WolfCore Dev: o seu editor não poderá escutá-la. Escolha outra (9003 é a habitual).`,
    xdebugGuardado: 'Xdebug do site aplicado',
    quitarXdebug: 'Remover o Xdebug',
    quitarXdebugTitulo: 'Remover o Xdebug deste site?',
    quitarXdebugTexto:
      'A configuração dele é apagada. Se o site não tiver outras configurações, volta ao PHP compartilhado. O launch.json do projeto não é tocado.',
    xdebugQuitado: 'Xdebug removido do site',
    ide: 'Editor',
    generarLaunch: 'Gerar launch.json',
    launchTitulo: '.vscode/launch.json do projeto',
    launchNuevo:
      'O .vscode/launch.json será criado com esta configuração (PHP Debug do VS Code, escuta somente em 127.0.0.1).',
    launchFusion:
      'Já existe um launch.json: somente a configuração do WolfCore é adicionada (ou atualizada); as demais e os comentários permanecem. Antes, uma cópia com data é salva na pasta de dados do WolfCore Dev.',
    launchSinCambios: 'O launch.json já tem esta configuração.',
    launchEscribir: 'Gravar launch.json',
    launchCreado: 'launch.json criado em .vscode',
    launchActualizado: (respaldo: string) => `launch.json atualizado. Cópia prévia: ${respaldo}`,
    phpStorm: 'Configuração para o PhpStorm',
    copiarPhpStorm: 'Copiar configuração do PhpStorm',
    errorNginx: (salida: string) =>
      `O Nginx não aceitou a alteração; o estado anterior foi restaurado. ${salida}`,
  },
  nginxEditor: {
    etiqueta: 'Nginx',
    generadoResumen: 'Vhost gerado',
    conReglas: 'com regras próprias',
    manualResumen: 'Vhost escrito à mão (não é regenerado)',
    mostrar: 'Editar vhost',
    ocultar: 'Ocultar vhost',
    cargando: 'Lendo o vhost…',
    reglasTitulo: 'Regras próprias',
    reglasAyuda:
      'Ficam dentro do bloco server deste site. Antes de aplicar, são testadas com nginx -t sobre uma cópia de toda a configuração; se algo falhar, tudo continua como estava.',
    reglasEtiqueta: 'Regras próprias do Nginx',
    reglasPlaceholder: '# Por exemplo: client_max_body_size 256m;',
    snippetsTitulo: 'Trechos',
    insertar: (titulo: string) => `Inserir: ${titulo}`,
    snippets: {
      cors: 'CORS',
      'cache-estaticos': 'Cache de estáticos',
      'limite-subida': 'Limite de upload',
      spa: 'SPA (index.html)',
      'cabeceras-seguridad': 'Cabeçalhos de segurança',
      websocket: 'Proxy WebSocket',
      gzip: 'Compressão gzip',
      ocultos: 'Negar arquivos ocultos',
    },
    aplicar: 'Testar e aplicar',
    descartar: 'Descartar alterações',
    aplicado: 'Vhost aplicado e Nginx recarregado',
    aplicadoApagado: 'Vhost salvo; será usado ao ligar o Nginx',
    fallo: 'O Nginx não aceitou a alteração; o vhost continua como estava',
    salidaTitulo: 'Saída do nginx -t',
    desactivado:
      'O Nginx não aceitou o que você escreveu para este site ao aplicar a configuração, e isso ficou fora do vhost (continua salvo). Corrija e aplique de novo para voltar a usá-lo.',
    avisoDestino: (destino: string, linea: number) =>
      `Linha ${linea}: o tráfego é enviado para outro computador (${destino}). Confira se é isso mesmo que você quer.`,
    generadoTitulo: 'Vhost gerado (somente leitura)',
    avanzadoTitulo: 'Modo avançado',
    avanzadoInterruptor: 'Escrever o vhost completo à mão',
    avanzadoAyuda:
      'Substitui o vhost gerado. O WolfCore Dev deixa de regenerá-lo: se mudar o domínio, o HTTPS, as portas ou a pasta, você terá de ajustá-lo. Só pode usar os domínios e as portas deste site.',
    avanzadoActivarTitulo: 'Escrever o vhost à mão?',
    avanzadoActivarTexto:
      'Parte-se do vhost gerado atual. Enquanto estiver ativo, as mudanças do site (domínio, HTTPS, PHP…) não se refletem no vhost: você terá de fazê-las.',
    avanzadoActivar: 'Escrever à mão',
    manualEtiqueta: 'Vhost completo do site',
    aplicarManual: 'Testar e aplicar o vhost',
    volverGenerado: 'Voltar ao vhost gerado',
    volverGeneradoTitulo: 'Voltar ao vhost gerado?',
    volverGeneradoTexto:
      'O vhost escrito à mão é guardado no histórico e o WolfCore Dev volta a gerar o do site (com as regras próprias dele).',
    historial: 'Histórico',
    historialTitulo: 'Versões anteriores do vhost',
    historialVacio: 'Ainda não há versões anteriores.',
    historialAyuda:
      'As 10 últimas versões são guardadas, antes de cada alteração. Restaurar passa pelo mesmo teste com nginx -t.',
    modoReglas: 'Gerado com regras',
    modoManual: 'Escrito à mão',
    restaurar: 'Restaurar',
    restaurarTitulo: 'Restaurar esta versão?',
    restaurarTexto: (fecha: string) =>
      `O vhost volta a ser como era em ${fecha}. A versão atual fica no histórico.`,
    restaurado: 'Versão restaurada',
  },
  reverb: {
    titulo: 'Reverb',
    modificado:
      'O processo do Reverb deste projeto não tem o comando do WolfCore Dev (outro host, programa ou porta). Ao ligá-lo, ele é substituído pelo comando padrão, que só escuta em 127.0.0.1.',
    ayuda: 'WebSockets do Laravel, só em 127.0.0.1.',
    puerto: (p: number) => 'Porta {p}'.replace('{p}', String(p)),
    interruptor: (dominio: string) => 'Ligar ou desligar o Reverb de {d}'.replace('{d}', dominio),
    activarTitulo: 'Ligar o Reverb?',
    activarTexto: (dominio: string) =>
      'Será executado «php artisan reverb:start» em {d}, escutando só em 127.0.0.1 numa porta livre. O código do projeto é executado com o seu PHP.'.replace(
        '{d}',
        dominio,
      ),
    desactivarTitulo: 'Desligar o Reverb?',
    desactivarTexto:
      'O processo é parado e removido do projeto. As variáveis REVERB_* do .env não são alteradas.',
    activar: 'Ligar',
    desactivar: 'Desligar',
    proponer: 'Propor variáveis REVERB_*',
    tituloError: 'Reverb',
    estados: {
      apagado: 'Parado',
      iniciando: 'Iniciando',
      encendido: 'Ligado',
      error: 'Com erro',
    },
  },
  lan: {
    etiqueta: 'Rede local',
    interruptor: (dominio: string) => `Compartilhar ${dominio} na rede local`,
    apagadoAyuda: 'Abra este site pelo celular ou por outro dispositivo da mesma rede.',
    sinNginx: 'Ligue o Nginx para compartilhar o site na rede local.',
    sinRed: 'Não há uma rede local conectada (Wi-Fi ou Ethernet).',
    activo: 'Visível na rede local',
    abriendo: 'Compartilhando…',
    cerrando: 'Parando de compartilhar…',
    abrirUrl: 'Abrir neste computador',
    copiarUrl: 'Copiar o endereço',
    verQr: 'Mostrar o QR',
    qrTitulo: (dominio: string) => `${dominio} na rede local`,
    qrAviso: 'Leia o QR com um celular conectado à mesma rede.',
    confirmarTitulo: 'Compartilhar na rede local',
    confirmarTexto: (dominio: string, ip: string) =>
      `${dominio} ficará visível para qualquer dispositivo conectado à mesma rede deste computador (${ip}), sem pedir senha. O compartilhamento termina ao desligar o interruptor, ao fechar o WolfCore Dev e ao iniciá-lo de novo.`,
    ipEtiqueta: 'Rede (IP deste computador)',
    https: 'Usar HTTPS',
    httpsAyuda:
      'Com HTTPS o celular precisa confiar na CA do WolfCore Dev (botão «Instalar a CA no celular»). Sem ele, o site usa HTTP.',
    httpsObligatorio: 'Este site redireciona para HTTPS, então é compartilhado com HTTPS.',
    compartir: 'Compartilhar na rede',
    tituloError: 'Não foi possível compartilhar na rede local',
    caBoton: 'Instalar a CA no celular',
    firewallTitulo: 'Não abre no celular?',
    datosRealesBloqueado: (dominio: string) =>
      `${dominio} tem dados reais e não é compartilhado na rede local, nem com confirmação.`,
    redPublica:
      'Esta rede está marcada como pública no Windows: o firewall bloqueará a entrada e o comando só abre redes privadas. Marque-a como privada se for a sua rede de confiança.',
    firewallTexto:
      'O WolfCore Dev não altera o firewall. Não aceite o aviso do Windows para o programa inteiro: use o comando desta porta (só a sub-rede local e só redes privadas) no PowerShell como administrador. Em rede pública não abrirá, e uma regra de bloqueio existente tem prioridade sobre a de permitir.',
    copiarComando: 'Copiar o comando',
  },
  caMovil: {
    titulo: 'Instalar a CA no celular',
    intro:
      'Leia o QR com um celular conectado à mesma rede para baixar o certificado da autoridade do WolfCore Dev. Só esse arquivo é entregue e o link se fecha sozinho.',
    abriendo: 'Abrindo o link…',
    expira: (minutos: number) => `O link se fecha sozinho em ${minutos} min.`,
    expirado: 'O link foi fechado.',
    reabrir: 'Abrir de novo',
    android: 'Android',
    ios: 'iPhone ou iPad',
    pasosAndroid: [
      'Leia o QR ou abra o endereço no navegador do celular e baixe o arquivo.',
      'Abra Configurações > Segurança e privacidade > Mais segurança > Criptografia e credenciais > Instalar um certificado > Certificado de CA (os nomes variam conforme a marca).',
      'Antes de confiar, compare a impressão digital SHA-256 que o celular mostra com a deste diálogo: se forem diferentes, não instale.',
      'Escolha o arquivo baixado e aceite o aviso: é normal, o Android avisa para qualquer CA.',
    ],
    pasosIos: [
      'Abra o endereço no Safari e permita baixar o perfil.',
      'Abra Ajustes > Perfil baixado e compare a impressão digital SHA-1 dos detalhes com a deste diálogo: se forem diferentes, não instale. Depois instale-o.',
      'Abra Ajustes > Geral > Sobre > Ajustes de confiança de certificado e ative a confiança total para a CA do WolfCore Dev.',
    ],
    aviso:
      'Uma CA instalada dá confiança a tudo o que ela assinar nesse celular: instale-a só nos seus dispositivos e remova-a ao terminar.',
    firewallAviso: (puerto: number) =>
      'Para o celular chegar ao link é preciso abrir a porta ' +
      puerto +
      ' (só a sub-rede local e redes privadas). Não aceite o aviso do Windows para o programa inteiro: execute este comando no PowerShell como administrador. Em rede pública não abrirá, e uma regra de bloqueio existente tem prioridade.',
    huellas: 'Impressões digitais do certificado',
    tituloError: 'Não foi possível abrir o link da CA',
  },
  dialogoQr: {
    descargar: 'Baixar PNG',
    largo: 'O texto é longo demais para um QR.',
    generando: 'Gerando o código QR…',
  },
  ftpSitio: {
    etiqueta: 'FTP',
    interruptor: (dominio: string) => `Acesso FTP para ${dominio}`,
    apagadoAyuda: 'Permita enviar arquivos para a pasta deste site por FTP.',
    activoAyuda: 'Acesso ativo.',
    soloLecturaEtiqueta: 'somente leitura',
    mostrarDatos: 'Mostrar dados do FTP',
    ocultarDatos: 'Ocultar dados do FTP',
    host: 'Servidor',
    puerto: 'Porta',
    usuario: 'Usuário',
    clave: 'Senha',
    mostrarClave: 'Mostrar senha',
    ocultarClave: 'Ocultar senha',
    copiarDato: (dato: string) => `Copiar ${dato}`,
    cargando: 'Lendo os dados do FTP…',
    regenerar: 'Gerar nova senha',
    regenerarTitulo: 'Gerar uma nova senha FTP?',
    regenerarTexto:
      'A senha atual deixa de funcionar e as conexões abertas deste site são encerradas. Você terá de atualizá-la no seu cliente FTP.',
    regenerada: 'Senha FTP gerada de novo',
    soloLectura: 'Somente leitura',
    soloLecturaAyuda: 'É possível baixar, mas não enviar, alterar nem apagar arquivos.',
    soloLecturaActivado: 'O FTP deste site agora é somente leitura',
    soloLecturaDesactivado: 'O FTP deste site agora permite gravar',
    activado: 'Acesso FTP ativado',
    desactivarTitulo: 'Remover o acesso FTP deste site?',
    desactivarTexto:
      'A senha é apagada e as conexões abertas são encerradas. A pasta do site não é tocada.',
    desactivar: 'Remover acesso',
    desactivado: 'Acesso FTP removido',
    redLocalAviso:
      'O FTP aceita conexões da rede local e envia a senha e os arquivos sem criptografia. Use-o somente em uma rede de confiança.',
    redLocalHost: 'ou o IP deste computador na sua rede',
    servidorApagado: 'O servidor FTP está desligado: ninguém poderá se conectar até você ligá-lo.',
    encender: 'Ligar o FTP',
    urlEtiqueta: 'Endereço',
    urlAyuda:
      'O endereço não inclui a senha: é pedida ao ligar. Se preferir o FileZilla ou o WinSCP, use o servidor, a porta, o usuário e a senha acima (protocolo FTP).',
    abrirUrl: 'Abrir no Explorador de Arquivos',
    copiarUrl: 'Copiar o endereço FTP',
    verQr: 'Mostrar o código QR do endereço',
    qrTitulo: 'Endereço FTP deste site',
    qrAviso: 'O código leva só o endereço, não a senha.',
    compartirNota:
      'O FTP serve só para a rede local: não é compartilhado por um túnel de internet porque envia a senha e os arquivos sem criptografia.',
    compartirIr: 'Compartilhar uma pasta ou um arquivo com um link temporário',
  },
  correo: {
    descripcion:
      'Os capturadores guardam os e-mails enviados pelos seus projetos para que você os revise sem que saiam para a internet. Escutam apenas neste computador (127.0.0.1) e só um fica ligado por vez.',
    seccionCaptadores: 'Capturadores locais',
    seccionProveedores: 'Provedores SMTP remotos',
    proveedores: {
      descripcion:
        'Um provedor SMTP real envia o e-mail de verdade: use-o para testar o envio do seu projeto antes de publicá-lo. A chave é guardada criptografada neste computador e nunca é exibida.',
      agregar: 'Adicionar provedor',
      vacio:
        'Você ainda não adicionou nenhum provedor. Escolha Mailtrap, Resend, Brevo, Mailgun, SendGrid, Postmark, Amazon SES, SMTP2GO ou Gmail, ou digite o seu.',
      errorLista: 'Não foi possível ler a lista de provedores',
      tarjeta: {
        servidor: 'Servidor',
        usuario: 'Usuário',
        clave: 'Chave',
        sinClave: 'Sem chave',
        claveIlegible: 'Salva (não foi possível ler)',
        red: 'Rede',
        redLocal: 'Servidor deste computador ou da rede local (confirmado)',
        editar: 'Editar',
        borrar: 'Apagar',
        borrarTitulo: (n: string) => `Apagar ${n}?`,
        borrarTexto:
          'O provedor e a chave salva são apagados. Os projetos que o usam voltam ao captador local, mas seus .env não são alterados: mantêm as variáveis MAIL_* deste provedor (e a chave, se você a escreveu). Reescreva o bloco de e-mail em cada .env.',
        borrado: (n: string) => `${n} apagado`,
        usar: 'Usar em um projeto',
        destino: 'Endereço de destino do teste',
        destinoPlaceholder: 'seu-endereco@exemplo.com',
        probar: 'Testar envio',
        probando: 'Enviando…',
        probarAyuda:
          'Envia um único e-mail de verdade a esse endereço, com conexão criptografada verificada. No máximo um a cada 15 s.',
        sinClaveParaProbar: 'Salve a chave do provedor para poder testar o envio.',
        hostLocal: 'O nome deste servidor se resolve para este computador ou para a rede local.',
        confirmarRed: 'Confirmar rede local',
        enviado: (para: string) => `E-mail enviado para ${para}. Confira sua caixa de entrada.`,
        fallos: {
          'correo.auth': 'O provedor rejeitou o usuário ou a chave.',
          'correo.conexion': 'Não foi possível conectar: confira o host e a porta.',
          'correo.tls':
            'A conexão criptografada não é válida (certificado, nome ou STARTTLS). Nada foi enviado.',
          'correo.rechazado':
            'O servidor rejeitou a mensagem ou um endereço. Confira o remetente: muitos provedores só aceitam um remetente ou domínio verificado.',
          'correo.plazo': 'O servidor não respondeu a tempo (20 s).',
        },
      },
      dialogo: {
        nuevo: 'Adicionar provedor SMTP',
        editar: (n: string) => `Editar ${n}`,
        preset: 'Provedor',
        presetOtro: 'Outro (digitar os dados)',
        presetAyuda: 'Host e porta vêm da documentação oficial de cada provedor.',
        documentacion: 'Ver documentação',
        region: 'Região',
        nombre: 'Nome',
        nombreObligatorio: 'Digite um nome.',
        host: 'Servidor (host)',
        hostAyuda: 'Apenas o nome ou o IP, sem smtp:// nem porta.',
        hostObligatorio: 'Digite o servidor.',
        puerto: 'Porta',
        seguridad: 'Criptografia',
        seguridadAyuda:
          'Sempre se exige uma conexão criptografada com certificado válido: nunca se volta ao texto simples.',
        tls: 'TLS direto (porta 465)',
        starttls: 'STARTTLS (porta 587)',
        usuario: 'Usuário',
        usuarioObligatorio: 'Digite o usuário.',
        usuarioFijoAyuda: 'Este provedor sempre usa este usuário; a chave é a da sua conta.',
        clave: 'Chave SMTP',
        claveGuardada: (f: string) => `Salva: ••••${f}`,
        claveNueva: 'Digite a chave para salvá-la',
        claveAyuda:
          'É guardada criptografada neste computador e nunca é exibida de novo. Deixe vazio para não alterá-la.',
        remitente: 'Remetente do teste (opcional)',
        remitenteAyuda:
          'Muitos provedores só enviam de um remetente ou domínio verificado. Se deixar vazio, o remetente é o próprio endereço de destino.',
        claveSinEspacios:
          'Cole a chave exatamente como o provedor a dá: os espaços internos são mantidos.',
        borrarClave: 'Apagar a chave',
        borrarClaveTitulo: (n: string) => `Apagar a chave de ${n}?`,
        borrarClaveTexto: 'A chave salva é apagada. O provedor continua na lista.',
        claveBorrada: 'Chave apagada',
        guardar: 'Salvar',
        guardado: (n: string) => `${n} salvo`,
        redLocalTitulo: 'Servidor neste computador ou na rede local',
        redLocalTexto: (h: string) =>
          `${h} aponta para este computador ou para a rede local. O WolfCore Dev só se conecta lá se você confirmar. É um servidor seu?`,
        redLocalConfirmar: 'Sim, é meu',
        cambiaTitulo: 'Enviar a chave a outro servidor',
        cambiaTexto: (h: string) =>
          `O provedor tem uma chave salva e você mudou o servidor ou o usuário. A chave será enviada a ${h}. Continuar?`,
        cambiaConfirmar: 'Sim, continuar',
      },
      env: {
        titulo: (n: string) => `Usar ${n} em um projeto`,
        proyecto: 'Projeto',
        sinProyectos: 'Ainda não há projetos.',
        yaUsaSmtp: 'Este projeto já envia por um provedor SMTP.',
        volverCaptador: 'Voltar ao captador local',
        volvio: (n: string) =>
          `${n} volta a enviar ao captador local, mas seu .env não foi alterado: mantém as variáveis MAIL_* do provedor (e a chave, se você a escreveu). Reescreva o bloco de e-mail.`,
        incluirClave: 'Escrever também a chave no .env',
        incluirClaveAyuda: 'Sem marcar, o bloco não leva MAIL_PASSWORD e você a adiciona à mão.',
        sinClaveGuardada: 'O provedor não tem uma chave salva.',
        vista: 'Alterações no .env (a chave vai mascarada)',
        textoPlano:
          'A chave ficará em texto simples no .env do projeto. Qualquer pessoa com acesso a essa pasta, ou ao repositório se você o enviar, poderá lê-la.',
        claveTitulo: 'Escrever a chave no .env',
        claveTexto:
          'A chave é salva em texto simples no arquivo .env do projeto. Use apenas se o projeto não for enviado a um repositório e a pasta for só sua.',
        claveConfirmar: 'Entendo, incluir a chave',
        agregarGitignore: 'Adicionar .env ao .gitignore',
        gitignoreTitulo: 'Modificar o .gitignore',
        gitignoreTexto:
          'A linha .env é adicionada ao .gitignore do projeto (com uma cópia prévia).',
        gitignoreConfirmar: 'Adicionar',
        versionadoTitulo: 'O Git já acompanha o .env',
        versionadoTexto:
          'O próximo commit enviaria seus valores. Tire-o do índice com git rm --cached .env.',
        desconocidoTitulo: 'Não foi possível verificar o Git',
        desconocidoTexto: 'Não foi possível saber se o Git acompanha o .env deste projeto.',
        aceptarVersionado: 'Escrever mesmo assim',
        aceptarTitulo: 'Escrever em um .env versionado',
        aceptarTexto:
          'Se o Git acompanha o .env, estas variáveis podem ir parar no repositório. Escrever mesmo assim?',
        aceptarConfirmar: 'Escrever mesmo assim',
        confirmarTitulo: 'Escrever no .env',
        confirmarTexto: (ruta: string) =>
          `Será salva uma cópia de ${ruta} e serão adicionadas as variáveis MAIL_* sem a chave.`,
        confirmarTextoClave: (ruta: string) =>
          `Será salva uma cópia de ${ruta} e serão adicionadas as variáveis MAIL_*, com a chave em texto simples.`,
        confirmar: 'Escrever',
        escribir: 'Escrever no .env',
        escrito: (n: string) => `${n} agora envia por este provedor`,
      },
    },
    estado: 'Estado',
    smtp: 'SMTP',
    buzon: 'Caixa web',
    abrirBuzon: 'Abrir caixa',
    noLeidos: 'Não lidos',
    noLeidosValor: (n: number) => plural(n, 'e-mail não lido', 'e-mails não lidos'),
    noLeidosError: 'Não foi possível ler a caixa',
    actualizar: 'Contar os e-mails de novo',
    actualizaSolo: 'Atualiza a cada 15 segundos enquanto esta tela está aberta.',
    env: 'Bloco para o .env do Laravel',
    envAyuda: (captador: string) =>
      `Cole no .env do seu projeto. O e-mail fica no ${captador}, sem criptografia e sem usuário.`,
    copiarEnv: 'Copiar bloco',
    irAServicios: 'Ir para Serviços',
    cargando: 'Lendo os capturadores…',
    errorLista: 'Não foi possível ler a lista de capturadores',
    captador: {
      opcional: 'Opcional',
      elegido: 'Recebe o e-mail dos seus projetos',
      noInstalado: 'Não instalado',
      instalar: 'Instalar',
      usar: 'Usar este',
      apagar: 'Desligar',
      iniciando: 'Iniciando…',
      avisoMantenimiento:
        'Este capturador quase não recebe manutenção. Prefira o Mailpit ou o smtp4dev.',
    },
    notaDescartados:
      'MailHog e MailDev não são oferecidos: o MailHog não publica uma impressão digital para verificar o download e o MailDev só existe no npm. Sem impressão digital verificável, nada é baixado.',
    notaHost:
      'As caixas web só respondem em 127.0.0.1, mas enquanto um capturador está ligado uma página web maliciosa pode tentar ler a sua caixa (DNS rebinding). O smtp4dev e o Papercut rejeitam cabeçalhos Host alheios; o Mailpit serve a caixa sob um caminho secreto próprio deste computador (o WolfCore Dev abre esse endereço por você); o Inbucket não tem nenhuma proteção: desligue-o quando não o usar.',
  },
  ia: {
    plantillas: {
      abrirArchivo: 'Abrir um ficheiro .json…',
      oPegar: 'Ou cole o texto de um ficheiro exportado:',
      guardadoArchivo: (n: number) => `Predefinições guardadas no ficheiro (${n}), sem chaves.`,
      vistaPrevia: (n: number) =>
        n === 1
          ? 'Será adicionado 1 fornecedor, sem chave:'
          : `Serão adicionados ${n} fornecedores, sem chave:`,
      yaExiste: 'Já existe um fornecedor com este nome: dê-lhe outro para o importar.',
      nuevoNombre: (nombre: string) => `Novo nome para «${nombre}»`,
      exportar: 'Exportar predefinições',
      importar: 'Importar predefinições',
      exportado: (n: number) => `Predefinições copiadas (${n}), sem chaves.`,
      titulo: 'Importar predefinições de provedor',
      pegar: 'Cole aqui o texto que você exportou',
      revisar: 'Revisar',
      sinClaves:
        'As predefinições não levam chaves: cada provedor pedirá a sua. Se o arquivo trouxer algo estranho (uma chave, um endereço inseguro), é rejeitado por inteiro.',
      importarN: (n: number) => `Importar ${n}`,
      importado: (n: number) => `${n} importadas (sem chave: informe a de cada uma).`,
    },
    guia: {
      titulo: 'Guia rápido: IA na nuvem',
      queEs:
        'Um provedor na nuvem é uma empresa que executa modelos de IA nos seus servidores. Você os usa pela internet com a sua própria conta, em vez de instalar o modelo neste computador.',
      apiKey:
        'A API key é uma senha longa que o provedor lhe dá. O WolfCore Dev a guarda criptografada neste computador, nunca a escreve em arquivos de configuração e não volta a mostrá-la.',
      plantilla: 'Usar este modelo',
      openrouter:
        'Uma só conta e uma só chave para muitos modelos de diferentes empresas; alguns são gratuitos. Prático para experimentar vários.',
      nvidia:
        'Catálogo de build.nvidia.com com interface compatível com a OpenAI (https://integrate.api.nvidia.com/v1). A chave é solicitada nesse site.',
      omniroute:
        'Gateway que roda no seu próprio computador (pacote npm «omniroute», licença MIT) e distribui as suas solicitações entre vários provedores a partir de um único endereço local: http://127.0.0.1:20128/v1.',
      comprobando: 'Verificando o OmniRoute…',
      instalado: 'Instalado (versão {version}).',
      instaladoSinVersion: 'Instalado.',
      noInstalado:
        'Não foi encontrado instalado. O WolfCore Dev pode instalá-lo por você com este comando:',
      comprobar: 'Verificar de novo',
      anadir: 'Adicionar o OmniRoute como provedor',
      anadido: 'O OmniRoute já está na sua lista de provedores.',
      anadidoOk:
        'OmniRoute adicionado. Falta a chave de acesso: crie-a no painel do OmniRoute e cole-a ao editar o provedor.',
      cuandoTitulo: 'Qual me convém?',
      cuandoOpcion: 'Opção',
      cuandoSi: 'Convém se…',
      cuandoLocalNombre: 'Modelos locais',
      cuandoFilas: {
        gemini: 'você quer começar de graça, sem cartão, com os modelos do Google (AI Studio).',
        groq: 'você quer um plano gratuito para modelos abertos como o gpt-oss-120b.',
        openrouter:
          'você quer testar muitos modelos de empresas diferentes com uma só conta e uma só chave; os marcados «:free» não custam nada.',
        mistral: 'você quer os modelos da Mistral e aceita pagar: a API não tem mais uso gratuito.',
        cerebras:
          'você quer testar um modelo aberto grande como o gpt-oss-120b com 5 USD de crédito; pede uma forma de pagamento.',
        huggingface:
          'você já usa o Hugging Face e quer os modelos dele, pagando por uso ou com os créditos mensais de uma conta PRO.',
        cloudflare:
          'você quer uma cota diária gratuita (10 000 neurônios por dia) sem pagar de início.',
        nvidia:
          'você já tem conta na NVIDIA ou quer os modelos dela; o acesso para testes é gratuito.',
        omniroute:
          'você usa vários provedores ou cotas gratuitas e quer um só endereço local para todos.',
        local:
          'você não quer que nada saia do seu computador ou prefere não depender da internet nem de cotas: use o Ollama ou o LM Studio, na outra aba.',
      },
      omni: {
        paso1: '1. Instalar',
        paso2: '2. Iniciar',
        paso3: '3. Criar uma chave no painel',
        paso4: '4. Adicioná-lo como provedor',
        iniciar: 'Iniciar OmniRoute',
        iniciarAyuda:
          'O WolfCore Dev o inicia em segundo plano apenas em 127.0.0.1 (não é visível de outros computadores) e o encerra ao fechar o app.',
        arrancando: 'Iniciando o OmniRoute… Na primeira vez pode levar até um minuto.',
        detener: 'Parar',
        gestionado: 'Em execução: iniciado pelo WolfCore Dev em {host}:{puerto}.',
        ajeno:
          'Algo responde em {host}:{puerto} e não foi iniciado pelo WolfCore Dev (não pode ser parado daqui). Se for o seu OmniRoute, siga para o passo 3.',
        terminal: 'Abrir terminal com o comando',
        comandoAyuda: 'Ou inicie-o você mesmo em um terminal (o botão já o vincula a 127.0.0.1):',
        errorProceso: 'O OmniRoute parou ao iniciar. Confira as últimas linhas do registro.',
        registro: 'Registro do OmniRoute (últimas linhas)',
        sinAtar: 'Não foi possível vinculá-lo ao fechamento do WolfCore Dev: pare-o antes de sair.',
        panel: 'Abrir painel do OmniRoute',
        panelAyuda:
          'No painel, vá em “Endpoints”, crie uma chave de API e copie-a. Na primeira vez ele pedirá para criar uma senha de acesso.',
        clave: 'Chave de API do OmniRoute',
        claveAyuda:
          'Obrigatória: cole a chave que você criou no painel do OmniRoute. Ela é guardada criptografada neste computador, como as demais chaves, e não volta a ser exibida.',
        anadirProbar: 'Adicionar e testar a conexão',
        guardarProbar: 'Salvar chave e testar',
        sigueSinResponder: 'Verificado: continua sem responder em {host}:{puerto}.',
        responde: 'Verificado: há algo respondendo em {host}:{puerto}.',
        claveAuto:
          'Deixe-a vazia para usar a chave gerada pelo WolfCore Dev, ou cole outra criada no painel. Ela é guardada criptografada e não volta a ser exibida.',
        claveWolf:
          'O WolfCore Dev o iniciou com chave obrigatória: gerou uma chave própria, guarda-a criptografada neste computador e a coloca sozinho no provedor. Não é preciso criar outra no painel.',
        ajenoSinControl:
          'Está em execução sem controle do WolfCore; se não exigir chave, qualquer programa do seu computador pode usá-lo.',
      },
      documentacion: 'Documentação',
    },
    descripcion:
      'Provedores de IA na nuvem. As chaves são guardadas criptografadas neste computador e nunca são exibidas.',
    nube: {
      titulo: 'IA na nuvem',
      agregar: 'Adicionar provedor próprio',
      agregarAyuda:
        'Registra um serviço de IA na nuvem com a sua própria chave. Os guias acima abrem este mesmo formulário já preenchido; use este botão para um serviço que não esteja neles.',
      vacio:
        'Você ainda não adicionou nenhum provedor. Adicione OpenAI, Anthropic, Gemini, Hermes (Nous) ou um compatível com a OpenAI.',
      errorLista: 'Não foi possível ler a lista de provedores',
    },
    local: { titulo: 'IA local' },
    pestanas: {
      etiqueta: 'Seções de IA',
      agentes: 'Agentes',
      nube: 'Nuvem',
      local: 'Modelos locais',
    },
    tipos: {
      ollama: 'Ollama',
      hermes: 'Hermes (Nous Research)',
      gemini: 'Google Gemini',
      openai: 'OpenAI',
      anthropic: 'Anthropic Claude',
      compatible: 'Compatível com a OpenAI',
    } as Record<string, string>,
    tarjeta: {
      clave: 'Chave',
      sinClave: 'Sem chave',
      claveIlegible: 'Salva (não foi possível ler)',
      url: 'URL base',
      modeloPorDefecto: 'Modelo padrão',
      ninguno: 'Nenhum',
      probarConexion: 'Testar conexão',
      probarConexionAyuda: 'Lista os modelos do provedor. Não gasta tokens.',
      probando: 'Testando…',
      conectado: (ms: number, n: number) => `Conectado · ${ms} ms · ${n} modelos`,
      verModelos: (n: number) => `Ver os ${n} modelos`,
      soloGratuitos: 'Somente gratuitos',
      fallo: 'Não foi possível conectar',
      probarMensaje: 'Testar uma mensagem',
      probarMensajeAyuda:
        'Envia uma mensagem curta fixa para verificar se o modelo responde. Gasta poucos tokens.',
      elegirModelo: 'Modelo para a mensagem',
      sinModelo: 'Teste a conexão ou defina um modelo padrão para escolher um.',
      enviando: 'Enviando…',
      respuesta: (ms: number) => `Resposta em ${ms} ms`,
      tokens: (entrada: number, salida: number) =>
        `${entrada} tokens de entrada, ${salida} de saída`,
      usar: 'Usar em um projeto',
      editar: 'Editar',
      borrar: 'Apagar',
      acciones: (nombre: string) => `Ações de ${nombre}`,
    },
    costo: {
      titulo: 'Testar uma mensagem',
      texto: (modelo: string, proveedor: string) =>
        `Será enviada uma mensagem curta e fixa ao modelo ${modelo} de ${proveedor}. Isso gasta tokens da sua conta: a resposta é cortada em 16 tokens e costuma custar frações de centavo.`,
      enviar: 'Enviar a mensagem',
    },
    dialogo: {
      nombreObligatorio: 'Escreva um nome para o provedor.',
      urlInvalida:
        'O endereço deve começar por https://. Só http://127.0.0.1 (o seu próprio computador) pode ir sem criptografia, sem usuário, espaços nem parâmetros.',
      claveLarga: 'A chave é longa demais (máximo de 512 caracteres): confira se colou só a chave.',
      claveMalFormada: 'A chave não pode ter espaços, quebras de linha nem letras acentuadas.',
      avanzado: 'Avançado',
      nuevo: 'Adicionar provedor de IA',
      editar: (nombre: string) => `Editar ${nombre}`,
      tipo: 'Tipo',
      preset: 'Provedor compatível',
      presetAyuda: 'Preenche o nome e a URL; você pode alterá-los.',
      presetOtro: 'Outro',
      documentacion: 'Ver documentação',
      nombre: 'Nome',
      urlBase: 'Endereço do serviço (deixe vazio para usar o oficial)',
      urlAyuda:
        'Apenas https://, ou http:// para o seu próprio computador (127.0.0.1). Se ficar vazio, usa-se o endereço oficial do provedor.',
      urlObligatoria: 'Digite a URL base do provedor compatível.',
      modelo: 'Modelo (opcional)',
      modeloAyuda: 'Se ficar vazio, usa-se o modelo padrão do provedor.',
      clave: 'Chave de API',
      claveNueva: 'Cole a chave',
      claveGuardada: (final: string) =>
        `Há uma chave salva (${final}). Digite outra somente se quiser substituí-la.`,
      claveAyuda:
        'É guardada criptografada neste computador e nunca é exibida de novo. Só os 4 últimos caracteres aparecem.',
      claveOpcional: 'Opcional para servidores locais (LM Studio).',
      borrarClave: 'Apagar a chave',
      guardar: 'Salvar',
      guardado: (nombre: string) => `${nombre} salvo`,
      urlCambiaTitulo: 'A chave irá para outra URL',
      urlCambiaTexto: (url: string) =>
        `Este provedor tem uma chave salva. A partir de agora ela será enviada para ${url}. Confirme somente se você confia nesse servidor.`,
      urlCambiaConfirmar: 'Enviar a chave para a nova URL',
    },
    borrar: {
      claveTitulo: (nombre: string) => `Apagar a chave de ${nombre}?`,
      claveTexto:
        'A chave é apagada deste computador. Os .env onde você a gravou não são tocados: troque-a lá também se você a revogar.',
      proveedorTitulo: (nombre: string) => `Apagar ${nombre}?`,
      proveedorTexto:
        'O provedor e a chave salva dele são apagados. Os .env dos seus projetos não são tocados.',
      respaldos: (n: number) =>
        n === 1
          ? 'Apagar também as cópias do .env de 1 projeto que têm esta chave em texto simples'
          : `Apagar também as cópias do .env de ${n} projetos que têm esta chave em texto simples`,
      respaldosAyuda:
        'O WolfCore Dev guarda cópias do .env antes de gravá-lo, fora dos projetos. Não é possível desfazer a exclusão delas.',
      claveBorrada: 'Chave apagada',
      proveedorBorrado: (nombre: string) => `${nombre} apagado`,
      respaldosBorrados: (n: number) => `As cópias do .env de ${n} projeto(s) foram apagadas`,
    },
    env: {
      titulo: (nombre: string) => `Usar ${nombre} em um projeto`,
      proyecto: 'Projeto',
      sinProyectos: 'Não há projetos montados.',
      modelo: 'Modelo (AI_MODEL)',
      modeloAyuda: 'Opcional. Escolha um da lista ou digite.',
      vista: 'Bloco que será gravado no .env (a chave é mostrada mascarada)',
      cargando: 'Preparando a pré-visualização…',
      textoPlano:
        'A chave ficará em texto simples no .env do projeto. Qualquer pessoa com acesso a essa pasta poderá lê-la.',
      copiaPrevia:
        'O .env atual é copiado antes, fora do projeto (na pasta de dados do WolfCore Dev).',
      sinClave: 'Este provedor precisa de uma chave: salve-a antes de usá-lo em um projeto.',
      gitignoreFalta: 'O .gitignore do projeto não ignora o .env.',
      gitignoreNoExiste: 'O projeto não tem .gitignore.',
      gitignoreOk: 'O .gitignore já ignora o .env.',
      agregarGitignore: 'Adicionar .env ao .gitignore',
      gitignoreTitulo: 'Modificar o .gitignore',
      gitignoreTexto:
        'A linha .env será adicionada ao .gitignore do projeto (ou o arquivo será criado), com uma cópia prévia.',
      gitignoreConfirmar: 'Adicionar ao .gitignore',
      versionadoTitulo: 'O Git já acompanha o .env deste projeto',
      versionadoTexto:
        'Mesmo estando no .gitignore, o próximo commit enviaria a chave. Antes de gravá-la, tire-o do índice e faça commit:',
      desconocidoTitulo: 'Não foi possível verificar se o Git acompanha o .env',
      desconocidoTexto:
        'O Git não respondeu (não está instalado ou a pasta não é de confiança). Se o .env já estiver no repositório, o próximo commit enviaria a chave. Confira com:',
      aceptarVersionado: 'Entendo o risco: gravar a chave mesmo assim',
      aceptarTitulo: 'Gravar mesmo que o Git possa enviar a chave',
      aceptarTexto:
        'Se o .env estiver no repositório, a chave ficará no próximo commit e no histórico. Faça isso somente se já executou git rm --cached .env ou se o repositório é só seu.',
      aceptarConfirmar: 'Aceito o risco',
      conflictoTitulo: 'O .env já define estas variáveis com outro valor',
      reemplazar: (claves: string) => `Substituir ${claves}`,
      reemplazarTitulo: 'Substituir variáveis do .env',
      reemplazarTexto: (claves: string) =>
        `As linhas de ${claves} que o .env já tinha serão removidas e ficarão as do bloco do WolfCore Dev. O .env anterior é copiado antes.`,
      reemplazarConfirmar: 'Substituir',
      escribir: 'Gravar no .env',
      confirmarTitulo: 'Gravar a chave em texto simples',
      confirmarTexto: (carpeta: string) =>
        `A chave será gravada sem criptografia em ${carpeta}. Não compartilhe esse arquivo nem o envie a um repositório.`,
      confirmar: 'Gravar a chave',
      escrito: (proyecto: string) => `Bloco de IA gravado no .env de ${proyecto}`,
      copiarComando: 'Copiar comando',
    },
  },
  iaProyecto: {
    hostPrivado:
      'A URL base aponta para um computador da sua rede local ou para um endereço de link local: a sua chave seria enviada a esse computador. Confirme que é seu e de confiança.',
    pestanas: {
      uso: 'Uso',
      combos: 'Combos',
      reglas: 'Regras',
    },
    reglas: {
      editarAyuda:
        'Aqui você pode alterar o resto do arquivo. O bloco do WolfCore Dev (entre as suas marcas) não pode ser editado: fica como está. As alterações são mostradas e uma cópia com data é guardada antes de escrever.',
      estadoExiste: (kb: string) => `Existe · ${kb}`,
      estadoNuevo: 'Não existe: será criado ao guardar',
      guardarCambios: 'Guardar alterações',
      editorEtiqueta: 'Conteúdo do arquivo',
      titulo: 'Regras de IA para um projeto',
      proyecto: 'Projeto',
      archivo: 'Arquivo',
      vistaPrevia: 'Ver pré-visualização',
      cambios: 'Alterações',
      acciones: {
        borrar: 'O arquivo será excluído: só tinha as regras do WolfCore Dev.',
        crear: 'O arquivo será criado com o bloco.',
        agregar: 'O bloco será adicionado ao final.',
        reemplazar: 'O bloco existente será atualizado.',
        quitar: 'O bloco será removido.',
        sin_cambios: 'Não há nada para alterar.',
      },
      copia: 'Antes de escrever, é guardada uma cópia com data do arquivo atual.',
      escribir: 'Escrever no projeto',
      quitar: 'Remover do projeto',
      confirmarEscribir: (archivo: string) => `Escrever as regras em ${archivo}?`,
      confirmarQuitar: (archivo: string) => `Remover o bloco do WolfCore Dev de ${archivo}?`,
      hecho: (archivo: string) => `${archivo} atualizado.`,
      hechoCopia: 'Foi guardada uma cópia do arquivo anterior.',
      sinProyectos: 'Ainda não há projetos.',
    },
    combos: {
      salud: {
        sinDatos: 'Sem medir',
        sano: 'Responde bem',
        lento: 'Lento',
        falla: 'Falhando',
        medir: 'Medir',
        ayuda:
          'É medido com a lista de modelos (não envia nada seu) e com os testes dos combos; vale só nesta sessão.',
      },
      titulo: 'Combos de IA',
      intro:
        'Um combo agrupa um provedor, um modelo e um agente, com provedores de reserva caso o principal falhe. É aplicado de uma vez ao .env de um projeto. As chaves não são guardadas no combo nem escritas no .env: continuam no armazém cifrado.',
      nuevo: 'Novo combo',
      vacio: 'Ainda não há combos.',
      sinProveedores: 'Primeiro adicione um provedor na aba Nuvem.',
      sinModelo: 'modelo do provedor',
      sinAgente: 'sem agente',
      proveedorBorrado: 'Provedor removido',
      respaldosEtiqueta: 'Reservas',
      editar: 'Editar',
      borrar: 'Excluir',
      aplicar: 'Aplicar a um projeto',
      probar: 'Testar a cadeia',
      form: {
        estrategias: {
          prioridad: 'Prioridade',
          rapida: 'Mais rápida',
          rotacion: 'Rodízio',
        },
        estrategia: 'Estratégia',
        estrategiaAyuda:
          'Prioridade: na ordem indicada. Mais rápida: começa pelo que respondeu mais depressa (medido com «Medir» e com os testes). Rodízio: começa por um diferente a cada vez.',
        plazo: 'Esperar por cada provedor (segundos)',
        plazoAyuda:
          'Se um provedor travar e não responder nesse tempo, passa-se ao seguinte (de 3 a 60).',
        tituloNuevo: 'Novo combo',
        tituloEditar: 'Editar combo',
        nombre: 'Nome',
        proveedor: 'Provedor',
        modelo: 'Modelo',
        modeloAyuda: 'Vazio: usa-se o modelo do provedor.',
        agente: 'Agente',
        respaldos: 'Provedores de reserva',
        respaldosAyuda:
          'São testados em ordem se o anterior falhar por cota, saldo, tempo ou erro. Uma única tentativa por provedor.',
      },
      borrarTitulo: (nombre: string) => `Excluir o combo «${nombre}»?`,
      borrarTexto: 'Só o combo é excluído; os provedores e as suas chaves não mudam.',
      aplicarDialogo: {
        quitaClave:
          'O bloco de IA atual do .env tem uma chave escrita com «Usar em um projeto». Aplicar o combo a remove do .env (fica na cópia com data).',
        quitarClave: 'Remover a chave do .env',
        titulo: (nombre: string) => `Aplicar «${nombre}»`,
        proyecto: 'Projeto',
        bloque: 'Bloco que será escrito no .env',
        existeEnv: 'O .env já existe: será guardada uma cópia com data.',
        sinEnv: 'O .env será criado.',
        conflictos: (claves: string) => `O .env já define ${claves} com outro valor.`,
        reemplazar: 'Substituir essas variáveis',
        avisoClave: (proveedor: string) =>
          `Este bloco não escreve a chave de ${proveedor}. Se o seu projeto a precisar, use «Usar em um projeto» na aba Nuvem, que pede a sua confirmação.`,
        escribir: 'Escrever no .env',
        hecho: '.env atualizado.',
        hechoCopia: 'Foi guardada uma cópia do .env anterior.',
      },
      prueba: {
        titulo: 'Mensagem de teste',
        texto:
          'Será enviada uma mensagem de teste muito curta pela cadeia de provedores, que gasta tokens da sua conta. Nada do seu projeto é enviado.',
        enviar: 'Enviar',
        respondio: (nombre: string) => `${nombre} respondeu.`,
        respondioRespaldo: (nombre: string) => `Um provedor de reserva respondeu: ${nombre}.`,
        fallo: 'Nenhum provedor respondeu.',
        intentos: {
          ok: 'respondeu',
          limite: 'sem cota',
          sin_saldo: 'sem saldo',
          plazo: 'não respondeu a tempo',
          sin_red: 'sem conexão',
          error: 'erro do servidor',
          sin_clave: 'sem chave guardada',
          sin_modelo: 'sem modelo',
          tope: 'limite de tempo atingido',
        },
      },
    },
  },
  iaLocal: {
    descripcion:
      'Modelos de linguagem que rodam no seu computador com o Ollama. Use-os nos seus projetos sem enviar dados para a internet.',
    sinInstalarTitulo: 'O Ollama não está instalado',
    sinInstalar: 'Instale-o em Serviços para baixar e usar modelos no seu computador.',
    irAServicios: 'Ir para Serviços',
    externo:
      'Este Ollama é gerido por outro programa (está em execução fora do WolfCore Dev): aqui os modelos dele são vistos, testados e usados, mas não baixados nem apagados. Para que o WolfCore Dev o administre, instale o Ollama em Serviços.',
    apagadoTitulo: 'O Ollama está desligado',
    apagado: 'Ligue-o para ver, baixar e testar modelos.',
    iniciando: 'O Ollama está ligando…',
    errorTitulo: 'O Ollama não conseguiu ligar',
    encender: 'Ligar o Ollama',
    verServicios: 'Ver em Serviços',
    modelos: 'Modelos instalados',
    sinModelos: 'Ainda não há modelos. Baixe um mais abaixo.',
    errorModelos: 'Não foi possível ler a lista de modelos',
    recargar: 'Recarregar a lista',
    total: (n: number) => plural(n, 'modelo', 'modelos'),
    espacio: 'Espaço usado',
    espacioAyuda: 'O que todos os modelos ocupam na pasta de dados.',
    probarDe: (modelo: string) => `Testar ${modelo}`,
    borrarDe: (modelo: string) => `Apagar ${modelo}`,
    borrarTitulo: (modelo: string) => `Apagar o modelo ${modelo}?`,
    borrarTexto: (tamano: string) =>
      `${tamano} de disco serão liberados. Para voltar a usá-lo, você terá de baixá-lo de novo.`,
    borrado: (modelo: string) => `Modelo ${modelo} apagado`,
    compat: {
      capacidades: {
        vision: 'Visão',
        herramientas: 'Ferramentas',
        razonamiento: 'Raciocínio',
        codigo: 'Código',
        embeddings: 'Embeddings',
        contextoLargo: 'Contexto longo',
        aviso:
          'As capacidades vêm de uma tabela de modelos conhecidos; um modelo que não está nela não mostra nenhuma.',
      },
      etiquetas: {
        recomendado: 'Recomendado',
        liviano: 'Leve',
        equilibrado: 'Equilibrado',
        pesado: 'Pesado',
        dificil: 'Difícil neste computador',
      },
      sugerenciaVram:
        'Para o seu computador: modelos de até ≈{b}B, que cabem na memória da placa de vídeo.',
      sugerenciaRam: 'Para o seu computador: modelos de até ≈{b}B, que rodam na RAM.',
      sugerenciaPequena: 'Para o seu computador: apenas modelos muito pequenos (menos de 1B).',
      sugerenciaDesconocida:
        'Não foi possível ler o hardware do seu computador, então não há recomendação.',
      aviso: 'É apenas uma orientação: você pode baixar qualquer modelo.',
      comprobando: 'Verificando o seu computador…',
      niveles: {
        recomendado: 'Recomendado',
        lento: 'Pode ser lento',
        'no-cabe': 'Não cabe',
        desconocido: 'Sem dados',
      } as Record<string, string>,
      motivos: {
        'cabe-vram':
          'Cabe com folga na memória da placa de vídeo (precisa de ≈{necesario} de {disponible}).',
        'justo-vram':
          'Cabe na placa de vídeo, mas por pouco (precisa de ≈{necesario} de {disponible}).',
        'solo-ram':
          'Não cabe na placa de vídeo e rodará na RAM (precisa de ≈{necesario} de {disponible} úteis): mais devagar.',
        'cabe-ram': 'Cabe com folga na RAM (precisa de ≈{necesario} de {disponible} úteis).',
        'ram-justo':
          'Cabe na RAM, mas por pouco (precisa de ≈{necesario} de {disponible} úteis): pode ser lento.',
        'cpu-limite':
          'Cabe na RAM com folga (precisa de ≈{necesario} de {disponible} úteis), mas sem placa gráfica útil a CPU calcula-o devagar: pode ser lento.',
        'sin-memoria':
          'Precisa de ≈{necesario} de memória e o seu computador dispõe de ≈{disponible}.',
        'sin-disco': 'Não há espaço livre no disco para baixá-lo (restam {disponible}).',
        'tamano-desconocido':
          'Não foi possível consultar o tamanho do modelo (sem conexão com o registro do Ollama).',
        'equipo-desconocido': 'Não foi possível ler a memória do seu computador.',
      } as Record<string, string>,
    },
    descargar: {
      coincidencias: 'Modelos correspondentes',
      sinCoincidencias:
        'Nenhum modelo conhecido corresponde: pode escrever o nome exato de ollama.com/library.',
      titulo: 'Baixar um modelo',
      campo: 'Nome do modelo',
      placeholder: 'llama3.2, qwen2.5-coder:7b…',
      ayuda: 'Digite o nome usado pelo Ollama (ollama.com/library) ou escolha uma sugestão.',
      boton: 'Baixar',
      invalido: 'Use letras, números e . _ : / - (por exemplo llama3.2)',
      yaInstalado: 'Esse modelo já está instalado',
      enCurso: 'Esse modelo já está sendo baixado',
      confirmarTitulo: (modelo: string) => `Baixar ${modelo}?`,
      confirmarTexto:
        'Você pode cancelar o download a qualquer momento; o que já foi baixado é descartado.',
      tamano: (t: string) => `Tamanho do download: ${t}.`,
      tamanoDesconocido:
        'Não foi possível consultar o tamanho (sem conexão com o registro do Ollama). Os modelos costumam pesar de 1 a mais de 40 GB.',
      libre: (l: string) => `Espaço livre no disco dos modelos: ${l}.`,
      libreDesconocido: 'Não foi possível medir o espaço livre do disco.',
      sinEspacio: (t: string, l: string) =>
        `Espaço insuficiente: o modelo pesa ${t} e restam ${l} livres. Libere espaço ou escolha um modelo menor.`,
      confirmar: 'Baixar',
    },
    progreso: {
      quedan: (t: string) => `faltam ${t}`,
      resumenTiempos: (
        total: string,
        manifiesto: string,
        descarga: string,
        verificacion: string,
        guardado: string,
      ) =>
        `Demorou ${total}: manifesto ${manifiesto}, transferência ${descarga}, verificação ${verificacion}, gravação ${guardado}.`,
      fases: {
        preparando: 'Preparando…',
        descargando: 'Baixando',
        verificando: 'Verificando',
        guardando: 'Salvando',
        listo: 'Pronto',
      } as Record<string, string>,
      de: (hecho: string, total: string) => `${hecho} de ${total}`,
      cancelarDe: (modelo: string) => `Cancelar o download de ${modelo}`,
      cancelando: 'Cancelando…',
      listo: (modelo: string) => `${modelo} baixado`,
      cancelado: (modelo: string) => `Download de ${modelo} cancelado`,
      error: (modelo: string) => `Não foi possível baixar ${modelo}`,
      descartar: 'Descartar',
      descartarDe: (modelo: string) => `Descartar o aviso de ${modelo}`,
    },
    prueba: {
      titulo: 'Testar um modelo',
      modelo: 'Modelo',
      elegir: 'Escolha um modelo',
      prompt: 'Mensagem',
      placeholder: 'Digite uma pergunta curta e pressione Enter',
      enviar: 'Enviar',
      respuesta: 'Resposta',
      pensando: 'O modelo está respondendo… na primeira vez pode demorar enquanto ele é carregado.',
      vacia: '(O modelo não devolveu texto.)',
      sinModelos: 'Baixe um modelo para testá-lo.',
    },
    conexion: {
      titulo: 'Conexão a partir dos seus projetos',
      base: 'URL base do Ollama',
      openai: 'Endpoint compatível com a OpenAI',
      env: 'Bloco para o arquivo .env',
      envAyuda:
        'Serve para o Laravel ou para um bot com FastAPI. O WolfCore Dev não grava nos seus projetos.',
      copiarEnv: 'Copiar bloco',
      copiarDato: (dato: string) => `Copiar ${dato}`,
    },
  },
  proyectos: {
    titulo: 'Projetos',
    descripcion:
      'Cada projeto é uma pasta com o site .test, a receita de instalação e os processos dele.',
    agregar: 'Usar pasta ou repositório existente',
    vacioTitulo: 'Ainda não há projetos',
    vacio:
      'Crie um projeto do zero (Laravel, WordPress, site estático…) ou use uma pasta ou repositório que você já tenha. O WolfCore Dev detecta o tipo e o prepara passo a passo.',
    pasos: {
      porTipo: {
        'copiar-proyecto': 'Copiar o código do projeto de origem',
        'composer-install': 'Instalar dependências do PHP (composer install)',
        'env-crear': 'Criar o arquivo .env',
        'key-generate': 'Gerar a chave da aplicação',
        'bd-crear': 'Criar o banco de dados',
        'bd-restaurar': 'Restaurar um backup',
        migrar: 'Migrar o banco de dados',
        'storage-link': 'Vincular o storage (storage:link)',
        'npm-ci': 'Instalar dependências do Node (npm ci)',
        'npm-build': 'Compilar recursos (npm run build)',
        'python-venv': 'Criar o ambiente virtual (.venv)',
        'pip-install': 'Instalar dependências do Python (pip)',
        'pgvector-activar': 'Ativar o pgvector no banco',
        'sitio-crear': 'Criar o site',
        comando: 'Comando do projeto',
      } as Record<string, string>,
      sitioCrear: (dominio: string) => (dominio ? `Criar o site ${dominio}` : 'Criar o site'),
      bdRestaurar: (archivo: string | null) =>
        archivo ? `Restaurar o backup ${archivo}` : 'Restaurar um backup',
      migrar: 'Migrar o banco de dados',
      migrarSemilla: 'Migrar o banco de dados e carregar dados de teste (--seed)',
      comando: (linea: string) => (linea ? `Executar: ${linea}` : 'Comando do projeto'),
    },
    estadoPaso: {
      pendiente: 'Pendente',
      corriendo: 'Em andamento',
      listo: 'Pronto',
      error: 'Erro',
      omitido: 'Pulado',
    } as Record<string, string>,
    estadoReceta: {
      inactiva: 'Não preparado',
      corriendo: 'Preparando…',
      lista: 'Preparado',
      error: 'Uma etapa falhou',
      cancelada: 'Preparação cancelada',
      incompleta: 'Preparação incompleta',
    } as Record<string, string>,
    agregarDialogo: {
      titulo: 'Usar pasta ou repositório existente',
      pestanas: { github: 'GitHub', url: 'URL do Git', carpeta: 'Pasta' },
      destino: 'Pasta de destino',
      destinoAyuda: (base: string) =>
        `É clonado em ${base}. Para outro lugar, use "Escolher pasta…".`,
      nombreCarpeta: 'Nome da pasta',
      nombrePlaceholder: 'meu-projeto',
      elegirDestino: 'Escolher pasta…',
      destinoPorDefecto: 'Usar a pasta de projetos',
      clonar: 'Clonar',
      clonando: 'Clonando…',
      clonado: 'Repositório clonado',
      errorClonar: 'Não foi possível clonar o repositório',
      sinCancelar:
        'O clone não pode ser interrompido daqui: aguarde o fim (pode levar vários minutos).',
      sinGit:
        'O Git não está instalado. Instale-o com o botão (winget, só para o seu usuário): é detectado sem fechar esta janela.',
    },
    github: {
      comprobando: 'Verificando a conexão com o GitHub…',
      estadoGh: (usuario?: string) =>
        usuario ? `Conectado com o GitHub CLI como ${usuario}` : 'Conectado com o GitHub CLI',
      estadoToken: 'Conectado com um token pessoal',
      estadoNinguna: 'Sem conexão com o GitHub',
      ayudaNinguna:
        'Entre com o GitHub CLI (recomendado) ou use um token pessoal de escopo restrito com permissão de leitura de conteúdo.',
      instalarGh: 'Instalar o GitHub CLI',
      instalandoGh: 'Instalando o GitHub CLI…',
      ghInstalado: 'GitHub CLI instalado. Agora faça login.',
      iniciarSesion: 'Fazer login',
      sesionAbierta:
        'Foi aberta uma janela para fazer login. Quando terminar, pressione "Verificar de novo".',
      comprobar: 'Verificar de novo',
      usarToken: 'Usar um token',
      token: 'Token pessoal do GitHub',
      tokenPlaceholder: 'github_pat_…',
      tokenAyuda:
        'É guardado criptografado neste computador e nunca é exibido de novo nem gravado nos projetos.',
      guardarToken: 'Salvar token',
      tokenGuardado: 'Token salvo',
      quitarToken: 'Remover token',
      tokenQuitado: 'Token removido',
      buscar: 'Buscar repositórios',
      cargando: 'Carregando repositórios…',
      sinRepos: 'Nenhum repositório encontrado.',
      cargarMas: 'Carregar mais',
      privado: 'Privado',
      yaClonado: 'Já clonado',
      yaClonadoAyuda: 'Já há um projeto com este repositório ou na pasta de destino dele.',
      actualizado: (fecha: string) => `Atualizado ${fecha}`,
      elegir: 'Escolher',
      errorRepos: 'Não foi possível ler a lista de repositórios',
    },
    url: {
      etiqueta: 'URL do repositório',
      placeholder: 'https://github.com/usuario/projeto.git',
      ayuda:
        'https://…, git@host:caminho ou usuario/projeto (GitHub). Sem usuário nem senha na URL.',
      invalida: 'Use https://…, git@host:caminho ou usuario/projeto',
    },
    carpeta: {
      titulo: 'Projeto que já está no computador',
      texto: 'Escolha a pasta: o tipo de projeto é detectado e a receita dele é proposta.',
      elegir: 'Escolher pasta',
      manual: 'Adicionar sem receita (configuração manual)',
      yaEsProyecto: (nombre: string) => `Essa pasta já é o projeto ${nombre}.`,
      vigilarTitulo: 'Sua pasta de projetos',
      vigilarTexto:
        'Escolha a pasta onde guarda seus projetos, por exemplo C:\\Projetos. O WolfCore Dev avisa quando aparece um novo e também clona os repositórios ali.',
      vigilando: (carpeta: string) => `Monitorando ${carpeta}`,
      sinVigilar: 'Nenhuma pasta está sendo monitorada.',
      vigilar: 'Escolher pasta',
      cambiarVigilada: 'Trocar',
      dejarDeVigilar: 'Parar de avisar',
    },
    asistente: {
      titulo: (nombre: string) => `Preparar ${nombre}`,
      cargando: 'Analisando o projeto…',
      origenYml: 'A receita vem do wolfcore.yml do repositório.',
      origenDefecto: 'Receita proposta conforme o tipo de projeto.',
      deteccion: 'O que foi detectado',
      deteccionAyuda: 'Corrija se algo não coincidir com o projeto.',
      tipo: 'Tipo',
      php: 'PHP',
      phpNinguno: 'Nenhum instalado',
      node: 'Node',
      python: 'Python',
      java: 'Java',
      dotnet: '.NET',
      go: 'Go',
      rust: 'Rust',
      bun: 'Bun',
      deno: 'Deno',
      zig: 'Zig',
      kotlin: 'Kotlin',
      dart: 'Dart',
      ruby: 'Ruby',
      maven: 'Maven',
      gradle: 'Gradle',
      versionAuto: 'A que for detectada',
      servicios: 'Serviços',
      serviciosNinguno: 'Nenhum',
      nombresServicio: {
        mysql: 'MySQL',
        mariadb: 'MariaDB',
        postgresql: 'PostgreSQL',
        mongodb: 'MongoDB',
        redis: 'Redis',
        mailpit: 'Mailpit',
      } as Record<string, string>,
      detectado: (v: string) => `Detectado: ${v}`,
      nodeInstalar: 'Não há Node instalado: instale-o em Serviços.',
      pythonInstalar: 'Não há Python instalado: instale-o em Serviços.',
      lenguajeInstalar: (nombre: string) => `Não há ${nombre} instalado: instale-o em Serviços.`,
      dominio: 'Domínio',
      puertoProxy: 'Porta local',
      puertoPlaceholder: '8000',
      puertoAyuda:
        'A porta em que o seu app escuta (p. ex. a do «npm run dev» ou do Vite: 8000, 5173…); o site encaminha os pedidos para ela.',
      receta: 'Etapas',
      recetaAyuda:
        'São executadas em ordem. Desative as que não quiser; as opcionais podem ser movidas.',
      subir: 'Subir',
      bajar: 'Descer',
      fijo: 'Esta etapa é necessária',
      restaurar: 'Restaurar um backup…',
      cambiarRespaldo: 'Trocar backup',
      quitarRespaldo: 'Remover backup',
      sobrescribir: 'Sobrescrever o banco se ele já tiver tabelas',
      semilla: 'Carregar dados de teste (--seed)',
      sinMotor:
        'Sem banco de dados: escolha um mecanismo em Serviços para criá-lo ou restaurar um backup.',
      confio: p12Pt.confianza.casilla,
      confioAyuda:
        'As etapas executam programas do projeto (composer, npm, pip, migrações) no seu computador. Marque somente se você conhece o código.',
      montar: 'Montar projeto',
      montando: 'Montando projeto…',
      reintentar: 'Tentar de novo',
      omitir: 'Pular',
      cancelar: 'Cancelar',
      cancelando: 'Cancelando…',
      cerrar: 'Fechar',
      cerrarCorriendo: 'Ocultar (continua em segundo plano)',
      abrirSitio: 'Abrir site',
      verRegistro: 'Ver registro',
      ocultarRegistro: 'Ocultar registro',
      listo: 'O projeto ficou pronto.',
      fallo: (paso: string) =>
        `Falhou: ${paso}. Tente de novo, pule-a ou cancele; nada foi desfeito.`,
      cancelada: 'A preparação foi cancelada. Você pode retomá-la no cartão do projeto.',
      incompleta: 'Restam etapas sem executar.',
      errorCrear: 'Não foi possível criar o projeto',
      errorReceta: 'Não foi possível ler a receita',
      recetaCambio:
        'A receita do projeto (wolfcore.yml) mudou desde que você confiou nele. Tentar de novo usa a receita salva da última vez.',
      recargar: 'Revisar a nova receita',
      seguirGuardada: 'Continuar com a salva',
      soloLectura:
        'O tipo, o PHP, o domínio, as versões e a porta são os do projeto: altere-os com Editar.',
    },
    tarjeta: {
      receta: 'Preparação',
      reinstalar: 'Reinstalar dependências',
      reinstalarTitulo: (nombre: string) => `Executar a receita de ${nombre}?`,
      reinstalarTexto:
        'As etapas da última preparação (as que você revisou no assistente) são repetidas:',
      noRestaura: 'não é restaurado de novo',
      recetaCambio:
        'A receita do projeto (wolfcore.yml) mudou desde que você confiou nele. Reinstalar repete a salva; use "Revisar a receita" para ver a nova.',
      revisarReceta: 'Revisar a receita',
      preparar: 'Preparar…',
      ejecutar: 'Executar',
      verPreparacion: 'Ver preparação',
      sinConfianza: p12Pt.confianza.asistente,
      runtimes: 'Avisos de versões',
      verRegistros: 'Ver registros',
      verEnBases: 'Ver em Bancos de dados',
      conectarRedis: 'Conectar ao Redis',
      redisYaConectado: (url: string) => `O .env já usa ${url}.`,
      redisDistintaTitulo: 'REDIS_URL já tem outro valor',
      redisDistintaTexto: (url: string) =>
        `Será substituída na mesma linha por ${url}. Antes verá a pré-visualização e será guardada uma cópia do .env.`,
      redisDistintaConfirmar: 'Ver a alteração',
      abrirAgente: 'Abrir um agente de IA',
      vscode: 'Editor',
      vscodeAyuda: 'Abrir a pasta do projeto no editor padrão',
      vscodeError: 'Não foi possível abrir o editor',
      baseDatos: 'Banco de dados',
      baseDatosAyuda: (base: string) =>
        `Abrir o banco «${base}» já autenticado (Adminer ou phpMyAdmin)`,
      baseDatosSinDetectar: 'Abrir o banco de dados do projeto (Adminer ou phpMyAdmin)',
      sinBase: 'O .env do projeto não declara um banco MySQL, MariaDB ou PostgreSQL.',
      adminerNoListo: 'O Adminer não está pronto',
      entradaAutomatica: 'Abre já autenticado, sem digitar a senha.',
      elegirBd: 'Escolher Adminer ou phpMyAdmin',
      opcionAdminer: 'Adminer',
      opcionPhpMyAdmin: 'phpMyAdmin',
      opcionPhpMyAdminSoloMysql: 'phpMyAdmin (só MySQL e MariaDB)',
      abrirBaseAdminer: (base: string) => `Abrir «${base}» no Adminer`,
      opcionPgAdmin: 'Abrir no pgAdmin',
      phpMyAdminNoListo: 'O phpMyAdmin não está pronto',
      entroComoAdmin: (usuario: string) =>
        `Entrou como ${usuario}, o administrador do servidor, porque este projeto não usa um usuário próprio. No gerenciador de .env, “Usar usuário próprio” cria um limitado ao seu banco.`,
      entroComoAdminSinClave: (usuario: string) =>
        `Entrou como ${usuario}, o administrador do servidor: a senha do usuário próprio deste projeto não está guardada neste computador. No gerenciador de .env, “Usar usuário próprio” gera uma nova.`,
      abrirSitio: 'Abrir o site no navegador',
      github: 'Repositório',
      abrirRemoto: (url: string) => `Abrir ${url}`,
      confiado: 'Confiado',
      confiadoAyuda: 'As etapas de instalação dele podem ser executadas.',
    },
    git: {
      rama: (rama: string) => rama,
      sinRama: 'HEAD solto',
      cambios: (n: number) => plural(n, 'alteração não salva', 'alterações não salvas'),
      limpio: 'Sem alterações',
      atras: (n: number) => `${n} para trazer`,
      adelante: (n: number) => `${n} para enviar`,
      traer: 'Trazer mudanças',
      traerAyuda:
        'git pull sem mesclar: se houver alterações locais ou branches divergentes, não mexe em nada.',
      alDia: 'Já estava em dia.',
      actualizado: 'Mudanças trazidas',
      sugeridosTitulo: 'Mudanças trazidas',
      sugeridosTexto: 'Conforme o que mudou, convém executar estas etapas:',
      sugeridosNinguno: 'Não é preciso executar nenhuma etapa.',
      migracionesNuevas: (n: number) => plural(n, 'nova migração', 'novas migrações'),
      ejecutarSugeridos: 'Executar etapas',
      corridaTitulo: 'Etapas depois de trazer mudanças',
      corridaAyuda: 'Não altera a receita salva do projeto.',
      ahoraNo: 'Agora não',
      errorEstado: 'Não foi possível ler o estado do Git',
      commitIa: {
        boton: 'Sugerir commit',
        ayuda:
          'Propõe com IA uma mensagem para o que está preparado (git add) e faz o commit se você aceitar.',
        titulo: 'Commit com mensagem sugerida',
        con: 'Escrever com',
        grupoProveedores: 'Fornecedores',
        grupoLocales: 'Modelos locais',
        grupoAsistentes: 'Assistentes por assinatura',
        modelo: 'Modelo',
        sinProveedores:
          'Ainda não há com que sugerir. Configure um fornecedor de IA (ecrã IA), instale um modelo no Ollama ou no LM Studio, ou instale o Claude Code, o Codex, o Gemini CLI ou o Qwen Code.',
        privacidad:
          'É enviado ao provedor o diff do que está preparado, sem .env, chaves, certificados, arquivos de credenciais nem binários, e no máximo 20 000 caracteres. Gasta poucos tokens.',
        privacidadLocal:
          'O modelo está neste computador: o diff não sai dele. Ficam de fora os ficheiros .env, chaves, certificados, ficheiros de credenciais e binários, e seguem no máximo 20 000 caracteres.',
        privacidadAsistente:
          'O assistente envia o diff para o serviço dele com a conta em que tiver sessão iniciada e gasta do seu plano. Vai sem .env, chaves, certificados, ficheiros de credenciais nem binários, e no máximo 20 000 caracteres.',
        sugerir: 'Sugerir mensagem',
        mensaje: 'Mensagem (você pode editá-la)',
        commit: 'Fazer commit',
        commitAyuda: 'Somente o que está preparado (git add): não adiciona arquivos nem faz push.',
        hecho: 'Commit feito com o que estava preparado.',
      },
    },
    procesos: {
      titulo: 'Processos',
      /** Mensaje del supervisor de un proceso sin reinicio que salió con código 0. */
      terminado: 'Terminou sem erros',
      ninguno: 'Sem processos. Adicione npm run dev, queue:work, uvicorn…',
      agregar: 'Adicionar processo',
      editar: 'Editar processo',
      nuevo: 'Novo processo',
      interruptor: (nombre: string) => `Ligar ou desligar ${nombre}`,
      proxy: 'Proxy',
      proxyAyuda: 'O Nginx envia o site para este processo.',
      puerto: (p: number) => `:${p}`,
      reinicios: (n: number) => plural(n, 'reinício', 'reinícios'),
      verLog: 'Ver log',
      ocultarLog: 'Ocultar log',
      logVacio: 'Ainda sem saída.',
      abrirCarpetaLog: 'Abrir pasta do log',
      quitar: 'Remover processo',
      quitarTitulo: (nombre: string) => `Remover o processo ${nombre}?`,
      quitarTexto: 'Se estiver em andamento, ele é parado.',
      nombre: 'Nome',
      nombrePlaceholder: 'Vite',
      comando: 'Comando',
      comandoPlaceholder: 'npm run dev',
      comandoAyuda: 'Programa e argumentos, sem shell. Use aspas para argumentos com espaços.',
      cwd: 'Pasta',
      cwdPlaceholder: 'raiz',
      cwdAyuda: 'raiz ou uma subpasta do projeto (por exemplo, frontend).',
      puertoCampo: 'Porta',
      puertoNinguno: 'Nenhuma',
      puertoAyuda: 'Somente informativa, a menos que o processo seja o destino do proxy.',
      autoIniciar: 'Ligar ao iniciar o WolfCore Dev',
      reiniciar: 'Reiniciar se cair',
      esProxy: 'Destino do proxy do Nginx',
      requiereReinicio:
        'O processo está em andamento: as mudanças de comando, pasta ou porta são aplicadas ao reiniciá-lo.',
      reinicieAhora: 'Salvo. Desligue e ligue o processo para aplicar as mudanças.',
      resuelto: 'O que faltava ao iniciar já está instalado: reinicie o processo para usá-lo.',
      reiniciarAhora: 'Reiniciar',
      guardado: 'Processo salvo',
      errores: {
        comando: 'Digite o comando',
        puerto: 'A porta deve estar entre 1 e 65535',
        proxySinPuerto: 'O destino do proxy precisa de uma porta',
        cwd: 'Use raiz ou uma subpasta dentro do projeto',
        repetido: 'Já há um processo com esse nome',
      },
      estados: {
        encendido: 'Ligado',
        apagado: 'Desligado',
        iniciando: 'Iniciando…',
        error: 'Erro',
        externo: 'Externo',
      } as Record<string, string>,
    },
    registros: {
      titulo: (nombre: string) => `Registros de ${nombre}`,
      fuente: 'Fonte',
      ninguna: 'Este projeto ainda não tem registros.',
      vacio: 'O registro está vazio.',
      actualizar: 'Atualizar',
      abrirCarpeta: 'Abrir pasta',
    },
    sugerencias: {
      titulo: (n: number) =>
        n === 1
          ? 'Há uma pasta nova que parece um projeto'
          : `Há ${n} pastas novas que parecem projetos`,
      montar: 'Preparar',
      ignorar: 'Ignorar',
      tipo: (tipo: string) => tipo,
    },
  },
  inicioExtra: {
    correo: 'E-mails não lidos',
    correoApagado: 'Mailpit desligado',
    correoSinInstalar: 'Mailpit não instalado',
    modelos: 'Modelos de IA',
    iaApagada: 'Ollama desligado',
    iaSinInstalar: 'Ollama não instalado',
    iaExterno: 'Ollama externo',
    sinLeer: 'Não foi possível ler',
    sinDato: '—',
  },
  /* ───────────── Painel de desempenho, visualizador de registros e MCP (Task 13) ───────────── */
  unidades: {
    bytes: ['B', 'KB', 'MB', 'GB', 'TB'],
    porSegundo: '/s',
    porcentaje: '%',
    segundos: 's',
    minutos: 'min',
    horas: 'h',
    dias: 'd',
    /** Worker N de um serviço (p. ex. PHP 8.4 #2). */
    trabajador: (n: string) => `#${n}`,
  },
  panel: {
    actividadDisco: {
      titulo: 'Disco',
      unidad: 'Unidade do disco',
      activo: 'Ativo',
      ayudaActivo: 'Tempo ativo: parte do tempo em que a unidade esteve a ler ou a escrever.',
      lectura: 'Leitura',
      escritura: 'Escrita',
      tipo: 'Tipo',
      tipoAyuda:
        'Tipo de unidade e como se conecta. O Windows não informa o formato (M.2 ou 2,5"); um SSD NVMe quase sempre é M.2.',
      noDisponible: 'A atividade do disco não está disponível neste sistema.',
      graficaActivo: (unidad: string, valor: string) =>
        `Gráfico do tempo ativo do disco ${unidad} nos últimos 5 minutos; agora ${valor}`,
      graficaTransferencia: (unidad: string, lectura: string, escritura: string) =>
        `Gráfico de leitura e escrita do disco ${unidad} nos últimos 5 minutos; leitura ${lectura}, escrita ${escritura}`,
    },
    titulo: 'Desempenho',
    ventana: 'Últimos 5 minutos',
    pausado: 'Em pausa enquanto a janela está oculta',
    esperando: 'Aguardando a primeira amostra…',
    errorMuestreo: (detalle: string) =>
      `Não foi possível pedir a amostragem de desempenho: ${detalle}`,
    cpu: 'CPU',
    ram: 'Memória',
    disco: 'Disco de dados',
    red: 'Rede',
    deTotal: (usado: string, total: string) => `${usado} de ${total}`,
    libre: (libre: string) => `${libre} livres`,
    ipLocal: 'IP local',
    ipLocalAyuda: (nombre: string) =>
      `Endereço deste computador na sua rede local, pela conexão “${nombre}”.`,
    bajada: 'Download',
    subida: 'Upload',
    noDisponible: 'não disponível',
    velocidad: 'Velocidade',
    velocidadAyuda: 'Velocidade atual do processador, como no Gerenciador de Tarefas.',
    nucleosHilos: 'Núcleos · threads',
    encendido: 'Ligado há',
    encendidoAyuda: 'Tempo desde que o computador foi ligado ou reiniciado.',
    enUso: 'Em uso',
    disponible: 'Disponível',
    disponibleAyuda: 'Memória que os programas podem usar agora.',
    total: 'Total',
    graficaCpu: (valor: string) => `Gráfico de CPU dos últimos 5 minutos; agora ${valor}`,
    graficaRam: (valor: string) => `Gráfico de memória dos últimos 5 minutos; agora ${valor}`,
    graficaRed: (bajada: string, subida: string) =>
      `Gráfico de rede dos últimos 5 minutos; download ${bajada}, upload ${subida}`,
    insignias: { memoriaAlta: 'Memória alta' },
    discos: {
      salud: 'Saúde do disco',
      titulo: 'Espaço em disco',
      leyendo: 'Lendo os discos…',
      sistema: 'Sistema',
      datos: 'Dados do WolfCore',
      ambos: 'Sistema e dados do WolfCore',
      libre: (unidad: string, libre: string, pct: number) => `${unidad} ${libre} livres (${pct} %)`,
      poco: 'Pouco espaço livre',
      casiLleno: 'Quase sem espaço',
      liberar: 'Liberar espaço',
      versiones: 'Limpar versões sem uso',
      temporales: 'Limpar temporários e caches do WolfCore',
      ocupaMas: 'Ver o que ocupa mais',
    },
    alertas: {
      externo: (servicio: string, programa: string) =>
        `O ${servicio} já está aberto fora do WolfCore Dev (${programa}). Você pode usá-lo como está ou fechá-lo para que o WolfCore Dev o gerencie.`,
      titulo: 'Alertas',
      conflicto: (servicio: string, puerto: number, programa: string, pid: number) =>
        `A porta ${puerto} de ${servicio} está sendo usada por outro programa: ${programa} (PID ${pid}).`,
      ramAlta: (porcentaje: number) =>
        `A memória do computador está em ${porcentaje} %. Desligue o que não estiver usando para que tudo responda melhor.`,
      huerfanoSinOrigen: (pid: number, puertos: number[]) =>
        `Há um php-cgi (PID ${pid}) escutando em ${puertos.join(', ')} que não é desta sessão; não foi possível saber de qual programa ele é.`,
      huerfanoAnterior: (nombre: string, pid: number, puertos: number[]) =>
        `${nombre} (PID ${pid}) é de uma sessão anterior do WolfCore Dev e continua escutando em ${puertos.join(', ')}.`,
      huerfanoAdmin: (nombre: string, pid: number, puertos: number[]) =>
        `Processo de uma sessão anterior do WolfCore Dev, aberto com permissões de administrador: ${nombre} (PID ${pid}) escuta em ${puertos.join(', ')}.`,
      huerfanoOtraCuenta: (nombre: string, pid: number, puertos: number[]) =>
        `Processo de uma sessão anterior do WolfCore Dev, aberto com outra conta do Windows: ${nombre} (PID ${pid}) escuta em ${puertos.join(', ')}.`,
      huerfanoAjeno: (nombre: string, pid: number, puertos: number[]) =>
        `${nombre} (PID ${pid}) é de outro programa e escuta em ${puertos.join(', ')}.`,
      ocupado: (servicio: string, puerto: number) =>
        `A porta ${puerto} de ${servicio} está ocupada.`,
      denegadoTitulo: 'Acesso negado',
      denegadoTexto: (nombre: string, pid: number) =>
        `O WolfCore Dev não consegue encerrar ${nombre} (PID ${pid}) com as permissões normais: ele foi aberto com permissões de administrador ou com outra conta do Windows.`,
      denegadoAdmin:
        'É um servidor do WolfCore Dev, então você pode encerrá-lo com permissões de administrador: o Windows pedirá confirmação e só esse processo será fechado, depois de verificar novamente que é o mesmo.',
      denegadoAlternativas:
        'Você também pode reiniciar o computador, ou abrir o Gerenciador de Tarefas como administrador, ir em Detalhes e encerrar esse PID.',
      finalizarAdmin: 'Encerrar com permissões de administrador',
      finalizadoAdmin: (nombre: string) => `${nombre} encerrado com permissões de administrador`,
      grupo: (n: number) => `Problemas detectados (${n})`,
      verTodos: (n: number) => `Ver todos os ${n}`,
      verMenos: 'Ver menos',
      masAcciones: 'Mais ações',
      finalizar: 'Encerrar processo',
      finalizarTitulo: 'Encerrar este processo?',
      finalizarTexto: (nombre: string, pid: number) =>
        `${nombre} (PID ${pid}) será fechado sem salvar o que estiver aberto. Use somente se você souber que esse programa não é necessário.`,
      finalizado: (nombre: string) => `${nombre} encerrado`,
      verPuertos: 'Ver portas',
      errorPuertos: 'Não foi possível verificar quais programas usam as portas.',
    },
    procesos: {
      titulo: 'Serviços e processos',
      vacio: 'Não há serviços nem processos de projeto em andamento.',
      nombre: 'Nome',
      cpu: 'CPU',
      ram: 'RAM',
      pid: 'PID',
      puerto: 'Porta',
      encendido: 'Ligado',
      acciones: 'Ações',
      resto: 'Demais serviços',
      detener: 'Parar',
      registros: 'Ver registros',
      servicio: 'Serviço',
      proyecto: 'Projeto',
      procesoDe: (proyecto: string, proceso: string) => `${proyecto}: ${proceso}`,
    },
  },
  registros: {
    titulo: 'Registros',
    descripcion:
      'Acompanhe ao vivo os registros do Nginx, do PHP, dos serviços, dos sites, dos processos de projeto e dos túneis.',
    fuente: 'Fonte',
    elegirFuente: 'Escolha um registro',
    sinFuentes:
      'Ainda não há registros. Eles aparecem quando um serviço, site ou processo grava o primeiro.',
    buscar: 'Filtrar por texto',
    niveles: { error: 'Erros', warning: 'Avisos', info: 'Informações' } as Record<string, string>,
    pausar: 'Pausar',
    reanudar: 'Retomar',
    pausadoNuevas: (n: number) =>
      n === 1 ? '1 linha nova em pausa' : `${n} linhas novas em pausa`,
    copiar: 'Copiar o que está visível',
    copiadas: (n: number) => (n === 1 ? '1 linha copiada' : `${n} linhas copiadas`),
    limpiar: 'Limpar',
    abrirCarpeta: 'Abrir pasta',
    alFinal: 'Seguir o final',
    mostrarMas: 'Mostrar mais',
    ocultas: (n: number) =>
      n === 1 ? '1 linha anterior não exibida' : `${n} linhas anteriores não exibidas`,
    vacio: 'Ainda sem linhas. As novas aparecem aqui assim que são gravadas.',
    sinCoincidencias: 'Nenhuma linha corresponde ao filtro.',
    cuenta: (visibles: number, total: number) =>
      visibles === total ? `${total} linhas` : `${visibles} de ${total} linhas`,
    descartadas: (n: number) => `(são guardadas as últimas 5000; ${n} mais antigas descartadas)`,
    grupos: {
      nginx: 'Nginx',
      php: 'PHP',
      servicio: 'Serviços',
      sitio: 'Sites',
      laravel: 'Laravel',
      proyecto: 'Processos de projeto',
      tunel: 'Túneis',
      ci3: 'CodeIgniter 3',
    },
    fuentes: {
      nginxAcceso: 'Nginx (acesso)',
      nginxError: 'Nginx (erros)',
      php: (version: string) => `PHP ${version}`,
      servicio: (nombre: string) => nombre,
      sitioAcceso: (dominio: string) => `${dominio} (acesso)`,
      sitioError: (dominio: string) => `${dominio} (erros)`,
      tunel: (sitio: string) => `Túnel de ${sitio}`,
      tunelSalida: (sitio: string) => `Túnel de ${sitio} (saída)`,
      laravel: (sitio: string) => `${sitio}: laravel.log`,
      ci3: (sitio: string) => `${sitio}: CodeIgniter`,
      proceso: (sitio: string, proceso: string) => `${sitio}: ${proceso}`,
    },
  },
  cli: {
    avisoTerminalNueva:
      'Abra um terminal novo para ver a mudança: os terminais já abertos não a veem.',
    enPathSinCliente: 'No PATH, mas falta o comando',
    reparar: 'Reparar',
    repararTitulo: 'Reparar o comando wolf?',
    repararTexto:
      'O wolf está no PATH, mas seus arquivos estão incompletos. Serão copiados de novo para a pasta de dados e o servidor local será ligado, como ao adicioná-lo.',
    titulo: 'Terminal: comando wolf',
    descripcion:
      'Gerencie o WolfCore Dev pelo PowerShell, cmd ou Git Bash: wolf status, wolf use php@8.4, wolf share, wolf logs. Só funciona com o app aberto.',
    activo: 'Disponível no PATH',
    enPathSinServidor: 'No PATH, servidor desligado',
    inactivo: 'Não está no PATH',
    agregarBoton: 'Adicionar wolf ao PATH',
    quitarBoton: 'Remover wolf do PATH',
    agregarTitulo: 'Adicionar o wolf ao PATH do usuário?',
    agregarTexto:
      'O comando wolf será copiado para a pasta de dados do WolfCore Dev, essa pasta será adicionada ao PATH do seu usuário (uma cópia do PATH original é guardada) e um servidor local será ligado em 127.0.0.1, que só atende o wolf com uma chave que muda a cada início. Publicar um site na internet ou mudar o PHP de todos os terminais é sempre confirmado também na janela do app. Você pode removê-lo quando quiser.',
    agregar: 'Adicionar',
    quitarTitulo: 'Remover o wolf do PATH?',
    quitarTexto:
      'A pasta do wolf será removida do PATH do seu usuário, o servidor local será desligado e o comando copiado será apagado. Os terminais abertos não mudam.',
    quitar: 'Remover',
    listoTitulo: 'Comando wolf atualizado',
    ayuda: 'Abra um terminal novo depois de adicioná-lo. O servidor só escuta em 127.0.0.1.',
    aislado: 'Com uma pasta de dados de teste (WOLFCORE_DATOS) o PATH não é alterado.',
    errorCargar: (detalle: string) => `Não foi possível ler o estado do wolf: ${detalle}`,
  },
  mcp: {
    titulo: 'Servidor MCP',
    descripcion:
      'Permite que o Claude Code e outros assistentes controlem os seus sites, serviços e bancos a partir deste computador. Escuta somente em 127.0.0.1 e exige um token.',
    estado: 'Estado',
    activo: 'Ativo',
    inactivo: 'Parado',
    activar: 'Ativar',
    detener: 'Parar',
    activado: 'Servidor MCP ativo',
    detenido: 'Servidor MCP parado',
    direccion: 'Endereço',
    puerto: 'Porta',
    puertoAyuda: 'Entre 1024 e 65535. Se estiver ativo, é reiniciado na nova porta.',
    puertoRango: 'Use um número entre 1024 e 65535',
    puertoGuardado: (p: number) => `O servidor MCP usará a porta ${p}`,
    copiarConfig: 'Copiar configuração para o Claude Code',
    copiarConfigAyuda:
      'Copia para a área de transferência a configuração com o token. Cole-a no Claude Code; o token não é exibido aqui.',
    configCopiada: 'Configuração copiada para a área de transferência',
    regenerar: 'Gerar novo token',
    regenerarTitulo: 'Gerar um novo token do servidor MCP?',
    regenerarTexto:
      'O token atual deixa de valer na hora: os assistentes conectados terão de usar a nova configuração.',
    regenerado: 'Novo token gerado. Copie a configuração de novo.',
    errorCargar: (detalle: string) => `Não foi possível ler o estado do servidor MCP: ${detalle}`,
    confirmacion: {
      titulo: 'Um assistente pede confirmação',
      herramienta: 'Ferramenta',
      pendientes: (actual: number, total: number) => `${actual} de ${total}`,
      aprobar: 'Aprovar',
      rechazar: 'Recusar',
      aprobada: 'Ação aprovada',
      rechazada: 'Ação recusada',
      vencida: 'A solicitação já não estava pendente.',
      descartadas: (n: number) =>
        n === 1
          ? 'e mais 1 que não coube (vai expirar sozinha)'
          : `e mais ${n} que não couberam (vão expirar sozinhas)`,
      falloRespuesta: (detalle: string) =>
        `Não foi possível enviar a resposta; a solicitação continua pendente. ${detalle}`,
      si: 'Sim',
      no: 'Não',
      campos: {
        motor: 'Mecanismo',
        base: 'Banco de dados',
        archivo: 'Arquivo',
        sobrescribir: 'Sobrescrever',
        pid: 'PID',
        nombre: 'Processo',
        proyecto: 'Projeto',
        pasos: 'Etapas',
        cantidad: 'Dumps',
      } as Record<string, string>,
    },
  },
  captura: {
    copiarTexto: 'Copiar o texto da captura (imagem para texto, neste computador)',
    textoCopiado: (n: number) => `Texto copiado (${n} caracteres)`,
    textoSinMotor: 'A leitura de imagens não está disponível.',
    textoSinIdioma:
      'Instale um idioma em Ferramentas › Imagem para texto para poder ler o texto da captura.',
    textoVacio: 'Nenhum texto foi encontrado na captura.',
    errorTexto: 'Não foi possível ler o texto da captura.',
    grabacion: {
      errores: {
        permiso:
          'O sistema não permitiu gravar. Conceda a permissão de gravação de tela (ou de microfone) e tente novamente.',
        sin_fuente:
          'A tela ou a janela escolhida não existe mais. Atualize a lista e escolha outra.',
        codec: 'Este computador não consegue codificar vídeo WebM.',
        escritura: 'Não foi possível gravar a gravação no disco. Verifique o espaço livre.',
        otro: 'A gravação parou por causa de um erro. O que foi gravado até ali foi mantido, se possível.',
      },
      calidades: {
        baja: 'Baixa',
        media: 'Média',
        alta: 'Alta',
      },
      ayuda:
        'Grave a tela inteira, uma janela ou uma área em um vídeo WebM ou MP4. Tudo acontece neste computador: nada é enviado a nenhum serviço. Nada é gravado sem a sua confirmação.',
      noDisponible: 'Este computador não permite gravar a tela agora.',
      queGrabar: 'O que gravar',
      pantalla: 'Tela inteira',
      ventana: 'Uma janela',
      area: 'Uma área',
      actualizarLista: 'Atualizar a lista',
      sinPantallas: 'Nenhuma tela foi encontrada.',
      sinVentanas: 'Não há janelas abertas para gravar.',
      elegirArea: 'Escolher a área…',
      otraArea: 'Escolher outra área…',
      areaAyuda: 'Arraste sobre a tela para marcar o retângulo que será gravado.',
      areaElegida: (ancho: number, alto: number) => `Área escolhida: ${ancho}×${alto} px`,
      opciones: 'Opções',
      audioSistema: 'Áudio do sistema',
      audioSoloWindows: 'O áudio do sistema só pode ser gravado no Windows.',
      microfono: 'Microfone',
      microfonoDispositivo: 'Dispositivo de microfone',
      microfonoPredeterminado: 'Padrão do sistema',
      buscarMicrofonos: 'Procurar microfones',
      microfonoAyuda:
        'Procurar microfones usa o microfone por um instante para ler os nomes; nada é gravado.',
      fps: 'Quadros por segundo',
      calidad: 'Qualidade',
      cuentaAtras: 'Contagem regressiva de 3 segundos',
      excluirWolf: 'Ocultar o WolfCore da gravação',
      excluirAyuda:
        'As janelas do WolfCore (e o indicador flutuante) não aparecerão no vídeo. Você continua vendo-as.',
      atajoDetener: 'Atalho para parar',
      pulseAtajo: 'Pressione as teclas…',
      cambiar: 'Alterar',
      atajoAyuda: 'O atalho só fica registrado durante a gravação; ao terminar, é liberado.',
      topeDuracion: 'Duração máxima',
      minutos: 'min',
      topeTamano: 'Tamanho máximo',
      privacidad:
        'Tudo o que aparecer na tela escolhida será gravado, incluindo senhas, mensagens e notificações. Feche o que não quiser mostrar antes de começar.',
      iniciar: 'Iniciar gravação…',
      formatoNota:
        'É salvo em WebM (VP9 ou VP8 com áudio Opus). Converter para MP4 exige o ffmpeg, que ainda não está no catálogo do WolfCore Dev; por isso nada é convertido nem baixado.',
      alternativaTitulo: 'Alternativa: o gravador do seu sistema',
      confirmarTitulo: 'Começar a gravar?',
      confirmarTexto: 'Revise o que será gravado. Só começa se você pressionar «Começar a gravar».',
      si: 'Sim',
      no: 'Não',
      confirmarDetener: 'Como parar',
      confirmarDetenerValor: (atajo: string) => `Botão Parar do indicador ou ${atajo}`,
      confirmarLimite: 'Para sozinha ao chegar a',
      confirmarLimiteValor: (minutos: number, mb: number) => `${minutos} min ou ${mb} MB`,
      empezar: 'Começar a gravar',
      cancelar: 'Cancelar',
      enCursoTitulo: 'Gravação em andamento',
      grabando: 'Gravando',
      enPausa: 'Em pausa',
      guardando: 'Salvando…',
      preparando: 'Preparando…',
      pausar: 'Pausar',
      reanudar: 'Retomar',
      detener: 'Parar',
      cercaDuracion: 'Está perto do limite de duração: vai parar sozinha.',
      cercaTamano: 'Está perto do limite de tamanho: vai parar sozinha.',
      atajoEnCurso: (atajo: string) => `Atalho para parar: ${atajo}`,
      atajoOcupado: 'Outro programa usa o atalho; use o botão Parar.',
      terminadaTitulo: 'Gravação concluída',
      recuperadaTitulo: 'Gravação recuperada da sessão anterior',
      guardadaEn: 'Salva em',
      sinGuardar: 'Ainda não está salva: está em uma pasta temporária.',
      verVista: 'Ver a visualização',
      guardar: 'Salvar como…',
      descartar: 'Descartar',
      nueva: 'Nova gravação',
    },
    guiaArea: 'Arraste para escolher a área que será gravada. Esc cancela.',
    guiaTexto: 'Arraste para escolher a área cujo texto quer ler. Esc cancela.',
    errorArea: 'Essa área é muito pequena. Escolha outra.',
    realce: {
      titulo: 'Realce do texto',
      ninguno: 'Nenhum',
      contorno: 'Contorno',
      sombra: 'Sombra',
    },
    barra: 'Ferramentas de desenho',
    herramientas: {
      recuadro: 'Retângulo',
      flecha: 'Seta',
      linea: 'Linha',
      resaltador: 'Marca-texto',
      texto: 'Texto',
      pixelar: 'Pixelar',
      pixelarAyuda: 'Pixelar (não é seguro para dados sensíveis: use Ocultar)',
      ocultar: 'Ocultar',
      ocultarAyuda: 'Ocultar com um preenchimento sólido (recomendado para dados sensíveis)',
    },
    deshacer: 'Desfazer',
    rehacer: 'Refazer',
    copiar: 'Copiar',
    copiarAyuda:
      'Copiar para a área de transferência. A área de transferência do Windows pode guardá-la no histórico ou sincronizá-la com outros dispositivos.',
    guardar: 'Salvar…',
    alConversor: 'Enviar ao conversor de imagens',
    cerrar: 'Cancelar (Esc)',
    nuevaSeleccion: 'Nova seleção',
    color: 'Cor',
    grosor: 'Espessura',
    formato: 'Formato',
    cargando: 'Preparando a captura…',
    guiaRegion: 'Arraste para escolher a área. Esc cancela.',
    guiaVentana: 'Escolha a janela que quer capturar. Esc cancela.',
    sinVentanas: 'Não há janelas que possam ser capturadas.',
    textoPlaceholder: 'Digite e pressione Enter',
    copiada: 'Copiada para a área de transferência',
    guardada: (archivo: string) => `Salva em ${archivo}`,
    errorCargar: 'Não foi possível abrir a captura.',
    errorCopiar: 'Não foi possível copiar a imagem.',
    errorGuardar: 'Não foi possível salvar a imagem.',
    errorConversor: 'Não foi possível enviar a imagem ao conversor.',
    errorVentana: 'Não foi possível capturar essa janela.',
    dimensiones: (ancho: number, alto: number) => `${ancho}×${alto} px`,
    panel: {
      cuentaPantalla: (segundos: number): string =>
        `TODO o ecrã será capturado em ${segundos} s, com tudo o que estiver visível nesse momento (também outros programas).`,
      pestanas: 'Captura ou gravação',
      pestanaCaptura: 'Captura',
      pestanaGrabacion: 'Gravação',
      ayuda:
        'Tudo acontece neste computador: a captura não é enviada a nenhum serviço e não é salva no disco até que você a salve. As janelas do WolfCore Dev se escondem por um instante para não aparecerem na imagem.',
      region: 'Região',
      regionAyuda: 'Arraste sobre a tela para escolher a área.',
      ventana: 'Janela',
      ventanaAyuda: 'Escolha uma das janelas abertas.',
      pantalla: 'Tela inteira',
      pantallaAyuda: 'A tela onde está o cursor.',
      atajoActivo: (atajo: string) => `Atalho global ativo: ${atajo} (região).`,
      atajoInactivo: 'Não há atalho global. Ative-o em Ajustes.',
      noDisponible: 'A captura de tela não está disponível neste computador.',
      permisoDenegado:
        'Falta a permissão de gravação de tela. Ative-a para o WolfCore Dev nos ajustes do sistema.',
      ocupada: 'Já há uma captura em andamento.',
    },
    ajustes: {
      titulo: 'Captura de tela',
      descripcion:
        'Região, janela ou tela inteira com um editor rápido. É 100 % local: nada é enviado nem salvo até que você decida.',
      activar: 'Atalho global',
      activarAyuda:
        'Desativado por padrão. Ao ativá-lo, ele só é registrado se nenhum outro programa o usar, e é liberado ao fechar o WolfCore Dev.',
      atajo: 'Combinação',
      grabar: 'Alterar',
      grabando: 'Pressione a combinação…',
      grabandoAyuda:
        'Use Ctrl ou Super com outro modificador (por exemplo Ctrl+Alt+Shift) e uma letra, um número ou uma tecla F. Evite atalhos comuns como Ctrl+C.',
      formato: 'Formato ao salvar',
      activado: (atajo: string) => `Atalho ${atajo} ativado.`,
      desactivado: 'Atalho desativado.',
      ocupado: (atajo: string) =>
        `O atalho ${atajo} já é usado por outro programa e nada foi alterado. Tente outra combinação.`,
      ocupadoInicio:
        'O atalho salvo já é usado por outro programa e não foi registrado. Escolha outra combinação.',
      sinPermiso:
        'No macOS é necessária a permissão de gravação de tela; ela será pedida na primeira captura.',
      formatoGuardado: 'Formato salvo.',
    },
  },

  herramientas: {
    analizadorUrl: {
      copiarConClave: 'Copiar (inclui a senha)',
      copiarSinClave: 'Copiar sem a senha',
      avisoSinTls:
        'Usa um esquema sem criptografia (http, ws ou ftp): o que trafegar pela rede pode ser lido e alterado.',
      avisoCredenciales:
        'A URL traz usuário ou senha. Não a compartilhe nem a deixe em locais visíveis: quem a vir pode usá-los.',
      avisoHomografo:
        'O nome mistura alfabetos ou usa letras que imitam as latinas ({etiquetas}): pode ser um homógrafo que imita outro site.',
      avisoRastreo: 'Parece um link de rastreamento: {claves}.',
      avisoEsquema: 'Não tinha esquema: assumiu-se https://.',
      quitarRastreo: 'Remover rastreamento',
      resultado: 'URL resultante',
      componente: 'Codificar ou decodificar um componente',
      componenteAyuda:
        'Útil para o valor de um parâmetro ou um segmento do caminho (codificação por cento: espaço = %20).',
      codificar: 'Codificar',
      decodificar: 'Decodificar',
      decodificarMal: 'Não é uma sequência % válida: não é possível decodificar.',
      ayuda:
        'Cole uma URL para vê-la por partes, editar os parâmetros e detectar rastreamento ou links suspeitos. Tudo é feito neste computador: nenhuma requisição de rede é enviada.',
      entrada: 'URL a analisar',
      limpiar: 'Limpar',
      invalida: 'Isso não parece uma URL válida.',
      larga: 'A URL é longa demais (máximo de {maximo} caracteres).',
      esquema: 'Esquema',
      usuario: 'Usuário',
      clave: 'Senha',
      host: 'Servidor (host)',
      hostUnicode: 'Em Unicode',
      puerto: 'Porta',
      puertoDefecto: '{puerto} (o padrão do esquema)',
      ninguno: '(nenhum)',
      ruta: 'Caminho',
      segmentos: 'Segmentos (decodificados)',
      fragmento: 'Fragmento',
      parametros: 'Parâmetros da consulta',
      colClave: 'Chave',
      colValor: 'Valor',
      anadir: 'Adicionar parâmetro',
      quitar: 'Remover o parâmetro {clave}',
    },
    areaJuego: {
      abrirArchivo: 'Abrir arquivo…',
      guardarArchivo: 'Salvar como…',
      guardado: 'Guardado em {archivo}.',
      salida: 'Saída padrão',
      salidaError: 'Saída de erro',
      sinSalida: '(vazia)',
      truncada: 'Recortada a {tope}: há mais saída do que a mostrada.',
      codigoSalida: 'Código de saída',
      tiempo: 'Tempo',
      finPlazo: 'Interrompido ao passar o prazo de {segundos} s.',
      finDetenido: 'Foi interrompido antes de terminar.',
      senal: 'Terminou pelo sinal {senal}.',
      vacio: 'Escreva algum código para executar.',
      editorAria: 'Código do fragmento',
      ayuda:
        'Escreva um fragmento, escolha a linguagem e clique em Executar. Serve para praticar e testar o que sabe, sem criar um projeto.',
      aviso:
        'O código é executado no SEU computador, com as suas permissões: pode ler, alterar ou apagar os seus arquivos e usar a rede. Não é um ambiente isolado (não é um sandbox). Execute apenas código que entenda.',
      nota: 'Cada execução usa uma pasta temporária própria, apagada ao terminar, um ambiente mínimo (sem variáveis nem chaves do WolfCore Dev) e roda um só fragmento de cada vez.',
      lenguaje: 'Linguagem',
      version: 'Versão',
      predeterminada: '{version} (padrão)',
      sinRuntime: 'Nenhuma versão de {lenguaje} está instalada.',
      irVersiones: 'Ir para Versões',
      ejecutar: 'Executar',
      ejecutando: 'Executando…',
      detener: 'Parar',
      atajo: 'Ctrl+Enter para executar',
      plazo: 'Prazo (segundos)',
      entrada: 'Entrada padrão (opcional)',
      entradaAyuda: 'Texto que o programa recebe pela entrada padrão.',
      ejemplo: 'Exemplo',
      ejemploHola: 'Olá, mundo',
      ejemploBucle: 'Laço',
      ejemploFuncion: 'Função',
      modos: 'Modo da área de testes',
      modoEditor: 'Editor',
      modoRetos: 'Desafios',
      retos: {
        titulo: 'Desafios de aprendizagem',
        intro:
          'Perguntas curtas para praticar: escolha a resposta e leia a explicação. Nada é executado e a internet não é usada.',
        lenguaje: 'Linguagem',
        nivel: 'Nível',
        niveles: {
          todos: 'Todos',
          facil: 'Fácil',
          medio: 'Médio',
          dificil: 'Difícil',
        },
        tipos: {
          imprime: 'O que imprime?',
          completa: 'Complete a lacuna (___)',
          error: 'Em que linha está o erro?',
          orden: 'Escolha o comando certo',
        },
        puntos: 'Pontos',
        racha: 'Sequência',
        aciertos: 'Acertos',
        record: 'Recorde',
        recordValor: (puntos, racha) => `${puntos} pts · sequência ${racha}`,
        progreso: (n, total) => `Desafio ${n} de ${total}`,
        tabla: (nombre) => `Tabela ${nombre}`,
        debeImprimir: 'Deve imprimir:',
        linea: (numero) => `Linha ${numero}`,
        sinFilas: '(nenhuma linha)',
        correcto: (puntos) => `Correto! +${puntos} pontos`,
        incorrecto: (respuesta) => `Não é essa. A resposta certa é: ${respuesta}`,
        siguiente: 'Próximo desafio',
        terminado: (n, total, puntos) =>
          `Rodada terminada: ${n} de ${total} acertos e ${puntos} pontos.`,
        otraVez: 'Jogar de novo',
        nota: 'O recorde fica só neste computador. As explicações estão em espanhol e em inglês.',
      },
    },
    vozATexto: {
      ayuda:
        'Transcreva um áudio ou a sua própria voz com o whisper.cpp. Tudo acontece neste computador: o áudio e o texto não saem daqui.',
      avisoTiempo:
        'Sem uma placa de vídeo compatível, a transcrição usa o processador e pode levar várias vezes a duração do áudio, principalmente com o modelo pequeno. O modelo mínimo é bem mais rápido, mas erra mais.',
      fuente: 'Áudio a transcrever',
      zona: 'Solte ou escolha um arquivo de áudio',
      formatos:
        'Formatos aceitos: {formatos}. M4A, AAC e vídeo precisariam ser convertidos antes: esta versão não inclui um conversor de áudio.',
      elegir: 'Escolher áudio…',
      cambiar: 'Alterar…',
      indicador: '● GRAVANDO: o microfone está ligado',
      grabacionLista: 'Gravação pronta ({t}). Toque em «Transcrever».',
      sinMicrofono:
        'Não foi possível usar o microfone. Verifique se o Windows permite o acesso em Configurações › Privacidade › Microfone e se há um conectado.',
      muyCorta: 'A gravação é curta demais: mantenha o botão pressionado enquanto fala.',
      modelo: 'Modelo',
      idioma: 'Idioma do áudio',
      automatico: 'Detectar automaticamente',
      sinMotor: 'Para transcrever, instale primeiro o programa e pelo menos um modelo.',
      transcribir: 'Transcrever',
      transcribiendo: 'Transcrevendo…',
      resultado: 'Texto transcrito (pode corrigi-lo)',
      vacio: 'Nenhuma voz foi detectada no áudio.',
      info: 'Levou {segundos} s',
      detectado: 'Idioma detectado: {idioma}',
      copiar: 'Copiar',
      copiado: 'Texto copiado.',
      guardarTxt: 'Salvar como .txt…',
      guardarSrt: 'Salvar legendas .srt…',
      guardado: 'Salvo em {ruta}.',
      motorTitulo: 'Programa whisper.cpp',
      motorBloqueado:
        'Este programa não tem um hash oficial que possa ser verificado, por isso não é instalado.',
      modelosTitulo: 'Modelos: instale pelo menos um',
      modelosAyuda:
        'O modelo mínimo é o mais rápido e o que mais erra; o pequeno é mais preciso, mas pesa mais e demora mais. Cada modelo só é baixado se você pedir.',
      primeroPrograma: 'Instale primeiro o programa whisper.cpp para poder usar os modelos.',
      descripciones: {
        tiny: 'Mínimo: o mais rápido, para notas curtas e computadores modestos.',
        base: 'Base: equilíbrio entre velocidade e precisão para o dia a dia.',
        small: 'Pequeno: mais preciso, para ditados longos e vários idiomas.',
        'medium-q5_0': 'Médio: muito preciso com menos memória (comprimido).',
        'large-v3-turbo-q5_0':
          'Turbo comprimido: quase a precisão de um modelo grande; para computadores com 16 GB de RAM ou mais.',
        'large-v3-turbo': 'Turbo completo: a máxima precisão; pesado e exige mais memória.',
      },
      niveles: {
        rapido: 'Rápido',
        equilibrado: 'Equilibrado',
        preciso: 'Preciso',
        muyPreciso: 'Muito preciso',
      },
      recomendado: 'Recomendado para este computador',
      ram: 'RAM ≈ {ram}',
      modelos: {
        'medium-q5_0': 'Medium (q5_0)',
        'large-v3-turbo-q5_0': 'Large-v3 Turbo (q5_0)',
        'large-v3-turbo': 'Large-v3 Turbo',
        tiny: 'Mínimo (tiny)',
        base: 'Base',
        small: 'Pequeno (small)',
      },
      empezarGrabar: 'Clicar para gravar',
      detenerGrabar: 'Parar',
      tope: 'máximo de {m} min; Esc também para',
      privacidad:
        'O microfone só é usado desde que clica em «Clicar para gravar» até clicar em «Parar» (ou Esc). A gravação fica na memória da janela: não é salva nem sai do computador.',
    },
    textoAVoz: {
      ayuda:
        'Converta texto em voz com vozes neurais (Kokoro e Piper, executadas pelo sherpa-onnx). Tudo acontece neste computador: o texto não sai daqui.',
      voz: 'Voz',
      sinVoz: 'Instale uma voz, abaixo, para começar.',
      texto: 'Texto',
      placeholder: 'Escreva ou cole o texto que quer ouvir…',
      contador: '{n} de {max} caracteres',
      velocidad: 'Velocidade: {v}×',
      escuchar: 'Ouvir',
      generando: 'Gerando…',
      detener: 'Parar',
      guardarWav: 'Salvar como .wav…',
      guardado: 'Salvo em {ruta}.',
      duracion: 'Áudio de {segundos} s',
      noSuena: 'Não foi possível reproduzir o áudio nesta janela.',
      motorTitulo: 'Programa de voz (sherpa-onnx)',
      vocesTitulo: 'Vozes: instale pelo menos uma',
      vocesAyuda:
        'O Kokoro soa mais natural; as vozes do Piper são mais leves. Cada voz só é baixada se você pedir.',
      calidad: 'Qualidade {q}',
      probar: 'Testar voz',
      primeroPrograma: 'Instale primeiro o programa de voz (sherpa-onnx) para poder usar as vozes.',
      calidades: {
        x_low: 'muito baixa',
        low: 'baixa',
        medium: 'média',
        high: 'alta',
      },
    },
    imagenATexto: {
      capturar: 'Capturar uma área da tela',
      capturaPermiso: 'Falta a permissão para capturar a tela.',
      capturaOcupada: 'Já há uma captura aberta.',
      capturaNoDisponible: 'Não foi possível abrir a captura de tela.',
      modo: 'O que há na imagem',
      modos: {
        texto: 'Texto',
        codigo: 'Código ou serial',
        tabla: 'Tabela ou colunas',
        linea: 'Uma linha',
      },
      modosAyuda: {
        texto: 'Parágrafos, documentos e capturas de tela.',
        codigo:
          'Chaves de produto, números de série e códigos: sem dicionário e só com os caracteres permitidos.',
        tabla: 'Mantém as colunas alinhadas com espaços.',
        linea: 'Uma única linha de texto, como um título ou um campo.',
      },
      listaBlanca: 'Caracteres permitidos',
      listaBlancaAyuda:
        'Intervalos como A-Z ou 0-9 e caracteres soltos; um hífen no final é um hífen.',
      patron: 'O que se espera',
      patrones: {
        alfanumerico: 'Letras e números',
        digitos: 'Só números',
        letras: 'Só letras',
      },
      corregir: 'Corrigir confusões típicas (0/O, 1/I/l, 5/S, 8/B)',
      corregido: 'confusões típicas corrigidas',
      preprocesar: 'Melhorar a imagem antes de ler',
      preprocesarAyuda:
        'Amplia o texto pequeno, endireita a imagem, remove o ruído e converte o texto claro sobre fundo escuro.',
      verProcesada: 'Ver imagem processada',
      ocultarProcesada: 'Ocultar imagem processada',
      preparando: 'Preparando a imagem…',
      procesado: {
        escala: 'ampliada ×{n}',
        sinEscala: 'tamanho original',
        invertida: 'cores invertidas',
        girada: 'endireitada {grados}°',
        sinRuido: 'sem ruído',
        noDisponible: 'Esta imagem não pode ser melhorada (é grande demais): será lida como está.',
      },
      codigos: 'Ler também códigos QR e de barras',
      copiarAuto: 'Copiar o texto para a área de transferência ao terminar',
      copiadoAuto: 'Texto lido e copiado para a área de transferência.',
      dudosas: 'Destacar as palavras duvidosas ({n})',
      resaltar: 'Texto com as palavras duvidosas destacadas',
      confianzaPalabra: 'Confiança: {confianza} %',
      codigosTitulo: 'Códigos lidos',
      enlacesTitulo: 'Links e contatos encontrados',
      tipos: {
        url: 'Link',
        correo: 'E-mail',
        telefono: 'Telefone',
      },
      abrir: 'Abrir',
      historial: 'Últimas leituras',
      historialAyuda:
        'Só na memória desta sessão: nada é salvo em disco e é apagado ao fechar o app.',
      borrarHistorial: 'Apagar histórico',
      restaurar: 'Ver e copiar',
      atajo: 'Atalho global «capturar e ler»',
      atajoAyuda:
        'Com {atajo} você escolhe uma área da tela a partir de qualquer programa e o texto é lido aqui. Só é registrado se você o ativar.',
      atajoOcupado: 'Outro programa já usa {atajo}: não foi ativado.',
      atajoActivado: 'Atalho ativado.',
      atajoDesactivado: 'Atalho desativado.',
      ayuda:
        'Leia o texto de uma imagem ou captura com o Tesseract. Tudo acontece neste computador: a imagem não sai daqui.',
      zona: 'Solte, escolha ou cole uma imagem (Ctrl+V)',
      elegir: 'Escolher imagem…',
      cambiar: 'Alterar…',
      pegar: 'Colar da área de transferência',
      sinImagenPortapapeles: 'Não há uma imagem na área de transferência.',
      nombrePegada: 'Imagem colada',
      nombreCaptura: 'Captura de tela',
      idiomas: 'Idiomas do texto (até três)',
      sinIdiomas: 'Instale pelo menos um idioma (em «Dados de idioma», acima) para poder ler.',
      leer: 'Ler texto',
      leyendo: 'Lendo…',
      cancelar: 'Cancelar',
      consejo:
        'O texto nítido, reto e com bom contraste é lido melhor; fotos tortas ou borradas falham mais.',
      resultado: 'Texto lido (pode corrigi-lo)',
      vacio: 'Nenhum texto foi encontrado na imagem.',
      info: 'Confiança média: {confianza}% · {segundos} s',
      copiar: 'Copiar',
      copiado: 'Texto copiado.',
      guardar: 'Salvar como .txt…',
      guardado: 'Salvo em {ruta}.',
      datosTitulo: 'Dados de idioma (instale pelo menos um)',
      datosAyuda:
        'Cada idioma é um download pequeno e opcional, verificado com o hash publicado pela fonte oficial. Nada é baixado sem você pedir.',
    },
    motoresLocales: {
      instalar: 'Instalar',
      quitar: 'Remover',
      instalado: 'Instalado',
      instaladoVersion: 'Instalado (versão {version})',
      bloqueado: 'Bloqueado: sem hash oficial',
      preparando: 'Preparando…',
      descargando: 'Baixando e verificando… {pct}%',
      cancelar: 'Cancelar download',
      confirmarTitulo: 'Baixar {nombre}',
      confirmarTexto:
        'Serão baixados {tam} da fonte oficial e verificados com o hash antes de instalar. É opcional: nada mais é baixado e nada do que fizer depois sai do seu computador.',
      confirmarSi: 'Baixar',
      quitarTitulo: 'Remover {nombre}',
      quitarTexto: 'Será apagado deste computador. Você pode instalá-lo de novo quando quiser.',
      quitarSi: 'Remover',
      listo: '{nombre} instalado.',
      quitado: '{nombre} removido.',
    },
    promptWsl: {
      titulo: 'No WSL (Linux dentro do Windows)',
      intro: p12Pt.wsl.intro,
      sinWsl:
        'O WSL ainda não está pronto neste computador: prepare-o primeiro com a ferramenta «WSL».',
      sinDistros: 'O WSL ainda não tem nenhuma distribuição instalada.',
      distro: 'Distribuição',
      programa: 'Programa',
      usuario: 'Usuário do Linux',
      porDefecto: 'padrão',
      necesarios: 'Programas necessários',
      hay: 'Tem',
      falta: 'Falta',
      faltan: (l: string) =>
        `Faltam na distribuição: ${l}. Instale-os num terminal do WSL (pedem a sua senha do Linux) e volte aqui:`,
      instalado: (n: string) => `${n} está instalado para este usuário.`,
      noInstalado: (n: string) => `${n} não está instalado para este usuário.`,
      comandoOficial: 'Comando oficial que será executado dentro da distribuição:',
      aplicar: 'Aplicar no WSL',
      confirmarTitulo: (n: string, d: string) => `Instalar ${n} em ${d}`,
      confirmarTexto:
        'O instalador oficial mostrado acima será executado dentro da distribuição, sem permissões de administrador. Ele baixa o programa do GitHub e, se já houver um arquivo de configuração do shell, o próprio instalador guarda uma cópia antes de criar o novo. Pode levar alguns minutos.',
      confirmarSi: 'Sim, instalar',
      instalando: 'Instalando… (pode levar alguns minutos)',
      instaladoOk: 'Instalado. Já pode escolher um tema.',
      yaEstaba: 'Já estava instalado.',
      temas: 'Tema',
      sinTemas: 'Os temas aparecem quando o programa está instalado.',
      temaAyuda: 'Alguns temas (agnoster, por exemplo) precisam de uma Nerd Font no terminal.',
      elegirTema: 'Escolha um tema',
      temaEnUso: (n: string) => `Tema em uso: ${n}`,
      quitar: 'Remover o tema',
      abrirTerminal: 'Abrir terminal novo nesta distribuição',
      sinUsuarios: 'Nenhum usuário foi encontrado em /home desta distribuição.',
    },
    fuenteTerm: {
      titulo: 'Usar a fonte nos seus terminais',
      ayuda:
        'Os terminais não mudam de fonte sozinhos. Aqui ela é definida no Windows Terminal e no VS Code alterando uma única chave da configuração; o resto não é tocado.',
      fuente: 'Fonte a usar',
      sinFuentes: 'Instale primeiro uma Nerd Font na lista acima.',
      sinArchivo:
        'A configuração não foi encontrada (o programa não está instalado ou nunca foi aberto).',
      noEditable:
        'Esse arquivo não pode ser editado com segurança (uma vírgula ou chave quebrada?). Nada é gravado: verifique manualmente.',
      actual: (f: string) => `Fonte atual: ${f}`,
      sinFuente: 'Sem fonte definida',
      usar: (n: string) => `Usar no ${n}`,
      propias: (n: number) =>
        `Perfis com a sua própria fonte: ${n}. Esses não assumirão a alteração.`,
      yaUsa: 'Já usa esta fonte.',
      notaVsCode: 'No VS Code a fonte nova vai primeiro e as que havia ficam de reserva.',
    },
    temasOmp: {
      titulo: 'Tema',
      ayuda:
        'Escolha um tema oficial do Oh My Posh. A pré-visualização é aproximada: os ícones reais são desenhados pela sua fonte Nerd Font.',
      buscar: 'Procurar um tema',
      porOmision: 'Tema padrão',
      enUso: (n: string) => `Tema em uso neste perfil: ${n}`,
      elegido: (n: string) => `Tema escolhido: ${n}`,
      sinResultados: 'Nenhum tema corresponde.',
      faltan:
        'Os temas oficiais ainda não foram baixados (cerca de 150 KB do mesmo lançamento oficial, com a impressão digital verificada).',
      descargar: 'Baixar os temas',
      descargando: 'Baixando…',
      alterados:
        'Os temas baixados mudaram desde que foram baixados, por isso não são usados. Baixe-os novamente.',
      descargados: 'Temas baixados.',
      siguiente:
        'Depois de escolher um tema, clique em «Pré-visualização do perfil» para ver exatamente o que será gravado.',
      lista: 'Temas disponíveis',
      aproximada: 'Vista aproximada',
      sinPrograma: 'Instale primeiro o Oh My Posh para escolher um tema.',
    },
    archivoAjeno: {
      vistaPrevia: 'Pré-visualização da alteração',
      leyenda: 'As linhas com − são removidas e as com + são adicionadas; todo o resto fica igual.',
      sinCambios: 'Já está assim: não há nada a alterar.',
      escribir: 'Gravar a alteração',
      deshacer: 'Desfazer',
      deshacerAviso: (c: string) =>
        `Isto devolve o arquivo INTEIRO à sua última cópia (${c}): o que tiver mudado depois também é revertido, como mostra a pré-visualização.`,
      volverCopia: 'Voltar à cópia',
      hecho: 'Pronto.',
      hechoCopia: (c: string) => `Pronto. Cópia de segurança: ${c}`,
      hechoDeshacer: 'Pronto: o arquivo voltou à sua última cópia.',
      nuevaTerminal:
        'Abra um terminal novo para ver a alteração: os que já estão abertos não a assumem.',
      abrirNueva: 'Abrir terminal novo',
      archivo: 'Arquivo',
      diffEtiqueta: 'Diferenças do arquivo',
    },
    descomprimir: {
      estados: {
        enlace: 'não é criado (link)',
        especial: 'não é criado (especial)',
        cifrada: 'com senha',
        metodo: 'método não suportado',
        ruta: 'caminho perigoso',
        duplicada: 'nome repetido',
      },
      bloqueos: {
        ruta: 'O arquivo traz caminhos perigosos (absolutos, com «..», de rede, nomes reservados do Windows ou fluxos «:»). Está adulterado: nada será extraído.',
        duplicada:
          'Há nomes repetidos (sem diferenciar maiúsculas): serve para sobrescrever arquivos ao extrair. Nada será extraído.',
        cifrada: 'Traz arquivos protegidos por senha, que esta ferramenta não consegue abrir.',
        metodo: 'Usa um método de compressão que esta ferramenta não suporta.',
        entradas: 'Tem mais entradas do que o limite configurado (Avançado).',
        bytes: 'Descompactado pesaria mais que o limite configurado (Avançado).',
        proporcion:
          'A proporção descompactado/compactado é suspeita: parece uma bomba de compressão.',
      },
      ayuda:
        'Escolha um arquivo compactado (ZIP, 7z, RAR, tar.gz, tar.bz2 ou tar.xz) ou solte-o aqui. Antes de extrair, você vê todo o conteúdo com os tamanhos. Nada é escrito fora da pasta de destino e nada é substituído sem a sua confirmação.',
      zona: 'Solte aqui o arquivo compactado',
      elegir: 'Escolher arquivo…',
      cambiar: 'Alterar…',
      destino: 'Destino',
      destinoNueva: 'Pasta nova ao lado do arquivo: {nombre}',
      elegirCarpeta: 'Escolher outra pasta…',
      usarNueva: 'Usar pasta nova',
      contenido: 'Conteúdo',
      resumen: '{archivos} arquivos e {carpetas} pastas',
      omitidos: 'Links simbólicos ou arquivos especiais que não serão criados: {n}.',
      colNombre: 'Nome',
      colTam: 'Tamanho',
      mas: 'E mais {n} não exibidos.',
      pisaTitulo: '{n} arquivos seriam sobrescritos',
      pisaTexto:
        'Estes arquivos já existem na pasta de destino e o arquivo compactado traz outros com o mesmo nome.',
      pisaConfirmar: 'Sim, sobrescrever esses {n} arquivos',
      avanzado: 'Avançado: limites de segurança',
      limitesAyuda:
        'Protegem contra «bombas» de compressão: um arquivo pequeno que ocupa gigas ao abrir. Aumente os valores só se confiar no arquivo.',
      limiteMb: 'Tamanho total máximo (MB)',
      limiteEntradas: 'Máximo de entradas',
      limiteProporcion: 'Proporção máxima (descompactado / compactado)',
      extraer: 'Extrair',
      extrayendo: 'Extraindo…',
      cancelar: 'Cancelar',
      progreso: '{hechos} de {total} arquivos · {bytes}',
      listo: 'Extraído em {ruta}: {archivos} arquivos ({bytes}).',
      cancelado: 'Cancelado. O que já foi extraído ficou em {ruta} ({archivos} arquivos, {bytes}).',
      formatos:
        'Abrem-se ZIP, 7z, RAR, tar.gz (tgz), tar.bz2 e tar.xz. O ZIP é lido pelo próprio aplicativo; os demais, pelo programa «tar» que acompanha o Windows (em versões antigas do Windows 10 pode não ler 7z nem RAR: se for o seu caso, você será avisado).',
      contrasena:
        'Arquivos com senha não podem ser abertos aqui. Remova a senha com o programa que os criou.',
    },
    registroPasos: {
      titulo: 'O que foi executado',
      ok: 'Certo',
      fallo: 'Falhou',
      noEjecutado: 'Não executado',
      desconocido: 'Desconhecido',
    },
    promptTerminal: {
      intro:
        'Um «prompt» é a linha onde você digita os comandos. Com Oh My Posh, Oh My Zsh ou Oh My Bash ele aparece com cores, ícones e dados do Git. Escolha o seu sistema e siga os passos: os comandos são os oficiais e você os cola no seu terminal. No Windows também é possível fazer isso pelo WolfCore Dev, com pré-visualização e confirmação.',
      sistema: 'Seu sistema',
      detectar: 'Detetar o meu sistema',
      detectarAyuda:
        'Escolhe automaticamente o sistema operativo deste computador, o que está a usar agora.',
      detectado: (n: string) => `Sistema detetado: ${n}`,
      esteEquipo: 'Este computador',
      notaWsl:
        'Se você usa o WSL, escolha «Linux» e siga os passos dentro da sua distribuição (por exemplo, Ubuntu).',
      shell: 'Seu shell',
      shellAyuda:
        'Não sabe qual usa? Execute «echo $SHELL» no seu terminal: a resposta termina em zsh ou bash.',
      hacerloAqui: 'Fazer pelo WolfCore Dev',
      hacerloMano: 'Passo a passo com comandos',
      requisitosTitulo: '1. Confira o necessário',
      reqWin:
        'Você precisa do winget, que vem com o Windows 10 e 11 atualizados. Para verificar, execute:',
      reqMac:
        'Você precisa do Zsh e do Git. No macOS eles já vêm incluídos (o Git é instalado com as ferramentas de linha de comando do Xcode). Verifique com:',
      reqZshLinux:
        'Você precisa do Zsh, Git, curl e unzip. Instale-os com a linha da sua distribuição (apt: Debian e Ubuntu; dnf: Fedora):',
      reqBash:
        'Você precisa do Bash 4 ou superior, Git, curl e unzip. Verifique a versão e, se algo faltar, instale com a linha da sua distribuição (apt: Debian e Ubuntu; dnf: Fedora):',
      instalarTitulo: '2. Instale',
      instWin: 'Instale o Oh My Posh com o winget, o instalador oficial do Windows:',
      instZsh:
        'Execute o instalador oficial do Oh My Zsh. Ele baixa e executa um script do projeto e guarda uma cópia do seu .zshrc atual. Se preferir revisá-lo antes, leia-o na página oficial.',
      instBash:
        'Execute o instalador oficial do Oh My Bash. Ele baixa e executa um script do projeto e guarda uma cópia do seu .bashrc atual. Se preferir revisá-lo antes, leia-o na página oficial.',
      fuenteTitulo: '3. Instale uma fonte Nerd Font',
      fuenteTexto:
        'Os ícones do prompt precisam de uma fonte Nerd Font, por exemplo a Meslo. Sem ela, você verá quadrados no lugar dos ícones. Depois de instalá-la, escolha-a nas configurações do seu terminal.',
      fuenteWin: 'No Windows, com o Oh My Posh já instalado (sem administrador):',
      fuenteMac: 'No macOS, com o Homebrew:',
      fuenteLinux:
        'No Linux, baixe a Meslo do projeto Nerd Fonts, instale-a só para o seu usuário e atualize o cache de fontes:',
      activarTitulo: '4. Ative e escolha um tema',
      actWin:
        'Abra o seu perfil do PowerShell, adicione esta linha no final, salve e abra um terminal novo:',
      actZsh:
        'Abra o «~/.zshrc», troque a linha ZSH_THEME pelo tema que preferir (os temas estão na página oficial) e abra um terminal novo:',
      actBash:
        'Abra o «~/.bashrc», troque a linha OSH_THEME pelo tema que preferir (os temas estão na página oficial) e abra um terminal novo:',
      volverTitulo: '5. Como voltar atrás',
      volWin:
        'Remova a linha do oh-my-posh do seu perfil (ou use «Remover o bloco» no painel acima) e, se quiser, desinstale-o:',
      volZsh:
        'Este comando remove o Oh My Zsh e restaura o seu .zshrc anterior. Depois, abra um terminal novo:',
      volBash:
        'Este comando remove o Oh My Bash e restaura o seu .bashrc anterior. Depois, abra um terminal novo:',
      volShell: 'Se o instalador trocou seu shell para o Zsh e você quer voltar ao Bash:',
      oficial: 'Páginas oficiais',
      aviso:
        'Os comandos do guia são executados no seu terminal, não no WolfCore Dev: leia-os antes de colar, pois alguns baixam e executam um script do projeto oficial. Os botões do WolfCore Dev (só no Windows) gravam sempre com pré-visualização e a sua confirmação.',
      pasoFuente: '1. Fonte (Nerd Font)',
      pasoTema: '2. Tema do Oh My Posh',
      pasoApariencia: '3. Aparência do Windows Terminal',
    },
    fuentesNerd: {
      titulo: 'Escolher uma Nerd Font',
      ayuda:
        'É baixada do release oficial do Nerd Fonts, a impressão SHA-256 é verificada e é instalada só para o seu usuário (sem administrador). Depois, escolha-a nas configurações do terminal ou do editor.',
      vistaPrevia: 'Pré-visualização',
      sinVistaPrevia:
        'A pré-visualização real aparece depois de instalada; até lá, usa a fonte monoespaçada do sistema.',
      instalada: 'Instalada',
      delSistema: 'Instalada no sistema',
      noInstalada: 'Não instalada',
      instalar: 'Instalar',
      instalando: 'Baixando e instalando…',
      quitar: 'Remover',
      quitarTitulo: (nombre: string) => `Remover ${nombre}?`,
      quitarTexto:
        'Só é removida a cópia do seu usuário (o valor no registro e a pasta de fontes). Nada do sistema é tocado. Se um terminal a estiver usando, a mudança aparece ao reiniciá-lo.',
      instaladaOk: (nombre: string) =>
        `${nombre} instalada. Escolha-a nas configurações do terminal.`,
      quitadaOk: (nombre: string) => `${nombre} removida.`,
      soloUsuario: 'As instaladas no sistema não podem ser removidas por aqui.',
      buscar: 'Buscar uma fonte…',
      filtro: 'Quais fontes mostrar',
      todas: (n) => `Todas (${n})`,
      soloInstaladas: 'Instaladas',
      sinResultados: 'Nenhuma fonte corresponde à busca.',
      peso: 'Cada fonte indica o tamanho do download.',
      quitarVariantes:
        'Nesta fonte também são removidas as variantes Mono e Propo instaladas para o seu usuário.',
    },
    descripcion: 'Utilitários para o dia a dia. Funcionam sem conexão e sem serviços externos.',
    buscar: 'Buscar ferramenta…',
    sinResultados: 'Nenhuma ferramenta corresponde à busca.',
    abrir: 'Abrir',
    procesar: 'Processando…',
    copiar: 'Copiar',
    copiado: 'Copiado para a área de transferência',
    limpiar: 'Limpar',
    pendienteApi: 'Pendente: o núcleo ainda não expõe esta informação para a interface.',
    chmod: {
      permisos: 'Permissões',
      propietario: 'Proprietário',
      grupo: 'Grupo',
      otros: 'Outros',
      leer: 'Ler (r)',
      escribir: 'Escrever (w)',
      ejecutar: 'Executar (x)',
      especiales: 'Bits especiais',
      setuid: 'setuid: executa com as permissões do proprietário',
      setgid:
        'setgid: executa com as permissões do grupo; numa pasta, o que for criado dentro herda o grupo',
      sticky: 'sticky: só o dono pode apagar dentro da pasta',
      habituales: 'Valores comuns',
      octal: 'Octal',
      simbolico: 'Simbólico',
      octalInvalido: 'Digite 3 ou 4 dígitos de 0 a 7 (por exemplo 755).',
      simbolicoInvalido: 'Digite 9 caracteres como rwxr-xr-x.',
      ejemplo: 'Exemplo',
      archivo: 'Nome do arquivo',
      archivoPorDefecto: 'arquivo',
      nota: 'No Windows não se aplica; serve para servidores Linux e macOS.',
      avisoOtros: 'Qualquer usuário do servidor poderia modificá-lo: evite dar escrita a «outros».',
    },
    wsl: {
      comprobando: 'Verificando…',
      noSePudoComprobar: 'Não foi possível verificar',
      rebHora: 'Hora prevista da reinicialização:',
      dlgComando: 'Comando que será executado:',
      comprobar: 'Verificar novamente',
      rebTitulo: 'É necessário reiniciar',
      rebTexto:
        'O Windows precisa reiniciar para terminar de ativar o WSL. Salve seu trabalho antes. O WolfCore Dev não reinicia nada por conta própria.',
      rebMasTarde: 'Reiniciar mais tarde',
      rebAhora: 'Reiniciar agora…',
      rebRecordatorio: 'Certo: reinicie quando puder. O WSL não funcionará até lá.',
      rebDlgTitulo: 'Reiniciar o computador',
      rebDlgTexto:
        'O computador será reiniciado em 60 segundos e o Windows fechará os aplicativos sem salvar as alterações. Salve e feche seu trabalho agora. Até lá, você pode cancelar por aqui.',
      rebDlgBoton: 'Reiniciar em 60 segundos',
      rebProgramado: 'Reinicialização agendada para daqui a 60 segundos.',
      rebCancelar: 'Cancelar reinicialização',
      rebCancelado: 'Reinicialização cancelada.',
      listoTitulo: 'WSL pronto',
      listoTexto:
        'O WSL está instalado e funcionando. Você pode abrir um terminal dentro de uma distribuição.',
      listoSinDistro:
        'O WSL funciona, mas não tem nenhuma distribuição. Escolha uma no passo 2 e clique em «Instalar o WSL…».',
      listoPrimera:
        'Se você acabou de instalar uma distribuição e ela não aparece na lista, abra-a uma vez pelo menu Iniciar (por exemplo, «Ubuntu») para concluir a configuração com usuário e senha.',
      paso2Intro:
        'Escolha o que instalar. Somente depois que você confirmar, o WolfCore Dev executa «wsl.exe --install» com permissões de administrador. Você também pode ativar os recursos pelo próprio Windows.',
      queInstalar: 'O que instalar',
      soloMotor: 'Somente o WSL, sem distribuição (escolho depois)',
      abrirCaracteristicas: 'Abrir Recursos do Windows',
      instalar: 'Instalar o WSL…',
      dlgTitulo: 'Instalar o WSL',
      dlgInstalara: 'Será instalado:',
      dlgEfecto:
        'Os recursos do Windows de que o WSL precisa serão ativados e o item escolhido será baixado. Pode levar vários minutos e exige conexão com a internet.',
      dlgUac:
        'O Windows pedirá permissões de administrador (UAC). Com elas, só é executado o wsl.exe, da pasta System32 do Windows, com o argumento «--install».',
      dlgReinicio:
        'Provavelmente será necessário reiniciar ao terminar. O WolfCore Dev nunca reinicia o computador por conta própria: você decide quando.',
      dlgEntiendo:
        'Entendo que serão pedidas permissões de administrador e que pode ser necessário reiniciar',
      dlgBoton: 'Instalar com permissões de administrador',
      resInstalado: 'Instalação concluída. Se o Windows precisar, reinicie para concluir o WSL.',
      resCancelado: 'A permissão de administrador foi cancelada: nada foi instalado.',
      resTiempo:
        'O tempo de espera acabou. Não se sabe até onde chegou; clique em «Verificar novamente».',
      resFallo: 'A instalação não terminou bem. Veja o registro abaixo.',
      etapaNoInstalado: 'O WSL ainda não está instalado',
      etapaVirtualizacionApagada: 'Falta ativar a virtualização',
      etapaReinicioPendiente: 'Falta reiniciar o computador',
      etapaSinDistribucion: 'O WSL está instalado, mas sem nenhuma distribuição',
      etapaListo: 'WSL pronto',
      paso1: '1. Verificar os requisitos',
      paso2: '2. Instalar o WSL',
      paso3: '3. Reiniciar o computador',
      paso4: '4. Usar o WSL',
      reqArchivo: 'Programa wsl.exe',
      reqMotor: 'Motor do WSL',
      reqMaquinaVirtual: 'Plataforma de Máquina Virtual',
      reqSubsistema: 'Subsistema do Windows para Linux',
      reqVirtualizacion: 'Virtualização no firmware (BIOS/UEFI)',
      reqReinicio: 'Reinicialização pendente no Windows',
      valEncontrado: 'Encontrado',
      valNoEncontrado: 'Não encontrado',
      valResponde: 'Responde',
      valNoResponde: 'Não responde',
      valActivada: 'Ativada',
      valDesactivada: 'Desativada',
      valSi: 'Sim',
      valNo: 'Não',
      valDesconocido: 'Desconhecido',
      reqNota:
        'O que aparece como «Desconhecido» não pôde ser lido sem permissões de administrador; isso não significa que haja um problema.',
      virtApagada:
        'A virtualização está desativada no firmware (BIOS/UEFI) e o WSL não pode funcionar assim. Isso não se altera pelo Windows: reinicie, entre na configuração do firmware (geralmente com Del, F2 ou F10 ao ligar) e ative «Intel Virtualization Technology» ou «SVM Mode» (AMD).',
      intro:
        'O WSL permite usar o Linux dentro do Windows. Este guia acompanha você passo a passo e não altera nada no seu computador sem a sua confirmação.',
      noDisponible: 'O WSL não está disponível neste computador.',
      sinDistribuciones: 'O WSL não tem nenhuma distribuição instalada.',
      distribucion: 'Distribuição',
      estado: 'Estado',
      version: 'Versão',
      porDefecto: 'Padrão',
      interna: 'Interna do Docker Desktop: não é aberta',
      abrirTerminal: 'Abrir terminal',
      puertos:
        'O WSL publica por conta própria as portas de uma distribuição em 127.0.0.1; o WolfCore Dev não abre nem encaminha portas.',
      abierta: 'Terminal aberto.',
      windowsTitulo: 'Opções do Windows',
      windowsTexto:
        'Sempre à mão, seja qual for o estado do WSL: abrir a janela Recursos do Windows ou instalar o WSL com o PowerShell como administrador (o Windows pedirá a permissão; antes você confirma aqui).',
      instalarPs: 'Instalar o WSL com o PowerShell (administrador)…',
      comandoPs: 'Comando equivalente, para executar você mesmo no PowerShell como administrador:',
      caracteristicasNo:
        'Não foi possível abrir Recursos do Windows. Abra-os você mesmo: clique em Iniciar, digite «recursos do Windows» e escolha «Ativar ou desativar recursos do Windows».',
    },
    edicionWindows: {
      puntoDlgTitulo: 'Criar um ponto de restauração',
      puntoDlgTexto:
        'O Windows pedirá permissões de administrador (UAC) para criar um ponto de restauração com Checkpoint-Computer. Nada mais muda; se a Proteção do Sistema estiver desativada, ele não é criado.',
      puntoDlgBoton: 'Criar com permissões de administrador',
      dlgTitulo: 'Mudar do Windows Home para o Pro',
      dlgPasos: 'Com uma única permissão de administrador (UAC) será executado, nesta ordem:',
      dlgClave:
        'A chave é a chave genérica pública da Microsoft para atualização de edição; não é uma licença e não ativa o Windows.',
      dlgReinicio:
        'A mudança termina com uma reinicialização feita pelo próprio Windows (changepk.exe), não pelo WolfCore Dev, e pode ocorrer assim que acabar. Salve seu trabalho ANTES de confirmar.',
      dlgEntiendo: 'Entendo que o Windows ficará sem ativação até eu comprar uma licença',
      dlgBoton: 'Mudar para o Pro com permissões de administrador',
      resHecho:
        'Os passos foram executados. O Windows reiniciará o computador ou pedirá para reiniciar para concluir: salve seu trabalho.',
      resCancelado: 'A permissão de administrador foi cancelada: nada foi alterado.',
      resTiempo:
        'O tempo de espera acabou. Não se sabe até onde a mudança chegou; verifique a edição.',
      resFallo: 'A mudança não terminou bem. Veja o registro abaixo.',
      aviso:
        'Isto muda a edição para Pro com a chave genérica pública da Microsoft para atualização de edição (não é uma licença). O Windows ficará em Pro SEM ATIVAÇÃO até que você compre e insira uma licença original do Windows Pro.',
      antesTitulo: 'Antes de começar',
      antesTexto:
        'Salve e feche seu trabalho: o Windows reinicia durante a mudança. Recomendamos criar antes um ponto de restauração.',
      puntoBoton: 'Criar ponto de restauração',
      puntoAyuda:
        'Pede permissões de administrador. Só funciona se a Proteção do Sistema estiver ativada na unidade do Windows.',
      puntoCreado: 'Ponto de restauração criado.',
      puntoApagada:
        'Não foi possível criar: a Proteção do Sistema parece estar desativada. Você pode ativá-la em «Proteção do Sistema» ou continuar sem ponto de restauração por sua conta e risco.',
      puntoCancelado:
        'A permissão de administrador foi cancelada: o ponto de restauração não foi criado.',
      puntoTiempo:
        'O tempo de espera acabou: não se sabe se foi criado. Verifique em «Proteção do Sistema».',
      puntoFallo: 'Não foi possível criar o ponto de restauração.',
      cambiar: 'Mudar para o Windows Pro…',
      releer: 'Verificar a edição novamente',
      intro:
        'Mostra a edição do Windows deste computador e, se for Home, orienta você a mudar para o Pro. Ler a edição não exige permissões de administrador.',
      edicion: 'Edição',
      home: 'Windows Home',
      pro: 'Pro ou superior',
      otra: 'Outra edição',
      noLeida: 'Não foi possível ler a edição do Windows.',
      guiaHome:
        'Este computador tem o Windows Home. Você pode mudar para o Pro por aqui, mas leia primeiro o que isso significa.',
      pasos:
        'Quando terminar e o computador reiniciar, o Windows ficará em Pro, sem ativação. Para ativá-lo, compre e insira uma licença original do Windows Pro em Configurações › Ativação.',
      abrir: 'Comprar ou inserir uma licença (Ativação)',
      noAbrio: 'Não foi possível abrir. Abra Configurações › Sistema › Ativação.',
      yaPro: 'Este computador já tem uma edição Pro ou superior.',
      sinClaves:
        'O WolfCore Dev não inclui ativadores nem ferramentas de terceiros e nunca pede nem guarda chaves de produto. Só usa a chave genérica pública da Microsoft para mudar de edição, que não é uma licença.',
      version: 'Versão',
      compilacion: (c: string) => `compilação ${c}`,
      soloIdiomaTitulo: 'Windows Home Single Language: a mudança para o Pro costuma falhar',
      soloIdiomaTexto:
        'Esta edição (Home Single Language) vem de fábrica em muitos portáteis. Com a chave genérica do Windows Pro, o Windows costuma recusar a mudança com um erro, porque esta edição não permite a atualização por chave genérica. Opções, nenhuma delas obrigatória:',
      soloIdiomaOpciones: [
        'Tentar mesmo assim: não danifica nada se falhar e, em algumas versões, funciona.',
        'Comprar uma licença do Windows Pro e introduzi-la em Configurações › Ativação: o Windows faz a atualização com essa licença.',
        'Continuar com o Home se não precisar das funções do Pro: o WSL 2 e o Docker Desktop funcionam no Home.',
      ],
      proteccionTitulo: 'Proteção do sistema',
      proteccionQue:
        'A Proteção do sistema é a função do Windows que guarda cópias do estado do sistema (pontos de restauro). Se a mudança de edição correr mal, essa cópia permite voltar atrás.',
      proteccionPorque:
        'É importante ativá-la antes de mudar de edição: sem ela não é possível criar o ponto de restauro e, se algo falhar, não haverá cópia para onde voltar.',
      proteccionEstado: 'Estado',
      proteccionActiva: 'Ativada',
      proteccionApagada: 'Desativada',
      proteccionDesconocida: 'Não foi possível verificar',
      proteccionReleer: 'Verificar novamente',
      proteccionDirectiva:
        'Uma política deste computador (da sua organização ou do administrador) tem-na desativada: não é possível ativá-la a partir da janela do Windows.',
      proteccionPasosTitulo: 'Como ativá-la',
      proteccionPasos: [
        'Prima Win + R, escreva SystemPropertiesProtection e prima Enter (ou use o botão abaixo).',
        'Em «Definições de proteção», escolha a unidade C: (Sistema).',
        'Clique em «Configurar…».',
        'Marque «Ativar a proteção do sistema».',
        'Em «Utilização máxima», deixe entre 5 % e 10 % do disco.',
        'Clique em «OK» e feche a janela. Depois clique em «Verificar novamente».',
      ],
      proteccionAbrir: 'Abrir Proteção do sistema',
      proteccionNoAbrio:
        'Não foi possível abrir. Prima Win + R, escreva SystemPropertiesProtection e prima Enter.',
      puntoTitulo: 'Ponto de restauro',
      puntoNecesitaProteccion:
        'Ative primeiro a Proteção do sistema (acima): com ela desativada não é possível criar o ponto e não é pedida nenhuma permissão.',
      puntoReciente:
        'Já existe um ponto recente; o Windows só cria um a cada 24 h. Esse ponto permite-lhe voltar atrás, pode continuar.',
    },
    ohMyPosh: {
      politicaRebaja:
        'Atenção: a sua política atual é mais rigorosa do que a de fábrica (AllSigned ou definida expressamente). Alterá-la para RemoteSigned REDUZ a segurança do seu usuário: os scripts locais deixam de exigir assinatura.',
      politica: 'Política de execução do PowerShell',
      politicaBloquea: (politica: string) =>
        `O PowerShell não deixa executar o seu perfil (política atual: ${politica}), por isso o Oh My Posh não aparece.`,
      politicaDirectiva:
        'Uma diretiva da sua organização define esta política: o WolfCore Dev não pode alterá-la.',
      politicaCorregir: 'Permitir o meu perfil (RemoteSigned, só o meu usuário)',
      politicaExplica:
        'A política passará a RemoteSigned só para o seu usuário (sem administrador): os seus próprios scripts, como o perfil, poderão ser executados e os scripts baixados da internet continuarão a exigir assinatura. Nada do computador nem de outros usuários é alterado.',
      politicaSi: 'Sim, alterar para o meu usuário',
      politicaHecha:
        'Pronto: o PowerShell já pode executar o seu perfil. Abra um terminal novo para verificar.',
      politicaSigue:
        'A política continua a bloquear o perfil: outra regra do computador pode defini-la. Experimente num terminal novo.',
      fuenteInstalar: 'Instalar fonte Meslo',
      fuenteInstalando: 'Instalando fonte…',
      fuenteInstalada:
        'Fonte instalada. Escolha «MesloLGM Nerd Font» nas definições do seu terminal e abra um terminal novo.',
      fuenteAviso:
        'O botão baixa a fonte Meslo (Nerd Font) do GitHub, do projeto oficial Nerd Fonts, com o próprio Oh My Posh, e instala-a só para o seu usuário, sem administrador. Precisa de internet.',
      fuenteSitio: 'Abrir nerdfonts.com',
      abrirTerminal: 'Abrir terminal',
      intro:
        'O Oh My Posh mostra um prompt colorido com dados do Git no PowerShell. O WolfCore Dev o baixa do release oficial (com checksum verificado) e só grava um bloco marcado no seu perfil, com pré-visualização e cópia.',
      programa: 'Programa',
      instalado: (version: string) => `Instalado (versão ${version})`,
      noInstalado: 'Não instalado',
      alterado: 'O arquivo mudou desde a instalação, então não será usado. Instale-o novamente.',
      instalar: 'Instalar o Oh My Posh',
      instalando: 'Instalando…',
      perfil: 'Perfil do PowerShell',
      perfilNoInstalado: 'não instalado',
      vistaPrevia: 'Pré-visualização do perfil',
      sinCambios: 'Sem alterações: o perfil já está assim.',
      poner: 'Gravar no perfil',
      quitar: 'Remover o bloco',
      aplicado: 'Perfil atualizado. Abra um terminal novo para ver.',
      copia: (ruta: string) => `Cópia do perfil anterior: ${ruta}`,
      fuente: 'Fonte Nerd Font',
      fuenteDetectada: 'Há uma Nerd Font instalada neste computador.',
      fuenteNo:
        'Nenhuma Nerd Font foi detectada: sem ela, os ícones do Oh My Posh aparecem como quadrados.',
      fuenteGuia:
        'Se preferir fazê-lo à mão, execute este comando no PowerShell (sem administrador) ou baixe uma fonte de nerdfonts.com. Depois escolha-a nas definições do seu terminal.',
      nota: 'O WolfCore Dev nunca executa o seu perfil: só grava o bloco entre as marcas do WolfCore Dev e o resto fica igual.',
      hayBloque: 'Este perfil já tem o bloco do WolfCore Dev.',
    },
    lista: {
      ...p8Pt.lista,
      terminalRemota: terminalRemotaPt.lista,
      grabadorTerminal: r21Pt.terminal.lista,
      grabadorVoz: r21Pt.voz.lista,
      agenda: agendaPt.lista.agenda,
      reloj: agendaPt.lista.reloj,
      editorPdf: editoresPt.lista,
      utilidadesTerminal: piezasTerminalPt.lista,
      github: r19Pt.githubFicha,
      editarIa: r19Pt.editarIaFicha,
      crearImagenes: r19Pt.crearImagenesFicha,
      revisarProyecto: r19Pt.revisarFicha,
      saludDiscos: {
        nombre: 'Saúde dos discos',
        descripcion: 'Estado de cada disco, seus eventos e como o veredito é decidido.',
      },
      analizadorUrl: {
        nombre: 'Analisador de URL',
        descripcion:
          'Decomponha uma URL, edite os parâmetros e detecte rastreamento e links suspeitos, sem sair deste computador.',
      },
      areaJuego: {
        nombre: 'Área de testes de código',
        descripcion: p11ePt.juego.descripcion,
      },
      vozATexto: {
        nombre: 'Voz para texto',
        descripcion:
          'Transcrever um áudio ou a sua voz com o whisper.cpp, sem enviar nada para fora deste computador.',
      },
      textoAVoz: {
        nombre: 'Texto para voz',
        descripcion:
          'Ouvir um texto com vozes neurais naturais que funcionam neste computador, com o sherpa-onnx.',
      },
      imagenATexto: {
        nombre: 'Imagem para texto (OCR)',
        descripcion:
          'Ler o texto de uma imagem ou captura com o Tesseract, sem enviar nada para fora deste computador.',
      },
      descomprimir: {
        nombre: 'Descompactar',
        descripcion:
          'Abrir um arquivo compactado (ZIP, 7z, RAR, tar.gz…), ver o conteúdo e extraí-lo com proteção contra arquivos maliciosos.',
      },
      wsl: {
        nombre: 'WSL',
        descripcion: 'Distribuições Linux e um terminal dentro delas.',
      },
      portapapeles: r21Pt.portapapeles.lista,
      windowsSandbox: {
        nombre: 'Máquina de testes',
        descripcion:
          'Testar algo numa máquina descartável que se apaga ao fechá-la. No Windows usa o Windows Sandbox; no Linux, QEMU; no macOS, UTM ou QEMU.',
      },
      edicionWindows: {
        nombre: 'Home para Pro',
        descripcion: 'Edição do Windows e guia oficial para passar ao Pro.',
      },
      ohMyPosh: {
        nombre: 'Personalizar terminal',
        descripcion:
          'Fonte Nerd Font, tema do Oh My Posh e aparência do Windows Terminal; guia para Linux e macOS.',
      },
      chmod: {
        nombre: 'Permissões chmod',
        descripcion: 'Caixas, octal e simbólico, para servidores Linux e macOS.',
      },
      qr: { nombre: 'Gerador de QR', descripcion: 'De um texto ou do link de um túnel; PNG.' },
      json: { nombre: 'JSON', descripcion: 'Formatar, validar e minificar, com árvore.' },
      regex: {
        nombre: 'Expressões regulares',
        descripcion: 'Testador com correspondências, grupos e referência.',
      },
      diff: {
        nombre: 'Comparar textos',
        descripcion: 'Diferenças lado a lado, também de arquivos.',
      },
      tiempo: { nombre: 'Tempo', descripcion: 'Timestamp ↔ data, com fuso horário.' },
      puertos: {
        nombre: 'Portas e processos',
        descripcion: 'O que escuta em cada porta e encerrar o processo.',
      },
      bom: { nombre: 'Limpeza de BOM UTF-8', descripcion: 'Remove o BOM de arquivos ou pastas.' },
      certificados: {
        nombre: 'Certificados',
        descripcion: 'Emitir com a CA do WolfCore Dev para qualquer nome.',
      },
      wireguard: r28Pt.ficha,
      optimizarWindows: r29Pt.ficha,
      inicioWindows: r29Pt.fichaInicio,
      appsWindows: r29Pt.fichaApps,
      servidoresDns: r29Pt.fichaServidoresDns,
      cripto: {
        nombre: 'Cripto',
        descripcion: 'Hash, base64, URL, UUID, senhas e JWT.',
      },
      markdown: {
        nombre: 'Pré-visualização de Markdown',
        descripcion: 'Escreva e veja o resultado.',
      },
      entorno: { nombre: 'Ambiente do sistema', descripcion: 'PATH, versões e variáveis.' },
      buscar: {
        nombre: 'Buscar',
        descripcion: 'Texto em nomes e conteúdo de um projeto, pasta ou arquivo.',
      },
      infoArchivo: {
        nombre: 'Informações do arquivo',
        descripcion: 'Tamanho, tipo e hashes de um arquivo.',
      },
      inspectorHttp: {
        nombre: 'Inspetor de webhooks',
        descripcion: 'Receber e examinar requisições HTTP e webhooks em um endereço local.',
      },
      clienteHttp: {
        nombre: 'Cliente HTTP',
        descripcion: 'Testar APIs: requisições, ambientes, coleções e histórico.',
      },
      websocket: { nombre: 'Cliente WebSocket', descripcion: 'Conectar, enviar e ver mensagens.' },
      contrasenas: {
        nombre: 'Senhas',
        descripcion: 'Gerar senhas seguras e medir a força de uma senha, sem sair do computador.',
      },
      qrWifi: {
        nombre: 'QR de Wi-Fi',
        descripcion: 'Código QR para que outros se conectem à sua rede.',
      },
      imagenes: {
        nombre: 'Imagens',
        descripcion:
          'Converter entre formatos (PNG, JPEG, WebP, GIF, BMP, ICO…), comprimir, redimensionar, vetorizar para SVG e melhorar com IA.',
      },
      comprimir: {
        nombre: 'ZIP e PDF',
        descripcion: 'Comprimir arquivos e pastas em ZIP e otimizar PDF.',
      },
      conversor: {
        nombre: 'Conversor de documentos',
        descripcion: 'Converta Word, Excel, PDF, CSV e Markdown sem sair deste computador.',
      },
      captura: {
        nombre: 'Captura de tela',
        descripcion:
          'Capture uma região, uma janela ou a tela, com editor rápido, ou grave em vídeo.',
      },
      guiaTuneles: {
        nombre: 'Guia de túneis',
        descripcion: 'Cloudflare e ngrok passo a passo, com comandos para copiar.',
      },
      guiaHttp: {
        nombre: 'Guia HTTP',
        descripcion: 'Códigos de status e métodos, com busca e exemplos.',
      },
      guiaGit: {
        nombre: 'Guia de Git e GitHub',
        descripcion: 'Comandos e fluxos de trabalho, com um laboratório para praticar sem risco.',
      },
      limpiezaDisco: {
        nombre: 'Limpeza de disco',
        descripcion:
          'Analisa e apaga temporários e caches regeneráveis, com lista prévia e confirmação.',
      },
      editor: {
        nombre: 'Editor de código',
        descripcion: 'Edite arquivos de texto com realce, cópia prévia e salvamento confirmado.',
      },
      compartir: {
        nombre: 'Compartilhar pasta ou arquivo',
        descripcion:
          'Publica uma pasta ou um arquivo na internet com um link temporário, somente leitura.',
      },
      miRed: {
        nombre: 'Minha rede',
        descripcion:
          'Pastas que este computador compartilha, computadores da rede local e teste de velocidade. Sem controle remoto.',
      },
      usoDisco: {
        nombre: 'Uso do disco',
        descripcion:
          'O que ocupa espaço em uma unidade ou pasta: árvore, maiores arquivos e pastas, por extensão.',
      },
      diffCarpetas: {
        nombre: 'Diff de pastas',
        descripcion:
          'Compara duas pastas: só em uma, só na outra e diferentes, com o diff de cada arquivo.',
      },
      nit: {
        nombre: 'Dígito verificador do NIT',
        descripcion:
          'Calcular o dígito verificador de um NIT da Colômbia (DIAN) e copiar o NIT completo.',
      },
      listaComas: {
        nombre: 'Lista ↔ vírgulas',
        descripcion:
          'Converter uma lista (uma por linha, como uma coluna do Excel) em valores separados por vírgulas para SQL, e vice-versa.',
      },
    },
    secciones: {
      codigo: 'Código',
      red: 'Rede',
      seguridad: 'Segurança',
      archivos: 'Arquivos e mídia',
      sistema: 'Sistema',
    },
    tarjetas: {
      ...p8Pt.tarjetas,
      clienteHttp: {
        nombre: 'Cliente HTTP',
        descripcion: 'Testar APIs e receber webhooks: requisições, coleções, histórico e inspetor.',
      },
      comparar: {
        nombre: 'Comparar',
        descripcion: 'Textos e pastas: as diferenças lado a lado.',
      },
      qr: {
        nombre: 'QR',
        descripcion: 'De um texto ou link, ou para que outros entrem no seu Wi-Fi.',
      },
      guias: {
        nombre: 'Guias',
        descripcion: 'HTTP, túneis e Git, com exemplos e comandos para copiar.',
      },
    },
    pestanas: {
      ...p8Pt.pestanas,
      diff: 'Textos',
      diffCarpetas: 'Pastas',
      qr: 'QR',
      qrWifi: 'Wi-Fi',
      clienteHttp: 'Cliente',
      inspectorHttp: 'Inspetor de webhooks',
      guiaHttp: 'HTTP',
      guiaTuneles: 'Túneis',
      guiaGit: 'Git',
      optimizarWindows: 'Ajustes',
      inicioWindows: 'Programas de arranque',
      appsWindows: 'Aplicativos do Windows',
      servidoresDns: 'Servidores DNS',
    },
    grabar: {
      ayuda:
        'O WolfCore Dev não tem gravador próprio: abre o que o seu sistema já traz. O vídeo fica onde essa ferramenta o salvar.',
      abrir: 'Abrir o gravador',
      abierta: 'A Ferramenta de Recorte foi aberta. Escolha a área da tela e clique em Iniciar.',
      noSePudo: 'Não foi possível abrir a Ferramenta de Recorte daqui. Use um dos atalhos do guia.',
      guiaTitulo: 'Como gravar no seu sistema',
      guias: {
        windows: {
          titulo: 'Windows',
          pasos: [
            'Pressione Win + Shift + R para gravar com a Ferramenta de Recorte.',
            'Se ela não estiver atualizada, pressione Win + Alt + R para gravar com a Xbox Game Bar.',
            'Pare a gravação com o botão da barra que aparece no alto.',
          ],
        },
        macos: {
          titulo: 'macOS',
          pasos: [
            'Pressione Cmd + Shift + 5 para abrir a barra de captura.',
            'Escolha gravar a tela inteira ou uma parte selecionada.',
            'Clique em Gravar e, para terminar, no botão de parar da barra de menus.',
          ],
        },
        linux: {
          titulo: 'Linux',
          pasos: [
            'Cada ambiente traz seu gravador: no GNOME, Ctrl + Alt + Shift + R; no KDE, o Spectacle.',
            'Se não tiver nenhum, instale o OBS Studio ou o SimpleScreenRecorder pelo gerenciador de pacotes.',
          ],
        },
      },
    },
    errores: {
      jsonVacio: 'Digite ou cole um JSON.',
      jsonInvalido: (linea: number, columna: number) =>
        `JSON inválido: confira a linha ${linea}, coluna ${columna}.`,
      banderas: 'Flags inválidas: use somente d, g, i, m, s, u, v ou y, sem repetir.',
      regex: (detalle: string | null) =>
        detalle ? `Expressão inválida: ${detalle}` : 'Expressão inválida.',
      regexDetalle: {
        corchete: 'falta fechar um colchete “[”.',
        parentesis: 'falta fechar um parêntese “(”.',
        parentesisSobra: 'há um parêntese de fechamento “)” sem o de abertura.',
        nadaQueRepetir: 'um quantificador (“*”, “+”, “?” ou “{}”) não tem nada a repetir.',
        barraAlFinal: 'o padrão não pode terminar em uma barra invertida.',
        rangoInvertido:
          'um intervalo de uma classe de caracteres está invertido (por exemplo “z-a”).',
        cuantificador: 'o quantificador “{}” está incompleto ou com os números invertidos.',
        grupo: 'o nome ou a forma de um grupo não é válido.',
        escape: 'uma sequência de escape com barra invertida não é válida.',
      },
      trabajador: 'Não foi possível executar a operação em segundo plano.',
      diffLento: 'Os textos são diferentes demais para serem comparados a tempo.',
      base64: 'Base64 inválido.',
      utf8: 'O conteúdo decodificado não é texto UTF-8.',
      url: 'Sequência de URL inválida.',
      coste: (max: number) => `O custo do bcrypt deve estar entre 4 e ${max}.`,
      jwtPartes: 'O JWT deve ter três partes separadas por ponto.',
      jwtCabecera: 'Não foi possível ler o cabeçalho do JWT.',
      jwtCarga: 'Não foi possível ler o payload do JWT.',
      longitud: 'O comprimento deve estar entre 4 e 256.',
      sinConjuntos: 'Escolha pelo menos um tipo de caractere.',
      sinDominios: 'Digite pelo menos um nome ou IP.',
      muchosDominios: (max: number) => `No máximo ${max} nomes por certificado.`,
    },
    qr: {
      texto: 'Texto ou URL',
      textoAyuda: 'O QR é gerado no computador; nada sai para a rede.',
      tunel: 'Link de túnel de um projeto',
      sinTuneles: 'Não há túneis ativos',
      descargar: 'Baixar PNG',
      vacio: 'Digite algo para gerar o código.',
      largo: 'O texto é longo demais para um QR.',
    },
    json: {
      entrada: 'JSON',
      formatear: 'Formatar',
      minificar: 'Minificar',
      validar: 'Validar',
      valido: 'JSON válido.',
      resultado: 'Resultado',
      arbol: 'Árvore',
      mas: (n: number) => `… ${n} mais`,
    },
    regex: {
      recortado: 'Só são testados os primeiros 200 000 caracteres do texto.',
      patron: 'Padrão',
      banderas: 'Flags',
      texto: 'Texto de teste',
      coincidencias: (n: number, truncado: boolean) =>
        `${n} ${n === 1 ? 'correspondência' : 'correspondências'}${truncado ? ' (são mostradas as primeiras)' : ''}`,
      sinCoincidencias: 'Sem correspondências.',
      tiempo: 'A expressão demorou demais e foi interrompida (possível backtracking catastrófico).',
      grupo: (n: number) => `Grupo ${n}`,
      referencia: 'Referência rápida',
      tabla: [
        ['.', 'Qualquer caractere (exceto quebra de linha sem s)'],
        ['\\d \\w \\s', 'Dígito, letra/número/_ e espaço'],
        ['\\D \\W \\S', 'O contrário dos anteriores'],
        ['[abc] [^abc]', 'Um da lista / nenhum da lista'],
        ['^ $', 'Início e fim (de linha com m)'],
        ['\\b', 'Limite de palavra'],
        ['* + ?', 'Zero ou mais, um ou mais, opcional'],
        ['{n,m}', 'Entre n e m repetições'],
        ['*? +?', 'Versão preguiçosa'],
        ['(…) (?<nombre>…)', 'Grupo de captura e com nome'],
        ['(?:…)', 'Grupo sem captura'],
        ['(?=…) (?!…)', 'Seguido de / não seguido de'],
        ['a|b', 'Alternativa'],
        ['g i m s u y', 'Global, sem maiúsculas, multilinha, ponto total, Unicode, fixo'],
      ] as [string, string][],
    },
    diff: {
      vacio: 'Escreva ou carregue algum texto para comparar.',
      original: 'Original',
      modificado: 'Modificado',
      cargarArchivo: 'Carregar arquivo',
      comparar: 'Comparar',
      resumen: (mas: number, menos: number) => `+${mas} · −${menos} linhas`,
      iguales: 'Os textos são iguais.',
      soloFinal: 'Diferem apenas na quebra de linha final.',
      archivoGrande: 'O arquivo passa de 5 MB; escolha um menor.',
      textoGrande: 'Cada texto pode ter no máximo 5 MB.',
      truncado: (mostradas: number, total: number) =>
        `São mostradas as primeiras ${mostradas} de ${total} linhas.`,
    },
    tiempo: {
      timestamp: 'Timestamp (segundos ou milissegundos)',
      fecha: 'Data (AAAA-MM-DD HH:mm:ss)',
      zona: 'Fuso horário',
      ahora: 'Agora',
      segundos: 'Segundos',
      milisegundos: 'Milissegundos',
      iso: 'ISO 8601 (UTC)',
      enZona: 'No fuso escolhido',
      desplazamiento: 'Deslocamento',
      relativo: 'Relativo',
      detectado: (unidad: 's' | 'ms' | 'us' | 'ns'): string =>
        ({
          s: 'Lido em segundos',
          ms: 'Lido em milissegundos',
          us: 'Lido em microssegundos',
          ns: 'Lido em nanossegundos',
        })[unidad],
      timestampInvalido: 'Digite somente algarismos (pode ter sinal).',
      fechaInvalida: 'Use o formato AAAA-MM-DD HH:mm[:ss] com uma data real.',
      zonaInvalida: 'Fuso horário desconhecido.',
    },
    puertos: {
      filtro: 'Filtrar por porta, PID ou nome',
      actualizar: 'Atualizar',
      columnas: {
        puerto: 'Porta',
        protocolo: 'Protocolo',
        proceso: 'Processo',
        pid: 'PID',
        direcciones: 'Endereços',
        acciones: 'Ações',
      },
      propio: 'WolfCore Dev',
      sistema: 'Sistema',
      finalizar: 'Encerrar',
      noFinalizable: 'Os processos do sistema e os do WolfCore Dev não são encerrados daqui.',
      confirmarTitulo: 'Encerrar processo',
      confirmarTexto: (nombre: string, pid: number) =>
        `"${nombre}" (PID ${pid}) será fechado sem salvar. Para confirmar, digite o nome do processo:`,
      finalizado: (nombre: string) => `${nombre} foi encerrado.`,
      vacio: 'Não há portas em uso ou não foi possível lê-las.',
    },
    bom: {
      ocupado: 'O arquivo é somente leitura ou está aberto em outro programa. Não foi modificado.',
      explicacionResumen: 'Mostra que ficheiros têm BOM e guarda uma cópia antes de limpar',
      explicacion:
        'Primeiro é mostrado quais arquivos têm BOM; ao limpar, é salva uma cópia .bak-bom de cada um. node_modules, vendor, .git e binários são ignorados.',
      elegirArchivos: 'Escolher arquivos',
      elegirCarpeta: 'Escolher pasta',
      seleccion: (n: number) => `${n} ${n === 1 ? 'caminho escolhido' : 'caminhos escolhidos'}`,
      analizar: 'Analisar',
      limpiar: 'Remover BOM',
      confirmar: (n: number) =>
        `O BOM de ${n} ${n === 1 ? 'arquivo' : 'arquivos'} será removido (com cópia). Continuar?`,
      conBom: (n: number) => `${n} ${n === 1 ? 'arquivo com BOM' : 'arquivos com BOM'}`,
      sinBom: 'Nenhum arquivo tem BOM.',
      limpiados: (n: number) => `${n} ${n === 1 ? 'arquivo foi limpo' : 'arquivos foram limpos'}.`,
      copia: 'Cópia',
    },
    certificados: {
      nombreInvalido: (nombre: string): string =>
        `«${nombre}» não é um nome nem um IP válido: use letras sem acentos, números e hífens (sem espaços nem símbolos).`,
      comodinInvalido: (nombre: string): string =>
        `«${nombre}» não é um curinga válido: use *. no início e um domínio de duas ou mais partes (por exemplo *.meusite.test).`,
      ipInvalida: (nombre: string): string =>
        `«${nombre}» não é um IP válido: cada número vai de 0 a 255.`,
      demasiadoLargo: (nombre: string): string =>
        `«${nombre}» é longo demais: no máximo 253 caracteres no total e 63 por parte entre pontos.`,
      sinCa:
        'Falta a autoridade certificadora (CA) do WolfCore Dev: instale-a para poder emitir certificados.',
      instalarCa: 'Instalar a CA',
      explicacionResumen: 'Assina um certificado com a CA local do WolfCore Dev',
      explicacion:
        'Assina um certificado com a CA local do WolfCore Dev. O .crt é salvo onde você escolher e a chave (.key) ao lado dele; a chave nunca passa pela interface.',
      dominios: 'Nomes ou IPs (separados por espaço, vírgula ou linha)',
      ejemplo: 'meuapp.test, *.meuapp.test, 127.0.0.1',
      emitir: 'Emitir e salvar',
      guardado: 'Certificado salvo',
      certificado: 'Certificado',
      clave: 'Chave',
    },
    cripto: {
      texto: 'Texto',
      hash: 'Hash',
      calcular: 'Calcular',
      bcrypt: 'bcrypt',
      bcryptCoste: 'Custo do bcrypt',
      bcryptTrunca: 'O bcrypt só usa os primeiros 72 bytes do texto.',
      bcryptVerificar: 'Hash bcrypt para verificar',
      verificar: 'Verificar',
      coincide: 'O texto confere com o hash.',
      noCoincide: 'O texto não confere com o hash.',
      base64: 'Base64',
      base64Url: 'Variante URL',
      codificar: 'Codificar',
      decodificar: 'Decodificar',
      url: 'Codificar URL',
      decodificarUrl: 'Decodificar URL',
      codificarBase64: 'Codificar base64',
      decodificarBase64: 'Decodificar base64',
      pestanaCodificar: 'Base64 / URL',
      pestanaGenerar: 'UUID e senhas',
      uuid: 'UUID v4',
      generar: 'Gerar',
      generarDiez: 'Gerar 10',
      contrasena: 'Senha aleatória',
      longitud: 'Comprimento',
      mayusculas: 'A-Z',
      minusculas: 'a-z',
      numeros: '0-9',
      simbolos: 'Símbolos',
      jwt: 'Decodificar JWT',
      jwtVence: (fecha: string) => 'Expira: ' + fecha,
      jwtEmitido: (fecha: string) => 'Emitido: ' + fecha,
      jwtToken: 'Token',
      cabecera: 'Cabeçalho',
      carga: 'Payload',
      firmaNoVerificada:
        'Assinatura não verificada: o conteúdo é mostrado como está e pode ter sido alterado.',
      vencido: 'O token está vencido (exp).',
      vigente: 'O token não venceu (exp).',
      salida: 'Resultado',
    },
    markdown: {
      copiarHtml: 'Copiar HTML',
      entrada: 'Markdown',
      vista: 'Pré-visualização',
      ejemplo:
        '# Título\n\nTexto com **negrito**, _itálico_ e um [link](https://example.com).\n\n- Um\n- Dois\n\n```\ncódigo\n```\n',
      seguro:
        'O HTML bruto é mostrado como texto, os links perigosos são descartados e as imagens não são carregadas.',
      imagenOmitida: (alt: string) => `[imagem${alt ? `: ${alt}` : ''}]`,
    },
    entorno: {
      editorPath: {
        riesgoCarpeta:
          'Esta pasta pode ser modificada por um programa sem permissões de administrador; adicioná-la ao PATH do sistema é arriscado.',
        abrirRespaldo: 'Abrir a cópia como proposta',
        respaldoAjeno:
          'Essa cópia é de uma sessão anterior: não é aplicada com um só clique. Abra-a como proposta e guarde-a pelo caminho normal (pré-visualização, «Sim» e permissão de administrador).',
        rutaRealDe: 'Caminho real: {ruta}',
        deshacerVista: 'Isto é o que ficará guardado se confirmar:',
        razones: {
          vacia: 'vazia',
          punto_y_coma: 'contém «;»',
          comillas: 'tem aspas',
          control: 'tem caracteres de controle',
          caracteres: 'tem caracteres inválidos (< > | ? *)',
          porcentaje: 'um «%» sem par',
          larga: 'é longa demais',
        },
        ayuda:
          'Cada linha é uma pasta do PATH. «Valor» é o que está salvo (com %VARIÁVEIS%) e «Caminho real» é o resultado ao expandir. As alterações só são salvas ao pressionar «Salvar».',
        ambitoUsuario: 'Do usuário',
        ambitoSistema: 'Do sistema',
        sistemaAviso:
          'O PATH do sistema afeta todos os usuários deste computador. Aqui é só leitura: para alterá-lo é preciso pressionar «Editar» e, ao salvar, confirmar com «Sim» e aceitar a permissão de administrador do Windows.',
        editarSistema: 'Editar',
        colValor: 'Valor',
        colReal: 'Caminho real',
        colEstado: 'Estado',
        noExiste: 'Não existe',
        repetida: 'Repetida',
        sinVariable: 'Variável indefinida',
        red: 'Caminho de rede (não verificado)',
        subir: 'Subir',
        bajar: 'Descer',
        editar: 'Editar',
        borrar: 'Remover',
        aceptar: 'OK',
        anadirCarpeta: 'Adicionar pasta…',
        anadirEscrita: 'Ou digite um caminho ou %VARIÁVEL%\\pasta',
        anadir: 'Adicionar',
        quitarInexistentes: 'Remover inexistentes ({n})',
        quitarRepetidas: 'Remover repetidas ({n})',
        recargar: 'Recarregar',
        abrirVariables: 'Abrir Variáveis de ambiente',
        resultado: 'Resultado',
        longitud: '{n} de {max} caracteres',
        longitudAviso: 'Passa de {n} caracteres: alguns programas antigos o cortam.',
        excede: 'Passa do máximo de {n} caracteres: não pode ser salvo. Remova entradas.',
        cambios: 'Alterações',
        agregada: 'Adicionada',
        quitada: 'Removida',
        movida: 'Movida',
        sinCambios: 'Não há alterações não salvas.',
        invalida: 'Entrada inválida: {razon}',
        guardar: 'Salvar',
        cancelar: 'Cancelar',
        deshacer: 'Desfazer o último salvamento',
        respaldoFecha: 'Última cópia de segurança: {fecha}',
        guardado: 'Salvo. Foi feita uma cópia de segurança datada do valor anterior.',
        terminales: 'Os terminais já abertos não veem a alteração: abra um terminal novo.',
        sistemaTitulo: 'Alterar o PATH do SISTEMA?',
        sistemaTexto:
          'Afeta todos os usuários deste computador. O Windows pedirá a permissão de administrador. Antes, uma cópia datada do valor atual é salva e você poderá desfazer daqui.',
        sistemaSi: 'Sim, alterar o PATH do sistema',
        deshacerTitulo: 'Desfazer o último salvamento?',
        deshacerTexto:
          'O valor da cópia de {fecha} será restaurado. O valor atual também fica salvo, então você pode desfazer de novo.',
        deshacerSi: 'Sim, desfazer',
        vacio: 'O PATH está vazio.',
      },
      discos: {
        repuestoValor: '{n} % (alarme do fabricante: {u} %)',
        ficha: {
          estimadoWolf: 'Estimativa do WolfCore',
          estados: {
            ok: 'Correto',
            atencion: 'Atenção',
            critico: 'Crítico',
            sinDato: 'Sem dado',
          },
          recomendacion: {
            excelente: 'Não é preciso fazer nada. Mantenha o seu backup habitual.',
            buena:
              'Continue a fazer backup do que é importante e consulte este ecrã de vez em quando.',
            regular: 'Faça um backup em breve e verifique este disco com mais frequência.',
            mala: 'Faça agora um backup de tudo o que é importante e prepare a sua substituição.',
            noDisponible:
              'Sem dados não é possível recomendar nada de concreto; faça backups como sempre.',
          },
          explicacion: {
            excelente:
              'O disco está em ótimo estado: o Windows não vê problemas e não há sinais de desgaste.',
            buena: 'O disco funciona bem. Há algum desgaste normal pelo uso, mas nada preocupante.',
            regular:
              'O disco tem avisos (desgaste, temperatura ou erros). Ainda funciona, mas convém vigiá-lo.',
            mala: 'O disco mostra sinais sérios de falha. Pode deixar de funcionar a qualquer momento.',
            noDisponible:
              'O Windows não forneceu dados suficientes para avaliar este disco. Pode tentar a leitura com permissões de administrador.',
          },
          niveles: {
            excelente: 'Excelente',
            buena: 'Boa',
            regular: 'Regular',
            mala: 'Ruim',
            noDisponible: 'Indisponível',
          },
          salud: 'Saúde',
          rendimiento: 'Desempenho',
          estimado: 'Estimado',
          tiempoEncendido: 'Tempo ligado (dias)',
          escrito: 'Total de dados gravados',
          escritoMotivo:
            'O Windows não fornece este dado sem um programa completo de leitura S.M.A.R.T. Esta ferramenta não instala nada nem pede mais permissões para obtê-lo.',
          vidaRestante: 'Vida útil restante estimada (anos)',
          vidaAgotada: 'Esgotada',
          vidaSinBase: 'Ainda não é possível estimar: o desgaste medido é 0 % ou faltam dados.',
          vidaHdd: 'Não se aplica: um disco rígido não informa desgaste.',
          vidaUsada: 'Vida útil gasta',
          estimacion:
            'A saúde e o desempenho são estimativas aproximadas calculadas com o que o Windows fornece (estado, temperatura, erros e desgaste). Não são um valor de fabricante nem um teste de velocidade.',
          rendimientoSin: 'Sem leitura de temperatura nem de erros não há base para estimar.',
          atributos: 'Atributos que o Windows fornece (tipo S.M.A.R.T.)',
          colAtributo: 'Atributo',
          colValor: 'Valor',
          colEstado: 'Estado',
        },
        titulo: 'Saúde dos discos',
        intro:
          'O estado de cada disco segundo o Windows, sem instalar nada. Somente leitura: nada nos discos é alterado.',
        actualizar: 'Atualizar',
        leerAdmin: 'Ler com permissões de administrador',
        leerAdminAyuda:
          'O Windows pedirá a sua permissão (UAC) somente ao clicar neste botão. Ele apenas lê dados e nunca age por conta própria.',
        sinDiscos: 'O Windows não informou nenhum disco físico.',
        numeroDisco: 'Disco {n}',
        unidades: 'Unidades: {u}',
        sinUnidades: 'Sem letra de unidade',
        formato: {
          particion: 'Tabela de partições',
          sistemaArchivos: 'Sistema de arquivos',
          ayuda: {
            gpt: 'GPT é o formato moderno: aceita discos com mais de 2 TB e muitas partições, e é o usado pelos computadores com inicialização UEFI.',
            mbr: 'MBR é o formato antigo: só aproveita até 2 TB e 4 partições primárias; é usado por computadores com inicialização BIOS clássica.',
            raw: 'RAW: o disco não está inicializado (ainda não tem tabela de partições).',
          },
        },
        datosWolf: 'Dados do WolfCore Dev',
        proyectos: 'Projetos',
        tipoDesconocido: 'Tipo não informado',
        veredictos: {
          bien: 'Bom',
          atencion: 'Atenção',
          critico: 'Crítico',
          no_disponible: 'Indisponível',
        },
        motivos: {
          repuesto_bajo:
            'A reserva disponível do NVMe caiu para {repuesto} % (o alarme do fabricante é em {umbralRepuesto} %).',
          errores_medio: 'O disco NVMe registra {medio} erros de mídia e integridade de dados.',
          aviso_nvme:
            'O disco NVMe ativou o seu próprio aviso crítico (reserva baixa, temperatura, confiabilidade degradada ou somente leitura).',
          estado_warning: 'O Windows informa o estado «Warning» (aviso).',
          estado_unhealthy: 'O Windows informa o estado «Unhealthy» (com falhas).',
          estado_operacional: 'O estado operacional indica uma falha ({estado}).',
          errores_sin_corregir:
            'Há erros não corrigidos (leitura: {lectura}, gravação: {escritura}).',
          prediccion_fallo: 'O disco prevê uma falha (SMART).',
          desgaste: 'Desgaste de {desgaste}% (limite: {umbral}%).',
          temperatura: 'Temperatura de {temperatura} °C (limite: {limite} °C).',
          errores_corregidos_suben:
            'Os erros de leitura corrigidos aumentaram em relação à leitura anterior ({cantidad} no total).',
        },
        contadores: {
          repuesto: 'Reserva disponível (NVMe)',
          usoVida: 'Vida útil usada (NVMe)',
          erroresMedio: 'Erros de mídia e integridade (NVMe)',
          datosLeidos: 'Total de dados lidos (NVMe)',
          apagados: 'Desligamentos inseguros (NVMe)',
          temperatura: 'Temperatura',
          desgaste: 'Desgaste',
          lecturaCorregidos: 'Erros de leitura corrigidos',
          lecturaNoCorregidos: 'Erros de leitura não corrigidos',
          escrituraCorregidos: 'Erros de gravação corrigidos',
          escrituraNoCorregidos: 'Erros de gravação não corrigidos',
          horas: 'Horas ligado',
          prediccion: 'Previsão de falha',
        },
        noDisponible: 'Indisponível',
        noDisponibleMotivo: 'Indisponível ({motivo})',
        motivoSin: {
          admin: 'exige permissões de administrador',
          bus: 'este tipo de conexão (USB ou RAID) não expõe contadores',
          no_soportado: 'o disco ou o seu controlador não os oferece',
          no_leidos: 'o Windows não devolveu valores',
        },
        prediccionSin: {
          sin_acceso: 'exige permissões de administrador',
          no_disponible: 'este computador não a oferece',
        },
        prediccionSinFallo: 'Nenhuma falha prevista',
        prediccionFallo: 'Falha prevista',
        bienSoloEstado: 'Bom (apenas o estado informado pelo Windows)',
        noAplicaHdd: 'Não se aplica (HDD)',
        ultimoDatoAdmin: 'Último dado com permissões de administrador: {fecha}',
        ultimoDatoContadores: 'Último dado dos contadores: {fecha}',
        horasValor: '{n} h',
        criterios: {
          titulo: 'Como o veredito é decidido?',
          critico:
            'Crítico: o Windows informa o estado Warning ou Unhealthy ou uma falha operacional, há erros não corrigidos ou o disco prevê uma falha.',
          atencion:
            'Atenção: desgaste de {desgaste}% ou mais, temperatura acima do máximo do fabricante (sem ele, {ssd} °C ou mais em SSD e NVMe, {hdd} °C ou mais em HDD) ou erros de leitura corrigidos que aumentam em relação à leitura anterior.',
          bien: 'Bom: estado Healthy e nada do que foi dito acima.',
          noDisponible: 'Indisponível: o Windows não forneceu dados suficientes desse disco.',
        },
        sinAdmin: {
          titulo: 'Faltam dados que só um administrador vê',
          texto:
            'O Windows entrega a temperatura, as horas de uso e os erros de leitura apenas a um programa com permissões de administrador. Por isso «Desempenho» e outros dados aparecem como «Não disponível». Não é uma falha do disco.',
          conocido:
            'Sem essas permissões já se sabe: modelo, tipo, conexão, tamanho, partições e estado de saúde (acima).',
        },
        leidoAdmin: 'Dados lidos com permissões de administrador.',
        requiereAdminAviso:
          'Alguns dados exigem permissões de administrador. Você pode lê-los com o botão acima: o Windows pedirá a sua permissão somente então.',
        nota: 'Esta leitura serve de orientação, não de garantia: um bom sinal não evita uma falha. Mantenha backups do que é importante.',
        privacidad: 'Números de série e identificadores únicos não são lidos nem exibidos.',
      },
      eventosDisco: {
        titulo: 'Eventos do disco',
        intro:
          'Registros do log System do Windows sobre os discos nos últimos {dias} dias. Somente leitura.',
        actualizar: 'Atualizar eventos',
        copiar: 'Copiar eventos',
        copiado: 'Eventos copiados',
        vacio: 'Não há eventos de disco nos últimos {dias} dias.',
        sinDisco: 'Disco não indicado',
        disco: 'Disco {n}',
        unidad: 'Unidade {u}',
        gravedad: {
          info: 'Informativo',
          aviso: 'Aviso',
          critico: 'Crítico',
        },
        explicaciones: {
          disco_7: 'O disco tem um bloco defeituoso.',
          disco_11: 'O controlador detectou um erro no disco.',
          disco_51: 'Ocorreu um erro no disco durante uma operação de paginação.',
          disco_52: 'O disco prevê que vai falhar.',
          disco_55: 'Foi detectada corrupção no sistema de arquivos de uma unidade.',
          disco_129:
            'O Windows precisou reiniciar o controlador do disco porque ele não respondia.',
          disco_98: 'O Windows verificou o volume e ele está em bom estado.',
          disco_140:
            'O sistema não conseguiu gravar dados no registro de transações do volume; pode haver corrupção.',
          disco_153: 'Uma operação do disco falhou e foi repetida.',
          disco_157: 'O disco foi desconectado de forma inesperada.',
        },
        tope: 'No máximo {n} eventos são exibidos.',
        cabeceraCopia: 'Eventos do disco (últimos {dias} dias)',
      },
      equipo: {
        titulo: 'Meu computador',
        copiarResumen: 'Copiar resumo',
        resumenCopiado: 'Resumo copiado',
        privacidad: 'O resumo não inclui números de série nem identificadores únicos.',
        desconocido: 'desconhecido',
        sinGpu: 'Nenhuma detectada',
        so: 'Sistema operacional',
        cpu: 'Processador',
        ram: 'Memória RAM',
        gpu: 'Placa de vídeo',
        placa: 'Placa-mãe',
        disco: 'Disco {u}',
        compilacion: 'compilação {n}',
        nucleosHilos: '{n} núcleos, {h} threads',
        ramDetalle: '{total} no total, {libre} livres',
        vram: '{v} de VRAM',
        discoDetalle: '{libre} livres de {total}',
        ssd: 'SSD',
        nvme: 'SSD NVMe',
        hdd: 'HDD',
        resumenTitulo: 'Resumo do computador · WolfCore Dev {v}',
        resumenTituloSinVersion: 'Resumo do computador · WolfCore Dev',
      },
      aplicacion: 'Versão do WolfCore Dev',
      navegador: 'Motor da interface',
      plataforma: 'Plataforma',
      idioma: 'Idioma',
      zona: 'Fuso horário',
      nucleos: 'Núcleos lógicos',
      actualizar: 'Atualizar',
      path: 'PATH',
      pathVacio: 'O PATH está vazio.',
      herramientas: 'Ferramentas do WolfCore Dev',
      noInstalada: 'Não instalada',
      sinRespuesta: 'Não respondeu a tempo',
      variables: 'Variáveis de ambiente',
      filtro: 'Filtrar variáveis',
      enmascarada: 'Valor oculto: o nome parece o de um segredo.',
    },
    busqueda: {
      explicacion:
        'Busca em nomes e em conteúdo, sem seguir links e sem ler binários. Por padrão ignora node_modules, vendor e .git.',
      origen: 'Onde buscar',
      proyecto: 'Projeto',
      elegirCarpeta: 'Escolher pasta',
      elegirArchivo: 'Escolher arquivo',
      sinOrigen: 'Escolha um projeto, uma pasta ou um arquivo.',
      consulta: 'Texto a buscar',
      modoNombre: 'Nomes',
      modoContenido: 'Conteúdo',
      modoAmbos: 'Ambos',
      regex: 'Expressão regular',
      mayusculas: 'Diferenciar maiúsculas',
      incluir: 'Só arquivos (separe com vírgulas, ex.: *.php)',
      excluir: 'Ignorar também (separe com vírgulas)',
      buscar: 'Buscar',
      cancelar: 'Cancelar',
      buscando: 'Buscando…',
      sinResultados: 'Sem correspondências.',
      truncado: 'Há mais resultados do que os exibidos: refine a busca.',
      cancelada: 'Busca cancelada.',
      abrir: 'Abrir no editor',
      incluirPesadas: 'Incluir pastas pesadas (node_modules, vendor, .git…)',
      contexto: 'Linhas de contexto',
      grupoNombres: (n: number) => `Por nome (${n})`,
      grupoContenido: (n: number) => `Por conteúdo (${n})`,
      carpeta: 'pasta',
      listaAria: 'Resultados da busca',
      atajos: '↑ ↓ para mover, Enter para abrir no editor, Esc para cancelar ou voltar ao texto.',
      sensible: (n: number) =>
        `Arquivo sensível: ocorrência na linha ${n} (o conteúdo não é exibido).`,
      mostrarMas: (n: number) => `Mostrar mais ${n}`,
      linea: (n: number) => `linha ${n}`,
      sinGrupo: 'Sem resultados neste grupo.',
      topeBytes: 'O limite de leitura foi atingido: refine a busca.',
      coincidencias: (n: number) => `${n} ${n === 1 ? 'correspondência' : 'correspondências'}`,
      resumen: (archivos: number, examinados: number) =>
        `em ${archivos} ${archivos === 1 ? 'arquivo' : 'arquivos'} (${examinados} verificados)`,
    },
    compartir: {
      instaladores:
        'Os programas e instaladores (.exe, .msi) também são partilhados mesmo acima de 8 MB, se de facto o forem pelo conteúdo.',
      navegadorBloquea:
        'O Chrome, o Edge e o SmartScreen podem avisar ou bloquear o download de programas (.exe, .msi) de endereços pouco conhecidos: é uma proteção do navegador de quem baixa, não uma falha. Quem baixa pode escolher «Manter», ou você pode enviar o programa dentro de um .zip.',
      clave: {
        pedir: 'Pedir usuário e senha além do link',
        usuario: 'Usuário',
        clave: 'Senha',
        generar: 'Gerar outra',
        copiar: 'Copiar senha',
        ayuda:
          'Quem abrir o link verá uma caixa do navegador a pedir estes dados. Viajam cifrados pelo túnel (HTTPS) e o WolfCore Dev nunca os escreve no registro. Partilhe-os por outro meio, não junto com o link.',
      },
      explicacionResumen:
        'Publica uma pasta ou ficheiro na internet, só de leitura e com ligação temporária',
      explicacion:
        'Publica na internet, com um link temporário, uma pasta ou um arquivo deste computador. É somente leitura: quem tiver o link pode ver e baixar, mas não enviar nem alterar nada. O link leva um código secreto, vence na hora que escolher e é fechado ao sair do WolfCore Dev. Arquivos .env, chaves, a pasta .git e sites com dados reais nunca são compartilhados.',
      eleccion: 'O que compartilhar',
      elegirCarpeta: 'Escolher pasta…',
      elegirArchivo: 'Escolher arquivo…',
      elegido: 'Escolhido',
      duracion: 'Deixar de compartilhar em',
      duraciones: { m15: '15 minutos', h1: '1 hora', h4: '4 horas', h24: '24 horas', d7: '7 dias' },
      recibir: {
        subcarpeta:
          'Será salvo em uma subpasta nova e vazia («Recibidos» com a data e a hora) dentro desta, nunca junto ao que ela já contém.',
        neutralizado: 'Renomeado para .txt',
        neutralizadoAyuda:
          'O Windows o abriria ou interpretaria só ao exibir a pasta (atalhos, desktop.ini…): foi acrescentado .txt para que não faça nada.',
        sinEspacio:
          'Um envio foi recusado porque o disco não tem espaço livre suficiente (sempre se deixa 1 GB ou 5 % livre).',
        avisoTunel:
          'O túnel pode limitar cada envio: com o Cloudflare rápido, arquivos acima de cerca de 100 MB podem falhar mesmo que o limite seja maior.',
        resumen:
          'Publica uma pasta ou arquivo com link temporário, ou recebe arquivos de outras pessoas',
        explicacion:
          'Com «Receber arquivos», o link abre uma página de envio: quem o tiver pode enviar arquivos para a pasta que você escolher, até os limites definidos. Os nomes são saneados, nada é sobrescrito, cada arquivo fica marcado como vindo da internet (o Windows o trata com a cautela de um download) e os tipos executáveis são sinalizados. O recebimento também expira e se fecha ao sair do WolfCore Dev.',
        duracion: 'Parar de receber em',
        dejar: 'Parar de receber',
        cierreAyuda:
          'Fecha sozinho ao expirar ou ao encher o limite total. Se houver espaço mas o próximo arquivo não couber, continua aberto até expirar ou até você fechá-lo.',
        sinMarca: 'Sem marca de internet',
        activar: 'Receber arquivos em vez de compartilhar',
        aviso:
          'Quem tiver o link poderá enviar arquivos para a pasta que escolher, até os limites que definir. O que chegar pode trazer vírus: não abra nada que não esperava, principalmente o que estiver marcado como executável.',
        destino: 'Pasta de destino',
        elegirDestino: 'Escolher pasta de destino…',
        topeArchivo: 'Limite por arquivo (MB)',
        topeTotal: 'Limite total (MB)',
        topesAyuda:
          'Ao atingir o limite total, ou a hora de expiração, o recebimento se fecha sozinho. Os nomes são saneados e nada é sobrescrito: se já existir, adiciona-se (1), (2)…',
        topeInvalido: 'O limite por arquivo não pode ser maior que o total.',
        iniciar: 'Receber…',
        vacioTitulo: 'Não está recebendo arquivos',
        vacioTexto:
          'Escolha a pasta onde será salvo o que lhe enviarem. Nada é aberto até que confirme.',
        confirmarTitulo: 'Receber arquivos da internet',
        confirmarPregunta: 'Abrir uma página de envio na internet?',
        confirmarAviso: (dur: string, total: string) =>
          `Durante ${dur} a partir do momento em que o link estiver pronto, qualquer pessoa com o link poderá enviar até ${total} para esta pasta.`,
        confirmarBoton: 'Abrir a página de envio',
        activa: 'Recebendo arquivos',
        contador: (archivos: number, recibido: string, total: string) =>
          `Arquivos: ${archivos} · ${recibido} de ${total}`,
        porArchivo: (max: string) => `até ${max} por arquivo`,
        abrirCarpeta: 'Abrir pasta',
        recibidos: 'Arquivos recebidos',
        vacioRecibidos: 'Ainda não chegou nada.',
        ejecutable: 'Executável',
        ejecutableAyuda:
          'Os marcados como executáveis podem executar código ao serem abertos: abra-os só se os esperava e confia em quem os enviou.',
        col: { hora: 'Hora', nombre: 'Nome', tamano: 'Tamanho' },
        finTope: 'O limite foi atingido: a página de envio e o túnel foram fechados.',
        venceFecha: (cuando: string, restan: string) => `Expira em ${cuando} (${restan})`,
      },
      tunel: 'Túnel',
      tuneles: {
        'cloudflare-rapido': 'Cloudflare (rápido, sem conta)',
        ngrok: 'ngrok (com o seu token)',
      },
      ngrokSinToken: 'O ngrok precisa do seu token: guarde-o nas opções do túnel de um site.',
      compartir: 'Compartilhar…',
      modo: {
        enlace: 'Link (túnel)',
        ftp: 'Rede local por FTP',
        activo: 'Ativo',
        irFtp: 'Compartilhar na rede local por FTP',
      },
      ftp: {
        avisoTitulo: 'O FTP não é criptografado',
        aviso:
          'O usuário, a senha e os arquivos trafegam sem criptografia pela rede: qualquer pessoa nela poderia vê-los. Use apenas em redes de confiança (sua casa ou escritório). Para a internet ou redes públicas, use o link com túnel.',
        explicacion:
          'Abre um servidor FTP só enquanto você compartilha, com um usuário e uma senha novos para esta vez. Os computadores da sua rede local entram com um cliente FTP (FileZilla, WinSCP ou o Explorador de Arquivos).',
        soloLectura:
          'Por padrão é somente leitura: é possível ver e baixar, mas não alterar nem apagar nada.',
        permitirSubir: 'Permitir enviar arquivos',
        permitirSubirAyuda:
          'O que for enviado vai para uma subpasta nova «Recibidos …» dentro da pasta compartilhada: com nomes seguros, sem sobrescrever nada, marcado como vindo de outro computador e com estes limites. Nada é apagado nem renomeado.',
        subirSoloCarpeta: 'Para permitir envios, compartilhe uma pasta.',
        iniciar: 'Compartilhar por FTP…',
        abriendo: 'Abrindo o FTP…',
        activa: 'Compartilhado na rede local por FTP',
        direccion: 'Endereço',
        copiarDireccion: 'Copiar o endereço FTP',
        usuario: 'Usuário',
        clave: 'Senha',
        mostrarClave: 'Mostrar',
        ocultarClave: 'Ocultar',
        qr: 'Código QR do endereço FTP',
        qrAviso: 'Só contém o endereço: a senha é digitada ao conectar.',
        ayudaCliente:
          'No outro computador, abra o endereço no Explorador de Arquivos ou num cliente FTP (modo passivo) e digite o usuário e a senha. Se o Windows perguntar pelo firewall, permita só as redes privadas.',
        subidaEn: (carpeta: string) => `É possível enviar para a pasta «${carpeta}».`,
        confirmarTitulo: 'Compartilhar na rede local por FTP?',
        confirmarPregunta: 'Os computadores da sua rede local poderão ver e baixar isto:',
        confirmarAviso: (duracion: string) =>
          `Quem tiver o usuário e a senha poderá entrar durante ${duracion}. O FTP não é criptografado: use-o só numa rede de confiança. Você pode deixar de compartilhar antes.`,
        confirmarAvisoSubir: (duracion: string, total: string) =>
          `Quem tiver o usuário e a senha poderá entrar durante ${duracion} e enviar até ${total}. O FTP não é criptografado: use-o só numa rede de confiança. Você pode deixar de compartilhar antes.`,
        confirmarBoton: 'Compartilhar por FTP',
        fin: {
          vencio: 'O FTP foi fechado: o tempo acabou.',
          tope: 'O FTP foi fechado: o limite do que se podia receber foi atingido.',
        },
        finRed:
          'O FTP foi fechado: o computador mudou de rede (outro IP local) e o endereço deixou de valer. Compartilhe de novo para obter o novo.',
        entradaBloqueada: 'Endereço bloqueado por 15 min por excesso de tentativas',
        intrusoPasv: 'Outro computador tentou usar o canal de dados (cortado)',
        posibleIncompleto:
          'O FTP não informa o tamanho total: se o outro computador caiu no meio, o arquivo pode estar incompleto. Compare o tamanho com o do original.',
        registroAyuda: 'Entradas, downloads e envios dos computadores da sua rede (nunca a senha).',
        registroVacio: 'Ninguém se conectou ainda.',
        entrada: 'Entrada',
        entradaFallida: 'Entrada recusada',
        vacio: {
          titulo: 'Nada compartilhado por FTP',
          texto:
            'Escolha uma pasta ou um arquivo para compartilhá-lo com os computadores da sua rede local.',
        },
      },
      sinFtp:
        'O FTP não é compartilhado por túnel: vai sem criptografia e o túnel só deixa passar HTTP.',
      vacio: {
        titulo: 'Nada está compartilhado',
        texto:
          'Escolha uma pasta ou um arquivo para obter um link público temporário. Nada é publicado até que você confirme.',
      },
      grandes:
        'Arquivos de texto ou de tipo desconhecido com mais de 8 MB não são compartilhados, porque não podem ser revisados por completo; imagens, áudio, vídeo e pacotes (zip, 7z, gz, pdf) são. Na listagem aparecem marcados.',
      comprimidos:
        'Um arquivo compactado (.zip, .7z, .gz) é compartilhado como está, sem olhar o que há dentro: se contiver um .env ou chaves, eles serão publicados.',
      confirmar: {
        titulo: 'Compartilhar na internet',
        pregunta: 'Publicar isto na internet?',
        rutaReal: 'Caminho real (com os links resolvidos)',
        ruta: 'Caminho exato',
        aviso: (dur: string) =>
          `Ficará público na internet por ${dur} a partir do momento em que o link estiver pronto. Qualquer pessoa com o link poderá ver e baixar o que for compartilhado.`,
        boton: 'Compartilhar na internet',
      },
      abriendo: 'Abrindo o túnel…',
      activa: 'Compartilhando',
      enlace: 'Link público',
      copiar: 'Copiar link',
      qr: 'Código QR do link',
      vence: (hasta: string, restan: string) => `Vence às ${hasta} (${restan})`,
      restan: (min: number) => (min <= 1 ? 'menos de 1 minuto' : `${min} min`),
      dejar: 'Deixar de compartilhar',
      fin: {
        vencio: 'O tempo acabou: o servidor e o túnel foram fechados.',
        tunel: 'O túnel foi fechado e o compartilhamento terminou.',
      },
      registro: {
        titulo: 'Acessos',
        ayuda: 'Os últimos 200, somente na memória. Nunca mostram o código secreto do link.',
        vacioTitulo: 'Ainda não há acessos',
        vacioTexto: 'Cada vez que alguém abrir o link, aparecerá aqui.',
        col: { hora: 'Hora', ip: 'IP', ruta: 'Caminho', codigo: 'Código' },
        sinPermiso: '(sem o código correto)',
      },
    },
    miRed: {
      conexion: {
        titulo: 'A sua ligação',
        ayuda:
          'Como este computador sai para a rede. Lido deste computador sem enviar nada para a rede.',
        leyendo: 'A ler a ligação…',
        sinConexion: 'Sem ligação: nenhum adaptador tem saída para a rede.',
        tipos: { wifi: 'Wi-Fi', ethernet: 'Ethernet', vpn: 'VPN ou túnel', otro: 'Outra ligação' },
        enUso: 'Em uso',
        copiarIp: 'Copiar IP',
        velocidad: 'Velocidade da ligação',
        redWifi: 'Rede Wi-Fi',
        red: 'Rede',
        mascara: 'Máscara',
        ipv6Local: 'IPv6 de ligação local',
        puerta: 'Gateway',
        dns: 'Servidores DNS',
        asignacion: 'Atribuição',
        dhcp: 'Automática (DHCP)',
        fija: 'Fixa (manual)',
        vence: (fecha: string) => `concessão até ${fecha}`,
        perfil: 'Perfil de rede',
        masDetalles: 'Mais detalhes',
        adaptador: 'Adaptador',
        mac: 'Endereço MAC',
        servidorDhcp: 'Servidor DHCP',
        obtenida: 'Concessão obtida',
        otras: (cantidad: number) => `Outras ligações ativas (${cantidad})`,
        sinSalida: 'Sem saída para a rede por este adaptador',
        ipPublica: 'IP pública',
        verIpPublica: 'Ver IP pública',
        ayudaIpPublica:
          'Ao clicar, é consultado um serviço externo (api.ipify.org) para saber com que IP é visto na internet. Não é guardado.',
      },
      explicacionResumen: 'Veja a sua rede sem controlar nenhum computador: só lê e consulta',
      explicacion:
        'Veja a sua rede sem controlar nenhum computador: as pastas que este computador compartilha, os computadores da rede local e um teste de velocidade. Só lê e consulta: não há controle remoto, área de trabalho remota nem execução em outros computadores.',
      carpetas: {
        titulo: 'Pastas compartilhadas por este computador',
        ayuda:
          'O que outros computadores da rede podem abrir neste computador. As administrativas do Windows (C$, ADMIN$, IPC$) ficam ocultas e não podem ser removidas daqui.',
        mostrarAdministrativas: 'Mostrar as administrativas',
        administrativa: 'Administrativa',
        col: {
          nombre: 'Nome',
          ruta: 'Pasta',
          descripcion: 'Descrição',
          usuarios: 'Conexões',
          acciones: 'Ações',
        },
        dejar: 'Parar de compartilhar',
        vacioTitulo: 'Nenhuma pasta compartilhada',
        vacioTexto: 'Nenhuma pasta deste computador está compartilhada na rede.',
        confirmar: {
          titulo: 'Parar de compartilhar uma pasta',
          pregunta: (nombre: string) => `Parar de compartilhar «${nombre}»?`,
          efecto:
            'Os demais computadores deixarão de ver esta pasta. Os arquivos dela não são apagados nem movidos.',
          uac: 'Exige permissões de administrador: o Windows mostrará um aviso de controle de conta de usuário (UAC) que você deve aceitar. Se você cancelar ou não responder a tempo, nada será alterado.',
          entiendo:
            'Entendo que serão pedidas permissões de administrador e que a pasta deixará de ser compartilhada.',
          boton: 'Continuar',
        },
        resultado: {
          quitada: (nombre: string) => `«${nombre}» não está mais compartilhada.`,
          cancelado: 'O aviso do Windows foi cancelado: nada foi alterado.',
          tiempo: 'O tempo para aceitar o aviso do Windows acabou: nada foi alterado.',
        },
      },
      equipos: {
        copiarIp: 'Copiar IP',
        origen: {
          dns: 'Nome por DNS reverso',
          netbios: 'Nome por NetBIOS',
          mdns: 'Nome por mDNS',
          este_equipo: 'Nome deste computador',
        },
        estado: {
          enLinea: 'Online',
          soloArp: 'Visto na tabela ARP',
          esteEquipo: 'Este computador',
          puerta: 'Gateway',
          desconocido: 'Desconhecido',
          suyo: 'Seu',
          ayudaSoloArp:
            'Este computador falou com ele há pouco, mas ele não respondeu ao ping: pode estar desligado ou não responder.',
        },
        titulo: 'Computadores da rede local',
        ayuda:
          'A leitura usa a tabela ARP deste computador (os computadores com os quais ele já se comunicou): é imediata e não envia nada à rede.',
        leer: 'Ler a rede',
        redActiva: 'Rede ativa',
        perfil: {
          privado: 'rede privada',
          publico: 'rede pública',
          dominio: 'rede de domínio',
          desconocido: 'perfil desconhecido',
        },
        publica:
          'Em redes públicas, outros computadores não são explorados. Para mudar a rede para Privada no Windows: Configurações › Rede e Internet › Propriedades › Perfil de rede.',
        tunel: 'A rede ativa é uma VPN ou um túnel, então outros computadores não são explorados.',
        ipEsteEquipo: 'IP deste computador',
        perfilDesconocido:
          'Não foi possível verificar se a rede é privada ou pública, então outros computadores não são explorados.',
        sinRed: 'Não há uma rede privada ativa para explorar.',
        escanear: 'Procurar computadores',
        progreso: (hechos: number, total: number) => `${hechos} de ${total} endereços verificados…`,
        escaneoListo: (cantidad: number, red: string) =>
          `Busca concluída em ${red}: ${cantidad} computadores na lista.`,
        escaneoCancelado: (hechos: number, total: number) =>
          `Busca cancelada após verificar ${hechos} de ${total} endereços.`,
        vacioTitulo: 'Nenhum computador para mostrar',
        vacioTexto:
          'Clique em «Ler a rede» para ver os computadores que este já conhece, sem enviar nada à rede. Se já leu, tente «Procurar computadores».',
        col: {
          estado: 'Estado',
          ip: 'Endereço IP',
          nombre: 'Nome',
          mac: 'MAC',
          fabricante: 'Fabricante',
        },
        ping: 'Fazer ping',
        verCarpetas: 'Ver pastas',
        ayudaDesconocido: 'Você não o marcou como seu: pode ser um intruso na sua rede.',
        esMio: 'É meu',
        quitarConocido: 'Remover dos meus aparelhos',
        alias: 'Alias',
        aliasTitulo: 'Dar um nome a este dispositivo',
        aliasAyuda:
          'Um nome para reconhecê-lo na lista (p. ex. «Telefone da Ana» ou «TV da sala»). Só você o vê, neste computador.',
        bloquear: 'Bloquear no meu roteador',
        guiaBloqueo: {
          titulo: 'Bloquear este aparelho no seu roteador',
          intro:
            'A forma confiável de tirar um intruso é pelo painel do seu roteador, que é seu: assim ele fica de fora de verdade, não só enquanto o seu computador estiver ligado. O WolfCore Dev não corta a conexão de outros aparelhos (isso seria um ataque); o bloqueio real é feito pelo roteador.',
          pasos: [
            'Copie o endereço MAC do aparelho com o botão abaixo.',
            'Abra o painel do seu roteador. Ele costuma pedir usuário e senha, que vêm em uma etiqueta do próprio roteador.',
            'Procure «Controle de acesso», «Filtragem MAC» ou a lista de aparelhos conectados.',
            'Adicione esse MAC à lista de bloqueio, ou troque a senha do Wi-Fi (WPA2/WPA3) para que aparelhos desconhecidos deixem de entrar.',
          ],
          abrir: 'Abrir o roteador',
          copiarMac: 'Copiar o MAC',
          sinRouter: 'O roteador desta rede não aparece na lista. Leia a rede novamente.',
          cerrar: 'Entendi',
        },
        confirmar: {
          nombres:
            'Para descobrir os nomes, é feita uma consulta de nome (DNS, NetBIOS e mDNS) só aos computadores encontrados. Vai de 16 em 16 e no máximo 40 endereços por segundo.',
          titulo: 'Procurar computadores na sua rede',
          texto: (red: string, cantidad: number) =>
            `Será enviado um ping a cada um dos ${cantidad} endereços de ${red}, um após o outro e com limite de velocidade, para encontrar computadores.`,
          adaptador: (nombre: string) => `Adaptador de rede: ${nombre}.`,
          limites:
            'Só a sua rede privada ativa é explorada (no máximo 254 endereços). Nenhuma porta é testada e nenhum computador é acessado. Você pode cancelar a qualquer momento.',
          boton: 'Procurar computadores',
        },
      },
      ping: {
        resultado: (recibidos: number, enviados: number, media: number) =>
          `${recibidos} de ${enviados} respostas · média ${media} ms`,
        sinRespuesta: (enviados: number) => `0 de ${enviados} · sem resposta`,
      },
      recursos: {
        titulo: (ip: string) => `Pastas compartilhadas de ${ip}`,
        vacio: 'Este computador não compartilha pastas visíveis.',
        ayuda:
          'Elas abrem no Explorador de Arquivos. Se o computador pedir usuário e senha, quem pede é o Windows, não este aplicativo.',
        abrir: 'Abrir',
        fallo: {
          denegado: 'O computador não permite ver suas pastas sem credenciais.',
          inaccesible: 'Não foi possível conectar ao computador.',
          error: 'Não foi possível consultar as pastas desse computador.',
        },
      },
      velocidad: {
        titulo: 'Teste de velocidade',
        ayuda: (mb: number) =>
          `Mede a latência, o download e o upload da sua conexão com a internet. Usa cerca de ${mb} MB de dados.`,
        nota: 'Este teste mede a velocidade real da sua ligação neste momento, contra a Cloudflare. Pode ser inferior à que contratou ao seu fornecedor (50, 100 ou 200 Mb): influenciam o Wi-Fi, a hora do dia e outros dispositivos ligados. Para comparar, ligue o computador por cabo.',
        medir: 'Medir velocidade',
        fases: {
          latencia: 'Medindo a latência…',
          bajada: 'Medindo o download…',
          subida: 'Medindo o upload…',
        },
        latencia: 'Latência',
        bajada: 'Download',
        subida: 'Upload',
        cancelada: 'Medição cancelada: é mostrado o que foi medido até então.',
        incompleta: 'Uma das medições atingiu o prazo: esse valor é aproximado.',
        confirmar: {
          titulo: 'Medir a velocidade',
          texto: (bajada: number, subida: number, total: number) =>
            `Serão baixados cerca de ${bajada} MB e enviados cerca de ${subida} MB à Cloudflare (speed.cloudflare.com): cerca de ${total} MB de dados no total. Se a sua conexão tem limite de dados, considere esse consumo.`,
          privacidad:
            'Nenhum dado seu é enviado: o que se envia são zeros. Você pode cancelar a qualquer momento.',
          boton: 'Medir',
        },
      },
    },
    usoDisco: {
      mapa: {
        ayuda:
          'Cada bloco é uma pasta ou um arquivo e a sua área é proporcional ao espaço que ocupa. Clique numa pasta para entrar nela e use «Subir um nível» ou o caminho acima para voltar. As cores indicam o tipo de arquivo.',
        subir: 'Subir um nível',
        entrar: 'Entrar nesta pasta',
        camino: 'Onde está',
        sinBloques:
          'Aqui não há nada para desenhar: a pasta está vazia ou tudo o que contém é muito pequeno.',
        tipos: 'Cores por tipo de arquivo',
        seleccion: (nombre: string, tamano: string, delActual: string, deTotal: string) =>
          `${nombre}: ${tamano} (${delActual} da pasta atual, ${deTotal} do total)`,
        bloque: (nombre: string, tamano: string, porcentaje: string) =>
          `${nombre}, ${tamano}, ${porcentaje}`,
      },
      explicacionResumen: 'O que ocupa espaço: só lê nomes e tamanhos, não altera nada',
      explicacion:
        'Mostra o que ocupa espaço em uma unidade ou em uma pasta. Lê apenas nomes e tamanhos (nunca o conteúdo), não segue links nem junções e trabalha em um processo separado. Não apaga, move nem altera nada.',
      unidades: 'Unidades',
      unidad: (ruta: string, etiqueta: string) => (etiqueta ? `${ruta} ${etiqueta}` : ruta),
      espacioUnidad: (libre: string, total: string) => `${libre} livres de ${total}`,
      sinUnidades: 'Não foi possível ler a lista de unidades. Você pode escolher uma pasta.',
      elegirCarpeta: 'Escolher pasta…',
      analizando: 'Analisando…',
      leyendo: 'Lendo',
      progreso: (archivos: string, carpetas: string, bytes: string) =>
        `${archivos} arquivos · ${carpetas} pastas · ${bytes}`,
      cancelar: 'Cancelar',
      cancelado: 'Análise cancelada.',
      resumen: (total: string, archivos: string, carpetas: string) =>
        `${total} em ${archivos} arquivos e ${carpetas} pastas`,
      duracion: (segundos: string) => `Levou ${segundos} s.`,
      vistas: {
        mapa: 'Mapa',
        arbol: 'Árvore',
        carpetas: 'Pastas',
        archivos: 'Arquivos',
        extensiones: 'Extensões',
        barras: 'Barras',
      },
      arbolAyuda:
        'Ordenado por tamanho. Só aparecem as pastas e os arquivos que pesam pelo menos 0,5 % do total; o resto é resumido em “Outros”.',
      carpetasAyuda:
        'As 50 pastas com mais peso próprio: o que pesam os arquivos que elas têm diretamente, sem contar as subpastas.',
      archivosAyuda: 'Os 50 maiores arquivos.',
      extensionesAyuda: 'As 20 extensões que mais ocupam; o resto vai para “Outras extensões”.',
      col: {
        tipo: 'Tipo',
        uso: 'Uso do espaço',
        nombre: 'Nome',
        tamano: 'Tamanho',
        porcentaje: 'Do total',
        archivos: 'Arquivos',
        ruta: 'Caminho',
        extension: 'Extensão',
      },
      otros: (n: string) => `Outros (${n} arquivos pequenos)`,
      sinExtension: '(sem extensão)',
      otrasExtensiones: 'Outras extensões',
      expandir: (nombre: string) => `Expandir ${nombre}`,
      contraer: (nombre: string) => `Recolher ${nombre}`,
      abrir: 'Abrir no Explorador',
      copiar: 'Copiar caminho',
      denegada: 'Não foi possível ler',
      avisos: {
        enlaces: (n: number) =>
          `${n} ${n === 1 ? 'link ou junção não foi seguido' : 'links ou junções não foram seguidos'} e ${n === 1 ? 'conta' : 'contam'} 0.`,
        denegados: (n: number) =>
          `${n} ${n === 1 ? 'item não pôde ser lido' : 'itens não puderam ser lidos'} (sem permissão ou mudaram durante a análise). Sem permissões de administrador algumas pastas do sistema não são lidas: esta ferramenta não as pede.`,
        enlacesDuros: (n: number) =>
          `${n} ${n === 1 ? 'nome extra' : 'nomes extras'} de arquivos com links físicos não foram contados duas vezes.`,
        enlacesDurosIncompleto:
          'Havia tantos links físicos que o registro encheu: o total pode contar algum arquivo duas vezes.',
        truncado: 'A profundidade máxima foi atingida: há pastas sem contar.',
        tamanoLogico:
          'Os tamanhos são lógicos (o que cada arquivo informa), não o espaço ocupado no disco: arquivos do OneDrive somente online, compactados ou esparsos podem diferir.',
        verEnlaces: 'Ver os links que não foram seguidos',
      },
      limpieza: {
        titulo: 'Liberar espaço',
        texto:
          'Esta ferramenta apenas mede. Para apagar temporários e caches regeneráveis, ou versões de serviços sem uso, use o que já existe:',
        temporales: 'Limpeza de disco',
        versiones: 'Versões sem uso (Serviços)',
      },
      vacio: {
        titulo: 'Nenhuma análise ainda',
        texto: 'Escolha uma unidade ou uma pasta para ver o que ocupa espaço. Nada é alterado.',
      },
      sinContenido: {
        titulo: 'Nada a contar',
        texto: 'Essa pasta não tem arquivos que possam ser lidos.',
      },
      barras: {
        ayuda:
          'Cada linha é uma pasta ou arquivo da pasta atual, do maior para o menor, com sua porcentagem e seu tamanho. Clique numa pasta (as marcadas com ›) para entrar nela e use «Subir um nível» ou o caminho acima para voltar. A rosca só resume a distribuição.',
        resto: (n: string, total: string) => `E mais ${n} itens menores (${total} no total)`,
      },
    },
    diffCarpetas: {
      explicacionResumen: 'Compara duas pastas sem alterar nada nelas',
      explicacion:
        'Compara duas pastas sem alterar nada nelas: o que só está em uma, o que só está na outra e o que é diferente. Não segue links e trabalha em um processo separado.',
      carpetaA: 'Pasta A',
      carpetaB: 'Pasta B',
      elegir: 'Escolher pasta',
      sinElegir: 'Não escolhida',
      comparar: 'Comparar',
      comparando: 'Comparando…',
      cancelar: 'Cancelar',
      cancelada: 'Comparação cancelada.',
      iguales: 'As duas pastas são iguais.',
      grupoSoloA: 'Só em A',
      grupoSoloB: 'Só em B',
      grupoDistintos: 'Diferentes',
      grupo: (nombre: string, n: number) => `${nombre} (${n})`,
      vacio: 'Nenhum',
      resumen: (a: number, b: number, iguales: number) =>
        `A: ${a} arquivos · B: ${b} arquivos · ${iguales} iguais`,
      truncado:
        'Um limite foi atingido (arquivos, profundidade ou tamanho): a lista não está completa.',
      recortado: (mostrados: number, total: number) =>
        `Há mais arquivos do que os exibidos (${mostrados} de ${total}).`,
      sinComparar: (n: number) =>
        `${n} arquivos grandes com o mesmo tamanho não foram comparados pelo conteúdo.`,
      omitidos: (n: number) => `${n} links, junções ou itens especiais foram ignorados.`,
      motivoTamano: 'tamanho diferente',
      motivoContenido: 'mesmo tamanho, conteúdo diferente',
      tamano: (a: string, b: string) => `A: ${a} · B: ${b}`,
      elegirArchivo: 'Escolha um arquivo «diferente» da lista para ver a diferença.',
      soloEnUno: (lado: string) => `Este arquivo só existe em ${lado}.`,
      cargando: 'Lendo os arquivos…',
      binario: 'Os arquivos são diferentes, mas não são de texto: o diff não é exibido.',
      sensible:
        'Arquivo sensível (.env, chaves ou dados reais): é diferente, mas o conteúdo não é exibido. Você pode abri-lo no editor, que pede uma confirmação reforçada.',
      tope: (kb: number) =>
        `Os arquivos são diferentes, mas passam de ${kb} KB: o diff de texto não é exibido.`,
      demasiadoDistinto: 'Os arquivos são tão diferentes que o diff linha a linha não é exibido.',
      saltos: {
        lf: 'LF',
        crlf: 'CRLF',
        mixto: 'quebras de linha mistas',
        ninguno: 'sem quebras de linha',
      },
      saltosDistintos: (a: string, b: string) => `Quebras de linha: A usa ${a} e B usa ${b}.`,
      soloSaltos:
        'O texto das linhas é o mesmo: só mudam as quebras de linha (inclusive a do fim do arquivo) ou o BOM.',
      resumenArchivo: (agregadas: number, quitadas: number) =>
        `${agregadas} linhas adicionadas, ${quitadas} removidas`,
      truncadoArchivo: 'Só as primeiras linhas são exibidas.',
      lineasIguales: (n: number) => `… ${n} linhas iguais …`,
      abrirA: 'Abrir A no editor',
      abrirB: 'Abrir B no editor',
      atajos: '↑ ↓ para mover, Enter para ver a diferença, Esc para cancelar.',
      listaAria: (grupo: string) => `Arquivos: ${grupo}`,
      detalleAria: 'Diferenças do arquivo',
    },
    infoArchivo: {
      tipos: {
        excel: 'Planilha',
        word: 'Documento de texto',
        powerpoint: 'Apresentação',
        pdf: 'Documento PDF',
        imagen: 'Imagem',
        audio: 'Áudio',
        video: 'Vídeo',
        comprimido: 'Arquivo compactado',
        codigo: 'Código',
        texto: 'Texto',
        ejecutable: 'Programa ou script',
        basedatos: 'Banco de dados',
        carpeta: 'Pasta',
        otro: 'Arquivo',
      },
      cambiar: 'Trocar de arquivo',
      sueltaOtro: 'Ou solte aqui outro arquivo ou pasta.',
      elegir: 'Escolher arquivo',
      ayuda: 'É lido no computador para calcular os hashes (máximo de 200 MB).',
      nombre: 'Nome',
      tamano: 'Tamanho',
      tipo: 'Tipo',
      modificado: 'Modificado',
      sinTipo: 'Desconhecido',
      grande: 'O arquivo passa de 200 MB: os dados são mostrados sem os hashes.',
      calculando: 'Calculando hashes…',
      zona: 'Solte aqui um arquivo ou uma pasta para ver as informações. Ele só é lido: nada é alterado.',
      soltarEnVentana: 'Solte para ver as informações',
      ruta: 'Caminho',
      mime: 'Tipo MIME',
      creado: 'Criado',
      accedido: 'Último acesso',
      atributos: 'Atributos',
      soloLectura: 'Somente leitura',
      oculto: 'Oculto',
      ninguno: 'Nenhum',
      dimensiones: 'Dimensões',
      sensible: 'Arquivo sensível: os dados são mostrados, nunca o conteúdo.',
      esArchivo: 'Arquivo',
      esCarpeta: 'Pasta',
      tamanoTotal: 'Tamanho total',
      archivos: 'Arquivos',
      carpetas: 'Subpastas',
      analizando: 'Analisando a pasta…',
      cancelar: 'Cancelar',
      cancelado: 'Análise cancelada.',
      abrirDisco: 'Abrir em Uso do disco',
      incompleto:
        'Alguns itens não foram contados: links, acessos negados ou pastas grandes demais.',
      raizUnidadTitulo: 'Analisar a unidade inteira?',
      raizUnidadTexto:
        'Você vai analisar {ruta}, uma unidade inteira. Pode demorar muito e percorre todo o conteúdo. Continuar?',
      raizUnidadAnalizar: 'Analisar',
    },
    clienteHttp: {
      mas: 'Mais',
      pestanas: {
        etiqueta: 'Seções do cliente HTTP',
        peticion: 'Requisição',
        coleccion: 'Coleção',
        historial: 'Histórico',
        entornos: 'Ambientes',
      },
      entorno: 'Ambiente',
      sinEntorno: 'Sem ambiente',
      metodo: 'Método',
      url: 'URL',
      urlPlaceholder: 'https://api.exemplo.test/rota ou {{base}}/rota',
      enviar: 'Enviar',
      enviarAtajo: 'Enviar (Ctrl+Enter)',
      cancelar: 'Cancelar',
      nueva: 'Nova',
      guardar: 'Salvar na coleção',
      nombre: 'Nome',
      nombrePlaceholder: 'Nome da requisição',
      guardada: 'Requisição salva',
      ayudaVariables: 'Use {{variable}} para pegar valores do ambiente escolhido.',
      secciones: {
        params: 'Parâmetros',
        cabeceras: 'Cabeçalhos',
        cuerpo: 'Corpo',
        auth: 'Autenticação',
        opciones: 'Opções',
      },
      par: {
        clave: 'Nome',
        valor: 'Valor',
        agregar: 'Adicionar linha',
        quitar: 'Remover linha',
        activa: 'Linha ativa',
        falta: 'Falta o segredo: digite-o para poder enviar.',
      },
      cuerpo: {
        tipo: 'Tipo de corpo',
        ninguno: 'Nenhum',
        json: 'JSON',
        form: 'Formulário (urlencoded)',
        multipart: 'Multipart (somente texto)',
        raw: 'Texto simples',
        tipoContenido: 'Content-Type',
        texto: 'Conteúdo',
        multipartAyuda: 'Somente campos de texto: nenhum arquivo do disco é enviado.',
      },
      auth: {
        tipo: 'Tipo',
        ninguna: 'Nenhuma',
        bearer: 'Bearer',
        basic: 'Basic',
        apikey: 'API key',
        token: 'Token',
        usuario: 'Usuário',
        clave: 'Senha',
        nombre: 'Nome do cabeçalho ou do parâmetro',
        en: 'Enviar em',
        cabecera: 'Cabeçalho',
        query: 'Consulta (query)',
        ayuda:
          'O valor é guardado criptografado pelo sistema; a coleção, o histórico e os ambientes guardam apenas uma referência.',
      },
      secreto: {
        guardado: 'Guardado (criptografado). Digite para substituí-lo.',
        mostrar: 'Mostrar',
        ocultar: 'Ocultar',
        quitar: 'Remover',
        valor: 'Valor guardado',
        porNombre: 'Será guardado criptografado porque o nome parece um segredo.',
      },
      opciones: {
        plazo: 'Prazo (segundos)',
        plazoAyuda: 'De 1 a 120 segundos.',
        ignorarCert: 'Ignorar erros de certificado nesta requisição',
        ignorarAviso:
          'Perigoso: a conexão deixa de ser verificada. Vale apenas para esta requisição e o seu host. Os sites .test do WolfCore já são verificados com a própria CA.',
        limites:
          'Resposta de até 10 MB e no máximo 10 redirecionamentos. Sem cookies guardados nem proxy do sistema.',
      },
      respuesta: {
        enviando: 'Enviando…',
        estado: 'Status',
        tiempo: 'Tempo',
        tamano: 'Tamanho',
        cuerpo: 'Corpo',
        cabeceras: 'Cabeçalhos',
        redirecciones: 'Redirecionamentos',
        vacioTitulo: 'Ainda não há resposta',
        vacioTexto: 'Digite uma URL e clique em Enviar. A requisição sai do WolfCore Dev.',
        binario: (bytes: number, tipo: string) =>
          `Binário de ${bytes} bytes, tipo ${tipo || 'desconhecido'}.`,
        sinCuerpo: 'A resposta não traz corpo.',
        truncada: 'A resposta passou de 10 MB: foi cortada e está incompleta.',
        parcial: (mostrados: number) => `Exibindo os primeiros ${mostrados} caracteres.`,
        sinRedirecciones: 'Não houve redirecionamentos.',
        salto: (n: number) => `Salto ${n}`,
        urlFinal: 'URL final',
        certIgnorado: 'Os erros de certificado foram ignorados nesta requisição.',
        caWolf: 'Verificado com a CA do WolfCore Dev.',
        copiar: 'Copiar o corpo',
        copiado: 'Corpo copiado',
        formato: 'JSON formatado',
        crudo: 'Texto original',
      },
      curl: {
        copiar: 'Copiar como curl',
        incluir: 'Incluir credenciais',
        incluirAyuda:
          'Desmarcado, os valores secretos saem como <secreto>. Marcado, o comando leva as credenciais reais.',
        copiado: 'Comando curl copiado',
        importar: 'Importar curl',
        importarTitulo: 'Importar um comando curl',
        importarAyuda:
          'Cole um comando curl. Ele é lido apenas como texto: nada é executado. As credenciais vão para o armazenamento criptografado.',
        importarPlaceholder:
          "curl -X POST https://api.exemplo.test/rota -H 'Accept: application/json'",
        importarBoton: 'Importar',
        importada: 'Requisição importada para a coleção',
        avisos: {
          opcion_ignorada: (d: string) => `Opção ignorada: ${d}`,
          archivo_ignorado: (d: string) => `Arquivos do disco não são lidos: ${d}`,
          inseguro_ignorado:
            '-k/--insecure foi ignorado. Se precisar, ative manualmente «Ignorar erros de certificado».',
          comando_cortado: 'O que vem depois de um operador do shell (|, ;, &, >) foi ignorado.',
          sin_evaluar:
            'O texto tinha $(…), crases ou variáveis de shell: não são avaliados e ficam como texto.',
          url_sin_esquema: 'A URL não tinha esquema: foi usado http://.',
          varias_urls: (d: string) => `Um argumento adicional foi ignorado: ${d}`,
          cabecera_invalida: (d: string) => `Um cabeçalho inválido foi ignorado: ${d}`,
          secretos_guardados:
            'As credenciais importadas foram guardadas criptografadas; a coleção guarda apenas a referência.',
        },
      },
      coleccion: {
        vacioTitulo: 'A coleção está vazia',
        vacioTexto: 'Salve uma requisição ou importe um comando curl para tê-la à mão.',
        abrir: 'Abrir',
        borrar: 'Excluir',
        borrada: 'Requisição excluída',
      },
      historial: {
        vacioTitulo: 'Sem histórico',
        vacioTexto:
          'Aqui ficam as últimas 100 requisições, sem credenciais: os cabeçalhos sensíveis aparecem como ***.',
        abrir: 'Abrir',
        limpiar: 'Limpar histórico',
        sinRespuesta: 'Sem resposta',
      },
      entornos: {
        vacioTitulo: 'Sem ambientes',
        vacioTexto:
          'Um ambiente define variáveis como {{base}} ou {{token}}. As marcadas como secretas são guardadas criptografadas.',
        nuevo: 'Novo ambiente',
        nombre: 'Nome do ambiente',
        variable: 'Variável',
        valor: 'Valor',
        secreta: 'Secreta',
        agregar: 'Adicionar variável',
        quitar: 'Remover variável',
        guardar: 'Salvar ambiente',
        guardado: 'Ambiente salvo',
        borrar: 'Excluir ambiente',
        borrado: 'Ambiente excluído',
        usar: 'Usar este ambiente',
        activo: 'Ativo',
        sinNombre: 'Digite um nome para o ambiente.',
      },
    },
    websocket: {
      url: 'URL (ws:// ou wss://)',
      conectar: 'Conectar',
      desconectar: 'Desconectar',
      mensaje: 'Mensagem',
      enviar: 'Enviar',
      urlInvalida: 'Digite uma URL que comece com ws:// ou wss://.',
      conectando: 'Conectando…',
      conectado: 'Conectado',
      desconectado: 'Desconectado',
      error: 'Erro de conexão',
      cerrado: (codigo: number, motivo: string) =>
        `Fechado (${codigo}${motivo ? `: ${motivo}` : ''})`,
      enviado: 'Enviado',
      recibido: 'Recebido',
      binario: (n: number) => `[binário, ${n} bytes]`,
      vacio: 'Ainda sem mensagens.',
      tope: 'São guardadas as últimas 500 mensagens; cada uma é mostrada até 10 KB.',
    },
    qrWifi: {
      ssid: 'Nome da rede (SSID)',
      clave: 'Senha',
      seguridad: 'Segurança',
      segWpa: 'WPA / WPA2 / WPA3',
      segWep: 'WEP',
      segNinguna: 'Sem senha',
      oculta: 'Rede oculta',
      mostrar: 'Mostrar',
      ocultar: 'Ocultar',
      aviso:
        'O código QR contém a senha como está: quem o vir ou fotografar pode se conectar à sua rede. Ele é gerado aqui, não é salvo e é apagado ao fechar este painel.',
      avisoPng: 'O PNG baixado também leva a senha dentro do código: guarde-o onde só você o veja.',
      escribala:
        'Você digita a senha: o WolfCore Dev nunca lê as senhas de Wi-Fi guardadas no sistema.',
      errorSsid: 'Digite o nome da rede (até 32 caracteres).',
      errorClave: 'Digite a senha.',
      errorClaveWpa: 'Uma senha WPA tem entre 8 e 63 caracteres.',
      vacio: 'Preencha os dados para ver o código.',
      alt: 'Código QR para conectar à rede Wi-Fi',
      descargar: 'Baixar PNG',
      largo: 'Os dados são longos demais para um QR.',
    },
    imagenes: {
      accionRedimensionar: 'Redimensionar',
      accionVectorizar: 'Vetorizar para SVG',
      accionMejorar: 'Melhorar com IA',
      redimModo: 'Como alterar o tamanho',
      porPixeles: 'Por píxeis',
      porPorcentaje: 'Por percentagem',
      porDpi: 'Por DPI',
      anchoPx: 'Largura (px)',
      altoPx: 'Altura (px)',
      mantener: 'Manter a proporção',
      porcentajeEtiqueta: 'Percentagem',
      dpiOrigen: 'DPI de origem',
      dpiDestino: 'DPI de destino',
      sufijoEtiqueta: 'Sufixo da cópia',
      copiaAviso: (s) =>
        `É guardada uma cópia junto ao original com o sufixo «${s}». O original nunca é modificado nem substituído; se o nome já existir, acrescenta-se (1).`,
      tamanoResultado: (a, b) => `Resultado: ${a}×${b} px`,
      redimensionar: 'Redimensionar',
      redimensionando: 'A redimensionar…',
      elegirLote: 'Escolher várias imagens…',
      loteElegidas: (n) => (n === 1 ? '1 imagem escolhida' : `${n} imagens escolhidas`),
      loteProgreso: (h, total) => `Imagem ${h} de ${total}`,
      loteResumen: (ok, mal) => {
        const c = ok === 1 ? 'Concluído: 1 cópia criada' : `Concluído: ${ok} cópias criadas`;
        return mal === 0 ? `${c}.` : `${c} e ${mal} com erro.`;
      },
      detener: 'Parar',
      copiaCreada: (archivo) => `Cópia criada: ${archivo}`,
      midiendo: 'A medir a velocidade deste computador…',
      tiempoEstimado: (d) => `Tempo estimado: ${d}`,
      colores: 'Cores',
      detalle: 'Detalhe',
      detalleBajo: 'Baixo',
      detalleMedio: 'Médio',
      detalleAlto: 'Alto',
      vectorizar: 'Vetorizar',
      vectorizando: 'A traçar…',
      vectorAviso:
        'A imagem é reduzida a 1200 px no lado maior antes de traçar. Funciona bem com logótipos, desenhos e capturas com poucas cores; uma fotografia fica pouco fiel e o ficheiro pode ficar pesado.',
      trazados: (n) => (n === 1 ? '1 traçado' : `${n} traçados`),
      guardarSvg: 'Guardar SVG',
      errorVectorizar: 'Não foi possível vetorizar esta imagem (pode ter detalhe a mais).',
      sufijoVectorizada: '-vector',
      mejoraFactor: 'Fator',
      mejoraTipo: 'Tipo de imagem',
      tipoFoto: 'Foto',
      tipoDibujo: 'Desenho',
      mejoraConIa: (gpu) =>
        `A IA será executada na sua placa gráfica (${gpu}). Nada sai deste computador.`,
      avisoNoInstalada:
        'O programa de melhoria com IA não está instalado. Entretanto usa-se o método clássico (Lanczos): amplia a imagem, mas NÃO é IA e não inventa detalhe novo.',
      avisoSinGpu:
        'Não foi encontrada uma placa gráfica compatível com Vulkan. Usa-se o método clássico (Lanczos): amplia a imagem, mas NÃO é IA e não inventa detalhe novo.',
      avisoAlterada:
        'O programa de melhoria mudou depois de instalado e não é usado. Usa-se o método clássico (Lanczos): amplia a imagem, mas NÃO é IA.',
      mejoraDescarga:
        'Transferência opcional do programa oficial (versão do projeto no GitHub), verificada com a sua impressão digital SHA-256. Ocupa poucos MB e as suas imagens não saem do computador.',
      instalarMejora: 'Instalar o programa de melhoria',
      instalandoMejora: 'A instalar…',
      mejoraHonesta:
        'A IA acrescenta detalhe plausível; não recupera o que a imagem não tinha. Em texto pequeno ou rostos pode inventar traços: reveja o resultado.',
      mejorar: 'Melhorar',
      mejorando: 'A melhorar…',
      cancelarMejora: 'Cancelar',
      mejoraCancelada: 'Melhoria cancelada.',
      resultadoIa: (s) => `Melhorada com IA em ${s} s.`,
      resultadoClasico: 'Ampliada com o método clássico (Lanczos). Não é IA.',
      sufijoMejorada: '-melhorada',
      elegir: 'Escolher imagem',
      ayuda:
        'É processada neste computador (até 30 MB e 12000 px por lado). O original não é modificado: o resultado é um arquivo novo.',
      original: 'Original',
      accion: 'O que fazer',
      aIco: 'Converter para ICO',
      convertir: {
        accion: 'Converter formato',
        ayuda:
          'Altere o formato de uma ou várias imagens (PNG, JPEG, GIF, WebP, BMP, AVIF, ICO ou SVG). É criada uma cópia com a nova extensão; o original não é alterado e nada sai deste computador.',
        formato: 'Formato de saída',
        sinPerdida: 'Sem perdas (maior, idêntica ao original)',
        bmp32: 'BMP de 32 bits (mantém a transparência)',
        fondo: 'Fundo para as zonas transparentes',
        ladoSvg: 'Tamanho do SVG ao rasterizar (lado maior, px)',
        destino: 'Guardar',
        junto: 'Junto ao original',
        otraCarpeta: 'Noutra pasta…',
        nombre: (nombre: string) =>
          `Nome da cópia: ${nombre} (se já existir, acrescenta-se «(1)»).`,
        boton: 'Converter',
        convirtiendo: 'A converter…',
        archivo: 'Ficheiro criado',
        notas: 'Notas',
        avisos: {
          vectorial: 'O SVG passa a ser uma imagem de píxeis do tamanho escolhido.',
          animacion: 'De um GIF animado só se converte a primeira imagem.',
          transparencia:
            'Este formato não tem transparência: as zonas transparentes são preenchidas com a cor de fundo.',
          calidad: 'Compressão com perdas: menos qualidade, ficheiro mais pequeno e menos detalhe.',
          paleta: 'O GIF admite no máximo 256 cores e transparência de tudo ou nada.',
        },
        avisosCortos: {
          vectorial: 'rasterizado',
          animacion: 'só a primeira imagem',
          transparencia: 'transparência sobre o fundo',
          calidad: 'com perdas',
          paleta: '256 cores',
        },
      },
      comprimir: 'Comprimir',
      tamanos: 'Tamanhos do ICO',
      formato: 'Formato',
      calidad: 'Qualidade',
      ladoMax: 'Lado máximo em px (vazio = o original)',
      procesar: 'Processar',
      procesando: 'Processando…',
      guardar: 'Salvar como…',
      antes: 'Antes',
      despues: 'Depois',
      sinMejora: 'O resultado não é menor que o original: tente outra qualidade ou formato.',
      errorAbrir: 'Não foi possível abrir a imagem neste computador.',
      errorProcesar: 'Não foi possível processar a imagem.',
      sufijoComprimida: '-comprimida',
      nombreCaptura: 'captura-de-tela',
      dimensiones: (ancho: number, alto: number) => `${ancho}×${alto} px`,
      ahorro: (porcentaje: number) =>
        porcentaje > 0
          ? `${porcentaje} % menor`
          : porcentaje < 0
            ? `${-porcentaje} % maior`
            : 'sem mudança',
      guardado: (archivo: string) => `Salvo em ${archivo}`,
    },
    comprimir: {
      zip: 'Comprimir em ZIP',
      zipAyuda:
        'Escolha arquivos ou pastas. Os links não são seguidos e o ZIP é um arquivo novo: nunca se sobrescreve um existente.',
      agregarArchivos: 'Adicionar arquivos',
      agregarCarpeta: 'Adicionar pasta',
      quitar: 'Remover',
      vacio: 'Nada escolhido ainda.',
      crearZip: 'Criar ZIP…',
      creando: 'Criando…',
      pdf: 'Otimizar PDF',
      pdfAyuda:
        'É salvo de novo com fluxos de objetos, em uma thread separada. O arquivo só é criado se for menor; PDFs protegidos por senha não são abertos. O original não é tocado. Atenção: ao salvar de novo, perdem-se as assinaturas digitais e a conformidade com PDF/A.',
      elegirPdf: 'Escolher PDF',
      optimizar: 'Otimizar…',
      optimizando: 'Otimizando…',
      antes: 'Antes',
      despues: 'Depois',
      sinMejora: 'O PDF não ficaria menor: nenhum arquivo foi criado.',
      sufijoOptimizado: '-otimizado',
      omitidos: (n: number) =>
        `${n} ${n === 1 ? 'link, pasta ilegível ou arquivo especial não foi incluído' : 'links, pastas ilegíveis ou arquivos especiais não foram incluídos'}.`,
      archivos: (n: number) => `${n} ${n === 1 ? 'arquivo' : 'arquivos'}`,
      ahorro: (porcentaje: number) =>
        porcentaje > 0
          ? `${porcentaje} % menor`
          : porcentaje < 0
            ? `${-porcentaje} % maior`
            : 'sem mudança',
      guardado: (archivo: string) => `Salvo em ${archivo}`,
    },
    conversor: {
      motorAyudaResumen: 'O que o WolfCore Dev converte sozinho e o que o LibreOffice soma',
      necesitaMotor: 'Precisa do LibreOffice',
      aproximada: 'O layout pode mudar',
      variasPaginas: 'Um PDF de várias páginas é guardado como .zip com uma imagem por página.',
      avisoMotor:
        'Esta conversão precisa do LibreOffice. Baixe-o abaixo (motor opcional) ou escolha outra conversão.',
      cancelar: 'Cancelar conversão',
      pdfTitulo: 'Operações de PDF',
      pdfAyuda:
        'Tudo é feito neste computador e sempre se cria um arquivo novo: os originais não são alterados.',
      unir: 'Unir PDF',
      unirAyuda: 'Junta vários PDFs em um, na ordem da lista.',
      dividir: 'Dividir PDF',
      dividirAyuda: 'Separa um PDF por páginas ou intervalos; várias partes vão em um .zip.',
      comprimir: 'Comprimir PDF',
      comprimirAyuda: 'Guarda de novo mais leve; se não ficar menor, não cria nada.',
      rotar: 'Girar PDF',
      rotarAyuda: 'Gira todas as páginas ou só as indicadas.',
      agregarPdf: 'Adicionar PDFs',
      subir: 'Subir',
      bajar: 'Descer',
      paginas: 'Páginas (opcional)',
      paginasAyuda:
        'Por exemplo 1-3, 5. Vazio: todas as páginas (em Dividir, uma parte por página).',
      grados: 'Giro',
      unirBoton: 'Unir e guardar…',
      dividirBoton: 'Dividir e guardar…',
      rotarBoton: 'Girar e guardar…',
      motorTitulo: 'Motor LibreOffice (opcional)',
      motorSistema: 'Usando o LibreOffice instalado neste computador.',
      motorPropio: (v: string) => `Usando o LibreOffice que o WolfCore Dev baixou (${v}).`,
      motorNinguno:
        'Não há um motor LibreOffice: só estão as conversões que o WolfCore Dev faz sozinho.',
      motorAyuda:
        'Sem o motor, o WolfCore Dev converte sozinho: Word para HTML, Markdown e texto; Excel e CSV entre si; Markdown e HTML para PDF; PDF para texto, JPG e PNG; e imagens entre si. Com o LibreOffice somam-se Word para PDF e ODT, Excel para PDF, ODS e HTML, PowerPoint para PDF, ODS para Excel, PDF e CSV, e PDF para Word (o layout pode mudar).',
      motorOficial:
        'O MSI oficial da The Document Foundation é baixado, a impressão SHA-256 é verificada e ele é extraído sem instalar (sem administrador).',
      motorDescargar: (mb: number) => `Baixar LibreOffice (${mb} MB)`,
      motorDescargando: 'Baixando e preparando… pode levar vários minutos.',
      motorQuitar: 'Remover o motor baixado',
      motorListo: 'LibreOffice pronto para converter.',
      motorQuitado: 'Motor removido.',
      cuadriculaGrados90: '90° para a direita',
      cuadriculaGrados180: '180°',
      cuadriculaGrados270: '90° para a esquerda',
      avisoLibreOfficeResumen: 'Esta conversão usa o LibreOffice já instalado',
      ayuda:
        'A conversão é feita neste computador: o documento não é enviado a lugar nenhum. O original não é modificado; o resultado é um arquivo novo e um existente nunca é sobrescrito.',
      elegir: 'Escolher documento',
      tipoNoSoportado:
        'Não há conversões para esse tipo de arquivo. São aceitos docx, xlsx, csv, md, html e pdf (e odt, pptx e doc com o LibreOffice).',
      convertirA: 'Converter para',
      convertir: 'Converter…',
      convirtiendo: 'Convertendo…',
      avisoLibreOffice:
        'Esta conversão usa o LibreOffice, que já está instalado neste computador. O WolfCore Dev não o instala nem o baixa: ele o abre sem janela e com um perfil temporário.',
      sinLibreOffice:
        'Se instalar o LibreOffice, também poderá converter odt, pptx e doc (o WolfCore Dev não o instala).',
      limites:
        'Há limites de segurança: até 50 MB (10 MB para md e html), 120 s, 200.000 linhas, 1000 colunas e 5 milhões de células; arquivos que parecem uma bomba ZIP ou trazem entidades XML são rejeitados.',
      guardado: (archivo: string) => `Salvo em ${archivo}`,
    },
    contrasenas: {
      pestanaFortaleza: 'Força',
      fortaleza: {
        etiqueta: 'Senha a medir',
        marcador: 'Escreva uma senha',
        privacidad: 'É medida aqui mesmo: nada sai do seu computador nem é guardado.',
        mostrar: 'Mostrar',
        ocultar: 'Ocultar',
        niveles: ['Muito fraca', 'Fraca', 'Razoável', 'Forte', 'Muito forte'],
        sinAvisos: 'Sem observações.',
        estimacion: 'É uma estimativa, não uma garantia.',
        avisos: {
          straightRow: 'Uma fileira de teclas seguidas é fácil de adivinhar.',
          keyPattern: 'Padrões curtos de teclado são fáceis de adivinhar.',
          simpleRepeat: 'Repetir um caractere ou um grupo quase não ajuda.',
          extendedRepeat: 'Grupos repetidos são fáceis de adivinhar.',
          sequences: 'Sequências como abc ou 6543 são fáceis de adivinhar.',
          recentYears: 'Evite anos recentes e datas ligadas a você.',
          dates: 'Evite datas: são fáceis de adivinhar.',
          topTen: 'Está entre as dez senhas mais usadas.',
          topHundred: 'Está entre as cem senhas mais usadas.',
          common: 'É uma senha muito usada.',
          similarToCommon: 'Parece uma senha muito usada.',
          wordByItself: 'Uma palavra solta é fácil de adivinhar.',
          namesByThemselves: 'Um nome ou sobrenome solto é fácil de adivinhar.',
          commonNames: 'Nomes e sobrenomes comuns são fáceis de adivinhar.',
          userInputs: 'Não use dados que outros conhecem sobre você.',
          l33t: 'Trocar letras por símbolos previsíveis (@ por a) ajuda pouco.',
          reverseWords: 'Escrever as palavras ao contrário ajuda pouco.',
          allUppercase: 'Pôr tudo em maiúsculas ajuda pouco.',
          capitalization: 'Pôr a primeira letra em maiúscula ajuda pouco.',
          associatedYears: 'Evite anos associados a você.',
          repeated: 'Evite palavras e caracteres repetidos.',
          longerKeyboardPattern: 'Use um padrão de teclado mais longo e mude de direção.',
          anotherWord: 'Acrescente uma ou duas palavras; as incomuns ajudam.',
          useWords: 'Várias palavras aleatórias formam uma boa senha.',
          noNeed: 'É possível ser seguro sem símbolos nem números: o que conta é o tamanho.',
        },
      },
      pestanaGenerar: 'Gerar',
    },
    nit: {
      explicacionResumen: 'Como o dígito verificador é calculado',
      explicacion:
        'A DIAN multiplica cada algarismo do NIT, da direita para a esquerda, por 3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67 e 71, soma os produtos e divide por 11. Se o resto for 0 ou 1, esse é o dígito; caso contrário, o dígito é 11 menos o resto. O cálculo é feito aqui mesmo: o RUT não é consultado.',
      etiqueta: 'NIT (sem o dígito verificador)',
      marcador: 'Ex.: 800.197.268',
      formatos:
        'Pode digitá-lo com pontos, vírgulas ou espaços. Se acrescentar um hífen e um dígito (800197268-4), esse dígito é conferido.',
      dv: 'Dígito verificador',
      completo: 'NIT completo',
      copiar: 'Copiar NIT',
      copiarSinPuntos: (nit) => `Copiar ${nit}`,
      dvCorrecto: (dv) => `O dígito digitado (${dv}) está correto.`,
      dvIncorrecto: (escrito, correcto) =>
        `O dígito digitado (${escrito}) não confere: o correto é ${correcto}.`,
      errores: {
        caracteres:
          'Digite apenas algarismos (são aceitos pontos, vírgulas, espaços e um hífen antes do dígito).',
        largo: 'Um NIT tem no máximo 15 algarismos.',
        dv: 'Depois do hífen vai um único dígito.',
      },
      calculoTitulo: 'Ver o cálculo',
      calculo: (productos, suma, residuo, dv) =>
        `${productos} = ${suma}. ${suma} dividido por 11 deixa resto ${residuo}, então o dígito é ${dv}.`,
      cedulaTitulo: 'A cédula não tem dígito verificador.',
      cedula:
        'O dígito verificador existe só para o NIT. Mesmo quando uma pessoa física usa o número da cédula como NIT, o dígito é do NIT (aparece no RUT), não da cédula.',
      privacidad: 'Nada do que você digita sai do computador nem é guardado.',
    },
    listaComas: {
      explicacionResumen: 'Para que serve',
      explicacion:
        'Cole uma coluna do Excel (uma por linha) e obterá os valores separados por vírgulas, prontos para uma consulta SQL (WHERE id IN (…)) ou para uma célula. Se colar um texto separado por vírgulas, ponto e vírgula ou tabulações, ele vira uma lista, um por linha. A direção é detectada sozinha e tudo é convertido aqui mesmo, sem conexão.',
      ejemplo:
        'Exemplo: uma coluna com 101, 102 e 103 vira «101,102,103»; com «Envolver em IN ( … )», vira «IN (101,102,103)», pronto para colar num WHERE.',
      probarEjemplo: 'Testar com um exemplo',
      entrada: 'Texto de entrada',
      marcador: 'Cole aqui uma coluna do Excel ou um texto separado por vírgulas',
      salida: 'Resultado',
      formas: {
        lineas: 'uma por linha',
        tabulador: 'separado por tabulações',
        puntoComa: 'separado por ponto e vírgula',
        punto: 'separado por pontos',
        coma: 'separado por vírgulas',
        uno: 'um único elemento',
        vacio: 'vazio',
      },
      direcciones: {
        aComas: 'lista → separado por vírgulas',
        aLista: 'separado → lista (uma por linha)',
      },
      estado: (forma: string, direccion: string) => `Entrada: ${forma}. Conversão: ${direccion}.`,
      forzada: '(escolhida manualmente)',
      invertir: 'Inverter direção',
      automatica: 'Direção automática',
      intercambiar: 'Trocar',
      opciones: {
        separador: 'Separador',
        comillas: 'Aspas',
        escapar: "Escapar aspas internas (O'Brien → 'O''Brien')",
        quitarDuplicados: 'Remover duplicados',
        quitarVacios: 'Remover vazios',
        recortar: 'Remover espaços',
        ordenar: 'Ordenar',
        envolverIn: 'Envolver em IN ( … ) para SQL',
      },
      separadores: {
        coma: 'Vírgula (,)',
        comaEspacio: 'Vírgula e espaço (, )',
        puntoComa: 'Ponto e vírgula (;)',
        punto: 'Ponto (.)',
        tabulador: 'Tabulação',
        saltoLinea: 'Quebra de linha',
      },
      comillasOpciones: {
        auto: 'Automáticas',
        ninguna: 'Nenhuma',
        simples: "Simples ('SQL')",
        dobles: 'Duplas (")',
      },
      numeros:
        'Todos os elementos são números: com «Automáticas» e no modo SQL ficam sem aspas. Escolha «Simples» se a coluna for de texto.',
      elementos: (n: number) => (n === 1 ? '1 elemento' : `${n} elementos`),
      duplicados: (n: number) => `Duplicados removidos: ${n}`,
      vacios: (n: number) => `Vazios removidos: ${n}`,
      copiar: 'Copiar resultado',
      sinResultado: 'Digite ou cole um texto acima.',
      privacidad: 'Tudo é convertido no computador: nada sai dele nem é guardado.',
    },
    aparienciaTerm: {
      titulo: 'Efeito acrílico e opacidade',
      ayuda:
        'É alterado nos padrões de todos os perfis do Windows Terminal (useAcrylic e opacity). Você vê a mudança antes de gravar, uma cópia datada é guardada e só essas duas chaves são alteradas.',
      sinTerminal:
        'A configuração do Windows Terminal não foi encontrada: instale-o pela Microsoft Store e abra-o uma vez.',
      acrilico: 'Efeito acrílico (fundo translúcido e desfocado)',
      opacidad: (n) => `Opacidade: ${n} %`,
      muestraNota:
        'Amostra aproximada: o terminal real depende do Windows e do fundo da sua área de trabalho.',
      actual: (acrilico, opacidad) => `Agora: acrílico ${acrilico}, opacidade ${opacidad} %`,
      si: 'sim',
      no: 'não',
      sinArchivo: 'Não está instalado ou nunca foi aberto.',
      noEditable: 'O settings.json dele não pode ser editado com segurança: não é alterado.',
      aplicar: (nombre) => `Aplicar no ${nombre}`,
    },
  },
  doctor: {
    revisandoLento: (s: number) =>
      `Verificando há ${s} s. O firewall e o antivírus podem levar até 15 segundos.`,
    perfilesFirewall: {
      Private: 'privado',
      Public: 'público',
      Domain: 'de domínio',
      Any: 'qualquer',
    },
    descripcion:
      'Procura problemas comuns (portas ocupadas, certificados, o arquivo hosts, o antivírus…) e sugere como corrigi-los.',
    revisarAhora: 'Verificar agora',
    revisando: 'Verificando…',
    sinRevision: 'Ainda não há uma verificação. Clique em «Verificar agora».',
    sinHallazgos: 'Tudo em ordem: nenhum problema encontrado.',
    gravedades: { error: 'Erros', aviso: 'Avisos', info: 'Informações' },
    evidencia: 'O que foi visto',
    evidencias: {
      proceso_aislado: 'Pacote: {paquete}',
      copia_aislada: 'Cópia isolada: {ruta}',
      texto: '{texto}',
      puerto_dueno: 'Porta {puerto}: {proceso} (PID {pid})',
      puerto_dueno_exe: 'Porta {puerto}: {proceso} (PID {pid}) — {ejecutable}',
      rango_reservado: 'Intervalo reservado {desde}-{hasta} (inclui {puerto})',
      ca_vencida: 'A CA venceu há {dias} dias',
      ca_por_vencer: 'A CA vence em {dias} dias',
      certificado_vencido: 'O certificado de {dominio} venceu há {dias} dias',
      certificado_por_vencer: 'O certificado de {dominio} vence em {dias} dias',
      firefox_perfiles: 'Perfis do Firefox sem a confiança:',
      firefox_perfil: '{perfil}',
      firefox_perfil_abierto: '{perfil} (aberto)',
      firefox_perfil_fuera: '{perfil} (fora da pasta do Firefox)',
      hosts_ilegible: '{ruta}: não foi possível ler ({motivo})',
      hosts_codificacion: '{ruta}: codificação {codificacion}',
      hosts_bloques: '{ruta}: {bloques} blocos do WolfCore Dev',
      hosts_sin_cierre: '{ruta}: um bloco do WolfCore Dev não tem a marca de fechamento',
      hosts_faltan: 'Faltam no hosts: {dominios}',
      hosts_solo_lectura: '{ruta}: atributo somente leitura',
      path_repetidas: 'Repetidas: {entradas}',
      path_delante: '{entrada} vem antes das ferramentas do WolfCore Dev e também tem {programa}',
      antivirus_sin_leer:
        'O antivírus está ativo; não foi possível ler as suas exclusões (é preciso ser administrador).',
      antivirus_sin_exclusion:
        'O antivírus está ativo e a pasta de dados do WolfCore Dev não está excluída.',
      enlazador_ausente:
        'Não foram encontradas as ferramentas de C++ do Visual Studio Build Tools.',
      disco_modelo: '{modelo} (disco {numero})',
      disco_estado: 'O Windows informa o estado {estado}.',
      disco_operacional: 'Estado operacional: {estado}.',
      disco_errores: 'Erros não corrigidos: {lectura} de leitura e {escritura} de gravação.',
      disco_prediccion: 'O disco prevê uma falha (SMART).',
      disco_desgaste: 'Desgaste de {desgaste}% (limite: {umbral}%).',
      disco_temperatura: 'Temperatura de {temperatura} °C (limite: {limite} °C).',
      disco_corregidos: 'Os erros de leitura corrigidos aumentaram ({cantidad} no total).',
      disco_repuesto:
        'A reserva disponível do NVMe caiu para {repuesto} % (o alarme do fabricante é em {umbralRepuesto} %).',
      disco_medio: 'O disco NVMe registra {medio} erros de mídia e integridade de dados.',
      disco_nvme:
        'O disco NVMe ativou o seu próprio aviso crítico (reserva baixa, temperatura, confiabilidade degradada ou somente leitura).',
      vcredist_ausente: 'O Microsoft Visual C++ 2015-2022 (x64) não está instalado.',
      firewall_no_comprobado:
        'Não foi possível ler as regras do firewall (pode ser preciso ser administrador).',
      firewall_reglas: 'WolfCore Dev: {propias} · Restos de testes do WolfCore: {pruebas}',
      firewall_acotadas: 'Regras limitadas à rede local:',
      firewall_ajenas: 'Regras de outros programas:',
      firewall_quitadas: 'Regras removidas que podem ser restauradas:',
    },
    requiereAdmin: 'Pede permissão de administrador',
    comandoManual: 'Comando para um console de administrador (não é executado sozinho):',
    copiar: 'Copiar comando',
    copiado: 'Comando copiado.',
    reparar: 'Corrigir',
    ver: 'Ver',
    verPuertos: 'Ver portas',
    detalle: {
      encontrado: 'O que foi encontrado',
      significa: 'O que isto significa',
      arreglo: 'Como corrigir',
      sinDetalle: 'O diagnóstico não guardou mais detalhes além do aviso acima.',
      accesos: 'Atalhos',
    },
    guia: {
      puertoOcupado: {
        significa:
          'Outro programa já está a escutar na porta que este serviço do WolfCore Dev utiliza, pelo que o serviço não pode usar essa porta.',
        arreglo:
          'Feche esse programa se não precisar dele ou, se precisar, mude a porta do WolfCore Dev para uma livre com a correção deste aviso (o outro programa não é alterado).',
      },
      proyecto: {
        significa:
          'O projeto pede uma versão que não está instalada, ou um dos seus processos parou com um erro, por isso não abre no navegador.',
        arreglo:
          'Use a reparação: o WolfCore Dev instala a versão com a sua assinatura oficial, liga o que o projeto precisa, inicia os seus processos e verifica se abre. Se algo continuar a falhar, o acesso ao projeto leva-o ao seu cartão.',
      },
      puertoHuerfano: {
        significa:
          'Um processo do WolfCore Dev (da sua própria pasta de dados) ficou aberto após um fechamento brusco e segura a porta, então o serviço não pode usá-la.',
        arreglo:
          'Clique em Reparar: o WolfCore Dev fecha esse processo solto e volta a ligar o serviço.',
      },
      puertoMismo: {
        significa:
          'O serviço já está em execução fora do WolfCore Dev (foi iniciado por si ou por outra ferramenta): funciona, mas o WolfCore Dev não o gere. Não é uma avaria.',
        arreglo:
          'Pode utilizá-lo tal como está ou fechá-lo para que o WolfCore Dev o passe a gerir.',
      },
      puertoReservado: {
        significa:
          'O Windows reservou um intervalo de portas (Hyper-V, WSL ou Docker) e a porta deste serviço está dentro dele: nenhum programa a pode usar enquanto a reserva durar.',
        arreglo:
          'Mude a porta do WolfCore Dev para fora do intervalo com a correção deste aviso; libertar o intervalo é uma decisão sua, com o comando apresentado.',
      },
      ca: {
        significa:
          'A autoridade de certificação do WolfCore Dev assina os certificados HTTPS dos seus sites locais: se expirar, os navegadores deixam de confiar neles.',
        arreglo:
          'Use a correção para criar uma nova autoridade, torná-la fidedigna no Windows e emitir novamente os certificados (antes é guardada uma cópia).',
      },
      certificado: {
        significa:
          'O certificado HTTPS de um site local expira em breve ou já expirou: o navegador mostrará um aviso de segurança ao abri-lo.',
        arreglo:
          'Use a correção para emitir novamente os certificados dos sites e recarregar o Nginx.',
      },
      hosts: {
        significa:
          'O WolfCore Dev regista os domínios dos seus sites no arquivo hosts do Windows para que o navegador os encontre: se o bloco estiver em falta, danificado ou não puder ser gravado, esses domínios deixam de abrir.',
        arreglo:
          'Use a correção, se for apresentada: reescreve apenas o bloco do WolfCore Dev, com uma cópia prévia, e não altera as linhas de terceiros.',
      },
      firefox: {
        significa:
          'O Firefox usa o seu próprio repositório de certificados e não confia na autoridade do WolfCore Dev, pelo que mostrará um aviso nos sites HTTPS.',
        arreglo:
          'Ative a confiança nos perfis do Firefox com a correção deste aviso; feche primeiro o Firefox, porque os perfis abertos são ignorados.',
      },
      pathDuplicados: {
        significa:
          'O PATH do utilizador repete entradas do WolfCore Dev: não estraga nada, mas fica desorganizado.',
        arreglo:
          'Use a correção: remove apenas as entradas repetidas do WolfCore Dev, com uma cópia do valor anterior; as de outros programas não são alteradas.',
      },
      pathAjeno: {
        significa:
          'Outra pasta com o mesmo programa está antes da do WolfCore Dev no PATH, pelo que os terminais usam essa versão e não a do WolfCore Dev.',
        arreglo:
          'O WolfCore Dev não altera isto por conta própria: se preferir a versão dele, mova ou remova essa entrada nas variáveis de ambiente do Windows.',
      },
      disco: {
        significa:
          'O Windows ou o próprio disco indicam sinais de falha ou de desgaste (estado, erros não corrigidos, previsão de falha, desgaste ou temperatura). O WolfCore Dev apenas informa: nunca toca no disco.',
        arreglo:
          'Faça uma cópia de segurança do que é importante o quanto antes, sobretudo se o estado for crítico, e analise cada sinal na ferramenta de estado dos discos. O WolfCore Dev não repara discos.',
      },
      entornoVirtualizado: {
        significa:
          'O WolfCore Dev está a ser executado dentro de uma cópia isolada (pacote MSIX), por exemplo iniciado a partir do terminal de outra aplicação: os seus dados são guardados nessa cópia e não na pasta real.',
        arreglo: 'Feche-o e abra-o a partir do menu Iniciar do Windows.',
      },
      copiaAislada: {
        significa:
          'Ficou uma cópia isolada dos dados do WolfCore Dev, de uma vez em que foi executado dentro de um pacote MSIX: não é a pasta real e pode conter dados antigos.',
        arreglo:
          'Analise a pasta indicada acima e elimine-a manualmente se não precisar dela; o WolfCore Dev não a elimina por conta própria.',
      },
      vcredist: {
        significa:
          'Falta o Microsoft Visual C++ 2015-2022 (x64), de que o PHP e outros serviços precisam para arrancar.',
        arreglo:
          'Use a correção para o instalar com o winget (o instalador da Microsoft pede a sua própria permissão) ou instale-o manualmente a partir da página da Microsoft.',
      },
      enlazador: {
        significa:
          'O Rust está instalado, mas faltam as ferramentas de C++ do Visual Studio Build Tools (vinculador MSVC): o cargo não poderá vincular os programas que compilar.',
        arreglo:
          'Instale as Build Tools com as ferramentas de C++ através do comando apresentado; ocupam vários GB e pedem permissão de administrador, por isso a decisão é sua.',
      },
      antivirus: {
        significa:
          'O antivírus analisa cada arquivo que o PHP e os serviços leem na pasta de dados do WolfCore Dev, e por isso podem arrancar mais lentamente.',
        arreglo:
          'Adicione a pasta de dados às exclusões do antivírus com o comando apresentado; o WolfCore Dev não o faz por conta própria.',
      },
      fwReglas: {
        significa:
          'O Windows criou regras que permitem a entrada, a partir da rede, de programas do WolfCore Dev (nginx, PHP ou bases de dados) quando o respetivo aviso da firewall foi aceite: esses programas ficam abertos a outros computadores.',
        arreglo:
          'Use a correção para remover as regras que assinalar, uma a uma; é guardada uma cópia protegida para as recriar e as de outros programas nunca são alteradas. Pede permissão de administrador.',
      },
      fwNoComprobado: {
        significa:
          'Não foi possível ler as regras da firewall do Windows, pelo que não se sabe se algum programa do WolfCore Dev está aberto à rede.',
        arreglo:
          'Volte a verificar; se continuar igual, pode ser necessária permissão de administrador para as ler. Entretanto, pode vê-las na Firewall do Windows com Segurança Avançada.',
      },
      fwAjenas: {
        significa:
          'Existem regras de entrada de outros programas (FlyEnv, Laragon, XAMPP ou outros) para nginx, PHP ou bases de dados: não pertencem ao WolfCore Dev.',
        arreglo:
          'Apenas são apresentadas: o WolfCore Dev nunca as remove. Se não precisar delas, remova-as você mesmo na Firewall do Windows com Segurança Avançada.',
      },
      fwAcotadas: {
        significa:
          'Estas regras do WolfCore Dev estão limitadas à rede local (perfil privado, sub-rede local e portas específicas), como as que a aplicação recomenda para partilhar um site.',
        arreglo:
          'Não é preciso fazer nada: apenas são apresentadas. Para deixar de partilhar, use a ferramenta de partilha.',
      },
      fwQuitadas: {
        significa:
          'O WolfCore Dev removeu anteriormente regras da firewall e guardou uma cópia protegida: se um programa deixou de receber ligações da rede, pode ser por esse motivo.',
        arreglo:
          'Use a correção para recriar apenas as regras que assinalar, com os mesmos dados apresentados; se tudo funcionar, não é preciso fazer nada.',
      },
      servicio: {
        significa: 'O serviço parou com um erro e não está a atender os seus projetos.',
        arreglo:
          'Use a correção para o iniciar novamente; se falhar outra vez, o final do respetivo registo (acima e no ecrã de registos) indica o motivo, por exemplo uma porta ocupada.',
      },
    },
    alternativa: 'Mover a porta do WolfCore Dev',
    soloInforma: 'O WolfCore Dev não muda isto por conta própria: siga as instruções.',
    dialogo: {
      titulo: 'Confirmar o reparo',
      queHara: 'Isto é o que será feito:',
      admin: 'O Windows vai pedir permissão de administrador.',
      reglas: 'Regras afetadas: desmarque as que não quiser tocar.',
      sinSeleccion: 'Marque pelo menos uma regra para continuar.',
      reglasNota:
        'Nada muda sem a sua confirmação e a permissão de administrador. Se uma regra mudou depois de ser mostrada, ela é ignorada.',
      puerto: (p: string | number) => `A nova porta será ${p}.`,
      aplicar: 'Aplicar',
      cancelar: 'Cancelar',
    },
    estados: {
      aplicando: 'Aplicando…',
      hecha: 'Reparo aplicado.',
      fallida: 'Não foi possível reparar.',
    },
    revisiones: {
      virtualizacion: 'Ambiente isolado',
      puertos: 'Portas',
      'rangos-reservados': 'Intervalos reservados',
      ca: 'Autoridade certificadora',
      certificados: 'Certificados',
      confianza: 'Confiança da CA',
      hosts: 'Arquivo hosts',
      path: 'PATH do usuário',
      vcredist: 'Visual C++',
      discos: 'Saúde dos discos',
      proyectos: 'Projetos',
      'enlazador-msvc': 'Vinculador C++',
      antivirus: 'Antivírus',
      firewall: 'Firewall',
      servicios: 'Serviços',
    },
    reparaciones: {
      cerrar_huerfano:
        'Fechar esse processo solto do WolfCore Dev e voltar a ligar o serviço. Nenhum programa alheio é tocado.',
      cambiar_puerto:
        'Mudar a porta do WolfCore Dev para uma livre. O outro programa não é tocado.',
      puerto_manual:
        'Mover a porta do WolfCore Dev para fora do intervalo reservado. Liberar o intervalo é decisão sua, com o comando mostrado.',
      detener_iis:
        'Parar o serviço do IIS (W3SVC) para liberar a porta. Ele não é desabilitado: volta a iniciar ao reiniciar o Windows.',
      regenerar_ca:
        'Criar uma nova autoridade certificadora, confiar nela no Windows (será pedida uma confirmação), emitir de novo os certificados e remover a anterior. Antes é salva uma cópia.',
      regenerar_certificados: 'Emitir de novo os certificados dos sites e recarregar o Nginx.',
      hosts_reescribir:
        'Reescrever o bloco do WolfCore Dev no arquivo hosts em UTF-8, com uma cópia prévia. As linhas de terceiros não são tocadas.',
      hosts_solo_lectura: 'Remover o atributo de somente leitura do arquivo hosts.',
      path_duplicados:
        'Remover as entradas repetidas do WolfCore Dev do PATH do usuário, com cópia do valor anterior. As de terceiros não são tocadas.',
      path_ajeno:
        'Outra ferramenta está antes no PATH. O WolfCore Dev não a remove: mude-a de lugar se precisar.',
      instalar_vcredist:
        'Instalar o Visual C++ 2015+ x64 com o winget. O instalador da Microsoft pede a própria permissão.',
      instalar_build_tools_auto:
        'Instalar as Build Tools do Visual Studio com as ferramentas de C++ (com o winget): ocupam vários GB e o Windows pedirá permissão de administrador.',
      instalar_build_tools:
        'Instale o Visual Studio Build Tools (com as ferramentas C++) com o comando mostrado: ocupa vários GB e pede permissão de administrador, então a decisão é sua.',
      antivirus:
        'Adicionar a pasta de dados às exclusões do antivírus é decisão sua, com o comando mostrado.',
      firewall:
        'Remover essas regras de entrada do firewall, uma por uma e pelo nome exato. Antes é guardada uma cópia no registro protegido HKLM\\SOFTWARE\\WolfCoreDev\\Cortafuegos para poder recriá-las. As regras de outros programas nunca são tocadas.',
      firewall_restaurar:
        'Recriar as regras marcadas, com o mesmo programa, perfil, protocolo, portas e endereços que são mostrados, a partir da cópia protegida (não do arquivo em etc/). Esses programas voltarão a poder receber conexões da rede.',
      reparar_proyecto:
        'Reparar o projeto: instalar o que falta, ligar o que ele precisa e verificar se abre.',
      reintentar_servicio: 'Iniciar o serviço de novo.',
      firefox_confianza:
        'Adicionar no user.js de cada perfil do Firefox a preferência que confia na autoridade do Windows, com uma cópia prévia. O prefs.js não é tocado e os perfis abertos são pulados.',
    },
    confianza: {
      titulo: 'Confiança da CA',
      texto:
        'O Windows já confia na autoridade do WolfCore Dev; Node, Python e Firefox usam o próprio repositório.',
      sinCa:
        'Ainda não há um certificado raiz do WolfCore Dev para HTTPS. Crie-o em Configurações › HTTPS para usar esta seção.',
      node: {
        titulo: 'Node',
        proyectos:
          'Os processos de projeto e o Terminal recebem NODE_EXTRA_CA_CERTS com a autoridade.',
        ajena: 'Você já tem a sua própria NODE_EXTRA_CA_CERTS: o WolfCore Dev não a substitui.',
        global: 'Também como variável do usuário (para outros terminais e programas)',
        confirmarActivar:
          'NODE_EXTRA_CA_CERTS será definida como variável do seu usuário. Afeta os programas que você abrir depois; é removida ao desativar esta opção.',
        confirmarDesactivar:
          'A variável NODE_EXTRA_CA_CERTS que o WolfCore Dev definiu será removida.',
      },
      python: {
        titulo: 'Python',
        texto:
          'Os projetos com .venv recebem REQUESTS_CA_BUNDLE e SSL_CERT_FILE com as raízes do certifi (ou as do Windows) mais a autoridade. Nunca somente a autoridade.',
      },
      firefox: {
        titulo: 'Firefox',
        sinPerfiles: 'Nenhum perfil do Firefox foi encontrado.',
        activo: 'Confia',
        inactivo: 'Não confia',
        abierto: 'Aberto',
        fuera: 'Fora da pasta do Firefox',
        avisoFuera: (lista: string) =>
          `Estes perfis estão fora da pasta do Firefox e não são tocados, a menos que você marque: ${lista}.`,
        incluirFuera: 'Alterar também os perfis fora da pasta do Firefox',
        resultadoFuera: (n: number) =>
          `${plural(n, 'perfil fora da pasta do Firefox não foi tocado', 'perfis fora da pasta do Firefox não foram tocados')}.`,
        activar: 'Ativar no Firefox',
        quitar: 'Remover do Firefox',
        confirmarActivar:
          'security.enterprise_roots.enabled será adicionada ao user.js de cada perfil, entre marcas do WolfCore Dev e com uma cópia prévia em etc/respaldos. O prefs.js não é tocado. Os perfis com o Firefox aberto são pulados: feche-o antes.',
        confirmarQuitar:
          'O bloco do WolfCore Dev será removido do user.js de cada perfil (com cópia prévia). As suas outras preferências ficam iguais.',
        resultadoOk: (n: number) => `Pronto em ${plural(n, 'perfil', 'perfis')}.`,
        resultadoAbiertos: (n: number) =>
          `${plural(n, 'perfil foi pulado', 'perfis foram pulados')} porque o Firefox está aberto. Feche-o e tente de novo.`,
        resultadoError: (n: number) =>
          `${plural(n, 'perfil não pôde ser alterado', 'perfis não puderam ser alterados')}.`,
      },
      confirmar: 'Confiar',
      cancelar: 'Cancelar',
    },
  },
  php: {
    descripcion:
      'php.ini e extensões de cada versão do PHP instalada. Antes de salvar, o diff é mostrado, o resultado é testado com php -v e é guardada uma cópia com data; se o PHP não voltar a iniciar, o anterior é restaurado.',
    rama: 'Versão do PHP',
    sinPhp: 'Ainda não há PHP. Instale-o na aba Versões.',
    pestanas: { ini: 'php.ini', extensiones: 'Extensões', xdebug: 'Xdebug' },
    xdebugRama: {
      ayuda:
        'Ativa o Xdebug no php.ini desta versão: todos os sites com este PHP que não têm um PHP próprio o usam. Ao alterá-lo, o php.ini é testado, uma cópia datada é guardada e os php-cgi são reiniciados.',
      cargando: 'Lendo o Xdebug…',
      titulo: (rama: string) => `Xdebug no PHP ${rama}`,
      interruptor: (rama: string) => `Ativar o Xdebug no PHP ${rama}`,
      activo: 'Ativo: os sites desta versão podem ser depurados.',
      apagado: 'Desligado.',
      aMano: 'Escrito à mão no php.ini',
      rendimientoTitulo: 'O PHP fica mais lento com o Xdebug',
      expuestosTitulo: 'Sites desta versão visíveis para outros',
      expuestos: (lista: string) =>
        `${lista} tem um túnel aberto ou é compartilhado na rede local: com o Xdebug ativo, qualquer visitante pode abrir uma sessão de depuração no seu editor. Desligue o Xdebug ou pare de compartilhar enquanto depura.`,
      expuestosYes: 'Com «A cada requisição», basta visitar qualquer página.',
      rendimiento: (rama: string) =>
        `Com o Xdebug ativo, cada requisição do PHP ${rama} demora mais (sobretudo com «develop», «profile» ou «trace»). Desligue-o quando terminar de depurar.`,
      sinHuellaTitulo: 'Não há uma DLL oficial verificável',
      sinHuella: (rama: string) =>
        `O xdebug.org não publica uma DLL com hash SHA-256 para esta compilação do PHP ${rama}, por isso o WolfCore Dev não a baixa. Se você copiar php_xdebug.dll para a pasta ext desta versão, o interruptor funcionará.`,
      descarga: (version: string) =>
        `Ao ativá-lo, o Xdebug ${version} será baixado de xdebug.org e o hash SHA-256 publicado será verificado.`,
      descargaDesconocida:
        'Ao ativá-lo, será verificado como o PHP foi compilado para escolher a DLL oficial.',
      apagadaRama: (rama: string) =>
        `O PHP ${rama} está desligado: a alteração será aplicada ao ligá-lo.`,
      ajustesTitulo: 'Ajustes',
      modo: 'Modos (xdebug.mode)',
      inicio: 'Início da depuração',
      puerto: 'Porta do editor (xdebug.client_port)',
      ajustesAyuda:
        'O Xdebug só se conecta a 127.0.0.1. Com XDEBUG_TRIGGER, inicie a depuração com a extensão do navegador ou com ?XDEBUG_TRIGGER=1.',
      aplicarAjustes: 'Aplicar ajustes',
      ajustesAplicados: 'Ajustes do Xdebug aplicados.',
      activado: (rama: string) => `Xdebug ativado no PHP ${rama}.`,
      desactivado: (rama: string) => `Xdebug desativado no PHP ${rama}.`,
      copiarLaunch: 'Copiar launch.json do VS Code',
      launchCopiado: 'launch.json copiado para a área de transferência.',
      launchAyuda: 'Cole-o em .vscode/launch.json do projeto (requer a extensão PHP Debug).',
    },
    rapidosTitulo: 'Valores rápidos',
    rapidosAyuda: 'São aplicados ao texto abaixo; nada é salvo até confirmar o diff.',
    aplicarRapidos: 'Aplicar ao texto',
    sinValor: 'não definido',
    rapidos: {
      memory_limit: 'Memória por script (memory_limit)',
      upload_max_filesize: 'Tamanho máximo de upload (upload_max_filesize)',
      post_max_size: 'Tamanho máximo de POST (post_max_size)',
      max_execution_time: 'Tempo máximo em segundos (max_execution_time)',
      display_errors: 'Mostrar erros (display_errors)',
      error_reporting: 'Nível de erros (error_reporting)',
      'date.timezone': 'Fuso horário (date.timezone)',
      'opcache.enable': 'OPcache (opcache.enable)',
    },
    editorTitulo: 'php.ini',
    editorAyuda: 'As linhas que começam com ; são comentários.',
    sinCambios: 'Não há alterações em relação ao que está salvo.',
    descartar: 'Descartar alterações',
    revisar: 'Revisar e salvar',
    diffTitulo: (rama: string) => `Alterações no php.ini do PHP ${rama}`,
    diffAyuda:
      'Será guardada uma cópia com data, o resultado será testado com php -v e, se o PHP estiver ligado, ele será reiniciado.',
    guardar: 'Salvar e aplicar',
    cancelar: 'Cancelar',
    guardado: (respaldo: string) => `php.ini salvo. Cópia prévia: ${respaldo}`,
    respaldosTitulo: 'Cópias com data',
    sinRespaldos: 'Ainda não há cópias.',
    restaurar: 'Restaurar',
    confirmarRestaurar: (nombre: string) =>
      `Restaurar ${nombre}? O php.ini atual é guardado antes como outra cópia.`,
    restaurado: 'Cópia restaurada.',
    recargar: 'Ler de novo',
    extensiones: {
      ayuda:
        'Somente as extensões que esta compilação traz em ext/ podem ser ativadas. As de terceiros são instaladas do catálogo (variante desta compilação e checksum SHA-256 verificado).',
      activa: 'Ativa',
      inactiva: 'Inativa',
      falta: 'Falta o arquivo',
      catalogo: 'Catálogo',
      instalar: 'Instalar',
      instalada: (nombre: string) => `${nombre} instalada e ativada.`,
      cambiada: (nombre: string, activa: boolean) =>
        activa ? `${nombre} ativada.` : `${nombre} desativada.`,
      buscar: 'Buscar extensão',
      vacio: 'Não há extensões correspondentes.',
    },
  },
  asistentes: {
    soloConfiguracion: 'Configuração encontrada; programa não detectado',
    conectadoPuente:
      'Conectado pela ponte wolf mcp: funciona enquanto o WolfCore Dev estiver aberto',
    motivoSinCli:
      'Precisa do comando wolf: adicione-o ao PATH em Configurações (seção do comando wolf) e detecte novamente.',
    notaPuente:
      'Conecta-se pela ponte «wolf mcp»: o arquivo leva apenas o comando que a inicia, nunca o token, e funciona mesmo que abra o programa por fora. O WolfCore Dev deve estar aberto, com o servidor MCP ligado.',
    pestana: 'Conectar assistentes',
    explicacion:
      'Conectar permite que o seu assistente de IA (Claude, Codex…) veja e gerencie os seus serviços do WolfCore Dev; o que é delicado sempre pede a sua confirmação.',
    alcance:
      'O WolfCore Dev só adiciona ou remove a própria entrada “wolfcore” na configuração de cada programa, salva antes uma cópia com data e nunca grava o seu token nesses arquivos.',
    notaVariable:
      'Para que funcione, abra o assistente a partir do WolfCore Dev (IA › Agentes › «Abrir em um projeto»).',
    recargar: 'Detectar de novo',
    conectado: 'Conectado: abra-o a partir do WolfCore Dev (IA › Agentes)',
    conectadoAppGrafica:
      'Abra-o a partir do WolfCore Dev (IA › Agentes) para que ele possa se conectar',
    noSePudoLeer: 'Não foi possível ler',
    instalado: 'Instalado, sem conectar',
    noInstalado: 'Não instalado',
    noCompatible: 'Ainda não compatível',
    motivoLocales: 'Obrigaria a gravar o token em texto simples; virá com uma ponte segura.',
    motivoAppGrafica:
      'É um aplicativo gráfico e IA › Agentes ainda não sabe abri-lo com o token: «Conectar» fica desativado até que possa.',
    motivoIlegible: {
      invalido:
        'A configuração não é válida; o WolfCore Dev não mexe nela. Corrija-a ou restaure-a a partir de uma cópia.',
      demasiado_grande:
        'O arquivo tem mais de 5 MB e não parece uma configuração; o WolfCore Dev não mexe nele.',
      sin_acceso: 'Não foi possível abrir o arquivo (permissões, ou não é um arquivo comum).',
    },
    conectar: 'Conectar',
    quitar: 'Desconectar',
    copiar: 'Copiar configuração',
    carpeta: 'Abrir pasta de configuração',
    archivo: 'Arquivo de configuração',
    cambios: 'Isto é o que vai mudar no arquivo:',
    omitidas: (n: number) => `… ${n} linhas sem alterações …`,
    titulo: (n: string) => `Conectar ${n}`,
    tituloQuitar: (n: string) => `Remover a conexão de ${n}`,
    aceptarConectar: 'Conectar',
    aceptarQuitar: 'Remover conexão',
    preparando: 'Preparando a pré-visualização…',
    archivoNuevo: 'O arquivo ainda não existe: será criado.',
    sinCambios: 'Não há nada a mudar: já está assim.',
    copiaPrevia:
      'Antes de gravar, uma cópia com data é salva ao lado do arquivo (as últimas 5 são mantidas).',
    comentarios:
      'Atenção: os comentários dentro da entrada «wolfcore» serão perdidos. O resto do arquivo não muda.',
    finalesMezclados:
      'Atenção: o arquivo mistura finais de linha (CRLF e LF) e, ao ser reescrito por inteiro, ficarão unificados.',
    hConectado: (n: string) => `${n} conectado.`,
    hQuitado: (n: string) => `Conexão removida de ${n}.`,
    hSinCambios: 'Nada mudou.',
    hCopia: (n: string) => `Cópia salva: ${n}`,
    hTokenEscrito:
      'O arquivo tinha o token escrito em texto simples: a cópia o oculta e o arquivo já não o tem.',
    hTokenSigue: (donde: string) =>
      `O token continua gravado em texto simples em outra parte do arquivo («${donde}») e não foi alterado: apague-o manualmente. A cópia anterior o guarda mascarado (***).`,
    hCopiada: 'Configuração copiada (sem o token).',
  },
  agentes: {
    conectado: 'Conectado',
    desconectar: 'Desconectar',
    descripcion:
      'Claude Code, Codex CLI, Hermes Agent, Opencode, Gemini CLI, Qwen Code, GitHub Copilot CLI e Antigravity CLI: detecte-os ou instale-os e abra-os em um projeto. Os que permitem se conectam ao MCP do WolfCore Dev. Nenhum abre sozinho.',
    recargar: 'Detectar de novo',
    notaMcp:
      'O MCP registrado só autentica quando o agente é aberto pelo WolfCore Dev (“Abrir em um projeto”): o token vai na variável WOLFCORE_MCP_TOKEN desse terminal e nunca fica gravado na configuração do agente. Aberto por fora, o agente vê a entrada «wolfcore», mas não consegue se conectar.',
    sitioElegido: (nombre: string) => `Escolha um agente para abri-lo em ${nombre}.`,
    instalado: 'Instalado',
    noInstalado: 'Não instalado',
    version: (v: string) => `v${v}`,
    versionDesconocida: 'Versão desconhecida',
    verVersion: 'Ver versão',
    verVersionAyuda: 'Executa o programa com --version (não é feito sozinho ao abrir a tela).',
    origen: {
      propio: 'Instalado pelo WolfCore Dev',
      'npm-usuario': 'npm global do usuário',
      ejecutable: 'Programa do sistema',
    },
    mcpRegistrado: 'MCP registrado',
    mcpSinRegistrar: 'MCP não registrado',
    conectadoSinPrograma: 'MCP registrado, mas o programa não está instalado neste computador',
    mcpNoSoportado:
      'A documentação dele não permite pegar o token de uma variável de ambiente: o WolfCore Dev não registra o MCP nele (o token nunca é gravado em arquivos).',
    instalar: 'Instalar',
    instalando: 'Instalando…',
    guia: 'Guia de instalação',
    soloGuia:
      'O WolfCore Dev não o instala (o instalador dele não tem checksum fixo): siga o guia oficial.',
    abrir: 'Abrir em um projeto',
    conectarEn: 'Conectar ao MCP',
    confirmarInstalar: {
      titulo: (nombre: string) => `Instalar ${nombre}?`,
      texto: (paquete: string) =>
        `A última versão publicada de ${paquete} é instalada a partir do registry.npmjs.org, com o Node do WolfCore Dev e na sua pasta de dados.`,
      aislado:
        'Não usa a sua configuração do npm nem toca no seu npm global. Pode levar vários minutos.',
      aceptar: 'Instalar',
      hecho: (nombre: string) => `${nombre} foi instalado.`,
    },
    dialogoAbrir: {
      titulo: (nombre: string) => `Abrir ${nombre}`,
      proyecto: 'Projeto',
      sinProyectos: 'Ainda não há projetos.',
      proveedor: 'Provedor de IA',
      proveedorPropio: 'O que o agente tiver configurado',
      proveedorAyuda:
        'Com um provedor, a chave dele vai somente no ambiente desse terminal: não é gravada em arquivos nem na linha de comando.',
      aceptar: 'Abrir terminal',
      hecho: (nombre: string) => `${nombre} foi aberto em um novo terminal.`,
    },
    costo: {
      titulo: 'Antes de abrir um agente',
      texto:
        'Um agente de IA trabalha com a sua conta do provedor: cada pedido consome tokens e pode custar dinheiro. Ele também pode ler e alterar os arquivos do projeto e executar comandos.',
      nunca:
        'O WolfCore Dev nunca abre um agente por conta própria: é sempre você que pede. Este aviso é mostrado uma única vez.',
      aceptar: 'Entendi, abrir',
    },
    notaMcpTitulo: 'Como os agentes se autenticam no MCP',
  },
  depuracion: {
    elegirPhp: (dominio: string) => `Escolher o PHP de ${dominio} →`,
    descripcion:
      'Veja aqui os dump(), dd() e wd() dos seus sites PHP e os wolfdump dos seus processos Python, com arquivo e linha. A página continua respondendo igual.',
    receptor: 'Captura de dumps',
    escuchando: (direccion: string, puerto: number) => `Escutando em ${direccion}:${puerto}`,
    apagado: 'Desligada',
    memoria:
      'Os dumps ficam somente na memória (os últimos 500) e se perdem ao fechar. Podem conter dados sensíveis: ao copiar, as chaves conhecidas são mascaradas.',
    sitios: 'Sites',
    sinSitios: 'Não há sites PHP nem FastAPI.',
    sinPhp: 'Escolha antes uma versão do PHP no site.',
    php: 'PHP',
    python: 'Python',
    reiniciarProcesos: 'Reinicie os processos do site para que usem o wolfdump.',
    confirmarTitulo: (sitio: string) => `Ativar a captura em ${sitio}`,
    confirmarPhp:
      'O PHP deste site vai carregar, antes de cada requisição, um arquivo do WolfCore Dev (auto_prepend_file, somente neste site) que define dump(), dd() e wd() se o projeto não os definir. Se os seus arquivos declararem a própria função dump() ou dd() sem verificar function_exists, o PHP vai mostrar um erro: nesse caso, desative a captura. O site passa a usar o próprio PHP.',
    usoPhp:
      'Laravel e Symfony: dump($x) e dd($x) como sempre. CodeIgniter 3 e outros: wd($x) envia sem mostrar nada na página.',
    confirmarPython:
      'Os processos deste site terão o módulo wolfdump no PYTHONPATH (nada é gravado no projeto). Vale a partir da próxima inicialização dos processos.',
    usoPython: 'from wolfdump import dump  →  dump(valor)',
    activar: 'Ativar captura',
    cancelar: 'Cancelar',
    filtroSitio: 'Todos os sites',
    filtroOrigen: 'Toda origem',
    buscar: 'Buscar no texto, arquivo ou URL',
    limpiar: 'Limpar',
    confirmarLimpiar: 'Apagar todos os dumps da memória?',
    vacio: 'Ainda não chegou nenhum dump.',
    vacioApagado: 'Ative a captura e ligue um site para começar.',
    elegir: 'Escolha um dump da lista.',
    copiar: 'Copiar',
    copiado: 'Copiado (com as chaves mascaradas)',
    sinSitio: 'sem site',
    total: (n: number) => `${n} na memória`,
    archivo: 'Arquivo',
    url: 'URL',
    pestanaVolcados: 'Dumps',
    pestanaErrores: 'Erros',
    erroresDescripcion:
      'Erros dos registros do PHP, Nginx, laravel.log, CodeIgniter 3 e Python, agrupados: o mesmo erro repetido aparece uma vez com o contador.',
    erroresVacio: 'Sem erros nos registros. Eles aparecem aqui assim que são gravados.',
    erroresElegir: 'Escolha um erro da lista.',
    actualizar: 'Atualizar',
    abrirEditor: 'Abrir no editor',
    abrirEditorSinSitio: 'Somente arquivos da pasta de um site são abertos.',
    veces: (n: number) => (n === 1 ? '1 vez' : `${n} vezes`),
    primera: 'Primeira vez',
    ultima: 'Última vez',
    fuente: 'Registro',
    traza: 'Stack trace (última vez)',
    sinTraza: 'Sem stack trace.',
  },
  contenedores: {
    errorDetectar: 'Não foi possível verificar se há Docker ou Podman',
    compose: {
      avisoMontajeFuera:
        'O arquivo monta uma pasta do seu computador que está fora da pasta do projeto: o contêiner poderá ler e alterar esses arquivos.',
      avisoCapAdd:
        'O arquivo adiciona capacidades do sistema (cap_add): o contêiner terá permissões extras sobre o seu computador.',
      avisoDispositivos: 'O arquivo dá acesso a dispositivos do seu computador (devices).',
      avisoSecurityOpt:
        'O arquivo desativa proteções do contêiner (security_opt: unconfined, AppArmor ou seccomp).',
      avisoIpcHost:
        'O arquivo compartilha a memória entre processos do seu computador (ipc: host).',
      avisoUsernsHost:
        'O arquivo usa os usuários do seu computador (userns_mode: host): o contêiner não fica isolado deles.',
      avisoBuildSsh:
        'A construção usa o seu agente SSH (build.ssh): ela poderia usar as suas chaves.',
      avisoBuildFuera:
        'A construção usa arquivos de fora da pasta do projeto (build.context ou contextos adicionais).',
      avisoArchivoFuera:
        'O arquivo lê env_file, segredos ou configurações que estão fora da pasta do projeto.',
      bloqueadoProveedor:
        'Este arquivo declara um provedor (provider): o Compose executaria no seu computador um programa da pasta do projeto. Por segurança, ele não pode ser iniciado nem encerrado por aqui.',
      explicacion:
        'O Docker Compose sobe vários contêineres de uma vez a partir do arquivo compose.yaml ou docker-compose.yml da pasta de um projeto. «Baixar» para e remove esses contêineres, mas nunca apaga os volumes (seus dados).',
      vacioTitulo: 'Nenhum projeto usa Compose',
      vacioTexto:
        'Aqui aparecem os projetos do WolfCore Dev que têm um arquivo compose.yaml ou docker-compose.yml na pasta.',
      servicios: 'Serviços',
      estadoCorriendo: 'Em execução',
      estadoDetenido: 'Parado',
      estadoSinCrear: 'Não criado',
      resumen: (en: number, total: number) => `${en} de ${total} em execução`,
      levantar: 'Subir',
      bajar: 'Baixar',
      registros: 'Registros',
      archivo: (a: string) => `Arquivo: ${a}`,
      sinCompose: (m: string) =>
        `${m} não tem o Compose disponível. Instale o complemento Compose do motor (o Docker Desktop já o inclui).`,
      errorArchivo: 'O Compose não conseguiu ler o arquivo:',
      confirmarLevantarTitulo: 'Subir o projeto?',
      confirmarLevantar: (n: string, a: string) =>
        `Será executado «docker compose up -d» com o arquivo ${a} do projeto «${n}». Ele fará o que esse arquivo indicar: pode baixar imagens da Internet e criar contêineres. Revise o arquivo se não foi você quem o escreveu.`,
      confirmarBajarTitulo: 'Baixar o projeto?',
      confirmarBajar: (n: string) =>
        `Os contêineres do projeto «${n}» serão parados e removidos («docker compose down»). Volumes e imagens não são apagados: os dados são mantidos.`,
      avisoSocket:
        'O arquivo monta o socket do Docker ou do Podman: esse contêiner poderá controlar todos os outros.',
      avisoPrivilegiado:
        'O arquivo pede um contêiner privilegiado (privileged): ele terá quase as mesmas permissões do seu computador.',
      avisoRedHost:
        'O arquivo usa a rede do seu computador (network_mode: host): o contêiner não fica isolado da rede.',
      avisoPidHost:
        'O arquivo compartilha os processos do seu computador (pid: host): o contêiner pode ver os demais processos.',
      hechoLevantar: (n: string) => `Projeto «${n}» iniciado.`,
      hechoBajar: (n: string) => `Projeto «${n}» baixado.`,
    },
    volumenes: {
      aviso:
        'Os volumes guardam os dados dos contêineres (por exemplo, um banco de dados). Aqui só são listados: o WolfCore Dev não os apaga, para que você não perca dados sem querer.',
      vacio: 'Não há volumes.',
      columnaNombre: 'Nome',
      columnaDriver: 'Driver',
    },
    imagenes: {
      vacioTitulo: 'Não há imagens',
      vacioTexto:
        'As imagens são os modelos dos quais nascem os contêineres. Aparecem aqui quando o Docker ou o Podman baixa ou constrói uma.',
      columnaNombre: 'Nome',
      columnaEtiqueta: 'Etiqueta',
      columnaTamano: 'Tamanho',
      columnaEstado: 'Uso',
      enUso: 'Em uso',
      sinUso: 'Sem uso',
      sinNombre: '(sem nome)',
      quitar: 'Remover',
      quitarEnUso: 'Um contêiner a usa: não é possível removê-la',
      confirmarTitulo: 'Remover a imagem?',
      confirmar: (n: string) =>
        `A imagem «${n}» será removida deste computador. Se precisar dela de novo, será preciso baixá-la outra vez. Contêineres e volumes não são tocados.`,
      hecho: (n: string) => `Imagem «${n}» removida.`,
    },
    queSon:
      'Um contêiner é um aplicativo empacotado que roda isolado no seu computador (um banco de dados, um servidor de testes…). Para usá-los é preciso ter Docker ou Podman.',
    pestanaContenedores: 'Contêineres',
    pestanaImagenes: 'Imagens',
    pestanaVolumenes: 'Volumes',
    pestanaCompose: 'Compose',
    abrir: 'Abrir',
    abrirEn: (u: string) => `Abrir ${u} no navegador`,
    columnaUso: 'CPU e memória',
    usoCelda: (cpu: string, mem: string) => `CPU ${cpu} · ${mem}`,
    borrar: 'Apagar',
    borrarSoloDetenido: 'Só é possível apagar um contêiner parado',
    confirmarBorrarTitulo: 'Apagar o contêiner?',
    confirmarBorrar: (n: string) =>
      `O contêiner «${n}» será apagado. Os volumes (os dados salvos) não são tocados. Não é possível desfazer.`,
    hechoBorrado: (n: string) => `«${n}» apagado.`,
    registroPausar: 'Pausar',
    registroSeguir: 'Seguir',
    registroCopiar: 'Copiar',
    registroCopiado: 'Registro copiado.',
    registroPausado: (n: number) => `Em pausa: ${n} linhas novas aguardando.`,
    registroTope: (n: number) => `São exibidas no máximo as últimas ${n} linhas.`,
    descripcion:
      'Veja e controle os contêineres do Docker ou do Podman deste computador, suas imagens e os projetos com Compose. O WolfCore Dev não cria contêineres avulsos nem apaga volumes, e nunca instala o Docker ou o Podman por conta própria.',
    motor: 'Mecanismo',
    refrescar: 'Atualizar',
    detectando: 'Procurando Docker e Podman…',
    sinMotorTitulo: 'Não há Docker nem Podman',
    sinMotor:
      'Docker e Podman não foram encontrados neste computador. O WolfCore Dev não os instala: se precisar, instale um pela página oficial e clique em Atualizar.',
    instalarDocker: 'Instalar o Docker',
    instalarPodman: 'Instalar o Podman',
    apagadoTitulo: (m: string) => `${m} não responde`,
    apagado: (m: string) =>
      `${m} está instalado, mas o mecanismo dele não responde. Abra o Docker Desktop (ou inicie a máquina do Podman com «podman machine start») e clique em Atualizar.`,
    remoto:
      'Uma conexão remota foi ignorada (DOCKER_HOST, CONTAINER_HOST, um contexto ou uma conexão padrão): o WolfCore Dev só usa o mecanismo deste computador.',
    desdePath: 'Encontrado no PATH, não na pasta de instalação habitual.',
    version: (v: string) => `Versão ${v}`,
    vacio: 'Não há contêineres.',
    columnas: {
      nombre: 'Nome',
      imagen: 'Imagem',
      estado: 'Estado',
      puertos: 'Portas',
      compose: 'Compose',
      acciones: 'Ações',
    },
    estados: {
      corriendo: 'Em execução',
      detenido: 'Parado',
      pausado: 'Em pausa',
      otro: 'Outro',
    },
    codigoSalida: (n: number) => `código ${n}`,
    iniciar: 'Iniciar',
    detener: 'Parar',
    reiniciar: 'Reiniciar',
    registros: 'Registros',
    confirmarDetenerTitulo: 'Parar o contêiner?',
    confirmarDetener: (n: string) =>
      `«${n}» será parado. O que roda dentro dele é interrompido (o mecanismo espera alguns segundos para terminar). Nada é apagado.`,
    confirmarReiniciarTitulo: 'Reiniciar o contêiner?',
    confirmarReiniciar: (n: string) =>
      `«${n}» será reiniciado. O que roda dentro dele é interrompido e volta a iniciar. Nada é apagado.`,
    confirmar: 'Confirmar',
    cancelar: 'Cancelar',
    hecho: {
      iniciar: (n: string) => `«${n}» iniciado.`,
      detener: (n: string) => `«${n}» parado.`,
      reiniciar: (n: string) => `«${n}» reiniciado.`,
    },
    registroTitulo: (n: string) => `Registros de «${n}»`,
    registroEsperando: 'Aguardando linhas…',
    registroFin: 'O registro terminou (o contêiner parou ou o mecanismo interrompeu).',
    cerrar: 'Fechar',
  },
  versiones: {
    soloUltima: 'O Composer é sempre instalado na sua versão mais recente.',
    pestana: 'Versões',
    avisoMaven:
      'O WolfCore Dev inicia o Maven diretamente com o JDK e, por segurança, não lê .mvn/jvm.config nem a variável MAVEN_OPTS. Se o seu projeto precisar deles, execute o Maven em um terminal.',
    avisoRuby:
      'O Ruby é instalado sem o Devkit (MSYS2) e sem tocar no PATH nem no registro do Windows: não há instalador. As gems com extensões nativas sem binário pré-compilado precisam do Devkit. É um passo manual: abra um terminal a partir do projeto e execute «ridk install» (instala o MSYS2 no seu computador e baixa da Internet).',
    avisoJdk:
      'Maven e Gradle são executados com um JDK do WolfCore Dev e ainda não há nenhum instalado. Instale o Java (Temurin) a partir da lista de serviços.',
    avisoMeilisearch:
      'Cada versão menor do Meilisearch tem seus próprios dados. Se mudar para outra versão menor (por exemplo, de 1.58 para 1.59), seus índices e a MEILISEARCH_KEY serão novos: será preciso reindexar e atualizar o .env dos seus projetos.',
    pestanaServicios: 'Serviços',
    elegirServicio: 'Serviço',
    servicios: {
      php: 'PHP',
      nginx: 'Nginx',
      mysql: 'MySQL',
      mariadb: 'MariaDB',
      postgresql: 'PostgreSQL',
      redis: 'Redis',
      mongodb: 'MongoDB',
      node: 'Node.js',
      python: 'Python',
      composer: 'Composer',
      mailpit: 'Mailpit',
      smtp4dev: 'smtp4dev',
      inbucket: 'Inbucket',
      papercut: 'Papercut SMTP',
      ollama: 'Ollama',
      meilisearch: 'Meilisearch',
      cloudflared: 'cloudflared',
      ngrok: 'ngrok',
      java: 'Java',
      dotnet: '.NET',
      go: 'Go',
      rust: 'Rust',
      bun: 'Bun',
      deno: 'Deno',
      zig: 'Zig',
      kotlin: 'Kotlin',
      dart: 'Dart',
      ruby: 'Ruby',
      maven: 'Maven',
      gradle: 'Gradle',
    },
    ayuda: {
      instancias:
        'Cada versão principal (8.4, 17…) tem a sua instância, com a própria pasta de dados e porta: você pode ligar várias ao mesmo tempo. A estrela marca a que os novos projetos usam.',
      pool: 'Cada versão do PHP ligada tem o próprio PHP; a estrela marca a dos novos projetos.',
      unica: 'Você pode instalar várias versões, mas só uma fica ligada: ligar outra muda a ativa.',
      ninguno: 'Não há nada para ligar: os projetos usam a versão que pedem ou a padrão (estrela).',
    },
    filtroRama: 'Versão',
    todasRamas: 'Todas as versões',
    rama: (r: string) => r,
    cabecera: (servicio: string, r: string) => `${servicio} ${r}`,
    mostrarTodas: 'Mostrar todas',
    anteriores: (n: number) => `Patches anteriores (${n})`,
    origen: {
      vivo: 'Online',
      cache: (h: number) => (h < 1 ? 'Cache de menos de 1 h atrás' : `Cache de ${h} h atrás`),
      fija: 'Lista offline',
    },
    actualizarLista: 'Atualizar lista',
    errorCarga: 'Não foi possível ler a lista de versões',
    vacio: 'Não há versões para mostrar.',
    soporte: { lts: 'LTS', actual: 'Atual', fin: 'Sem suporte', preview: 'Preview' },
    finSoporte: (f: string) => `Suporte até ${f}`,
    finSoportePasado: (f: string) => `Sem suporte desde ${f}`,
    marcas: {
      instalada: 'Instalada',
      encendida: 'Ligada',
      actualizacion: (v: string) => `Atualização: ${v}`,
      bloqueada: 'Bloqueada',
      sinHuella: 'Sem checksum publicado',
      huellaDebil: 'Somente checksum MD5',
      firmada: 'Com assinatura PGP',
    },
    ayudaFirmada:
      'A fonte oficial assina este download com PGP: o WolfCore Dev verifica a assinatura com as chaves fixadas no app antes de instalar.',
    ayudaSinHuella:
      'A fonte oficial não publica um checksum forte (SHA-256 ou SHA-512): o download não pode ser verificado.',
    instalar: 'Instalar',
    desinstalar: 'Desinstalar',
    encender: 'Ligar',
    apagar: 'Desligar',
    actualizar: 'Atualizar',
    usarEsta: 'Usar esta versão',
    usarEstaAyuda: (id: string) =>
      `${id} usa outra versão deste serviço: ela é trocada com backup prévio dos dados dela.`,
    predeterminada: 'Padrão para novos projetos',
    hacerPredeterminada: 'Usar para novos projetos',
    predeterminadaHecha: (v: string) => `${v} agora é a padrão.`,
    puerto: 'Porta',
    puertoDe: (id: string) => `Porta de ${id}`,
    cambiarPuerto: 'Mudar',
    puertoCambiado: (p: number) => `Porta alterada para ${p}.`,
    puertoProyectosTitulo: 'Projetos com a porta anterior',
    puertoProyectos: (viejo: number, nuevo: number, lista: string) =>
      `Estes projetos ainda usam a porta ${viejo} no .env deles (não foram alterados): ${lista}. Mude para ${nuevo}.`,
    resolver: 'Resolver',
    instalada: (v: string) => `${v} instalado.`,
    selector: { etiqueta: 'Instância', predeterminada: 'padrão', apagada: 'desligada' },
    dialogoSinHuella: {
      titulo: (v: string) => `Instalar ${v} sem checksum`,
      riesgo:
        'Esta versão não tem checksum publicado pela fonte oficial: o WolfCore Dev não consegue verificar se o arquivo baixado é o original.',
      explicacion:
        'O download continua sendo por HTTPS a partir do site oficial, mas, se esse site ou a conexão estivessem comprometidos, isso não seria percebido. Instale somente se precisar.',
      alternativa: (v: string) => `Há uma versão verificada do mesmo serviço: ${v}.`,
      casilla: 'Entendo o risco e quero instalar sem verificar',
      instalarVerificada: (v: string) => `Instalar ${v} (verificada)`,
      instalarIgual: 'Instalar sem verificar',
    },
    parchePhp: {
      noBorrada: (version: string) =>
        `Não foi possível apagar a cópia ${version} (talvez um ficheiro em uso): continua a ocupar espaço na pasta de patches.`,
      titulo: (rama: string, nueva: string) => `Atualizar o PHP ${rama} para ${nueva}`,
      tituloVolver: (rama: string) => `PHP ${rama}: voltar à versão anterior`,
      cargando: 'A verificar o patch…',
      fallaPlan: 'Não foi possível verificar o patch do PHP',
      versiones: (actual: string, nueva: string) => `Versão atual ${actual}; disponível ${nueva}.`,
      preparaTexto:
        'É transferido com a impressão digital verificada e fica ao lado. Ainda não muda nada.',
      preparar: 'Preparar',
      prepararFallo: 'Não foi possível preparar o patch',
      preparado: (actual: string) =>
        `Patch preparado ao lado. Os seus sites continuam a usar o PHP ${actual} até confirmar a mudança.`,
      copiaHecha:
        'Foi feita uma cópia do seu php.ini e das suas extensões antes de preparar a atualização.',
      extensionesCopiadas: (lista: string) =>
        `Extensões de terceiros transferidas para o patch: ${lista}.`,
      avisosTitulo: 'Extensões que podem não carregar',
      avisoApi: (archivo: string, api: string, apiPhp: string) =>
        `${archivo} foi compilada para ${api} e este PHP é ${apiPhp}: pode não carregar. Nada é ativado ou desativado por conta própria.`,
      sitiosAfectados: (rama: string, n: number) =>
        `Estes sites usam o PHP ${rama} e serão reiniciados: ${n}`,
      sitiosMas: (n: number) => `e mais ${n}`,
      sinSitios: (rama: string) => `Nenhum site usa o PHP ${rama}.`,
      enUso: 'PHP em uso: será parado e iniciado de novo.',
      noEnUso: 'O PHP está desligado: não há nada para reiniciar.',
      comprobacion:
        'Antes de mudar, verifica-se que nenhum php.exe nem php-cgi.exe desta versão continua em execução, nem sequer de um projeto; se algum continuar, nada é alterado.',
      unaAnterior: (version: string) =>
        `Só se conserva uma versão anterior: ao mudar, a cópia ${version} é apagada.`,
      cambiar: (nueva: string) => `Mudar para ${nueva}`,
      confirmarCambio: 'Confirmar a mudança',
      deshacer: 'Se algo falhar a meio, tudo é desfeito e a versão atual continua a funcionar.',
      cambiado: (rama: string, nueva: string) => `O PHP ${rama} é agora ${nueva}.`,
      volver: (anterior: string) => `Voltar à versão anterior (${anterior})`,
      confirmarVolver: 'Confirmar o regresso',
      cambioFallo: 'Não foi possível mudar o PHP',
      seccionTitulo: 'Voltar à versão anterior do PHP',
      seccionFila: (rama: string, actual: string) => `PHP ${rama} (atual ${actual})`,
    },
    dialogoActualizar: {
      titulo: (n: string) => `Atualizar ${n}`,
      tituloRama: (v: string) => `Nova versão: ${v}`,
      ninguna: 'nenhuma',
      instancia: (id: string) => `A instância ${id} é atualizada. Antes de mudar qualquer coisa:`,
      pasoInstalar: (v: string) => `${v} é instalada ao lado da versão atual (que não é apagada);`,
      pasoVolcados: 'cada banco de dados é exportado (dump) com a versão atual;',
      pasoCopia: 'a pasta de dados completa é parada e copiada (cópia a frio);',
      pasoArrancar: 'ela é iniciada com a nova versão e verifica-se se responde;',
      pasoVuelta:
        'se não iniciar, volta à versão anterior com os dados dela e a cópia fica guardada.',
      datos: 'Dados:',
      respaldo: 'Cópia em:',
      espacio: 'Espaço:',
      espacioLibre: (libres: string, necesarios: string) =>
        `${libres} livres; são necessários ${necesarios}`,
      datosQuedan:
        'Os dados anteriores nunca são apagados: a cópia e os dumps ficam em Respaldos das atualizações até você apagá-los.',
      sinEspacio: 'Não há espaço suficiente para a cópia: libere espaço e tente de novo.',
      alLado: (v: string) =>
        `${v} é instalada. As demais versões instaladas não são tocadas; os projetos que fixam outra versão continuam usando-a.`,
      ramaExplicacion:
        'Uma nova versão principal não substitui a anterior: é criada uma nova instância com a própria pasta de dados e porta. A instância atual continua igual.',
      copiarDesdeTitulo: 'Dados da nova instância',
      copiarDesde: (id: string) =>
        `Copiar dados de ${id} (são exportados e restaurados; o original não é tocado)`,
      vacia: 'Começar vazia',
      ramaNota:
        'Os usuários do banco de dados não são copiados; os projetos devem apontar para a porta da nova instância.',
      crearInstancia: 'Criar nova instância',
      confirmar: 'Atualizar com backup',
      hecho: (v: string) => `${v} atualizado.`,
      fallo: 'Não foi possível atualizar',
      ramaCreada: (id: string) => `Instância ${id} criada.`,
      copiadas: (l: string) => `Copiados: ${l}.`,
      noCopiada: (b: string, m: string) => `${b} não foi copiado: ${m}`,
    },
    limpieza: {
      boton: 'Limpar versões sem uso…',
      titulo: 'Limpar versões sem uso',
      intro:
        'Só são removidos os programas de versões que nada usa (a pasta bin). Os dados dos bancos, as instâncias e os seus projetos nunca são tocados.',
      cargando: 'Procurando versões…',
      vacia: 'Não há versões instaladas.',
      sinLibres: 'Todas as versões instaladas estão em uso: não há nada para limpar.',
      fallo: 'Não foi possível limpar',
      fallaLista: 'Não foi possível ler a lista de versões',
      bloqueada: 'Não pode ser marcada',
      marcadas: (n: number, tam: string) => `${n} ${n === 1 ? 'versão' : 'versões'} · ${tam}`,
      destinoTitulo: 'O que fazer com elas',
      papelera: 'Mover para a lixeira: ficam 7 dias e continuam ocupando disco até lá',
      definitivo: 'Apagar definitivamente: libera o espaço agora e não dá para desfazer',
      avisoDefinitivo:
        'Exclusão definitiva: para ter estas versões de novo será preciso baixá-las outra vez.',
      instantanea:
        'Com a exclusão definitiva, antes é guardada uma cópia da configuração do ambiente; na lixeira dá para recuperar.',
      entiendo: 'Entendo que não dá para desfazer',
      confirmar: (n: number) => `Remover ${n} ${n === 1 ? 'versão' : 'versões'}`,
      motivos: {
        predeterminada: 'É a predefinida',
        encendida: 'Está ligada ou em execução',
        sitio: 'Um projeto a usa',
        instancia: 'Uma instância a usa (mesmo desligada)',
        plantilla: 'Um modelo a usa',
        workspace: 'Um workspace a usa',
        runtime: 'Um projeto a usa',
        tarea: 'Um projeto com tarefas agendadas a usa',
        duda: 'Não deu para verificar: não é tocada',
        datos: 'Tem dados que só esta versão pode abrir',
        herramienta: 'O phpMyAdmin ou o Adminer a usa',
      },
      resultadoTitulo: 'Resultado',
      liberadas: (tam: string) => `${tam} liberados.`,
      enPapelera: (tam: string) => `${tam} estão na lixeira (apagados após 7 dias).`,
      saltada: (v: string, motivo: string) => `${v}: ${motivo}`,
      pendientes: (n: number) =>
        `${n} ${n === 1 ? 'versão já saiu de bin mas ficaram restos' : 'versões já saíram de bin mas ficaram restos'} que serão tentados de novo ao abrir o aplicativo.`,
      instantaneaGuardada: 'Cópia do ambiente guardada antes de apagar.',
      ajeno: (lista: string) =>
        `Traz o que foi instalado dentro dela: ${lista}. Ao removê-la, isso se perde.`,
      incluirAjeno: 'Remover mesmo perdendo isso',
      sinCatalogo: 'Já não está no catálogo: se removê-la, não poderá baixá-la de novo.',
      papeleraTitulo: 'Na lixeira',
      recuperar: 'Recuperar',
      recuperada: (v: string) => `${v} recuperada.`,
      borradaEl: (f: string) => `Apagada em ${f}`,
      fallaRecuperar: 'Não foi possível recuperar',
    },
    dialogoDesinstalar: {
      titulo: (v: string) => `Desinstalar ${v}`,
      binario: 'Somente os programas desta versão são removidos.',
      instancia: (id: string) =>
        `A instância ${id} a usa: ela é parada e removida da lista de instâncias.`,
      datosQuedan:
        'Os dados dela ficam no disco: se você instalar esta versão de novo, a instância os abre outra vez.',
      borrarDatos: 'Apagar também os dados',
      borrarAviso: (id: string) =>
        `A pasta de dados de ${id} será apagada com todos os bancos. Não é possível desfazer. Digite "${id}" para confirmar.`,
      escriba: (id: string) => `Digite ${id} para confirmar`,
      desinstalar: 'Desinstalar',
      desinstalarYBorrar: 'Desinstalar e apagar dados',
      unica:
        'É a versão ativa: se for a única instalada, pode ser removida com o serviço desligado (fica não instalada); se houver outras, escolha antes outra como ativa (estrela).',
      predeterminada: (id: string) =>
        `${id} é a instância padrão: Bancos de dados, o bloco .env e as ferramentas que usam o mecanismo passarão a outra instância (com outra porta).`,
      hecho: (v: string) => `${v} desinstalado.`,
    },
    dialogoDesbloquear: {
      titulo: (id: string) => `Resolver ${id}`,
      explicacion:
        'Uma atualização falhou e não foi possível devolver os dados desta instância, então ela não liga até você escolher o que fazer. Nada é apagado.',
      fallida: 'Dados afetados:',
      respaldo: 'Backup:',
      opciones: 'O que fazer',
      devolver: (sello: string, tam: string) =>
        `Devolver o backup ${sello} (${tam}); a pasta atual é separada, não apagada`,
      usarActual: 'Usar a pasta de dados atual como está',
      notaActual:
        'Somente se a pasta atual tiver dados completos; se não tiver, escolha um backup.',
      notaDevolver: 'O backup é copiado, verificado e só então colocado no lugar.',
      escriba: (id: string) => `Digite ${id} para confirmar`,
      elegirVersion:
        'A marca de bloqueio não pôde ser lida: escolha com qual versão os dados serão abertos (a de antes da atualização).',
      version: 'Versão',
      confirmar: 'Resolver',
      hecho: (id: string) => `${id} desbloqueada. Já pode ligá-la.`,
    },
    respaldos: {
      titulo: 'Respaldos das atualizações',
      descripcion:
        'Cópias deixadas pelas atualizações e pelas novas versões. A pasta de dados que cada instância usa nunca aparece aqui.',
      vacio: 'Não há cópias.',
      tipos: {
        respaldo: 'Cópia a frio',
        volcados: 'Dumps dos bancos',
        fallida: 'Dados de uma versão que falhou',
        restaurando: 'Devolução incompleta',
        copia: 'Dumps para uma nova versão',
      },
      archivos: (n: number) => (n === 1 ? '1 arquivo' : `${n} arquivos`),
      borrar: 'Apagar',
      borrarDe: (n: string) => `Apagar ${n}`,
      confirmarTitulo: 'Apagar cópia',
      confirmar: (n: string, tam: string) =>
        `${n} (${tam}) será apagado. Não é possível desfazer. Os dados que as instâncias usam não são tocados.`,
      borrado: 'Cópia apagada.',
    },
  },
  navGrupos: {
    trabajo: 'Trabalho',
    entorno: 'Ambiente',
    utilidades: 'Utilitários',
  },
  avisos: {
    verSaludDiscos: 'Ver saúde dos discos',
    hacerRespaldo: 'Fazer backup agora',
    campana: 'Avisos',
    campanaConNuevos: (n: number) => `Avisos: ${n} não lidos`,
    titulo: 'Central de avisos',
    vacio:
      'Não há avisos. Aqui aparecerão as quedas de serviços, as portas ocupadas e os certificados prestes a vencer.',
    marcarTodos: 'Marcar tudo como lido',
    limpiar: 'Limpar histórico',
    limpiarConfirmar:
      'Limpar os avisos da lista? Não é possível desfazer; os novos avisos continuarão chegando.',
    ver: 'Ver',
    actualizar: 'Atualizar',
    verVersiones: 'Ver versões',
    cerrar: 'Fechar',
    niveles: { info: 'Informação', aviso: 'Aviso', error: 'Erro' },
    sinLeer: 'Não lido',
  },
  memoria: {
    subtitulos: {
      liviano: 'Só o WolfCore Dev e seus serviços',
      moderado: 'Também os programas abertos que não são críticos',
      profundo: 'Além disso, o cache de arquivos do Windows',
    },
    etiqueta: 'Liberar memória',
    tituloEtiqueta: 'Liberar memória RAM',
    liberando: 'Liberando…',
    niveles: {
      liviano: 'Leve',
      moderado: 'Moderado',
      profundo: 'Profundo',
    },
    queHace: {
      liviano:
        'Reduz a memória de trabalho do WolfCore Dev e de seus serviços; o Windows a recarrega quando necessário.',
      moderado:
        'O anterior, e também a dos programas abertos não críticos; o Windows a recarrega quando necessário. Não fecha nenhum.',
      profundo: 'O anterior, e também esvazia o cache de arquivos e a lista de espera do Windows.',
    },
    requiereAdmin: 'Pede permissão de administrador',
    calculando: 'Calculando…',
    noDisponible: 'Indisponível',
    sugerencia: 'Passe o mouse sobre um nível ou foque-o para ver o que faz e quanto liberaria.',
    liberaria: (cantidad: string) => `Liberaria ≈ ${cantidad}`,
    liberariaHasta: (cantidad: string) => `Liberaria até ≈ ${cantidad}`,
    procesosCifra: (cantidad: string) => `≈ ${cantidad} dos processos`,
    procesosCifraHasta: (cantidad: string) => `Até ≈ ${cantidad} dos processos`,
    listaEsperaCifra: (cantidad: string) =>
      `A lista de espera (${cantidad}) passa a ser memória livre`,
    avisoPantallaTitulo: 'Tela cheia detectada',
    avisoPantalla:
      'Há um jogo ou um aplicativo em tela cheia: liberar memória pode causar travadinhas.',
    notaEstimacion:
      'É uma estimativa com a memória deste momento: o valor real pode variar. Nenhum programa é fechado e nada se perde.',
    notaProfundo:
      'Os programas podem demorar um instante a mais na próxima vez que forem usados, enquanto recarregam o que precisam.',
    profundoTitulo: 'Liberar memória no modo Profundo',
    profundoTexto:
      'A memória dos processos, a lista de espera e o cache de arquivos do Windows serão esvaziados. Nenhum programa é fechado e nada se perde.',
    confirmarUac:
      'O Windows mostrará uma janela de permissão de administrador (UAC) que você deverá aceitar para continuar. Se você cancelá-la, apenas os processos serão esvaziados.',
    continuar: 'Continuar',
    cancelar: 'Cancelar',
    aumentoTitulo: 'Aumento medido agora',
    nivelAplicado: (nivel: string) => `Nível aplicado: ${nivel}.`,
    antes: 'Memória disponível antes',
    despues: 'Memória disponível depois',
    aumentoDisponible: 'Aumento da memória disponível',
    aumentoLibre: 'Aumento da memória livre',
    procesos: (vaciados: number, omitidos: number) =>
      `Processos esvaziados: ${vaciados}. Ignorados: ${omitidos}.`,
    purga: {
      hecha: 'A lista de espera e o cache de arquivos foram esvaziados.',
      cancelada:
        'A permissão de administrador foi cancelada: apenas os processos foram esvaziados.',
      tiempo:
        'Não houve resposta à permissão de administrador a tempo: apenas os processos foram esvaziados.',
      sinCache:
        'A lista de espera foi esvaziada, mas o Windows não conseguiu esvaziar o cache de arquivos.',
      error: 'Não foi possível esvaziar a lista de espera: apenas os processos foram esvaziados.',
    },
    notaResultado:
      '“Disponível” é a memória livre mais a lista de espera do Windows. É o que foi medido agora: o Windows reutiliza essa memória logo em seguida, então ela pode voltar a cair assim que outro programa a pedir.',
    cerrar: 'Fechar',
  },
  guias: {
    tunelesManuales: {
      carpetaAviso:
        'Quem tiver o link verá tudo da pasta. Não compartilhe nada com senhas, chaves ou arquivos .env. Para algo seguro e com validade use Ferramentas › Compartilhar.',
      ftpTitulo: 'Expor um servidor FTP (TCP)',
      ftpTcp:
        'FTP não é web: usa TCP. O túnel gratuito do cloudflared (trycloudflare.com) só encaminha HTTP, então NÃO serve para FTP. Com ngrok precisa de uma conta com TCP ativado (pode pedir um cartão de verificação). Com cloudflared seria preciso um túnel com o seu próprio domínio e, na outra ponta, cloudflared access tcp.',
      ftpClaro:
        'FTP não é criptografado: usuário e senha viajam em claro pela Internet. Use uma conta de teste que apague depois, nunca a do seu servidor real.',
      ftpPasivo:
        'Além disso, o FTP abre portas de dados separadas (modo passivo): uma única porta pelo túnel quase nunca basta. Se puder, use SFTP ou compartilhe a pasta pela web.',
      ftpEjemplo: 'Exemplo com ngrok (porta 2121 do seu FTP de teste):',
      titulo: 'Túneis manuais: comandos por ferramenta',
      intro:
        'Para o que o WolfCore Dev não abre por você, escolha a ferramenta e copie o comando do caso de que precisa. Cada comando publica algo do seu computador na Internet: use-o só pelo tempo necessário e feche-o ao terminar. O WolfCore Dev não executa nenhum.',
      datos: 'Dados dos comandos',
      puerto: 'Porta local',
      sitio: 'Site (.test)',
      carpeta: 'Pasta',
      herramienta: 'Ferramenta de túnel',
      herramientas: {
        cloudflared:
          'cloudflared (Cloudflare): grátis e sem conta para um túnel rápido; o endereço muda a cada vez.',
        ngrok:
          'ngrok 3: precisa de uma conta gratuita e do seu token; traz inspetor de requisições e servidor de arquivos.',
        expose:
          'Expose (Beyond Code): pensado para sites .test de PHP e Laravel; precisa de conta.',
        tailscale:
          'Tailscale: «serve» compartilha só com os dispositivos da sua rede privada; «funnel» publica na Internet.',
      },
      casos: {
        puerto: {
          titulo: 'Compartilhar uma porta local',
          texto:
            'Um aplicativo que já escuta em 127.0.0.1 (Vite, Laravel com artisan serve, Node…).',
        },
        sitio: {
          titulo: 'Compartilhar um site .test',
          texto:
            'Um site do Apache ou Nginx com seu domínio .test: o servidor precisa receber o cabeçalho Host com esse nome.',
        },
        carpeta: {
          titulo: 'Compartilhar uma pasta ou um arquivo',
          texto:
            'Para permitir baixar arquivos. Para algo somente leitura e com validade, use Ferramentas › Compartilhar.',
        },
        clave: {
          titulo: 'Com senha',
          texto: 'Quem abrir o link precisa se identificar antes.',
        },
        prueba: {
          titulo: 'Abrir uma porta de teste rápida',
          texto: 'Um servidor mínimo para verificar que o túnel funciona, e o seu túnel.',
        },
        estado: {
          titulo: 'Ver o estado ou o inspetor',
          texto: 'Quais túneis estão abertos e quais requisições chegam.',
        },
        cerrar: {
          titulo: 'Fechar',
          texto: 'Ao terminar, feche o túnel para que deixe de estar acessível.',
        },
      },
      notas: {
        cfUrl: 'Mostra um endereço *.trycloudflare.com que muda a cada início.',
        cfHost:
          '--http-host-header reescreve o cabeçalho Host para que o Apache ou o Nginx sirvam esse site.',
        servidorLocal:
          '1. Sirva a pasta numa porta local (só em 127.0.0.1; precisa do Node.js). 2. Abra o túnel para essa porta:',
        cfCorreo:
          'O cloudflared não tem senha básica: com --allowed-mail pede ao visitante um código recebido nesse e-mail.',
        claveServidor: 'Ou coloque a senha no próprio servidor local: o navegador vai pedi-la.',
        servidorPrueba: 'Servidor mínimo com Python (serve a pasta atual nessa porta):',
        cfHola: 'Ou o servidor de teste que vem com o cloudflared:',
        cfMetricas: 'Métricas em http://127.0.0.1:20241/metrics enquanto o túnel está aberto.',
        cfNombre: 'Para túneis com nome (os da sua conta Cloudflare):',
        ctrlC: 'Pressione no console onde ele roda:',
        ngrokToken: 'Uma única vez: salve seu token do ngrok (aparece em dashboard.ngrok.com).',
        ngrokArchivoPolitica: 'Salve isto num arquivo .yml (política de tráfego do ngrok):',
        ngrokPolitica:
          'E abra o túnel com essa política (o ngrok 3 marca --host-header e --basic-auth como obsoletos):',
        ngrokArchivos:
          'O ngrok traz servidor de arquivos: caminho absoluto com duas barras depois de «file:».',
        ngrokInspector:
          'Abre o inspetor web do ngrok: cada requisição com sua resposta, e «Replay» para repeti-la.',
        exposeInstalar: 'Uma única vez: entre com sua conta do Expose.',
        exposeSitio: 'O Expose compartilha o site .test pelo nome.',
        exposeClave: 'Senha básica do Expose (usuário:senha):',
        exposePanel:
          'Abre o painel do Expose com as requisições (usa a porta 4040, a mesma do ngrok).',
        tsFunnel:
          'Público em https://<máquina>.<rede>.ts.net (o Funnel só usa as portas 443, 8443 e 10000).',
        tsServe: 'Só para os dispositivos da sua rede Tailscale:',
        tsHost:
          'O Tailscale não reescreve o cabeçalho Host: adicione o nome *.ts.net como alias do site no Apache ou Nginx, ou use uma porta própria para esse site.',
        tsArchivos:
          'Num console de administrador e com caminho absoluto; uma pasta mostra a listagem.',
        tsSinClave:
          'O Funnel é público e não tem senha: compartilhe só dentro da sua rede com serve…',
        tsEstado: 'O que está sendo publicado:',
        tsCerrar:
          'Com --bg continua ativo após reiniciar: desligue com reset (ou repetindo o comando com off).',
      },
      probar: (url) => `Testar ${url} no Cliente HTTP`,
      nota: 'Comandos conferidos na documentação oficial do cloudflared, ngrok, Expose e Tailscale em dezembro de 2026. Se algo não funcionar, consulte a documentação: podem mudar.',
      avisoPuerto:
        'A porta deve ser um número inteiro de 1 a 65535: os comandos usam 8080 até você corrigi-la.',
      avisoSitio:
        'O site só pode ter letras, algarismos, pontos e hífens (por exemplo, miapp.test): os comandos usam miapp.test até você corrigi-lo.',
      avisoCarpeta:
        'A pasta deve ser um caminho como C:\\ruta\\carpeta, sem aspas nem os caracteres $ ` % ! & | ; < > ^: os comandos usam o caminho de exemplo até você corrigi-la.',
    },
    plantillasTuneles: {
      plantillas: {
        tcpAviso:
          'Aviso: enquanto o túnel estiver aberto, essa porta fica acessível pela internet. Feche-o assim que terminar.',
        httpTitulo: 'Página web (HTTP)',
        http: 'É o que o WolfCore Dev faz por você: abra o seu site e use «Compartilhar». Qualquer provedor serve; o Cloudflare rápido é o mais simples.',
        tcpTitulo: 'Uma porta qualquer (TCP)',
        tcp: 'Para um serviço próprio que não é web. Só os provedores com túneis TCP o oferecem (ngrok com conta verificada, conforme o plano; Tailscale na sua rede privada). Troque 8080 pela sua porta.',
        ftpTitulo: 'FTP de teste',
        ftp: 'O FTP usa um segundo canal para os dados: por um túnel TCP só funciona em modo passivo e com uma porta de dados fixa, e a senha viaja sem criptografia. Para testes, use um site vazio; se puder, prefira SFTP (SSH).',
        bdTitulo: 'Banco de dados',
        bd: 'Útil para mostrar dados a alguém de confiança por um tempo. Um banco aberto na internet recebe tentativas de acesso quase de imediato: use uma senha forte, um usuário somente leitura e feche o túnel ao terminar. Melhor ainda, uma rede privada.',
        sshTitulo: 'SSH',
        ssh: 'Permite entrar neste computador de fora. Use-o só com chaves ou senhas fortes e feche o túnel ao terminar. Na Cloudflare, quem se conecta precisa de cloudflared; no ngrok, o TCP exige conta verificada.',
      },
      proveedores: {
        cloudflareRapido:
          'Cloudflare rápido: só HTTP/HTTPS e sem conta. O endereço muda a cada uso e não há garantia de disponibilidade. Não serve para TCP, FTP, bancos de dados nem SSH.',
        cloudflareNombre:
          'Cloudflare com nome: precisa de conta e de um domínio na Cloudflare. Publica HTTP; para SSH ou TCP, quem se conecta deve usar cloudflared (ou WARP) com Cloudflare Access: não é uma porta pública que qualquer cliente abra.',
        ngrok:
          'ngrok: HTTP funciona com a conta gratuita. Os túneis TCP (SSH, banco de dados, FTP) exigem uma conta verificada e os limites dependem do plano. O endereço e a porta podem mudar.',
        expose:
          'Expose: HTTP funciona com a sua conta. Os túneis TCP dependem do plano: consulte a documentação antes de contar com eles.',
        tailscale:
          'Tailscale: o Serve compartilha só com os dispositivos da sua rede privada (serve para SSH, bancos de dados e FTP se o outro dispositivo também tiver o Tailscale). O Funnel publica na internet e é pensado sobretudo para HTTPS.',
      },
      valores: {
        si: 'Sim',
        no: 'Não',
        cond: 'Com condições',
      },
      titulo: 'Compartilhar algo que não é uma página web',
      ahora:
        'Hoje o WolfCore Dev abre túneis HTTP dos seus sites. Para TCP, FTP, bancos de dados e SSH, este guia dá o comando que você executa no seu terminal: o WolfCore Dev não o executa nem abre nenhuma porta por você.',
      matrizTitulo: 'O que cada provedor permite?',
      colProveedor: 'Provedor',
      colBd: 'Banco de dados',
      leyenda:
        'Com condições: depende do seu plano ou conta, ou de quem se conecta usar também um programa ou estar na sua rede privada. Leia a nota de cada provedor.',
      comandoNota: 'Execute-o você no seu terminal; o WolfCore Dev não o inicia.',
      seguridad:
        'Não compartilhe um banco de dados, SSH ou FTP na internet sem senhas fortes nem o deixe aberto: feche-o ao terminar. Se puder, use uma rede privada como o Tailscale.',
    },
    tuneles: { titulo: 'Guia de túneis', copiar: 'Copiar o comando' },
    http: {
      buscar: 'Buscar por número, nome ou texto',
      familia: 'Família',
      todas: 'Todas',
      verMetodos: 'Métodos',
      verCodigos: 'Códigos de status',
      resultados: (n: number) => `${n} ${n === 1 ? 'resultado' : 'resultados'}`,
      vacio: 'Nada corresponde à busca.',
      seguro: 'Seguro',
      noSeguro: 'Não seguro',
      idempotente: 'Idempotente',
      noIdempotente: 'Não idempotente',
      noEstandar: 'Não padrão',
      broma: 'Código de brincadeira (RFC 2324)',
      causas: 'Causas comuns',
      solucion: 'Como resolver',
      ejemplo: 'Exemplo',
      copiarEjemplo: 'Copiar o exemplo',
      probar: 'Testar',
      probarTitulo:
        'Testar este exemplo no cliente HTTP (nada é enviado até você clicar em Enviar)',
      servidorActivo: (puerto: number) =>
        `Servidor de exemplo ativo em 127.0.0.1:${puerto} enquanto você usa o guia ou o cliente HTTP. Só é acessível a partir deste computador e para ao sair ou após 10 min sem uso.`,
      sinTraduccion: 'Sem tradução para este idioma: exibido em inglês.',
      familias: {
        '1xx': '1xx Informativos',
        '2xx': '2xx Sucesso',
        '3xx': '3xx Redirecionamento',
        '4xx': '4xx Erro do cliente',
        '5xx': '5xx Erro do servidor',
      },
    },
    git: {
      sim: {
        retos: {
          init: 'Crie um repositório vazio.',
          primerCommit:
            'Faça o seu primeiro commit: crie um arquivo, prepare-o com git add e salve-o com git commit -m.',
          rama: 'Crie uma branch nova e mude para ela.',
          commitEnRama:
            'Faça um commit na branch nova (crie outro arquivo, prepare-o e confirme-o).',
          fusionar: 'Volte para a main e faça o merge da branch nova com git merge.',
          deshacer:
            'Desfaça o último commit da main mantendo as alterações (git reset --soft HEAD~1).',
        },
        intro:
          'Pratique o git sem risco: este simulador vive só na memória e não toca em nenhum repositório nem arquivo do seu computador. Digite um comando e veja o diagrama mudar.',
        prompt: 'Digite um comando, por exemplo: git init',
        ejecutar: 'Executar',
        reiniciar: 'Começar do zero',
        terminal: 'Terminal de prática',
        salidaVacia: 'Aqui aparecerá o que o git imprimiria. Experimente git init.',
        ayudaTitulo: 'Comandos que entende',
        ayudaTexto:
          'git init, add, commit, branch, switch, checkout, merge, log, status e reset; e touch, echo texto > arquivo, cat, ls e rm para ter arquivos com que trabalhar. Digite help para ver a lista.',
        diagrama: 'Diagrama de commits e branches',
        diagramaVacio:
          'Ainda não há commits. Crie um arquivo, prepare-o com git add e faça o seu primeiro commit.',
        diagramaAyuda:
          'Cada círculo é um commit; as etiquetas mostram as branches e onde está o HEAD (o ponto em que você trabalha).',
        retosTitulo: 'Desafios guiados',
        retoNumero: 'Desafio {n} de {total}',
        retoHecho: 'Desafio concluído!',
        todosHechos:
          'Você concluiu todos os desafios! Continue experimentando por conta própria ou comece do zero.',
        verPista: 'Ver a dica',
        ocultarPista: 'Ocultar a dica',
        saltar: 'Pular este desafio',
      },
      verSimulador: 'Simulador',
      buscar: 'Buscar um tema ou comando',
      verGuia: 'Guia',
      verLaboratorio: 'Laboratório',
      todos: 'Todos',
      grupos: {
        basico: 'O básico',
        ramas: 'Ramos',
        deshacer: 'Desfazer',
        remotos: 'Remotos e tags',
        github: 'GitHub',
      },
      resultados: (n: number) => `${n} ${n === 1 ? 'tema' : 'temas'}`,
      vacio: 'Nada corresponde à busca.',
      ejemplo: 'Exemplo',
      errores: 'Erros comuns',
      copiarEjemplo: 'Copiar o exemplo',
      peligroso: 'Perigoso',
      sinTraduccion: 'Sem tradução para este idioma: exibido em inglês.',
      avisoGithub:
        'Esta parte é só explicação: o WolfCore Dev não cria contas, não entra no GitHub nem usa tokens a partir desta guia. Os nomes e valores dos exemplos são inventados.',
      irLaboratorio: 'Praticar no laboratório',
      lab: {
        intro:
          'Um repositório de prática e um «remoto» local, em uma pasta própria do WolfCore Dev. Não usa a internet nem o GitHub e não mexe nos seus projetos nem na sua configuração do git.',
        sinGit: {
          titulo: 'O Git não está instalado',
          texto:
            'O laboratório usa o git do seu sistema. Instale-o com o botão (winget, só para o seu usuário) e ele será detectado sem reiniciar o WolfCore Dev.',
        },
        cargando: 'Preparando o laboratório…',
        reiniciar: 'Reiniciar laboratório',
        reiniciarAyuda: 'Apaga só a pasta de prática e a deixa como nova.',
        reiniciado: 'Laboratório reiniciado.',
        version: (v: string) => `git ${v}`,
        ordenes: 'Comandos',
        mensaje: 'Mensagem do commit',
        mensajePorDefecto: 'Mudança de prática',
        rama: 'Ramo',
        etiqueta: 'Tag',
        archivo: 'Arquivo',
        descripciones: {
          init: 'cria o repositório',
          status: 'mostra o que mudou',
          add: 'prepara esse arquivo para o commit',
          addTodo: 'prepara todas as alterações',
          commit: 'guarda o que está preparado com a sua mensagem',
          log: 'mostra o histórico em forma de árvore',
          diff: 'mostra as alterações ainda não preparadas',
          diffStaged: 'mostra as alterações já preparadas',
          branch: 'lista os ramos',
          branchN: 'cria um ramo sem mudar para ele',
          switch: 'muda para esse ramo',
          switchC: 'cria o ramo e muda para ele',
          merge: 'une esse ramo ao atual',
          mergeAbort: 'cancela a fusão em curso',
          stash: 'põe as alterações de lado sem guardá-las',
          stashList: 'lista o que foi posto de lado',
          stashPop: 'recupera o último item posto de lado',
          restore: 'descarta as alterações desse arquivo',
          restoreStaged: 'tira o arquivo do que está preparado',
          resetSoft: 'desfaz o último commit e mantém as alterações',
          revert: 'cria um commit que anula o último',
          remoteAdd: 'liga o remoto local «origin»',
          remoteV: 'mostra os remotos configurados',
          fetch: 'baixa as novidades sem as unir',
          pull: 'baixa e une as novidades',
          push: 'envia o ramo para o remoto',
          pushTags: 'envia as etiquetas para o remoto',
          tag: 'lista as etiquetas',
          tagN: 'marca o commit atual com essa etiqueta',
        },
        grupos: {
          basico: 'O básico',
          ramas: 'Ramos',
          guardar: 'Guardar e desfazer',
          remoto: 'Remoto local',
        },
        archivos: {
          titulo: 'Arquivos de prática',
          ayuda: 'Só estes arquivos podem ser editados, com texto de até 2000 caracteres.',
          guardar: 'Salvar arquivo',
          guardado: 'Arquivo salvo.',
          areaTexto: (n: string) => `Conteúdo de ${n}`,
        },
        salida: 'Saída',
        salidaVacia: 'Clique em um comando para ver aqui a resposta do git.',
        codigo: (n: number) => (n === 0 ? 'Terminou bem' : `Terminou com o código ${n}`),
        truncada: 'A saída foi cortada.',
        historial: 'Histórico',
        historialVacio: 'Ainda não há commits: faça git init, git add e git commit.',
        conflicto: {
          titulo: 'Exercício guiado: um conflito',
          intro:
            'Dois ramos mudam a mesma linha. Você verá como o conflito aparece e como resolvê-lo.',
          paso: (n: number, total: number) => `Passo ${n} de ${total}`,
          ejecutar: 'Executar este passo',
          hecho: 'Feito',
          reempezar: 'Começar de novo',
          esperado: 'O git avisou do conflito: é o esperado neste passo.',
          elegir: {
            mia: 'Ficar com a de main (verde)',
            otra: 'Ficar com a de rama-a (vermelho)',
            ambas: 'Ficar com as duas',
          },
          final: 'Pronto: você resolveu um conflito. Veja o histórico.',
          pasos: [
            {
              titulo: 'Preparar o laboratório',
              texto:
                'O laboratório é reiniciado e o primeiro commit é feito com colores.txt («color: azul»).',
            },
            {
              titulo: 'Mudar a linha em rama-a',
              texto: 'O ramo rama-a é criado, a linha passa a «color: rojo» e é feito o commit.',
            },
            {
              titulo: 'Mudar a mesma linha em main',
              texto: 'Volta-se para main, a linha passa a «color: verde» e é feito o commit.',
            },
            {
              titulo: 'Tentar o merge',
              texto:
                'rama-a é mesclada em main. O git não sabe qual linha manter e deixa um conflito.',
            },
            {
              titulo: 'Escolher uma versão',
              texto:
                'Escolha com qual versão da linha ficar. O colores.txt agora tem as marcas do conflito.',
            },
            {
              titulo: 'Confirmar a resolução',
              texto: 'O colores.txt é preparado (add) e é feito o commit que fecha o merge.',
            },
          ],
          progreso: (n, total) => `${n} de ${total} passos feitos`,
          queHace: 'O que faz',
          porQueTitulo: 'Por quê',
          porQue: [
            'Para praticar é preciso um repositório com pelo menos um commit: é o ponto de partida comum das duas branches.',
            'Uma branch é uma linha de trabalho à parte: o que mudar aqui não toca a main até ser mesclado.',
            'Enquanto isso a main também avança e muda a MESMA linha: assim se prepara o choque.',
            'O git merge tenta juntar as duas histórias. Como as duas mudaram a mesma linha, ele não consegue decidir sozinho e para.',
            'Resolver um conflito é editar o arquivo e deixar o texto final: tirar as marcas <<<<<<<, ======= e >>>>>>>.',
            'O git add marca o conflito como resolvido e o commit termina o merge: o histórico mostra as duas branches unidas.',
          ],
          ordenes: 'Comandos deste passo',
          escribe: (archivo, texto) => `Escreve em ${archivo}: «${texto}»`,
          reinicia: 'Reinicia o laboratório (apaga só a pasta de prática)',
          eligeAntes: 'Escolha primeiro uma versão da linha.',
          resultado: 'O que o git respondeu',
          sinResultado:
            'Clique em «Executar este passo» e verá aqui, junto ao passo, o que o git responde.',
          fallo: 'Um comando falhou de forma inesperada: leia a saída e tente «Começar de novo».',
          anterior: 'Anterior',
          siguiente: 'Seguinte',
        },
        modos: 'Modo do laboratório',
        modoGuiado: 'Exercício guiado',
        modoLibre: 'Prática livre',
      },
    },
    exportar: {
      boton: 'Exportar',
      pdf: 'PDF',
      word: 'Word (.docx)',
      preparando: 'A preparar o documento…',
      hecho: 'Guia exportado',
      tituloHttp: 'Guia de códigos e métodos HTTP',
      tituloGit: 'Guia de Git e GitHub',
    },
  },
  editorCodigo: {
    intro: (mb: number) =>
      `Editor leve com realce para arquivos de texto de até ${mb} MB. Escolha o arquivo no diálogo do sistema; salvar sempre pede confirmação e antes deixa uma cópia na pasta de dados do WolfCore Dev.`,
    abrir: 'Abrir arquivo…',
    abriendo: 'Abrindo…',
    guardar: 'Salvar',
    guardando: 'Salvando…',
    recargar: 'Recarregar do disco',
    vacio: 'Abra um arquivo para começar a editar.',
    sinCambios: 'Sem alterações',
    conCambios: 'Alterações não salvas',
    posicion: (linea: number, columna: number) => `Linha ${linea}, coluna ${columna}`,
    areaTexto: (nombre: string) => `Editor de código: ${nombre}`,
    salirTeclado: 'Para sair do editor pelo teclado, pressione Esc e depois Tab.',
    guardado: 'Arquivo salvo.',
    copiaPrevia: (ruta: string) => `Cópia prévia: ${ruta}`,
    cancelar: 'Cancelar',
    enlaceDuro:
      'Este arquivo tem mais de um nome no disco (link físico). Salvá-lo quebra esse link: os outros nomes ficam com o conteúdo anterior.',
    saltosMixtos: {
      aviso: 'Este arquivo mistura quebras de linha. Ao salvar, todas são normalizadas para LF.',
      aceptar: 'Aceito normalizar as quebras de linha',
    },
    envGestor: {
      aviso:
        'Os arquivos .env são editados nas variáveis do projeto, com o fluxo de segredos. O botão abre o .env da raiz do projeto, que pode não ser o arquivo que você tentou abrir.',
      boton: 'Abrir o .env da raiz do projeto',
    },
    huellaPerdida:
      'Salvo, mas não foi possível ler a nova impressão digital: o arquivo foi recarregado.',
    confirmarGuardar: {
      titulo: 'Salvar alterações',
      texto: (nombre: string) =>
        `${nombre} vai ser gravado. Antes, uma cópia do conteúdo atual do disco é guardada na pasta de dados do WolfCore Dev.`,
      boton: 'Salvar com cópia prévia',
    },
    refuerzo: {
      abrirTitulo: 'Arquivo sensível',
      guardarTitulo: 'Salvar um arquivo sensível',
      secreto:
        'Este arquivo parece conter segredos (chaves privadas, tokens ou credenciais). O conteúdo será exibido na tela.',
      datosReales:
        'Este arquivo é de um site marcado com dados reais. Uma alteração errada pode afetar informações de verdade.',
      instruccion: (nombre: string) => `Para continuar, digite o nome do arquivo: ${nombre}`,
      etiqueta: 'Nome do arquivo',
      abrirBoton: 'Abrir mesmo assim',
      guardarBoton: 'Salvar mesmo assim',
    },
    cambioExterno: {
      titulo: 'O arquivo mudou fora do editor',
      texto:
        'Outro programa o modificou depois que você o abriu, então nada foi salvo. Você pode recarregá-lo (suas alterações se perdem) ou sobrescrevê-lo com o que tem aqui.',
      recargar: 'Recarregar e descartar minhas alterações',
      sobrescribir: 'Sobrescrever…',
      sobrescribirTitulo: 'Sobrescrever o arquivo',
      sobrescribirTexto:
        'As alterações feitas pelo outro programa serão perdidas. O conteúdo atual dele ficará na cópia prévia.',
      sobrescribirBoton: 'Sim, sobrescrever',
      volver: 'Voltar',
    },
    descartar: {
      titulo: 'Alterações não salvas',
      texto: 'Há alterações não salvas no editor. Se continuar, elas se perdem.',
      confirmar: 'Descartar alterações',
      seguir: 'Continuar editando',
    },
    cm: {
      'Control character': 'Caractere de controle',
      'Selection deleted': 'Seleção removida',
      'Go to line': 'Ir para a linha',
      go: 'ir',
      Find: 'Localizar',
      Replace: 'Substituir',
      next: 'próxima',
      previous: 'anterior',
      all: 'todas',
      'match case': 'diferenciar maiúsculas',
      regexp: 'expressão regular',
      'by word': 'palavra inteira',
      replace: 'substituir',
      'replace all': 'substituir tudo',
      close: 'fechar',
      'current match': 'ocorrência atual',
      'on line': 'na linha',
      'replaced match on line $': 'ocorrência substituída na linha $',
      'replaced $ matches': '$ ocorrências substituídas',
      'folded code': 'código recolhido',
      unfold: 'expandir',
      to: 'a',
    },
  },
  limpiezaDisco: {
    analizandoLargo:
      'Analisando o disco: pode levar meio minuto. Você pode cancelar quando quiser.',
    nadaQueLiberar: 'O que está marcado não libera espaço (0 B): não há nada para limpar aí.',
    intro:
      'Primeiro se analisa e se vê quanto ocupa cada item. Nada é apagado até você confirmar, e nunca roda sozinho nem em segundo plano.',
    analizar: 'Analisar',
    analizando: 'Analisando…',
    cancelarAnalisis: 'Cancelar',
    analisisCancelado: 'Análise cancelada: só aparecem as categorias que terminaram.',
    ilegibles: (n: number) =>
      n === 1
        ? '1 item não pôde ser lido (sem permissão ou em uso) e foi ignorado.'
        : `${n} itens não puderam ser lidos (sem permissão ou em uso) e foram ignorados.`,
    vacio: 'Não há nada para limpar.',
    categorias: {
      temp: {
        nombre: 'Arquivos temporários',
        ayuda:
          'Os da sua pasta TEMP com mais de 24 horas. São apagados definitivamente; se regeneram sozinhos.',
      },
      'cache-chrome': {
        nombre: 'Cache do Google Chrome',
        ayuda: 'Somente as pastas de cache de cada perfil; nunca cookies, senhas nem histórico.',
      },
      'cache-edge': {
        nombre: 'Cache do Microsoft Edge',
        ayuda: 'Somente as pastas de cache de cada perfil; nunca cookies, senhas nem histórico.',
      },
      'cache-brave': {
        nombre: 'Cache do Brave',
        ayuda: 'Somente as pastas de cache de cada perfil; nunca cookies, senhas nem histórico.',
      },
      'cache-firefox': {
        nombre: 'Cache do Firefox',
        ayuda: 'Somente a pasta cache2 de cada perfil; nunca cookies, senhas nem histórico.',
      },
      'wolfcore-descargas': {
        nombre: 'Downloads em cache do WolfCore Dev',
        ayuda: 'Pacotes compactados soltos que não são mais usados. Vão para a lixeira.',
      },
      'wolfcore-registros': {
        nombre: 'Registros do WolfCore Dev',
        ayuda: 'Registros com mais de 30 dias. Vão para a lixeira.',
      },
      prefetch: {
        nombre: 'Prefetch do Windows',
        ayuda:
          'Opcional. O Windows o regenera, mas exige executar o WolfCore Dev como administrador.',
      },
      papelera: {
        nombre: 'Lixeira',
        ayuda: 'Esvazia a Lixeira de todas as unidades. Não pode ser desfeito.',
      },
    },
    bloqueos: {
      'navegador-abierto':
        'Navegador aberto ou em segundo plano: feche-o por completo para limpar o cache (no Edge, desative também a inicialização rápida e as extensões em segundo plano)',
      'requiere-admin': 'Exige executar o WolfCore Dev como administrador',
      'ruta-vetada': 'Caminho protegido: não é limpo',
      'temp-no-seguro':
        'A variável TEMP aponta para uma pasta que não é a temporária do usuário (Documentos, uma unidade inteira, um caminho de rede…): não é limpa',
    },
    borradoDefinitivo: 'Apagados definitivamente (se regeneram sozinhos)',
    borradoPapeleraVaciar: 'São apagados definitivamente: não podem ser recuperados',
    borradoPapelera: 'Vão para a lixeira do sistema',
    archivos: (n: number) => (n === 1 ? '1 arquivo' : `${n} arquivos`),
    carpetas: 'Por pasta',
    truncado:
      'A análise parou em um limite (arquivos, pastas percorridas ou tempo) para não demorar demais: há mais do que o mostrado.',
    marcadas: (n: number, t: number) => `${n} de ${t} categorias marcadas`,
    total: (b: string) => `Seriam liberados cerca de ${b}`,
    limpiando: 'A limpar…',
    progresoArchivos: (a: number, b: number) => `${a} de ${b} arquivos processados`,
    progresoBytes: (a: string, b: string) => `${a} libertados de cerca de ${b}`,
    limpiar: 'Limpar o marcado',
    confirmarTitulo: 'Limpar estas categorias?',
    confirmarTexto: (n: number) => `${n} categorias serão limpas.`,
    vaciarPapeleraAviso: 'Esvaziar a Lixeira não pode ser desfeito.',
    confirmarDefinitivo: 'TEMP e caches são apagados definitivamente (se regeneram sozinhos).',
    confirmarPapelera: 'Registros e downloads do WolfCore Dev vão para a lixeira.',
    confirmarPrefetch:
      'Prefetch: o Windows o regenera, mas as primeiras aberturas de programas podem ficar um pouco mais lentas.',
    confirmar: 'Sim, limpar',
    cancelar: 'Cancelar',
    detener: 'Parar a limpeza',
    resultadoTitulo: 'Resultado',
    liberado: (b: string) => `Liberado: ${b}`,
    enPapelera: (b: string) => `Disso, ${b} estão na lixeira (o espaço volta ao esvaziá-la).`,
    saltados: (n: number) => `Arquivos ignorados: ${n}`,
    cancelado: 'Limpeza cancelada: o que já foi apagado continua apagado.',
    topeEjecucion:
      'Foi atingido um limite desta execução (arquivos ou tempo): analise e limpe de novo para continuar.',
    registroFallido:
      'Não foi possível continuar escrevendo o registro da limpeza, então ela parou: o que foi apagado está anotado até esse ponto.',
    motivos: {
      'en-uso': 'Em uso',
      enlace: 'Link ou ponto de reanálise (não é seguido)',
      protegido: 'Protegido (.env, FlyEnv ou similar)',
      cambio: 'Mudou desde a análise',
      'sin-papelera': 'Não há lixeira disponível',
      ilegible: 'Não foi possível ler',
      error: 'Erro ao apagar',
    },
    verRegistros: 'Ver os registros',
    registroEn: (r: string) => `Registro desta limpeza: ${r}`,
    otraVez: 'Recomeçar',
    protegidas:
      'Nunca se toca: dados, backups, projetos, bancos nem arquivos .env. Links não são seguidos e nada fora dos caminhos desta lista é tocado.',
    analizandoProgreso: (hechas: number, total: number) =>
      `Categorias analisadas: ${hechas} de ${total}. Cada uma aparece abaixo assim que termina.`,
  },
  barra: {
    contraerBuscador: 'Recolher a busca para a lupa',
    expandirBuscador: 'Mostrar a busca completa',
    plegarMenu: 'Recolher menu',
    desplegarMenu: 'Expandir menu',
    memoriaAyuda: 'Escolha quanto: leve, moderado ou profundo',
    discoEtiqueta: 'Liberar espaço em disco',
    discoAyuda:
      'Procura arquivos temporários e caches que podem ser apagados e mostra a lista antes de apagar qualquer coisa',
    atras: 'Voltar (Alt+←)',
    adelante: 'Avançar (Alt+→)',
    volverA: (pantalla: string) => `Voltar para ${pantalla}`,
    paleta: 'Buscar ou executar um comando',
    atajoPaleta: 'Ctrl+K',
    tema: 'Mudar tema',
    idioma: 'Mudar idioma',
  },
  temasUi: {
    modo: 'Como o tema é escolhido',
    modoFijo: 'Escolher um tema',
    modoSistema: 'Seguir o sistema',
    modoSistemaAyuda:
      'O tema muda com o modo claro ou escuro do seu sistema. Clique num tema claro para o modo claro e num escuro para o modo escuro.',
    paraClaro: 'Modo claro',
    paraOscuro: 'Modo escuro',
    buscar: 'Buscar um tema',
    sinResultados: 'Nenhum tema corresponde à pesquisa.',
    grupos: { claro: 'Claros', oscuro: 'Escuros', degradado: 'Com degradê' },
    grupoDegradadoAyuda:
      'Um degradê suave no fundo e cartões sólidos por cima, para o texto ficar nítido.',
    nombres: {
      claro: 'WolfCore claro',
      oscuro: 'WolfCore escuro',
      aurora: 'Aurora',
      atardecer: 'Pôr do sol',
      oceano: 'Oceano',
      bosque: 'Floresta',
      lavanda: 'Lavanda',
      medianoche: 'Meia-noite',
    },
    elegir: (nombre: string) => `Usar o tema ${nombre}`,
    activo: 'Em uso',
    origen: (nombre: string, licencia: string) => `Paleta ${nombre} · ${licencia}`,
    propio: 'Tema do WolfCore',
    acentoDelTema: 'Do tema',
    cristalSoloWolfcore: 'Disponível apenas nos temas WolfCore claro e escuro.',
    masTemas: 'Mais temas…',
    personalizar: 'Personalizar lista',
    personalizarAyuda:
      'Marque os temas que quer ver. Os ocultos desaparecem da galeria e dos menus; pode voltar a mostrá-los quando quiser.',
    listo: 'Concluído',
    conteo: (visibles: number, total: number) => `${visibles} de ${total} visíveis`,
    mostrarTodos: 'Mostrar todos',
    enLista: (nombre: string) => `Mostrar o tema ${nombre} na lista`,
    oculto: 'Oculto',
    fijo: 'Fixo',
    fijoBase: 'Os temas base do WolfCore são sempre mostrados.',
    fijoActivo: 'É o tema em uso: não pode ser ocultado.',
    fijoSistema: 'É usado com «Seguir o sistema»: não pode ser ocultado.',
  },
  grabacionExtra: {
    resolucion: 'Resolução de saída',
    resoluciones: {
      original: 'Original',
      '2160': '4K (2160p)',
      '1440': '1440p',
      '1080': '1080p',
      '720': '720p',
      '480': '480p',
    },
    esquinas: {
      'inf-der': 'Embaixo à direita',
      'inf-izq': 'Embaixo à esquerda',
      'sup-der': 'Em cima à direita',
      'sup-izq': 'Em cima à esquerda',
    },
    tamanos: { pequena: 'Pequena', mediana: 'Média', grande: 'Grande' },
    agrandar: 'Ampliar se a origem for menor',
    agrandarAyuda:
      'Sem isso, uma origem menor que a resolução escolhida é gravada no seu tamanho (ampliar não acrescenta detalhe).',
    estimacionSinOrigen: 'Escolha o que gravar para ver o tamanho estimado por minuto.',
    formato: 'Formato',
    mp4NoDisponible: 'MP4 não está disponível neste computador: grava-se em WebM.',
    formatoAyuda:
      'WebM (VP9 com Opus) funciona sempre. MP4 (H.264 com AAC) é codificado pelo próprio aplicativo, sem programas externos, e abre em quase qualquer reprodutor.',
    camara: 'Câmera sobreposta',
    camaraAyuda:
      'Usa a câmera padrão; o sistema pode pedir permissão. Só fica ligada enquanto grava.',
    camaraEsquina: 'Canto da câmera',
    camaraTamano: 'Tamanho da câmera',
    soloWindows: 'Só Windows',
    windowsMac: 'Windows e macOS',
    clicsNota:
      'Destacar cliques e mostrar teclas não está disponível: fora do aplicativo o sistema não permite lê-los de forma confiável sem um programa à parte.',
    formatoNota:
      'Salva em WebM ou, se o seu computador permitir, em MP4. Na pré-visualização você pode cortar o início e o fim e exportar um GIF curto. Tudo acontece neste computador: nada é enviado.',
    alternativaNota: 'Se preferir, o seu sistema também tem um gravador próprio:',
    editar: 'Cortar e exportar',
    inicio: 'Início (s)',
    fin: 'Fim (s)',
    marcarInicio: 'Início aqui',
    marcarFin: 'Fim aqui',
    rangoInvalido: 'Escolha um início antes do fim, com pelo menos meio segundo entre eles.',
    recortar: 'Cortar',
    recortarAyuda:
      'O trecho escolhido é gravado de novo (demora o que dura) e substitui a gravação não salva.',
    recortada: 'Pronto: a gravação foi cortada.',
    cancelar: 'Cancelar',
    gif: 'GIF',
    gifFps: 'Quadros por segundo',
    gifAncho: 'Largura',
    gifExportar: 'Exportar GIF…',
    gifGuardado: 'GIF salvo em',
    errorEdicion: 'Não foi possível concluir. Tente um trecho mais curto.',
    vistaFormatoNota: 'WebM abre em navegadores e no VLC; MP4, em quase qualquer reprodutor.',
    estimacion: (ancho: number, alto: number, fps: number, tamano: string) =>
      `Sairá em ${ancho}×${alto} a ${fps} fps: cerca de ${tamano} por minuto.`,
    recortando: (pct: number) => `Cortando… ${pct} %`,
    gifAyuda: (max: number) => `Do trecho escolhido, no máximo ${max} s e sem som.`,
    gifProgreso: (n: number, total: number) => `Quadro ${n} de ${total}…`,
    gifRecortado: (max: number) =>
      `O trecho passa de ${max} s: o GIF usa só os primeiros ${max} s.`,
  },
  preferencias: {
    efectoCristal: 'Efeito de vidro',
    efectoCristalAyuda:
      'Fundo com um degradê suave e superfícies levemente translúcidas, sem desfoque para o texto ficar nítido. Desliga sozinho se o seu computador pedir menos transparência.',
    titulo: 'Aparência e idioma',
    descripcion: 'As mudanças são aplicadas na hora e salvas neste computador.',
    tema: 'Tema',
    temas: { sistema: 'Sistema', claro: 'Claro', oscuro: 'Escuro' },
    idioma: 'Idioma',
    idiomas: {
      es: 'Español',
      en: 'English',
      pt: 'Português',
      fr: 'Français',
      de: 'Deutsch',
      it: 'Italiano',
      ru: 'Русский',
      zh: '简体中文',
      ja: '日本語',
      ko: '한국어',
      hi: 'हिन्दी',
      tr: 'Türkçe',
      id: 'Bahasa Indonesia',
      pl: 'Polski',
      nl: 'Nederlands',
      uk: 'Українська',
      vi: 'Tiếng Việt',
      th: 'ไทย',
      sv: 'Svenska',
      cs: 'Čeština',
      ro: 'Română',
      el: 'Ελληνικά',
    },
    /** Aviso junto a los idiomas que no son es, en, pt ni fr (la traducción es automática y revisada). */
    traduccionParcial: 'Tradução parcial',
    acento: 'Cor de destaque',
    acentos: {
      indigo: 'Índigo',
      azul: 'Azul',
      verde: 'Verde',
      violeta: 'Violeta',
      naranja: 'Laranja',
      rosa: 'Rosa',
    },
    acentoPropio: (color: string) => `Personalizada (${color})`,
    errorGuardar: 'Não foi possível salvar a preferência',
    asistente: 'Tour de boas-vindas',
    asistenteAyuda:
      'Veja de novo o tour pelas telas principais: serviços, projetos, bancos de dados, ferramentas e Doctor.',
    asistenteAbrir: 'Ver o tour',
    avanzadas: 'Mostrar seções avançadas',
    avanzadasAyuda:
      'Adiciona à barra lateral as telas pouco usadas, como Contêineres. Também dá para chegar a elas com Ctrl+K.',
    animacionInicio: 'Animação de abertura',
    animacionInicioAyuda:
      'Desenha o logotipo com um traço luminoso ao abrir o aplicativo. Clique nela para pular. Se o Windows pedir redução de movimento, só aparece um fade curto.',
  },
  paleta: {
    titulo: 'Paleta de comandos',
    placeholder: 'Busque uma tela, um serviço, um projeto ou uma ferramenta…',
    sinResultados: 'Nenhum comando corresponde à busca.',
    ayuda: '↑ ↓ para mover · Enter para executar · Esc para fechar',
    grupos: {
      navegacion: 'Ir para',
      servicios: 'Serviços',
      proyectos: 'Projetos',
      herramientas: 'Ferramentas',
      github: 'GitHub',
      general: 'Geral',
    },
    irA: (pantalla: string) => `Ir para ${pantalla}`,
    encender: (servicio: string) => `Ligar ${servicio}`,
    apagar: (servicio: string) => `Desligar ${servicio}`,
    iniciarTodo: 'Iniciar todos os serviços',
    detenerTodo: 'Parar todos os serviços',
    iniciarWorkspace: (n: string) => `Ligar o workspace ${n}`,
    detenerWorkspace: (n: string) => `Desligar o workspace ${n}`,
    abrirSitio: (nombre: string) => `Abrir ${nombre} no navegador`,
    traerCambios: (nombre: string) => `Trazer mudanças em ${nombre}`,
    irAServicio: (nombre: string) => `Ir ao serviço ${nombre}`,
    irAProyecto: (nombre: string) => `Ir ao projeto ${nombre}`,
    versionesDe: (nombre: string) => `Versões de ${nombre}`,
    abrirHerramienta: (nombre: string) => `Abrir ${nombre}`,
    clonar: 'Clonar um repositório do GitHub',
    agregarProyecto: 'Adicionar um projeto',
    nuevoProyecto: 'Criar um projeto novo',
    tema: (tema: string) => `Tema: ${tema}`,
    idioma: (idioma: string) => `Idioma: ${idioma}`,
    asistente: 'Ver o tour de boas-vindas',
  },
  nuevoProyecto: {
    requisitos: {
      titulo: 'O que este projeto precisa',
      comprobando: 'A verificar o que é necessário…',
      instalado: (v: string): string => (v ? `Instalado (${v})` : 'Instalado'),
      seInstalara: (v: string, tam: string | null): string =>
        `Em falta: será instalada a versão ${v}${tam ? ` (${tam})` : ''}`,
      sinVersion:
        'Em falta, e não foi possível consultar o catálogo de versões (sem ligação à Internet?).',
      manual: 'Em falta: instale-o em Serviços › Versões.',
      instalarFalta: 'Instalar o que falta',
      explicacion:
        'É transferido da fonte oficial e a sua impressão digital é verificada antes de instalar.',
      reintentar: 'Tentar novamente',
      volverAComprobar: 'Verificar novamente',
      todoListo: 'Tudo pronto: já pode criar o projeto.',
      faltanAntes: 'Instale o que falta antes de criar o projeto.',
      seInstalaraEnResumen: (n: string): string =>
        `${n} não está instalado: no resumo poderá instalá-lo num só passo, antes de criar o projeto.`,
      errorComprobar: 'Não foi possível verificar o que é necessário.',
    },
    final: {
      listoEn: (url: string): string => `Projeto pronto em ${url}`,
      abrirCarpeta: 'Abrir a pasta',
    },
    terminal: {
      abrir: 'Abrir um terminal na pasta ao terminar',
      cual: 'Terminal',
    },
    faltaRuntime: (n: string) => `Falta o ${n}: instale-o em Serviços antes de criar o projeto.`,
    categorias: {
      frontend: 'Frontend',
      backend: 'Backend',
      estatico: 'Estático',
    },
    titulo: 'Novo projeto',
    boton: 'Criar projeto novo',
    descripcion:
      'Crie um projeto do zero: a pasta, o site com HTTPS, o banco de dados e a conexão.',
    pasos: { tipo: 'Tipo', datos: 'Dados', resumen: 'Resumo', crear: 'Criando' },
    tipos: {
      php: { nombre: 'Página PHP', descripcion: 'Um index.php pronto, sem downloads.' },
      node: { nombre: 'Node.js mínimo', descripcion: 'Um server.js sem pacotes para baixar.' },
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
      laravel: { nombre: 'Laravel', descripcion: 'Com Composer; chave do app, banco e migrações.' },
      codeigniter4: { nombre: 'CodeIgniter 4', descripcion: 'Appstarter oficial com seu .env.' },
      codeigniter3: {
        nombre: 'CodeIgniter 3',
        descripcion: 'Framework clássico com database.php configurado.',
      },
      symfony: {
        nombre: 'Symfony',
        descripcion: 'Esqueleto oficial (ou webapp) com seu .env.local.',
      },
      fastapi: {
        nombre: 'FastAPI',
        descripcion: 'Ambiente virtual, requirements.txt e processo uvicorn.',
      },
      wordpress: { nombre: 'WordPress', descripcion: 'Download oficial com wp-config.php pronto.' },
      estatico: {
        nombre: 'Site estático',
        descripcion: 'HTML e CSS servidos pelo Nginx, sem banco de dados.',
      },
    },
    campos: {
      nombreNormalizado: (nombre: string): string =>
        `Será criado como «${nombre}» (sem acentos, em minúsculas e com hífens).`,
      irAVersiones: 'Ir para Versões',
      nombre: 'Nome do projeto',
      nombrePlaceholder: 'mi-tienda',
      nombreAyuda: (dominio: string) => `Será ${dominio}: minúsculas, números e hifens.`,
      carpeta: 'Pasta pai',
      elegirCarpeta: 'Escolher pasta…',
      cambiarCarpeta: 'Trocar pasta…',
      carpetaAyuda:
        'O projeto é criado em uma pasta nova com o nome dele dentro desta. Deve estar vazia ou não existir.',
      php: 'Versão do PHP',
      python: 'Versão do Python',
      sinInstalada: 'Nenhuma instalada: instale em Serviços.',
      conBase: 'Criar um banco de dados para o projeto',
      sinBase: 'Sem banco de dados',
      instancia: 'Servidor do banco',
      apagada: 'desligada',
      apagadaAyuda: 'Esse servidor está desligado: ligue-o em Serviços antes de criar o projeto.',
      sinMotores: 'Nenhum servidor de banco de dados está instalado para este tipo de projeto.',
      nombreBase: 'Nome do banco',
      starterKit: 'Starter kit',
      starterKits: { ninguno: 'Nenhum', react: 'React', vue: 'Vue', livewire: 'Livewire' },
      symfonyWebapp: 'Incluir os pacotes web (webapp)',
      pgvector: 'Ativar pgvector (busca por vetores)',
    },
    huella: {
      titulo: 'O WordPress só publica uma impressão digital fraca',
      riesgo:
        'A impressão digital publicada é SHA-1, um algoritmo que já não é considerado seguro, e vem do mesmo site do arquivo.',
      explicacion:
        'Se esse site ou a conexão estivessem comprometidos, um download alterado passaria na verificação. O download continua sendo por HTTPS a partir de wordpress.org. Continue só se confiar nessa fonte.',
      leyendo: 'Lendo a impressão digital publicada…',
      noDisponible:
        'Não foi possível ler a impressão digital agora (sem conexão ou a fonte não respondeu); ela será lida de novo ao criar.',
      fuente: 'Origem: wordpress.org',
      casilla: 'Entendo que a impressão digital é fraca e quero criar o projeto mesmo assim',
    },
    resumen: {
      titulo: 'Isto será criado',
      intro: 'Revise antes de começar.',
      tipo: 'Tipo',
      carpeta: 'Pasta',
      sitio: 'Site',
      dominio: 'Domínio',
      https: 'Endereço com HTTPS',
      php: 'PHP',
      python: 'Python',
      base: 'Banco de dados',
      env: 'Conexão gravada em',
      nota: 'Se um passo falhar, nada é apagado: você verá o que foi criado e poderá tentar de novo.',
    },
    errores: {
      nombreVacio: 'Digite um nome para o projeto.',
      nombreInvalido:
        'O nome só pode ter minúsculas, números e hifens (até 40), sem começar nem terminar com hífen.',
      sinCarpeta: 'Escolha a pasta pai do projeto.',
      sinPhp: 'Escolha uma versão do PHP (instale uma em Serviços se não houver).',
      sinPython: 'Escolha uma versão do Python (instale uma em Serviços se não houver).',
      sinInstancia: 'Escolha o servidor onde criar o banco, ou desmarque o banco.',
      baseInvalida: 'O nome do banco não é válido para este motor.',
      motorNoVale: 'O WordPress precisa de MySQL ou MariaDB.',
      pgvectorMotor: 'O pgvector precisa de PostgreSQL.',
      huellaDebil: 'Confirme que entende que a impressão digital do WordPress é fraca.',
    },
    acciones: {
      requisitos: 'Instalar o que falta',
      cambiarCarpeta: 'Escolher outra pasta',
      cambiarBase: 'Trocar o nome do banco',
      cambiarNombre: 'Trocar o nome',
      reintentarPaso: 'Tentar o passo de novo',
      servicios: 'Ir para Serviços',
      confirmarHuella: 'Revisar a confirmação',
    },
    botones: {
      siguiente: 'Avançar',
      atras: 'Voltar',
      crear: 'Criar projeto',
      creando: 'Criando…',
      cerrar: 'Fechar',
      abrirEditor: 'Abrir no editor',
      verSitio: 'Ver o site',
      verProyecto: 'Ver em Projetos',
    },
    progreso: {
      titulo: 'Criando o projeto',
      listo: 'Projeto criado.',
      fallo: (paso: string) =>
        `O passo “${paso}” falhou. Nada foi apagado: tente o passo de novo ou corrija o problema e tente outra vez.`,
      quedo: (partes: string) => `Isto foi criado: ${partes}.`,
      quedoCarpeta: 'a pasta',
      quedoBase: (nombre: string) => `o banco ${nombre}`,
      quedoSitio: 'o projeto',
      avisos: 'Avisos',
      sinUsuarioPropio:
        'A criptografia do sistema não está disponível: o projeto usa a conexão do administrador do banco. Quando estiver, use "Usar usuário próprio" no gerenciador de .env.',
      editorFallo: 'Não foi possível abrir o editor.',
    },
  },
  importar: {
    boton: 'Importar de outro programa',
    titulo: 'Importar de outros programas',
    intro:
      'Os sites são vinculados onde estão: nenhuma pasta é movida, copiada ou modificada. Se quiser, seus bancos de dados também são copiados. O WolfCore Dev só lê as instalações dos outros programas.',
    buscando: 'Procurando instalações…',
    nada: 'Laragon, XAMPP, Herd, FlyEnv, WampServer, ServBay e EnvKit não foram encontrados nas pastas habituais.',
    errorVista: 'Não foi possível procurar o que pode ser importado',
    programas: {
      laragon: 'Laragon',
      xampp: 'XAMPP',
      herd: 'Herd',
      flyenv: 'FlyEnv',
      wampserver: 'WampServer',
      servbay: 'ServBay',
      envkit: 'EnvKit',
    },
    sitios: {
      titulo: 'Sites',
      todos: 'Escolher todos',
      ninguno: 'Remover todos',
      dominio: (d: string) => `Domínio ${d}`,
      dominioPropuesto: (d: string) => `Domínio ${d} (sugerido)`,
      php: (v: string) => `PHP ${v}`,
      phpSe: (de: string, a: string) => `PHP ${de} → ${a}`,
      sinPhp: 'PHP não determinado',
      base: (nombre: string, motor: string) => `Banco ${nombre} (${motor})`,
      yaVinculado: 'Já é um site do WolfCore Dev',
      dominioEnUso: 'Outro site já usa esse domínio',
    },
    avisos: {
      sin_dominio: 'Não tem domínio no outro programa: um é sugerido.',
      dominio_invalido: 'O domínio não é válido: um é sugerido.',
      sin_vhost: 'Não tem um host virtual próprio: um domínio é sugerido.',
      php_desconocido: 'Não se sabe qual versão do PHP usa: uma instalada é escolhida.',
      base_no_local: 'O banco está em outro servidor: não é importado.',
      base_nombre_invalido: 'O nome do banco não é válido: não é importado.',
      motor_no_soportado: 'O banco não é MySQL nem MariaDB: não é importado.',
    },
    problemas: {
      titulo: (n: number) =>
        `${n} ${n === 1 ? 'item foi descartado ou não pôde' : 'itens foram descartados ou não puderam'} ser lido${n === 1 ? '' : 's'}`,
    },
    bases: {
      titulo: 'Bancos de dados',
      importarBases: 'Importar também os bancos de dados',
      ayuda:
        'Ligue o servidor de bancos de dados do outro programa antes de continuar: o WolfCore Dev não liga nem desliga programas alheios. A senha é usada só nesta importação e não é salva.',
      destino: 'Servidor de destino',
      apagada: 'desligado',
      sinMotores:
        'MySQL e MariaDB não estão instalados: instale-os em Serviços para importar bancos.',
      puerto: 'Porta do servidor de origem',
      usuario: 'Usuário',
      clave: 'Senha',
      claveAyuda: 'Deixe em branco se o usuário não tem senha (como o root no Laragon ou XAMPP).',
      existe: 'já existe no destino',
      reemplazar: 'Substituir (antes é feita uma cópia)',
      noSeToca: 'Não é alterado se você não marcar.',
    },
    pasos: { elegir: 'Escolher', confirmar: 'Confirmar' },
    continuar: 'Continuar',
    volver: 'Voltar',
    cancelar: 'Cancelar',
    importar: 'Importar',
    cerrar: 'Fechar',
    sinSeleccion: 'Escolha pelo menos um site.',
    origenIncompleto: 'Informe a porta e o usuário do servidor de origem.',
    confirmar: {
      titulo: 'Confirme a importação',
      sitios: (n: number) =>
        `${n} ${n === 1 ? 'site será vinculado' : 'sites serão vinculados'} na pasta atual. Nenhum arquivo é movido, copiado ou modificado.`,
      sinConfianza: p12Pt.confianza.importados,
      hosts:
        'O Nginx e o arquivo hosts serão atualizados (o Windows pode pedir permissão de administrador).',
      basesNuevas: (nombres: string) => `Estes bancos serão copiados: ${nombres}.`,
      basesReemplazo: (nombres: string) =>
        `Estes bancos já existem e serão substituídos: ${nombres}. Antes é salva uma cópia de cada um.`,
      basesSinTocar: (nombres: string) =>
        `Estes bancos já existem e não serão alterados: ${nombres}.`,
      origen: (puerto: number, usuario: string) =>
        `Serão exportados do servidor do outro programa (127.0.0.1:${puerto}, usuário ${usuario}). Ele só é lido, nunca modificado.`,
      sinBases: 'Nenhum banco de dados será importado.',
      proteccion:
        'A estrutura de cada banco é verificada antes e os dados entram com um usuário limitado: se algo falhar, o banco fica como estava.',
    },
    resultado: {
      titulo: 'Resultado da importação',
      importando: 'Importando…',
      cancelar: 'Cancelar importação',
      restaurada:
        'O banco original foi recolocado automaticamente a partir da cópia: ficou como estava.',
      sitioOk: 'Importado',
      sitioFallo: 'Não importado',
      baseOk: (n: string) => `Banco ${n} importado`,
      baseFallo: (n: string) => `Banco ${n} não importado`,
      copiaPrevia: (ruta: string) => `Cópia do banco anterior: ${ruta}`,
      phpDistinto: (v: string) => `Foi usado o PHP ${v} (a versão original não está instalada).`,
      sinAplicar:
        'O Nginx ou o arquivo hosts não ficaram atualizados: veja o aviso em Projetos e tente de novo.',
      resumen: (s: number, b: number) =>
        `${s} ${s === 1 ? 'site importado' : 'sites importados'}, ${b} ${b === 1 ? 'banco importado' : 'bancos importados'}.`,
      errorImportar: 'Não foi possível importar',
    },
  },
  plantillas: {
    renombrar: {
      titulo: 'Renomear o modelo',
      hecha: (nombre: string) => `Modelo renomeado para «${nombre}».`,
      error: 'Não foi possível renomear o modelo',
    },
    carpeta: {
      titulo: 'Modelo a partir de uma pasta',
      intro:
        'Escolha a pasta de um projeto: uma cópia dos arquivos é guardada como modelo para iniciar novos projetos. Nunca entram .env, vendor, node_modules, .git, chaves nem arquivos que pareçam conter um segredo.',
      elegir: 'Escolher pasta',
      cambiar: 'Mudar pasta',
      sinElegir: 'Você ainda não escolheu uma pasta.',
    },
    guardarComo: 'Salvar como modelo…',
    dialogo: {
      titulo: (nombre: string) => `Salvar “${nombre}” como modelo`,
      intro:
        'O modelo guarda a receita, os ajustes de PHP e Nginx, as extensões e o esquema do banco (só a estrutura, sem nenhuma linha). Nunca guarda senhas, chaves nem dados do banco.',
      nombre: 'Nome do modelo',
      nombrePlaceholder: 'Meu projeto base',
      conArchivos: 'Incluir também os arquivos do projeto',
      conArchivosAyuda: 'Sem isso, só a receita, os ajustes e o esquema são salvos.',
      siempre: 'Sempre ficam de fora',
      siempreLista:
        '.env e .env.*, vendor, node_modules, .git, .venv, logs, dumps e bancos em arquivo (*.sql, *.dump, *.sqlite), chaves e certificados (*.pem, *.key, *.crt…), wp-config.php e wolfcore.yml. Um arquivo que contenha uma chave ou uma senha também fica de fora.',
      extra: 'Excluir também (uma por linha)',
      extraAyuda: 'Nomes ou caminhos relativos ao projeto, por exemplo uploads ou public/build.',
      vista: 'O que será salvo',
      calculando: 'Calculando…',
      resumen: (archivos: number, tamano: string) => `${archivos} arquivos · ${tamano}`,
      fuera: (n: number) => `${n} deixados de fora`,
      sinArchivos: 'Só a receita, os ajustes e o esquema serão salvos; nenhum arquivo.',
      baseVolcado: (nombre: string, servidor: string) =>
        `Só a estrutura do banco ${nombre} (servidor ${servidor}) será salva, sem nenhuma linha.`,
      sinBase: 'O projeto não declara um banco de dados: nenhum esquema será salvo.',
      avisoMongodb: 'Este projeto usa MongoDB: o esquema (coleções e índices) não é salvo.',
      incluirDeTodosModos: 'Incluir mesmo assim',
      avisoIncluir: 'Se esse arquivo tiver uma chave de verdade, ela ficará dentro do modelo.',
      guardar: 'Salvar modelo',
      guardada: (nombre: string) => `Modelo “${nombre}” salvo.`,
      errorGuardar: 'Não foi possível salvar o modelo',
      errorVista: 'Não foi possível calcular a visualização',
      cancelar: 'Cancelar',
    },
    lista: {
      desdeCarpeta: 'Criar a partir de uma pasta',
      editarEtiqueta: (nombre: string) => `Renomear o modelo ${nombre}`,
      titulo: 'Meus modelos',
      ayuda:
        'Comece um projeto novo com a receita, os ajustes e o esquema (sem dados) de um que você já tem.',
      vacia:
        'Ainda não há modelos. Crie um a partir de uma pasta ou guarde um projeto pelo menu do cartão.',
      conArchivosEtiqueta: 'com arquivos',
      soloEsquema: 'receita e esquema',
      conBase: (motor: string) => `banco ${motor} sem dados`,
      borrarEtiqueta: (nombre: string) => `Apagar o modelo ${nombre}`,
      borrarTitulo: (nombre: string) => `Apagar o modelo ${nombre}?`,
      borrarTexto:
        'Só o modelo é apagado. Os projetos criados com ele e o projeto original não são tocados.',
      borrada: 'Modelo apagado.',
      errorBorrar: 'Não foi possível apagar o modelo',
      errorLista: 'Não foi possível ler os modelos',
      desde: (nombre: string) => `Modelo: ${nombre}`,
      avisoSinBase: 'Este modelo não tem banco de dados.',
      importadaEtiqueta: 'importado',
      avisoImportada:
        'O modelo vem de terceiros: o projeto é criado sem confiança e sem iniciar seus processos, e abrir o site executa o código dele. Revise os arquivos antes.',
      generadoresTitulo: 'Projetos do zero',
    },
  },
  env: {
    accion: 'Variáveis .env…',
    titulo: (nombre: string) => `.env de ${nombre}`,
    intro:
      'Os valores secretos aparecem mascarados. Um valor completo só aparece se você clicar em “Mostrar” nessa variável e volta a ficar oculto após 30 segundos. Antes de salvar, é feita uma cópia datada do .env atual.',
    noExiste: 'Este projeto ainda não tem um arquivo .env: ele será criado ao salvar.',
    tablaEtiqueta: 'Variáveis do .env',
    sinVariables: 'O .env não tem variáveis.',
    secretaEtiqueta: 'secreta',
    duplicadaEtiqueta: 'repetida',
    duplicadaAyuda:
      'Esta variável aparece mais de uma vez no .env: a última é mostrada e alterada.',
    soloLecturaEtiqueta: 'várias linhas',
    soloLecturaAyuda: 'Ocupa várias linhas: edite-a à mão no arquivo.',
    seQuitara: 'Será removida ao salvar',
    valorNuevo: 'Novo valor',
    valorNuevoDe: (clave: string) => `Novo valor de ${clave}`,
    valorDe: (clave: string) => `Valor de ${clave}`,
    vacio: '(vazio)',
    mostrar: 'Mostrar',
    ocultar: 'Ocultar',
    mostrarEtiqueta: (clave: string) => `Mostrar o valor de ${clave}`,
    ocultarEtiqueta: (clave: string) => `Ocultar o valor de ${clave}`,
    cambiar: 'Alterar',
    deshacer: 'Desfazer',
    deshacerEtiqueta: (clave: string) => `Desfazer a alteração de ${clave}`,
    quitar: 'Remover',
    quitarEtiqueta: (clave: string) => `Remover a variável ${clave}`,
    errorRevelar: 'Não foi possível mostrar o valor',
    agregarTitulo: 'Adicionar uma variável',
    agregarNombre: 'NOME',
    agregarValor: 'valor',
    agregar: 'Adicionar',
    nombreInvalido:
      'Use letras, números, sublinhado e ponto, sem começar por número, e que ainda não exista.',
    comparar: {
      titulo: 'Comparar com o arquivo de exemplo',
      sinEjemplo: 'O projeto não tem .env.example para comparar.',
      alDia: 'O .env tem as mesmas variáveis que o exemplo.',
      faltan: (n: number) => `Faltam ${n}:`,
      sobran: (n: number) => `Sobram ${n} (não estão no exemplo):`,
      distintas: (n: number) => `${n} com valor diferente do exemplo:`,
      agregarFaltantes: 'Adicionar as que faltam',
    },
    bloques: {
      titulo: 'Adicionar um bloco de variáveis',
      ayuda:
        'Adiciona só as variáveis desse tema que faltam no .env (as que já existem não são alteradas), sem senhas nem chaves; preencha-as depois na tabela.',
      bd: 'Banco de dados',
      correo: 'E-mail',
      ia: 'IA',
      redis: 'Redis',
      meilisearch: 'Meilisearch (com a chave)',
    },
    usuarioPropio: {
      titulo: 'Usar usuário próprio',
      ayuda:
        'Cria um usuário do banco só para este projeto (com permissões apenas sobre o seu banco, nunca de administrador) e o grava no .env. Hoje funciona com o MySQL e o MariaDB do WolfCore Dev.',
      confirmarTitulo: 'Usar um usuário próprio para o banco?',
      confirmarTexto:
        'É criado um usuário novo com uma senha aleatória, com permissões só sobre o banco deste projeto, e o usuário e a senha da conexão no .env são alterados. Antes é salva uma cópia do .env atual; a senha nova fica no .env do projeto e criptografada no WolfCore Dev.',
      confirmar: 'Criar e usar',
      hecho: (usuario: string) => `O projeto agora usa o usuário ${usuario}.`,
      compartirTitulo: 'Compartilhar o usuário de outro projeto?',
      compartirTexto: (base: string, proyecto: string) =>
        `O banco ${base} também é usado por ${proyecto}. Compartilhar o usuário dele? Este projeto usará o mesmo usuário e a mesma senha; a senha não muda, então ${proyecto} continua conectado.`,
      compartir: 'Compartilhar o usuário',
      error: 'Não foi possível alterar o usuário do banco',
    },
    copias: {
      titulo: 'Voltar a uma cópia',
      ninguna: 'Ainda não há cópias deste .env.',
      volver: 'Voltar a esta cópia',
      confirmarTitulo: 'Voltar a uma cópia do .env?',
      confirmarTexto: (fecha: string) =>
        `O .env atual é substituído pela cópia de ${fecha}. Antes é salva outra cópia do atual, então isso também pode ser desfeito.`,
      hecho: 'Voltou à cópia.',
      error: 'Não foi possível voltar à cópia',
    },
    cambiosPendientes: (n: number) => `${n} alterações não salvas`,
    descartar: 'Descartar alterações',
    guardar: 'Revisar e salvar…',
    cerrar: 'Fechar',
    cerrarTitulo: 'Fechar sem salvar?',
    cerrarTexto: (n: number) => `Há ${n} alterações não salvas. Se fechar, elas se perdem.`,
    cerrarDescartar: 'Fechar e descartar',
    seguirEditando: 'Continuar editando',
    confirmar: {
      titulo: 'Salvar as alterações do .env',
      texto:
        'Isto é o que vai mudar. Os valores secretos aparecem mascarados. É salva uma cópia datada do .env atual e o arquivo é escrito de uma só vez.',
      sinCambios: 'Não há alterações para salvar.',
      agregarGitignore: 'Adicionar .env ao .gitignore do projeto',
      aceptarVersionado: 'Entendo o risco e quero salvar mesmo assim',
      guardar: 'Salvar alterações',
      versionado:
        'O git já acompanha o .env deste projeto: o próximo commit enviaria seus valores mesmo estando no .gitignore. Tire-o do índice com git rm --cached .env.',
      versionadoDesconocido:
        'Não foi possível verificar se o git acompanha o .env deste projeto; confirme à parte para salvar.',
    },
    errorVistaPrevia: 'Não foi possível preparar a pré-visualização',
    errorGuardar: 'Não foi possível salvar o .env',
    guardado: 'O .env foi salvo.',
    guardadoConCopia: 'O .env foi salvo; a versão anterior ficou como cópia.',
  },
  /** Estados vacíos que guían: qué es, por qué está vacío y la acción principal (D38b). */
  estadosVacios: {
    basesSinMotor: {
      titulo: 'Ainda não há um motor de banco de dados',
      texto:
        'Instale MySQL, MariaDB, PostgreSQL ou MongoDB em Serviços para criar e administrar os bancos dos seus projetos.',
      accion: 'Ir para Serviços',
      externos: (n: string) =>
        `Seu computador já tem ${n} de outro programa, mas o WolfCore Dev não administra motores externos. Instale um próprio em Serviços para criar, fazer backup e restaurar bancos aqui.`,
    },
    serviciosVacio: {
      titulo: 'Ainda não há serviços instalados',
      texto:
        'Os serviços (Nginx, PHP, bancos de dados…) fazem seus sites funcionarem. Comece pelo Nginx e pelo PHP, ou por um banco de dados.',
      accion: 'Instalar um serviço',
    },
    registrosSinFuentes: {
      titulo: 'Ainda não há registros',
      texto:
        'Os registros aparecem quando um serviço, um site ou um processo escreve o primeiro. Ligue um serviço e volte aqui.',
      accion: 'Ir para Serviços',
    },
    registrosElegir: {
      titulo: 'Escolha um registro',
      texto: 'Escolha uma fonte no seletor acima para acompanhar as linhas ao vivo.',
      accion: '',
    },
    depuracionVacio: {
      titulo: 'Nenhum dump chegou ainda',
      texto:
        'Quando um site executar dump(), dd() ou wd(), o dump aparece aqui na hora. Abra seu site e execute esse código.',
      accion: '',
    },
    depuracionApagado: {
      titulo: 'A captura está desligada',
      texto:
        'Com a captura ligada, os dump() e dd() dos seus sites chegam aqui sem mexer no navegador. Ligue-a e ligue um site.',
      accion: 'Ligar a captura',
    },
    depuracionElegir: {
      titulo: 'Escolha um dump',
      texto: 'Selecione um dump da lista para ver o conteúdo, o arquivo e a URL de origem.',
      accion: '',
    },
    erroresVacio: {
      titulo: 'Sem erros nos registros',
      texto:
        'Os erros do PHP, do Nginx e dos projetos aparecem aqui, agrupados, assim que são escritos. Lista vazia é boa notícia.',
      accion: '',
    },
    erroresElegir: {
      titulo: 'Escolha um erro',
      texto: 'Selecione um erro da lista para ver o rastreamento e abrir o arquivo no editor.',
      accion: '',
    },
    doctorSinRevision: {
      titulo: 'Ainda não há uma verificação',
      texto:
        'O Doctor verifica portas, hosts, certificados e versões, e diz como corrigir o que falhar. Faça a primeira verificação.',
      accion: 'Verificar agora',
    },
    doctorSinHallazgos: {
      titulo: 'Tudo em ordem',
      texto:
        'A última verificação não encontrou problemas. Verifique de novo se algo deixar de responder.',
      accion: 'Verificar de novo',
    },
    contenedoresVacio: {
      titulo: 'Nenhum contêiner',
      texto:
        'Os contêineres do Docker ou do Podman deste computador aparecem aqui. Crie um com docker run ou docker compose e clique em Atualizar.',
      accion: 'Atualizar',
    },
    avisos: {
      titulo: 'Nenhum aviso',
      texto: 'Quedas de serviços, portas ocupadas e certificados prestes a vencer aparecerão aqui.',
      accion: '',
    },
    instantaneas: {
      titulo: 'Ainda não há instantâneos',
      texto:
        'Um instantâneo guarda o estado deste banco para você voltar a ele se algo der errado. Tire o primeiro com o botão acima.',
      accion: '',
    },
    basesSinBases: {
      titulo: 'Este servidor não tem bancos próprios',
      texto: 'Crie um banco para o seu projeto ou importe um dump existente.',
      accion: 'Criar banco',
    },
    iaNube: {
      titulo: 'Ainda não há provedores de IA',
      texto:
        'Um provedor (OpenAI, Anthropic, OpenRouter e outros) permite usar modelos na nuvem nos seus agentes. A chave fica criptografada neste computador.',
      accion: 'Adicionar provedor próprio',
    },
    iaSinModelos: {
      titulo: 'Ainda não há modelos locais',
      texto: 'Baixe um modelo da lista abaixo para usá-lo sem conexão.',
      accion: '',
    },
    versiones: {
      titulo: 'Nenhuma versão para mostrar',
      texto: 'A lista é baixada do catálogo oficial. Verifique sua conexão e atualize a lista.',
      accion: 'Atualizar lista',
    },
    buscar: {
      titulo: 'Sem correspondências',
      texto:
        'Nada na pasta corresponde ao texto buscado. Tente outras palavras, desmarque «Diferenciar maiúsculas» ou revise os filtros de arquivos.',
      accion: '',
    },
  },
  primerosPasos: {
    titulo: 'Assistente de primeiros passos',
    pasoDe: (n: number, total: number) => `Passo ${n} de ${total}`,
    etiquetas: {
      bienvenida: 'Boas-vindas',
      empezar: 'Início',
      servidor: 'Servidor web',
      stack: 'Tecnologia',
      https: 'HTTPS',
      sitio: 'Primeiro site',
    },
    hecho: 'Concluído',
    atras: 'Voltar',
    omitir: 'Pular esta etapa',
    luego: 'Farei depois',
    continuar: 'Continuar',
    cerrar: 'Fechar o assistente',
    recomendado: 'Recomendado',
    tardaMas: 'Demora mais',
    yaHecho: 'Já feito',
    salir: {
      titulo: 'Sair do assistente?',
      texto: 'O que já foi instalado permanece. Você pode abri-lo de novo em Ajustes › Geral.',
      seguir: 'Ficar aqui',
      salir: 'Sair',
    },
    bienvenida: {
      titulo: 'Bem-vindo ao WolfCore Dev',
      texto:
        'Em poucos minutos você terá um servidor web, sua linguagem e, se quiser, um banco de dados, com seu primeiro site em https://mi-sitio.test. Você pode pular qualquer etapa.',
      idioma: 'Idioma',
      tema: 'Tema',
      nota: 'Nada é instalado nem alterado até você pressionar o botão de cada etapa.',
      empezar: 'Começar',
    },
    empezar: {
      titulo: 'Como você quer começar?',
      texto:
        'Escolha como pôr em marcha o seu primeiro projeto: do zero, importando de outro programa ou restaurando um perfil.',
      cero: 'Começar do zero',
      ceroTexto: 'Instalamos apenas o que você escolher.',
      importar: 'Trazer meus projetos',
      importarTexto:
        'Do Laragon, XAMPP, Herd, FlyEnv, WampServer, ServBay ou EnvKit. Você verá a lista antes de importar.',
      encontrado: (programa: string, n: number) =>
        `Encontrado: ${programa} · ${n} ${n === 1 ? 'projeto' : 'projetos'}`,
      ninguno:
        'Não encontramos Laragon, XAMPP, Herd, FlyEnv, WampServer, ServBay nem EnvKit neste computador.',
      abrirImportador: 'Abrir o importador',
      perfil: 'Restaurar um perfil',
      perfilTexto: 'Um arquivo .wolfperfil exportado em outro computador.',
      abrirPerfil: 'Escolher o perfil',
      otraPila: (programa: string) =>
        `${programa} pode usar as portas 80 e 3306. O WolfCore Dev não vai pará-lo: feche-o você mesmo ou use outra porta na próxima etapa.`,
    },
    servidor: {
      titulo: 'Servidor web',
      texto: 'Serve seus sites .test. Só escuta neste computador (127.0.0.1).',
      nginx: 'Rápido e leve. Serve a maioria dos projetos.',
      apache: 'Para sites com .htaccess. Funciona atrás do Nginx.',
      puertoOcupado: (puerto: number, programa: string) =>
        `A porta ${puerto} está em uso por ${programa}. O WolfCore Dev não vai pará-lo.`,
      usarOtroPuerto: 'Usar outra porta',
      sinArreglo: 'Não há correção automática: feche esse programa ou verifique no Doctor.',
      puertoCambiado: 'Pronto: o WolfCore Dev usará outra porta.',
      carpeta: 'Pasta de projetos',
      cambiar: 'Alterar…',
      vigilar: 'Adicionar automaticamente os novos projetos desta pasta',
      instalar: (nombre: string) => `Instalar ${nombre}`,
    },
    stack: {
      titulo: 'Escolha sua tecnologia',
      texto: 'Um perfil marca as opções habituais. Você pode alterar qualquer caixa.',
      perfiles: {
        php: 'PHP / Laravel',
        wordpress: 'WordPress',
        node: 'Node / JS',
        python: 'Python',
        go: 'Go',
        rust: 'Rust',
        personalizado: 'Personalizado',
      },
      lenguajes: 'Linguagens e ferramentas',
      base: 'Banco de dados',
      ninguna: 'Nenhum',
      componentes: {
        php: 'Laravel, WordPress e PHP',
        composer: 'Pacotes PHP',
        node: 'JavaScript e TypeScript',
        python: 'Scripts, Django e FastAPI',
        go: 'Servidores e ferramentas em Go',
        rust: 'Servidores rápidos e seguros em Rust',
        mailpit: 'E-mail de teste',
        redis: 'Cache e filas',
      },
      bases: {
        mysql: 'O mais compatível (8.4 LTS)',
        mariadb: 'Compatível com MySQL',
        postgresql: 'Para dados complexos',
      },
      sinVersion: 'Nenhuma versão com checksum oficial: não é oferecido.',
      total: (tamano: string) =>
        `Serão baixados cerca de ${tamano} das fontes oficiais. Cada arquivo é verificado com seu checksum SHA-256.`,
      totalSinTamano:
        'Baixado das fontes oficiais. Cada arquivo é verificado com seu checksum SHA-256.',
      nada: 'Tudo o que está marcado já está instalado.',
      instalar: (n: number) => `Instalar (${n})`,
    },
    plan: {
      listo: 'Pronto',
      seInstalara: 'Será instalado',
      cargando: 'Lendo o catálogo…',
    },
    progreso: {
      fases: {
        esperando: 'Aguardando',
        descargando: 'Baixando',
        verificando: 'Verificando o checksum',
        extrayendo: 'Extraindo',
        compilando: 'Compilando',
        listo: 'Pronto',
        error: 'Erro',
        cancelado: 'Cancelado',
      },
      cancelar: 'Cancelar',
      reintentar: 'Tentar de novo',
      reintentarFallidos: 'Repetir o que falhou',
      anuncio: (nombre: string, fase: string) => `${nombre}: ${fase}`,
    },
    https: {
      titulo: 'Domínios .test e HTTPS',
      texto:
        'O WolfCore Dev cria uma autoridade certificadora só para este computador, limitada a nomes .test.',
      instalada: 'Confiável neste computador',
      noInstalada: 'Ainda não é confiável',
      instalar: 'Instalar a autoridade local',
      confirmarTitulo: 'Instalar a autoridade local',
      confirmarTexto:
        'O Windows mostrará um aviso de segurança: confirme que você confia em “WolfCore Dev”. Ela só vale para nomes .test.',
      firefox: 'Também no Firefox (feche-o antes)',
      node: 'Também no Node.js (todos os terminais)',
      hosts:
        'Cada site adiciona a linha “127.0.0.1 nome.test” ao arquivo hosts. O Windows pede permissão de administrador quando ele muda.',
      omitido:
        'Sem isso, os sites abrem com um aviso do navegador. Você pode fazer depois em Ajustes › HTTPS.',
    },
    sitio: {
      titulo: 'Seu primeiro site',
      texto: 'Criamos agora e abrimos no seu navegador.',
      opciones: {
        php: {
          titulo: 'Página inicial PHP',
          texto: 'Um index.php que mostra a versão do PHP.',
          coste: 'Sem downloads · segundos',
        },
        laravel: {
          titulo: 'Laravel',
          texto: 'Uma nova aplicação Laravel.',
          coste: 'Baixa pacotes · alguns minutos',
        },
        node: {
          titulo: 'Node.js',
          texto: 'Um servidor mínimo em server.js.',
          coste: 'Sem downloads · segundos',
        },
        react: {
          titulo: 'Vite + React',
          texto: 'Um projeto React com Vite.',
          coste: 'Baixa pacotes · alguns minutos',
        },
      },
      existente: 'Já tenho um projeto',
      existenteTexto: 'Escolha a pasta dele em Projetos: ele é servido onde está, nada é copiado.',
      elegirCarpeta: 'Escolher minha pasta',
      nombre: 'Nome',
      url: (url: string) => `Abrirá em ${url}`,
      nombreInvalido: 'Use letras minúsculas, números e hifens (até 40).',
      nombreUsado: 'Já existe um site com esse nome.',
      antes: 'Antes de criar',
      sinCarpeta: 'Primeiro escolha a pasta de projetos na etapa Servidor web.',
      crear: (dominio: string) => `Criar ${dominio}`,
      creando: 'Criando o site…',
      fallo: 'Não foi possível criar o site.',
      deshacer: 'Desfazer o que foi criado',
      deshacerTitulo: 'Desfazer o que foi criado',
      deshacerTexto:
        'O site e sua linha no arquivo hosts serão removidos. Se a pasta tiver apenas o que o assistente criou, ela vai para a Lixeira.',
      deshecho: 'O site foi removido.',
      deshechoCarpeta: 'O site foi removido e sua pasta está na Lixeira.',
    },
    final: {
      titulo: 'Tudo pronto',
      comprobando: 'Verificando o site…',
      ok: (url: string) => `${url} está respondendo.`,
      abrir: 'Abrir no navegador',
      irProyectos: 'Ir para Projetos',
      bloqueado: 'Algo impede o site de abrir:',
      bloqueos: {
        servicio: (nombre: string) => `${nombre} está desligado.`,
        puerto: (puerto: number, programa: string) =>
          `A porta ${puerto} está em uso por ${programa}.`,
        ca: 'O navegador ainda não confia na autoridade local.',
        noResponde: (puerto: number) => `Nada responde na porta ${puerto}.`,
      },
      encender: 'Ligar',
      encenderTitulo: (nombre: string) => `Ligar ${nombre}`,
      encenderTexto: 'Só funciona neste computador (127.0.0.1).',
      comprobar: 'Verificar de novo',
      sinSitio: 'Você não criou um site: pode fazer isso quando quiser em Projetos.',
      cambios: 'Isto é o que mudou no seu computador',
      sinCambios: 'Nada mudou no seu computador.',
      cambio: {
        instalado: (nombre: string, version: string) =>
          `${nombre} ${version}, na pasta de dados do WolfCore Dev`,
        phpDefecto: (rama: string) => `O PHP ${rama} é o PHP do terminal`,
        carpeta: (ruta: string) => `Pasta de projetos: ${ruta}`,
        ca: 'Autoridade local nos certificados do seu usuário',
        firefox: 'O Firefox confia na autoridade local',
        node: 'A variável NODE_EXTRA_CA_CERTS do seu usuário',
        sitio: (dominio: string) => `Site ${dominio} e sua linha no arquivo hosts`,
        puerto: 'Uma porta do WolfCore Dev mudou para evitar outro programa',
      },
      recorrido: 'Quer que mostremos onde está tudo?',
      verRecorrido: 'Ver o tour (1 min)',
      terminar: 'Concluir',
    },
    reabrir: {
      ajustes: 'Assistente de primeiros passos',
      ajustesAyuda:
        'Configura um servidor web, linguagens, HTTPS e um primeiro site. Marca o que já está feito.',
      abrir: 'Abrir',
      paleta: 'Abrir o assistente de primeiros passos',
      vacio: 'Primeira vez? Configure seu ambiente em poucos minutos.',
      vacioBoton: 'Configurar meu ambiente',
    },
  },
  asistenteInicio: {
    animacionNota:
      'Se preferir não ver a animação do logotipo ao abrir o aplicativo, desative-a em Configurações › Aparência.',
    titulo: 'Tour de boas-vindas',
    paso: (n: number, total: number) => `Passo ${n} de ${total}`,
    anterior: 'Anterior',
    siguiente: 'Próximo',
    saltar: 'Pular',
    terminar: 'Começar',
    cerrar: 'Fechar o tour',
    reabrir: 'Pressione Esc para sair. Você pode ver o tour de novo em Configurações › Aparência.',
    ir: (destino: string) => `Ir para ${destino}`,
    pasos: {
      bienvenida: {
        titulo: 'Bem-vindo ao WolfCore Dev',
        texto:
          'Seu ambiente de desenvolvimento local em uma só janela: serviços, sites .test com HTTPS, bancos de dados, e-mail e ferramentas. Este tour leva um minuto e não altera nada no seu computador.',
      },
      servicios: {
        titulo: 'Serviços',
        texto:
          'Ligue aqui o Nginx, o PHP e os bancos de dados com um interruptor. Se ainda não estiverem instalados, a aba Versões os baixa com a impressão digital verificada.',
      },
      proyectos: {
        titulo: 'Projetos',
        texto:
          'Crie um projeto novo ou importe uma pasta ou um repositório. Cada site recebe seu próprio endereço .test com HTTPS.',
      },
      bases: {
        titulo: 'Bancos de dados',
        texto:
          'Crie bancos, importe e exporte dumps, e faça backups e restaurações sem sair do aplicativo.',
      },
      herramientas: {
        titulo: 'Ferramentas e Ctrl+K',
        texto:
          'Editor, busca, comparador, senhas, imagens e mais, agrupados por seção. Pressione Ctrl+K em qualquer tela para ir direto ao que procura.',
      },
      doctor: {
        titulo: 'Doctor',
        texto:
          'Verifica portas, hosts, certificados e versões, e sugere como corrigir o que falhar. Abra-o quando algo não responder.',
      },
      listo: {
        titulo: 'Tudo pronto',
        texto:
          'Comece ligando um serviço ou criando seu primeiro projeto. Você pode ver este tour de novo em Configurações › Aparência.',
      },
    },
  },
  /** Respaldo cifrado en una carpeta sincronizada (F9). */
  lobo: {
    abrirEnChat: 'Abrir no Chat',
    abrirEnChatAyuda:
      'O Zen-Pas só responde sobre o WolfCore Dev. Você pode fazer esta pergunta no Chat, que não vê o programa nem seus projetos.',
    fijas: {
      saludo:
        'Olá! Sou o Zen-Pas, o assistente do WolfCore Dev. Posso explicar como usar a aplicação, o que significa um erro ou aviso e sugerir melhorias. Em que posso ajudar?',
      gracias:
        'Com todo o gosto! Se precisar de mais alguma coisa sobre o WolfCore Dev, estou aqui.',
      despedida: 'Até breve! Quando precisar de mim, abra-me pelo ícone do lobo.',
      ayuda:
        'Sou o Zen-Pas, o assistente do WolfCore Dev. Você pode conversar comigo sobre o que quiser: o app, programação ou qualquer dúvida. Não tenho ferramentas: não altero nem executo nada por conta própria, apenas explico como fazer.',
      sinModelo:
        'Para responder preciso de um modelo de IA e agora não há nenhum disponível. Opção 1 (local e privada): ligue o Ollama em Serviços e instale um modelo em IA › Modelos locais (por exemplo, llama3.2). Opção 2: escolha um fornecedor na nuvem no seletor abaixo.',
    },
    titulo: 'Assistente Zen-Pas',
    abrir: 'Abrir o Zen-Pas, o assistente',
    cerrar: 'Fechar o Zen-Pas',
    ayudaMover: 'Arraste-o ou use as setas para movê-lo; Esc fecha o painel',
    soloLectura:
      'Somente leitura: o Zen-Pas consulta o manual e o estado do app, mas não altera nem executa nada.',
    conversacion: 'Conversa com o Zen-Pas',
    vacio:
      'Pergunte o que quiser: como usar o WolfCore Dev, o que significa um erro, uma dúvida de programação ou qualquer outra coisa.',
    rechazo: 'Só posso ajudar com o WolfCore Dev. Tente uma pergunta sobre o app.',
    irA: (pantalla: string) => `Ir para ${pantalla}`,
    fuentes: 'Fontes do manual',
    viaLocal: (modelo: string) => `${modelo} respondeu neste computador`,
    viaNube: (nombre: string) => `${nombre} respondeu (a pergunta saiu do computador)`,
    nuevaConversacion: 'Nova conversa',
    ocultar: {
      boton: 'Ocultar o assistente',
      ayuda:
        'Ocultar o Zen-Pas. Ele volta ao tocar em “Pedir ajuda ao Zen-Pas” ou nas Configurações.',
      mostrar: 'Mostrar o assistente Zen-Pas',
      descripcion:
        'O lobo flutuante que explica o app e os erros. Se preferir não vê-lo, pode ocultá-lo; ele volta ao pedir ajuda ao Zen-Pas ou ao ativá-lo aqui.',
    },
    pensando: 'Pensando…',
    dondeSeProcesa: 'Onde é processado',
    local: 'Neste computador (Ollama)',
    saleDelEquipo: 'sai do computador',
    sinModeloLocal:
      'O Ollama não tem nenhum modelo instalado: instale um em IA › Modelos locais ou escolha um provedor na nuvem.',
    avisoNube: (nombre: string) =>
      `Sua pergunta, alguns trechos do manual e um resumo do estado sem nomes sairão deste computador para ${nombre}. O Zen-Pas nunca envia chaves nem arquivos .env.`,
    aceptoNube: 'Entendo que minha pergunta sai deste computador',
    pregunta: 'Sua pergunta',
    ejemplo: 'Por exemplo: como crio um banco de dados?',
    cancelar: 'Cancelar',
    preguntar: 'Perguntar',
    enmascarado: 'Parte da resposta foi ocultada porque parecia um segredo.',
  },
  copias: {
    titulo: 'Cópias de segurança',
    integra:
      'Cópia íntegra: cada arquivo coincide com a sua impressão SHA-256. Sem cifrar, não é possível comprovar a sua origem.',
    sinCifrarTitulo: 'Cópia sem cifrar',
    sinCifrarTexto:
      'Sem cifrar: não é possível comprovar a sua origem. Qualquer pessoa que possa escrever no destino pode tê-la deixado lá. Abra-a só se souber que é sua.',
    sinCifrarAbrir: 'Abrir mesmo assim',
    soloNube: (n: number) =>
      n === 1
        ? '1 arquivo só na nuvem não foi copiado (está no OneDrive sem baixar).'
        : `${n} arquivos só na nuvem não foram copiados (estão no OneDrive sem baixar).`,
    configuracion: 'Configuração',
    descripcion:
      'Cópias dos seus projetos, das bases do WolfCore Dev e da sua configuração numa pasta sincronizada (OneDrive, Google Drive, Dropbox) ou num armazenamento compatível com S3. Nunca levam .env, chaves nem node_modules.',
    sinConfigurar:
      'Ainda não há cópias configuradas. Escolha onde guardá-las, o que incluir e quando fazê-las.',
    configurar: 'Configurar cópias',
    estados: {
      ok: 'Em dia',
      error: 'A última falhou',
      sin: 'Sem configurar',
      curso: 'Copiando…',
      nunca: 'Ainda sem cópias',
    },
    estado: 'Estado',
    ultima: 'Última cópia',
    proxima: 'Próxima cópia',
    nunca: 'Nenhuma ainda',
    soloManual: 'Só quando você pedir',
    correcta: 'Correta',
    fallida: (motivo: string) => `Falhou: ${motivo}`,
    hacerAhora: 'Fazer cópia agora',
    copiando: 'Fazendo a cópia…',
    hecha: (n: number) =>
      n === 1 ? 'Cópia guardada. É mantida 1 cópia.' : `Cópia guardada. São mantidas ${n} cópias.`,
    omitidos: (n: number) =>
      n === 1
        ? '1 elemento ficou de fora (por exemplo, uma base com o serviço desligado).'
        : `${n} elementos ficaram de fora (por exemplo, uma base com o serviço desligado).`,
    destino: 'Destino',
    incluir: 'O que incluir',
    cuando: 'Quando',
    cifrado: 'Cifragem',
    cambiar: 'Alterar',
    probar: 'Testar conexão',
    probarOk: 'Conexão correta: é possível escrever no destino.',
    servicios: {
      onedrive: 'OneDrive',
      'google-drive': 'Google Drive',
      mega: 'MEGA',
      pcloud: 'pCloud',
      box: 'Box',
      dropbox: 'Dropbox',
      otra: 'Outra pasta',
      s3: 'Compatível com S3',
    },
    opciones: {
      proyectos: 'Projetos',
      git: 'Pasta .git de cada projeto',
      bases: 'Bases de dados do WolfCore Dev',
      config: 'Configuração do WolfCore Dev',
    },
    ayudas: {
      proyectos: 'Sem node_modules nem vendor. Nunca .env nem arquivos de chaves.',
      git: 'O histórico Git de cada projeto (ocupa mais).',
      bases:
        'Despejos das instâncias do WolfCore Dev ligadas. Nunca se toca num MySQL ou PostgreSQL de outro programa.',
      config: 'Sites, versões e ajustes, sem chaves nem segredos.',
    },
    nadaIncluido: 'Nada escolhido',
    frecuencias: { manual: 'Manual', diaria: 'Todos os dias', semanal: 'Todas as semanas' },
    frecuencia: 'Frequência',
    hora: 'Hora',
    dia: 'Dia',
    dias: ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'],
    conservar: 'Cópias mantidas',
    conservarAyuda: 'As mais antigas deste computador são apagadas sozinhas (de 1 a 100).',
    resumenCuando: (frecuencia: string, hora: string, conservar: number) =>
      `${frecuencia} às ${hora} · mantêm-se ${conservar}`,
    resumenManual: (conservar: number) => `Manual · mantêm-se ${conservar}`,
    programaAyuda:
      'A cópia é feita com o WolfCore Dev aberto; se a essa hora estava fechado, é feita ao abri-lo.',
    cifrar: 'Cifrar com senha',
    cifrarAyuda:
      'AES-256-GCM com uma chave derivada da sua senha. Sem a senha não é possível restaurar: guarde-a num lugar seguro.',
    sinCifrar: 'Sem cifrar',
    cifradaRecordada: 'Cifradas · senha lembrada neste computador',
    cifradaSinRecordar: 'Cifradas · a senha é pedida em cada cópia',
    contrasena: 'Senha',
    contrasenaRepetir: 'Repita a senha',
    recordar: 'Lembrar neste computador (cifrada pelo sistema)',
    recordarAyuda: 'As cópias programadas só podem ser feitas com a senha lembrada.',
    contrasenaGuardada: 'Senha lembrada ✓',
    olvidar: 'Esquecer',
    problemaCorta: (n: number) => `A senha deve ter pelo menos ${n} caracteres.`,
    problemaDistinta: 'As duas senhas não coincidem.',
    pedirTitulo: 'Senha das cópias',
    pedirTexto: 'Escreva a senha com que as cópias são cifradas. Só é usada desta vez.',
    continuar: 'Continuar',
    lista: 'Cópias guardadas',
    listaVacia: 'Ainda não há cópias neste destino.',
    actualizar: 'Atualizar',
    alcances: { completa: 'Completa', proyecto: 'Projeto', base: 'Base de dados' },
    cifradaEtiqueta: 'Cifrada',
    deOtroEquipo: 'De outro computador',
    restaurar: 'Restaurar…',
    asistente: {
      titulo: 'Configurar cópias de segurança',
      pasos: ['Destino', 'O que incluir', 'Quando e cifragem'],
      atras: 'Voltar',
      siguiente: 'Seguinte',
      guardar: 'Guardar',
      destinoAyuda:
        'O WolfCore Dev escreve um arquivo por cópia no destino; numa pasta sincronizada, o programa da nuvem envia-o.',
      detectadas: 'Pastas sincronizadas deste computador',
      otraCarpeta: 'Outra pasta…',
      carpetaElegida: 'Pasta escolhida',
      s3: 'Armazenamento compatível com S3',
      s3Ayuda: 'AWS S3, Cloudflare R2, Backblaze B2, Wasabi, MinIO… Só com HTTPS.',
      endpoint: 'Endpoint',
      region: 'Região',
      bucket: 'Bucket',
      prefijo: 'Prefixo (opcional)',
      estiloRuta: 'Endereços em estilo de caminho',
      estiloRutaAyuda:
        'Deixe ativo para MinIO e a maioria dos serviços compatíveis; desative-o se o seu fornecedor pedir bucket.domínio.',
      clave: 'Chave de acesso',
      secreta: 'Chave secreta',
      guardada: 'Guardada ✓',
      clavesAyuda: 'São guardadas cifradas pelo sistema e nunca voltam a ser mostradas.',
      ...r21Pt.nube.asistente,
      elegirDestino: 'Escolha um destino para continuar.',
      faltanClaves: 'Escreva a chave de acesso e a chave secreta.',
      incluirAyuda:
        'O que nunca entra: .env, chaves privadas, credenciais de ferramentas, node_modules e vendor.',
      guardado: 'Cópias de segurança configuradas.',
    },
    restaurarTitulo: (fecha: string) => `Restaurar a cópia de ${fecha}`,
    abrir: 'Abrir a cópia',
    abriendo: 'Baixando e verificando a cópia…',
    contrasenaCopia: 'Esta cópia está cifrada: escreva a sua senha.',
    verificada: 'Cópia verificada: cada arquivo coincide com a sua impressão SHA-256.',
    proyectos: 'Projetos',
    archivos: (n: number, tamano: string) =>
      n === 1 ? `1 arquivo · ${tamano}` : `${n} arquivos · ${tamano}`,
    bases: 'Bases de dados',
    baseReemplaza: 'Já existe: é substituída (antes guarda-se uma captura).',
    baseNueva: 'É criada na sua instância do WolfCore Dev.',
    baseApagada: 'Ligue a sua instância do WolfCore Dev para restaurá-la.',
    config: 'Configuração do WolfCore Dev',
    configAyuda:
      'Guarda-se como um perfil .wolfperfil: importe-o em Perfis para ver o que muda antes de aplicá-lo.',
    carpeta: 'Pasta onde restaurar',
    elegirCarpeta: 'Escolher pasta…',
    sinCarpeta: 'Nenhuma pasta escolhida',
    carpetaAyuda: 'Cada projeto vai para uma subpasta nova: nunca se sobrescreve nada.',
    nadaElegido: 'Escolha o que restaurar.',
    confirmarTitulo: 'Restaurar agora?',
    confirmarProyectos: (n: number) =>
      n === 1 ? '1 projeto irá para uma pasta nova.' : `${n} projetos irão para pastas novas.`,
    confirmarBases: (n: number) =>
      n === 1
        ? '1 base é restaurada na sua instância do WolfCore Dev; se já existir, guarda-se antes uma captura.'
        : `${n} bases são restauradas nas suas instâncias do WolfCore Dev; as que já existem guardam antes uma captura.`,
    confirmarConfig: 'A configuração é guardada como um perfil para importá-lo depois.',
    confirmar: 'Restaurar',
    restaurado: 'Restauração concluída.',
    restauradoProyecto: (nombre: string, carpeta: string) => `${nombre} → ${carpeta}`,
    restauradoBase: (base: string) => `Base ${base} restaurada.`,
    restauradoConfig: (archivo: string) => `Perfil de configuração: ${archivo}`,
    inicio: {
      ok: (hace: string) => `Cópias: última ${hace}`,
      error: (hace: string) => `Cópias: a última falhou (${hace})`,
      nunca: 'Cópias: nenhuma ainda',
      curso: 'Cópias: fazendo uma cópia…',
      sin: 'Cópias de segurança sem configurar',
    },
    menuProyecto: 'Cópia na nuvem agora',
    menuSinConfigurar: 'Primeiro configure as cópias de segurança em Ajustes.',
    menuHecha: (nombre: string) => `Cópia de ${nombre} guardada na nuvem.`,
    respaldarNube: 'Guardar também na nuvem',
    respaldarNubeAyuda: (destino: string) => `Além disso, uma cópia desta base em: ${destino}`,
    respaldarNubeHecha: 'Cópia na nuvem guardada.',
    respaldarNubeFallo: 'O backup local está feito, mas a cópia na nuvem falhou.',
  },
  respaldoNube: {
    titulo: 'Backup criptografado na nuvem',
    descripcion:
      'O WolfCore Dev guarda um arquivo criptografado em uma pasta que o Google Drive, o OneDrive ou o Dropbox sincroniza. Não faz login em nenhuma nuvem e não guarda a sua frase: sem ela, ninguém consegue abrir o backup.',
    aviso: 'Guarde a frase em um lugar seguro. Se a perder, não será possível recuperar o backup.',
    carpeta: 'Pasta sincronizada',
    sinCarpeta: 'Você ainda não escolheu nenhuma pasta.',
    elegir: 'Escolher pasta…',
    sugeridas: 'Pastas detectadas',
    copias: 'Cópias que serão mantidas',
    incluirBases: 'Incluir os bancos de dados',
    incluirCa: 'Incluir a CA e os certificados',
    frase: 'Frase de criptografia',
    fraseRepetida: 'Repita a frase',
    problemas: {
      frase_corta: (min: number) => `A frase deve ter pelo menos ${min} caracteres.`,
      distinta: 'As duas frases não coincidem.',
    },
    respaldar: 'Fazer backup agora',
    hecho: (copias: number) => `Backup salvo e verificado. Cópias na pasta: ${copias}.`,
    listaTitulo: 'Backups na pasta',
    vacia: 'Não há backups nesta pasta.',
    verificar: 'Verificar',
    restaurar: 'Restaurar…',
    verificado: 'O backup abre com essa frase e está íntegro.',
    pideFrase: 'Digite a frase para verificar ou restaurar.',
  },
  /** Resultado de importar o exportar un perfil (D26). */
  perfiles: {
    pantalla: {
      titulo: 'Backup e perfis',
      descripcion:
        'Um perfil leva o seu ambiente para outro computador: sites, versões, instâncias, modelos e ajustes. Nunca leva chaves, tokens nem senhas.',
      aislado: {
        titulo: 'Pasta de teste',
        texto: (ruta: string) =>
          `O WolfCore Dev está usando uma pasta de dados de teste (${ruta}). O que você fizer aqui não toca na sua pasta real nem no seu computador: o arquivo hosts não é gravado e nenhum certificado é instalado.`,
      },
      exportar: {
        titulo: 'Exportar o ambiente',
        texto:
          'Salva um arquivo .wolfperfil com seus sites, versões, instâncias, modelos e ajustes.',
        bases: 'Incluir os bancos de dados',
        basesAyuda:
          'Os dumps completos (com os dados dos seus clientes) viajam criptografados com a frase.',
        ca: 'Incluir a autoridade certificadora (CA)',
        caAyuda: 'Vai criptografada com a frase. Importe-a só em um computador seu.',
        certificados: 'Incluir os certificados dos sites',
        certificadosAyuda: 'Só viajam junto com a CA e criptografados com ela.',
        frase: 'Frase',
        fraseRepetir: 'Repetir a frase',
        fraseAyuda: (minimo: number) =>
          `Pelo menos ${minimo} caracteres. Sem ela não é possível recuperar os bancos nem a CA, e ela não é guardada em lugar nenhum.`,
        problemas: {
          frase_corta: (minimo: number) => `A frase deve ter pelo menos ${minimo} caracteres.`,
          frase_distinta: 'As duas frases não coincidem.',
          certificados_sin_ca: 'Os certificados só viajam junto com a CA.',
        },
        exportar: 'Exportar perfil…',
        nota: 'O perfil nunca leva chaves, tokens nem senhas, nem os instantâneos, a lixeira, os backups ou a pasta data.',
        listo: 'Perfil exportado',
        guardado: (archivo: string, tamano: string) => `Salvo em ${archivo} (${tamano}).`,
      },
      importar: {
        titulo: 'Importar um perfil',
        texto:
          'Escolha um arquivo .wolfperfil. Antes de mudar qualquer coisa você verá tudo o que é substituído, removido ou fica pendente, e é guardada uma cópia do que é substituído.',
        boton: 'Importar perfil…',
      },
      instantaneas: {
        titulo: 'Instantâneos do ambiente',
        texto:
          'Antes de atualizar o PHP ou o Nginx e antes de importar um perfil, o WolfCore Dev guarda uma cópia da sua configuração, do Nginx e dos php.ini, sem chaves nem dados e só para você. Os 10 últimos são mantidos.',
        compartidas:
          'Os 10 são compartilhados entre todos os motivos: ao tirar um novo, o mais antigo é substituído, inclusive se foi manual.',
        tomar: 'Tirar um agora',
        tomada: 'Instantâneo salvo.',
        sinNada: 'Ainda não há nada para copiar.',
        vacia: 'Ainda não há instantâneos.',
        motivos: {
          actualizar: 'Antes de atualizar',
          'importar-perfil': 'Antes de importar um perfil',
          'limpiar-versiones': 'Antes de limpar versões',
          manual: 'Manual',
        },
      },
    },
    reasignar: {
      titulo: 'Pastas dos sites',
      texto:
        'Estas pastas vêm do outro computador. Procure onde elas estão neste ou importe o site como pendente: ele fica sem pasta até você escolher uma.',
      sitio: 'Site',
      origen: 'Pasta no perfil',
      destino: 'Pasta neste computador',
      existe: 'Existe',
      noExiste: 'Não existe neste computador',
      buscar: 'Procurar pasta…',
      cambiar: 'Mudar',
      comoPendiente: 'Importar mesmo assim como pendente',
      prefijo: (viejo: string, nuevo: string) =>
        `Usar a mesma mudança para os demais (${viejo} → ${nuevo})`,
      omitido: 'Não será importado',
    },
    asistente: {
      titulo: 'Importar um perfil',
      pasos: {
        archivo: 'Arquivo',
        revisar: 'Revisar',
        confirmar: 'Confirmar',
        resultado: 'Resultado',
      },
      archivo: {
        texto:
          'Escolha o arquivo .wolfperfil. Ainda nada muda: primeiro você verá o que será substituído, removido ou deixado pendente.',
        elegir: 'Escolher arquivo…',
        cambiar: 'Escolher outro',
        ninguno: 'Nenhum arquivo escolhido',
        leyendo: 'Lendo o perfil…',
        error: 'Não foi possível ler o perfil',
      },
      origen: (fecha: string, sistema: string) => `Criado em ${fecha} em ${sistema}.`,
      ignoradas: (n: number) => `${n} entradas do arquivo não são de um perfil e são ignoradas.`,
      reemplaza: {
        titulo: 'O que é substituído',
        ninguno: 'Não há dados nesta pasta: a importação é feita sobre uma instalação limpa.',
        copia:
          'Antes de substituir, é copiado para respaldos/pre-perfil-… e é tirado um instantâneo do ambiente; cada banco substituído tem seu próprio instantâneo. A pasta data nunca é apagada.',
        config: 'A configuração (config.json)',
        sitio: (id: string) => `O site ${id}`,
        base: (instancia: string, base: string) => `O banco ${base} (${instancia})`,
        plantilla: (id: string) => `O modelo ${id}`,
        ca: 'A autoridade certificadora (CA) deste computador',
      },
      versiones: {
        titulo: 'Versões',
        ninguna: 'O perfil não traz versões.',
        instalada: 'Já instalada',
        descargar: 'Será baixada com a impressão digital verificada',
        pendienteDebil: 'Pendente: sem impressão digital forte, instale-a manualmente',
        sustituida: (v: string) => `Não está mais no catálogo: ${v} será instalada no lugar.`,
        pendienteFuera: 'Pendente: não está mais no catálogo',
        huellas: {
          fuerte: 'Impressão digital SHA-256 ou SHA-512',
          firmada: 'Assinada',
          debil: 'Impressão digital fraca',
          ninguna: 'Sem impressão digital',
        },
        descargas: (n: number) =>
          `${n} versões serão baixadas de sites oficiais, cada uma com sua impressão digital ou assinatura verificada.`,
      },
      instancias: {
        titulo: 'Instâncias de bancos de dados',
        existente: 'Já existe: é mantida com sua porta e sua versão',
        nueva: (puerto: number) => `É criada com credenciais novas na porta ${puerto}`,
        reasignada: (de: number, a: number) => `A porta ${de} está ocupada: usará a ${a}`,
      },
      bases: {
        titulo: 'Bancos de dados',
        ninguna: 'O perfil não traz bancos.',
        texto:
          'São restaurados com um usuário limitado a cada banco e só com instruções permitidas. Os que já existem recebem backup antes.',
        omitir: 'Importar sem os bancos',
      },
      plantillas: {
        titulo: 'Modelos',
        existe: 'Já existe: é substituído',
        nueva: 'Novo',
      },
      workspaces: {
        titulo: 'Workspaces',
        texto:
          'Levam só referências a bancos de dados e serviços (os processos de projetos não viajam). São validados contra o que existe aqui e nunca iniciam sozinhos.',
        existe: 'Você já tem um com esse id: o seu é mantido',
        nuevo: 'Novo',
        elementos: (n: number) => (n === 1 ? '1 item' : `${n} itens`),
        invalidos: (n: number) => `${n} do perfil não são válidos e não serão importados.`,
      },
      quitado: {
        titulo: 'O que não é tomado da configuração',
        texto:
          'Esta pasta de dados está limpa: do perfil não é tomado o que aponta para fora deste computador.',
      },
      puertos: {
        titulo: 'Portas ocupadas',
        texto: (lista: string) =>
          `Estas portas do perfil já são usadas por outro programa neste computador: ${lista}. Mude-as em Serviços depois de importar.`,
      },
      ca: {
        titulo: 'Autoridade certificadora (CA)',
        texto:
          'O perfil traz uma CA criptografada. Importe-a só se for sua: este computador aceitaria os certificados que ela assinar.',
        huella: 'Impressão digital SHA-256 da CA do perfil',
        comparar: 'Compare-a com a do seu computador de origem antes de aceitá-la.',
        importar: 'Importar a CA do perfil',
        noImportar: 'Sem importá-la, este computador usa a CA atual ou cria uma nova.',
        ajena:
          'Esta CA tem restrições de nome que não são as do WolfCore Dev: não pode ser importada.',
        sinRestricciones:
          'Esta CA não tem restrições de nome: pode assinar certificados de qualquer site, inclusive de bancos e e-mail. Importe-a só se for sua e a impressão digital coincidir.',
        aceptarSin: 'Entendo o risco: é a minha CA e a impressão digital coincide',
        reemplazaLocal:
          'Este computador já tem uma CA. Importar a do perfil a substitui (fica uma cópia no backup anterior).',
        reemplazar: 'Substituir a CA deste computador',
        noSeInstala: 'A CA não é instalada sozinha no repositório de certificados do sistema.',
      },
      frase: {
        titulo: 'Frase do perfil',
        texto:
          'O perfil traz bancos ou a CA criptografados. Digite a frase que você escolheu ao exportá-lo.',
        campo: 'Frase',
        omitirBases: 'Importar sem os bancos',
        nota: 'A frase só é usada nesta janela: não é guardada e é apagada ao terminar ou ao fechar.',
      },
      env: {
        titulo: 'Conexão dos projetos',
        texto:
          'Marque os projetos cujo .env deve apontar para um novo usuário próprio do seu banco (com cópia prévia do .env). Os demais não são tocados e ficam informados.',
      },
      confirmar: {
        titulo: 'Confirmar a importação',
        resumen: (sitios: number, versiones: number, bases: number) =>
          `Serão importados ${sitios} sites, ${versiones} versões e ${bases} bancos.`,
        importar: 'Importar',
        revisar: 'Revisar',
        volver: 'Voltar',
        bloqueos: {
          sitios_sin_carpeta:
            'Escolha a pasta de cada site ou marque-o para ser importado como pendente.',
          frase_requerida: 'Digite a frase do perfil ou importe sem os bancos.',
          ca_ajena: 'A CA do perfil não pode ser importada.',
          ca_sin_restricciones: 'Confirme à parte que quer importar uma CA sem restrições.',
          reemplazar_ca: 'Confirme à parte que quer substituir a CA deste computador.',
        },
      },
      progreso: 'Importando o perfil… Não feche a janela: com bancos ou downloads pode demorar.',
      fases: {
        copia: 'Copiando o que é substituído',
        versiones: 'Instalando versões',
        configuracion: 'Salvando a configuração e os sites',
        plantillas: 'Copiando modelos',
        ca: 'Preparando a CA e os certificados',
        bases: 'Restaurando bancos de dados',
        env: 'Reescrevendo os .env',
      },
      avance: (paso: number, de: number) => `Passo ${paso} de ${de}`,
      resultado: {
        titulo: 'Resultado da importação',
        resumen: (importados: number, pendientes: number, omitidos: number, errores: number) =>
          `${importados} importados, ${pendientes} pendentes, ${omitidos} omitidos e ${errores} com erro.`,
        respaldo: (ruta: string) => `Cópia do que foi substituído: ${ruta}`,
        pendientes: 'O que ficou pendente pode ser concluído manualmente.',
        error: 'Não foi possível importar o perfil',
        secciones: {
          sitios: 'Sites',
          versiones: 'Versões',
          instancias: 'Instâncias',
          bases: 'Bancos',
          plantillas: 'Modelos',
          workspaces: 'Workspaces',
          env: 'Arquivos .env',
          ca: 'CA',
        },
        estados: {
          importado: 'Importado',
          pendiente: 'Pendente',
          omitido: 'Omitido',
          error: 'Erro',
          instalada: 'Instalada',
          ya_instalada: 'Já estava',
          creada: 'Criada',
          existente: 'Já existia',
          puerto_reasignado: 'Porta reatribuída',
          reescrito: 'Reescrito',
          sin_marcar: 'Sem marcar',
        },
        ca: {
          importada: 'CA importada',
          nueva: 'Nova CA gerada',
          sin_cambios: 'A CA não mudou',
        },
        quitarCa: {
          boton: 'Remover a CA anterior…',
          titulo: 'Remover a CA anterior da confiança',
          texto:
            'A CA que este computador tinha antes será removida do repositório de certificados do sistema. O Windows pode pedir confirmação. A CA nova não é instalada sozinha.',
          si: 'Remover',
          hecho: 'CA anterior removida da confiança.',
        },
        descartadosWorkspace: (lista: string) => `Não existe aqui e foi removido: ${lista}`,
        workspacesInvalidos: (n: number) => `${n} workspaces inválidos não foram importados.`,
        sustituida: (v: string) => `${v} foi instalada no lugar da versão do perfil.`,
        puerto: (de: number, a: number) => `Porta ${de} → ${a}`,
        copiaEnv: (ruta: string) => `Cópia do .env: ${ruta}`,
      },
    },
    /** Aviso fuerte de la vista previa: la CA del perfil no tiene restricciones de nombre. */
    caSinRestricciones:
      'Esta CA pode assinar qualquer site; importe-a somente se for sua, compare a impressão digital.',
    motivos: {
      procesos_quitados: 'Os seus processos (comandos de outro computador) não foram importados.',
      subdominios_quitados:
        'Os subdomínios não viajam num perfil: ative-os de novo no cartão (será pedida a confirmação do arquivo hosts).',
      bajo_demanda_quitado:
        'O início sob demanda não viaja num perfil: configure-o de novo no cartão.',
      tareas_quitadas:
        'As suas tarefas agendadas (comandos de outro computador) não foram importadas. Crie-as de novo ou adote-as a partir do wolfcore.yml.',
      tunel_con_nombre: 'O seu túnel com nome não viaja: volta ao túnel rápido.',
      php_ini: 'Alguns ajustes do php.ini não foram importados.',
      xdebug: 'O seu ajuste do Xdebug não era válido e foi removido.',
      nginx_desactivado:
        'As suas regras do Nginx ficam salvas mas sem aplicar: revise-as no editor.',
      carpeta_no_existe: 'A sua pasta não existe neste computador: procure-a.',
      correo_sin_proveedor: 'O seu provedor SMTP não foi importado: usa o capturador de e-mail.',
      sitio_invalido: 'O site não é válido.',
      dominio_invalido: 'O seu domínio não é válido (deve terminar em .test).',
      ruta_protegida: 'A sua pasta é do sistema ou do WolfCore Dev: não é importada.',
      dominio_en_uso: 'Outro site deste computador já usa esse domínio.',
      sitio_repetido: 'O site está repetido no perfil.',
      no_disponible: 'Essa versão já não está no catálogo.',
      version_sustituida:
        'Essa versão não está mais no catálogo: foi instalada a mais recente da mesma versão menor (por exemplo, 8.3).',
      huella_debil: 'Essa versão não tem uma impressão forte: instale-a à mão em Versões.',
      tope_descargas:
        'Não foi baixada para não fazer downloads demais de uma vez: instale-a em Versões.',
      instancia_pendiente: 'A sua instância ficou pendente.',
      motor_no_soportado: 'Esse motor não é importado de um perfil.',
      version_pendiente: 'A versão do motor ficou pendente.',
      danada: 'Os seus arquivos no perfil estão danificados.',
      bases_omitidas: 'Importado sem os bancos.',
      instancia_apagada: 'Não foi possível ligar a sua instância.',
      sin_copia_previa: 'Não foi possível tirar o instantâneo prévio: o banco não foi substituído.',
      sin_base: 'O seu .env não aponta para um banco local.',
      base_no_resuelta: 'Não se soube de qual instância é o seu banco.',
      error_inesperado: 'Algo falhou.',
    },
    avisos: {
      ca_reemplazada:
        'A CA anterior deste computador continua no repositório de confiança do sistema e já não é usada. Você pode removê-la daqui.',
      instancia_no_incluida: p11cPt.ui.respaldo.instanciaNoIncluida,
      base_no_incluida: 'O banco {base} ({instancia}) não foi incluído.',
      sin_ca: 'Não há uma CA neste computador: o perfil vai sem ela.',
      ca_no_importada: 'A CA do perfil não foi importada: usa-se a deste computador ou uma nova.',
      certificados: 'Não foi possível preparar os certificados: {detalle}',
      aplicar:
        'Os sites importados não ficaram aplicados por completo (Nginx: {nginx}; hosts: {hosts}).',
    },
    quitado: {
      ia: 'Provedor de IA {id}: usa uma URL própria.',
      smtp: 'Provedor SMTP {id}: o host não é de um provedor conhecido ou falta o usuário.',
      puerto: 'Porta de {id}: fora do intervalo, volta à padrão.',
      carpeta_vigilada: 'A pasta vigiada é de outro computador.',
    },
  },

  inspectorHttp: {
    intro:
      'Receba webhooks e requisições de teste em um endereço deste computador e veja-os na hora. Tudo fica na memória: nada é gravado em disco, a menos que você exporte.',
    control: 'Controle do inspetor',
    escuchando: 'Escutando somente neste computador (127.0.0.1)',
    detenido: 'Parado',
    puerto: 'Porta',
    puertoAuto: 'Automática',
    iniciar: 'Iniciar',
    detener: 'Parar',
    urlCubo: 'Envie para',
    copiarUrl: 'Copiar endereço',
    tunelActivo: 'Exposto na internet:',
    tunel: 'Expor com um túnel',
    respuestaBoton: (codigo: number) => `Resposta: ${codigo}`,
    exportar: 'Exportar',
    exportarJson: 'JSON',
    exportarHar: 'HAR (ferramentas do navegador)',
    exportado: 'Arquivo salvo. Os cabeçalhos sensíveis vão ocultos.',
    limpiar: 'Limpar',
    recuento: (n: number, tam: string) => `${n} ${n === 1 ? 'requisição' : 'requisições'} · ${tam}`,
    tope: 'São guardadas no máximo 200 requisições ou 20 MB (as mais antigas saem primeiro) e 1 MB de corpo por requisição. Ele para ao fechar a ferramenta ou o app.',
    vacioTitulo: 'Nada chegou ainda',
    vacioTextoActivo: 'Envie uma requisição para o endereço acima: ela aparecerá aqui na hora.',
    vacioTextoApagado: 'Clique em «Iniciar» para receber requisições em um endereço local.',
    ejemplo: 'Teste em um terminal',
    lista: 'Requisições recebidas',
    detalle: 'Detalhe da requisição',
    seleccione: 'Escolha uma requisição para ver o detalhe.',
    desde: (ip: string, hora: string) => `de ${ip} · ${hora}`,
    copiarCurl: 'Copiar como cURL',
    curlCopiado: 'cURL copiado; os valores sensíveis vão como <secreto>.',
    curlConSecretos: 'cURL copiado com os valores sensíveis que você mostrou.',
    pestanas: {
      cuerpo: 'Corpo',
      cabeceras: 'Cabeçalhos',
      consulta: 'Consulta',
      firma: 'Assinatura',
      reenviar: 'Reenviar',
    },
    sinCuerpo: 'A requisição não tem corpo.',
    sinConsulta: 'A requisição não tem parâmetros de consulta.',
    verComo: 'Ver como',
    vistas: { json: 'JSON', form: 'Formulário', texto: 'Texto', hex: 'Hex' },
    tamanoCuerpo: (tam: string, tipo: string) => `${tam} · ${tipo}`,
    truncado: (tam: string) => `Corpo truncado: foi guardado o primeiro MB de ${tam}.`,
    hexRecortado: (tam: string) => `Mostrando os primeiros ${tam}.`,
    oculta: 'Oculto por ser sensível',
    mostrar: 'Mostrar',
    ocultar: 'Ocultar',
    firma: {
      esquema: 'Provedor da assinatura',
      github: 'GitHub',
      stripe: 'Stripe',
      generica: 'HMAC-SHA256',
      cabecera: 'Cabeçalho com a assinatura',
      secreto: 'Segredo do webhook',
      verificar: 'Verificar',
      ayuda:
        'O GitHub assina em X-Hub-Signature-256 e o Stripe em Stripe-Signature. O segredo só é usado nesta verificação: não é salvo nem registrado.',
      ok: 'Assinatura válida: o corpo não foi alterado e foi enviado por quem conhece o segredo.',
      noCoincide: 'A assinatura não confere com esse segredo.',
      sinCabecera: (c: string) => `A requisição não tem o cabeçalho ${c}.`,
      truncado: 'Não é possível verificar: o corpo está truncado.',
      formato: 'O cabeçalho da assinatura não tem o formato esperado.',
      antigua: (s: number) =>
        `O carimbo de tempo assinado tem ${s} s: o Stripe rejeita os com mais de 300 s.`,
    },
    reenviarAyuda:
      'É enviada com o mesmo método, cabeçalhos e corpo para a URL que você digitar (somente http e https; 10 s no máximo).',
    incluirSensibles: (n: number) => `Incluir os cabeçalhos sensíveis (${n})`,
    incluirSensiblesAviso:
      'Authorization, Cookie e as assinaturas viajarão como estão para a URL de destino: faça isso só se ela for sua.',
    cabeceraNoValida: (n: string) =>
      `Cabeçalho inválido: ${n}. O valor só aceita caracteres latinos (sem «€», «✓» nem emojis).`,
    noReenviable: 'Esta requisição não pode ser reenviada: o corpo está truncado ou é binário.',
    urlDestino: 'URL de destino',
    urlDestinoEj: 'Ex.: http://localhost:8000/webhook',
    reenviar: 'Reenviar',
    respuestaTitulo: 'Resposta para o remetente',
    respuestaAyuda: 'O que recebe quem envia a requisição: código, cabeçalhos e corpo (até 64 KB).',
    codigo: 'Código de status',
    cabeceras: 'Cabeçalhos',
    cuerpo: 'Corpo',
    guardarRespuesta: 'Salvar resposta',
    respuestaGuardada: 'Resposta salva.',
    tuneles: {
      titulo: 'Inspetor de webhooks',
      inactivo:
        'O inspetor não está escutando. Inicie-o em Ferramentas › Cliente HTTP › Inspetor e clique de novo em «Expor com um túnel».',
      texto: (p: number) =>
        `Escuta na porta ${p} deste computador. Um túnel lhe dá um endereço público para receber webhooks reais do GitHub, do Stripe ou de outros serviços.`,
      puerto: 'Porta local',
      publica: 'Endereço público',
      proveedor: 'Provedor',
      abrir: 'Abrir túnel',
      abriendo: 'Abrindo…',
      cerrar: 'Fechar túnel',
      volver: 'Voltar ao inspetor',
      detener: 'Parar inspetor',
      nota: 'O túnel fecha ao parar o inspetor ou ao fechar o app.',
      confirmarTitulo: 'Expor o inspetor na internet?',
      confirmarTexto: (p: number) =>
        `Qualquer pessoa com o endereço poderá enviar requisições para a porta ${p} deste computador e receberá a resposta configurada. Nada mais do computador fica exposto.`,
    },
  },
  registroSql: {
    boton: 'Registro de consultas',
    titulo: (nombre: string) => `Registro de consultas · ${nombre}`,
    descripcion:
      'Anota todas as consultas que o servidor recebe para você ver ao vivo o que sua aplicação faz. É uma mudança em todo o servidor e só pode ser usada nos que o WolfCore Dev gerencia.',
    cargando: 'Lendo o estado do registro…',
    estadoTitulo: 'Estado do registro',
    estadoActivo: 'Registrando todas as consultas',
    estadoApagado: 'Registro desligado',
    apagaEn: (min: number) => `Desliga sozinho em ${min} min.`,
    fines: {
      usuario: 'Você o desligou.',
      plazo: 'Desligou sozinho ao terminar o tempo.',
      tope: 'Desligou sozinho ao chegar ao limite de tamanho.',
      arranque: 'Desligou sozinho: tinha ficado ligado de uma sessão anterior.',
      cierre: 'Foi desligado ao fechar o app.',
    },
    noGestionada:
      'Este servidor não é gerenciado pelo WolfCore Dev: ligar o registro mudaria a configuração de outro programa, por isso não é oferecido aqui.',
    avisoSensible:
      'O registro guarda cada consulta com seus valores (e-mails, senhas cifradas, dados pessoais) e cresce rápido: use-o só enquanto precisar. Ele desliga sozinho, tem limite de tamanho e fica na pasta de registros do WolfCore Dev.',
    avisoSinValores:
      'Este servidor tem bases com dados reais: as consultas aparecem sem os valores. O registro desliga sozinho e tem limite de tamanho.',
    minutos: 'Desligar após (min)',
    activar: 'Ligar registro',
    desactivar: 'Desligar registro',
    borrar: 'Apagar registro',
    tamano: (actual: string, tope: string) => `Arquivo: ${actual} de no máximo ${tope}`,
    confirmarTitulo: 'Mudar o registro de todo o servidor?',
    confirmarBorrarTitulo: 'Apagar o arquivo do registro?',
    confirmarActivar: (nombre: string, min: number) =>
      `${nombre} anotará todas as consultas de todas as bases durante ${min} min; depois desligará sozinho.`,
    confirmarDesactivar: (nombre: string) => `${nombre} deixará de anotar as consultas.`,
    confirmarBorrar: 'O arquivo com as consultas registradas será apagado. Não dá para desfazer.',
    confirmarBorrarPg:
      'No PostgreSQL as consultas vão para o registro do próprio serviço: ele será esvaziado inteiro, inclusive as mensagens de inicialização. Não dá para desfazer.',
    confirmarBoton: 'Sim, mudar',
    activado: 'Registro ligado.',
    desactivado: 'Registro desligado.',
    borrado: 'Arquivo do registro apagado.',
    filtroTexto: 'Filtrar por texto',
    filtroBase: 'Base',
    filtroTipo: 'Tipo de instrução',
    umbral: 'Lenta a partir de (ms)',
    pausar: 'Pausar',
    seguir: 'Continuar',
    limpiarVista: 'Limpar visão',
    sinDuracion:
      'O MySQL e o MariaDB não anotam a duração neste registro: para as lentas, use Consultas lentas.',
    sinCoincidencias: 'Nenhuma consulta corresponde ao filtro',
    vacioTitulo: 'Ainda não há consultas',
    vacioActivo: 'Use sua aplicação: as consultas aparecerão aqui em alguns segundos.',
    vacioApagado: 'Ligue o registro para ver as consultas ao vivo.',
    columnas: { hora: 'Hora', base: 'Base', tipo: 'Tipo', duracion: 'Duração', sql: 'SQL' },
    tipos: {
      select: 'Leitura',
      insert: 'Inserção',
      update: 'Atualização',
      delete: 'Exclusão',
      ddl: 'Estrutura',
      transaccion: 'Transação',
      otra: 'Outra',
    },
    lenta: 'Lenta',
    sqlOculto: 'SQL oculto (não pode ser mostrado sem valores)',
  },
  consultasLentas: {
    boton: 'Consultas lentas',
    titulo: (motor: string) => `Consultas lentas de ${motor}`,
    descripcion:
      'As consultas que demoram mais do que o tempo escolhido, da mais lenta à mais rápida.',
    cargando: 'Carregando consultas lentas…',
    estadoTitulo: 'Estado do registro',
    estadoActivo: (s: string) => `Registro ativo: as consultas com mais de ${s} s são anotadas.`,
    estadoApagado: 'O registro está desligado.',
    noGestionada:
      'O WolfCore Dev não gerencia este servidor (por exemplo, o de outro programa): aqui só é possível ver, não alterar.',
    umbral: 'Anotar consultas com mais de (segundos)',
    activar: 'Ativar o registro',
    aplicarUmbral: 'Alterar o tempo',
    desactivar: 'Desativar o registro',
    actualizar: 'Ler o registro novamente',
    confirmarTitulo: 'Alterar o registro de consultas lentas',
    confirmarActivar: (motor: string, s: string) =>
      `O registro será ativado em todo o servidor ${motor} (consultas com mais de ${s} s) e ficará salvo na configuração dele. Afeta todos os seus bancos.`,
    confirmarDesactivar: (motor: string) =>
      `O registro será desativado em todo o servidor ${motor} e ficará salvo na configuração dele. O que já foi anotado é mantido.`,
    confirmarBoton: 'Confirmar a alteração',
    cancelar: 'Cancelar',
    activado: 'Registro de consultas lentas ativado',
    desactivado: 'Registro de consultas lentas desativado',
    privacidad:
      'O SQL é mostrado com os valores trocados por «?», pois pode conter dados reais de clientes. Nada disso sai deste computador nem é gravado nos registros do aplicativo.',
    columnas: {
      duracion: 'Duração',
      filas: 'Linhas examinadas',
      base: 'Banco',
      fecha: 'Data',
      sql: 'Consulta',
      acciones: 'Ações',
    },
    sinBase: 'Sem atribuição',
    verLiteral: 'Ver literal',
    ocultarLiteral: 'Ocultar literal',
    literalAviso: 'SQL original, com os valores',
    sqlOculto: 'SQL oculto',
    sqlOcultoAyuda:
      'Esta consulta não pode ser mostrada sem risco de expor dados: este servidor tem bancos com dados reais ou a consulta não pode ser atribuída com segurança a um banco.',
    copiar: 'Copiar',
    copiado: 'Consulta copiada',
    truncado: (n: number) =>
      `São mostradas, no máximo, as ${n} mais lentas do final do registro (os últimos 5 MB).`,
    vacioTitulo: 'Ainda não há consultas lentas anotadas',
    vacioTextoApagado:
      'Ative o registro e use seus sites: as consultas que demorarem mais do que o tempo escolhido aparecerão aqui.',
    vacioTextoActivo:
      'Até agora nenhuma consulta passou do tempo escolhido. Use seus sites e leia o registro novamente.',
  },
  esquemaBd: {
    boton: 'Ver esquema',
    titulo: (base: string) => `Esquema de ${base}`,
    descripcion:
      'Somente leitura: tabelas, colunas, chaves e relações. Nenhum dado das suas tabelas é lido.',
    cargando: 'Lendo o esquema…',
    error: 'Não foi possível ler o esquema do banco.',
    reintentar: 'Tentar novamente',
    buscar: 'Buscar uma tabela',
    tablas: (n: number) => plural(n, 'tabela', 'tabelas'),
    vista: 'view',
    truncado: (n: number) => `A lista foi reduzida a ${n} tabelas: o banco tem mais.`,
    sinResultados: 'Nenhuma tabela corresponde à busca.',
    elegir: 'Escolha uma tabela da lista para ver suas colunas, chaves e relações.',
    columnas: 'Colunas',
    indices: 'Índices',
    sinIndices: 'Esta tabela não tem índices.',
    relaciones: 'Relações',
    sinRelaciones: 'Esta tabela não tem relações com outras.',
    salientes: 'Faz referência a',
    entrantes: 'É referenciada por',
    alBorrar: 'Ao excluir:',
    alActualizar: 'Ao atualizar:',
    irA: (tabla: string) => `Ir para a tabela ${tabla}`,
    col: { nombre: 'Coluna', tipo: 'Tipo', nulo: 'Aceita nulo', defecto: 'Padrão', clave: 'Chave' },
    si: 'Sim',
    no: 'Não',
    pk: 'PK',
    unico: 'único',
    vacioTitulo: 'Este banco não tem tabelas',
    vacioTexto:
      'Quando você criar tabelas (por exemplo, com as migrações do seu projeto), elas aparecerão aqui.',
    volverAlDiagrama: 'Voltar ao diagrama',
  },
  diagramaBd: {
    boton: 'Ver diagrama',
    titulo: (base: string) => `Diagrama de ${base}`,
    descripcion:
      'Somente leitura: tabelas, chaves e relações desenhadas, com zoom e arrastar. Nenhum dado das suas tabelas é lido.',
    ayuda:
      'Arraste o fundo para se mover e use a roda do mouse para aproximar ou afastar. Clique em uma tabela para destacar suas relações.',
    calculando: 'Calculando o diagrama…',
    error: 'Não foi possível desenhar o diagrama do banco.',
    recortado: (mostradas: number, total: number) =>
      `Mostrando ${mostradas} de ${total} tabelas: as mais próximas da escolhida. Escolha outra tabela para vê-la com suas relações.`,
    fueraDeVista: (n: number) => `Relações com tabelas fora da vista: ${n}`,
    enfocar: 'Tabela de foco',
    buscar: 'Buscar uma tabela…',
    acercar: 'Aproximar',
    alejar: 'Afastar',
    ajustar: 'Ajustar à janela',
    lienzo: 'Diagrama das tabelas do banco e suas relações',
    tabla: (nombre: string, columnas: number) => `Tabela ${nombre} (${columnas} colunas)`,
    otrasColumnas: (n: number) => `Outras colunas: ${n}`,
    fk: 'FK',
    leyenda:
      'PK: chave primária. FK: chave estrangeira. Cada linha liga um campo ao campo para o qual aponta; 1:N significa que uma linha da tabela de destino pode ter várias linhas relacionadas, e 1:1 que só pode ter uma.',
    esquema: 'Esquema',
    todosEsquemas: 'Todos os esquemas',
    exportarSvg: 'Exportar SVG',
    exportarPng: 'Exportar PNG',
    exportado: 'Diagrama salvo.',
    errorExportar: 'Não foi possível exportar o diagrama.',
    topeAlcanzado: (n: number) =>
      `O limite de ${n} tabelas lidas foi atingido: o banco tem mais e elas não aparecem no diagrama.`,
  },
  tarjetaProyecto: {
    detalles: 'Detalhes',
    compartir: 'Compartilhar',
  },
  clienteHttpUi: {
    regionIdioma: 'Idioma por país (Accept-Language)',
    regionPlaceholder: 'Escolher um país…',
    respuesta: 'Resposta',
  },
  guiaVideo: {
    noDisponible: 'Este vídeo não está disponível nesta versão.',
  },
  avisoPlegable: {
    verDetalles: 'Ver detalhes',
    ocultarDetalles: 'Ocultar detalhes',
    tunelesRapidos: 'Como funcionam os túneis rápidos',
    seguridadBuzones: 'Notas sobre captadores e segurança',
    sinProveedores: 'Ainda não há provedores SMTP remotos',
  },
  actualizaciones: {
    titulo: 'Atualizações',
    dialogoTitulo: 'Há uma nova versão do WolfCore Dev',
    versiones: (actual: string, nueva: string) =>
      `Versão instalada: ${actual}. Versão nova: ${nueva}.`,
    notas: 'Novidades',
    smartscreen:
      'O Windows pode mostrar um aviso do SmartScreen porque o WolfCore Dev ainda não está assinado com um certificado de código. O download é verificado com uma impressão digital (sha512) antes de ser instalado.',
    respaldoSinBases:
      'Antes de instalar, é guardado um backup das suas configurações. Ele não inclui os bancos de dados nem as senhas: faça o seu próprio backup dos bancos se precisar. Nada é instalado sem a sua confirmação.',
    masTarde: 'Mais tarde',
    omitir: 'Ignorar esta versão',
    actualizarAhora: 'Atualizar agora',
    instalar: 'Instalar e reiniciar',
    descargando: (porcentaje: number) => `Baixando… ${porcentaje}%`,
    lista:
      'A atualização foi baixada e verificada. Ao instalar, o WolfCore Dev fecha, instala-se sem assistente (o Windows pode pedir permissão de administrador) e abre novamente sozinho.',
    ajustes: {
      sinClave:
        'As atualizações estão desativadas: esta versão não traz uma chave de publicação configurada e, por isso, não pode verificar se uma versão nova é autêntica. Você pode ver as versões publicadas no GitHub e instalá-las manualmente.',
      abrirPagina: 'Abrir a página de versões',
      reportar: 'Reportar um problema ou pedir uma função',
      descripcion:
        'O WolfCore Dev procura novas versões apenas entre as publicadas oficialmente no GitHub e nunca instala uma sem a sua confirmação.',
      buscarAlAbrir: 'Procurar atualizações ao abrir',
      buscarAhora: 'Procurar agora',
      alDia: 'O WolfCore Dev está atualizado.',
      ultima: (fecha: string) => `Última verificação: ${fecha}`,
      nunca: 'Ainda não foi verificado.',
      omitida: (version: string) => `Versão ignorada: ${version}`,
      volverAvisar: 'Avisar novamente',
    },
  },
  ayuda: {
    descripcion:
      'O manual do WolfCore Dev, com busca. Pressione F1 em qualquer tela para abrir o capítulo correspondente.',
    buscar: 'Busque no manual… (p. ex. «mudar a porta», «criar um banco»)',
    capitulos: 'Capítulos',
    resultados: (n: number) => (n === 1 ? '1 resultado' : `${n} resultados`),
    sinResultados: (q: string) =>
      `Não encontramos «${q}» no manual. Tente outras palavras ou pergunte ao Zen-Pas.`,
    preguntarLobo: 'Perguntar ao Zen-Pas',
    soloEspanol: 'Por enquanto, o manual só está disponível em espanhol.',
    exportar: {
      boton: 'Exportar',
      capituloPdf: 'Este capítulo em PDF',
      capituloWord: 'Este capítulo em Word (.docx)',
      completoPdf: 'Manual completo em PDF',
      completoWord: 'Manual completo em Word (.docx)',
      preparando: 'Preparando o documento…',
      hecho: 'Documento salvo',
    },
    masEnManual: 'Mais no manual →',
    capituloNoExiste: 'Esse capítulo não existe. Escolha um da lista.',
    grupoManual: 'Manual',
  },
  selectorModelo: {
    vision: 'visão',
    grupoCombos: 'Combos (vários provedores com reserva)',
    comboEtiqueta: 'Combo',
    etiqueta: 'Modelo',
    automatico: 'Automático (primeiro modelo local disponível)',
    grupoLocal: 'Neste computador',
    grupoNube: 'Nuvem (a pergunta sai do computador)',
    nubeEtiqueta: 'Nuvem',
    local: 'local',
    nube: 'nuvem',
    usando: 'Usando: {modelo} ({donde})',
    ollamaApagado: 'O Ollama não está ligado.',
    encender: 'Ligar? (IA › Local)',
    sinModelos: 'Não há modelos locais instalados.',
    instalar: 'Instalar um? (IA › Local)',
    buscar: 'Procurar de novo',
  },
  acercaDe: {
    queEs:
      'O WolfCore Dev gerencia seu ambiente de desenvolvimento local no Windows: serviços, sites .test com HTTPS, bancos de dados, túneis, ferramentas e IA, tudo em um só aplicativo.',
    licenciaPrograma: 'O WolfCore Dev é distribuído sob a licença MIT.',
    notasTitulo: (v: string) => `Novidades da versão ${v}`,
    sinNotas: 'Esta versão não tem notas.',
    anteriores: 'Versões anteriores',
    creditosTitulo: 'Créditos e licenças de terceiros',
    creditosTexto:
      'O WolfCore Dev se apoia em software livre. Esta lista é gerada a partir das dependências de produção que acompanham o aplicativo, com a licença de cada uma.',
    verLicencias: (n: number) => `Ver as ${n} dependências`,
    ocultarLicencias: 'Ocultar a lista',
    buscarLicencia: 'Buscar uma dependência…',
    sinCoincidencias: 'Nenhuma corresponde.',
    abrirManual: 'Abrir o manual',
    abrirRepositorio: 'Repositório e versões',
  },
  capacidadesModelo: {
    aria: 'Capacidades do modelo',
    detalle: 'Família, tamanho, quantização e contexto segundo o Ollama',
    segunOllama: 'Segundo o Ollama.',
    estimada: 'Estimado pelo nome do modelo: o Ollama não o confirma.',
    contexto: (n: string) => `${n} de contexto`,
    ayuda: (nombre: string, descripcion: string, origen: string) =>
      `${nombre}: ${descripcion}. ${origen}`,
    nombres: {
      vision: 'Visão',
      audio: 'Áudio',
      herramientas: 'Ferramentas',
      codigo: 'Código',
      razonamiento: 'Raciocínio',
      embeddings: 'Embeddings',
      contextoLargo: 'Contexto longo',
    },
    descripciones: {
      vision: 'entende imagens',
      audio: 'entende áudio',
      herramientas: 'pode chamar ferramentas (funções) da sua aplicação',
      codigo: 'pensado para programar e completar código',
      razonamiento: 'raciocina passo a passo antes de responder',
      embeddings: 'converte texto em vetores para pesquisas; não serve para conversar',
      contextoLargo: 'aceita textos longos de uma só vez',
    },
  },
  graficoUso: {
    titulo: (tokens: boolean) =>
      tokens ? 'Tokens por dia e fornecedor' : 'Custo estimado por dia e fornecedor',
    metrica: 'O que mostrar',
    tokens: 'Tokens',
    coste: 'Custo',
    unidadTokens: 'tokens',
    dias90: '90 dias',
    totalPeriodo: (tokens: string, coste: string) => `No período: ${tokens} · ${coste} estimados`,
    otros: 'Outros',
    sinUso: 'Sem pedidos neste dia',
    solicitudes: (n: number) => (n === 1 ? '1 pedido' : `${n} pedidos`),
    vacioTitulo: 'Sem uso neste período',
    cargando: 'A carregar o histórico de uso…',
  },
  panelDisco: {
    limpiezaCompleta: 'Mais opções de limpeza',
    buscando: 'Procurando o que pode ser limpo…',
    nada: 'Não há nada seguro para limpar agora.',
    recientes: 'Arquivos temporários com menos de 24 horas e o que está em uso não são tocados.',
    limpiarX: (x: string) => `Limpar ${x}`,
    todoEnUso:
      'Nada foi liberado: os arquivos estão em uso. Feche esses programas e tente de novo.',
    soloPapelera: 'Tudo foi para a Lixeira: o espaço volta ao esvaziá-la.',
    ahoraLibres: (x: string) => `Agora há ${x} livres.`,
    usados: (u: string, t: string) => `${u} usados de ${t}`,
  },
  chat: {
    pestana: 'Chat',
    lista: 'Conversas',
    nueva: 'Nova conversa',
    listaVacia: 'Ainda não há conversas. Escreva sua primeira mensagem.',
    sinTitulo: 'Conversa sem título',
    renombrar: 'Renomear',
    renombrarTitulo: 'Nome da conversa',
    borrar: 'Excluir',
    borrarTitulo: 'Excluir esta conversa?',
    borrarTexto: '“{titulo}” será excluída deste computador. Não é possível desfazer.',
    borrarTodo: 'Excluir tudo',
    borrarTodoTitulo: 'Excluir todo o histórico do Chat?',
    borrarTodoTexto:
      'Todas as conversas serão excluídas deste computador. Não é possível desfazer.',
    cancelar: 'Cancelar',
    cerrar: 'Fechar',
    exportar: 'Exportar para .md',
    exportado: 'Conversa exportada.',
    exportadoEl: 'Exportada do WolfCore Dev em',
    con: 'com',
    usted: 'Você',
    modelo: 'Modelo',
    sinAcceso:
      'Este chat não vê seu programa, seus projetos nem seus arquivos: apenas o que você digitar, colar ou anexar aqui. Ele pode criar arquivos e documentos, e preparar lembretes ou notas que você confirma.',
    vacioTitulo: 'Converse sobre o que quiser',
    vacioTexto:
      'Escolha um modelo acima e escreva sua mensagem. Você pode colar texto ou anexar um documento (PDF, Word, Excel, texto ou código) e, com um modelo com visão, uma imagem.',
    sug1: 'Explique um conceito com um exemplo simples',
    sug2: 'Ajude-me a redigir um e-mail formal',
    sug3: 'Revise e melhore este texto:',
    sug4: 'Dê-me ideias para um projeto pequeno',
    escribir: 'Escreva sua mensagem…',
    enviar: 'Enviar',
    detener: 'Parar',
    reintentar: 'Tentar de novo',
    copiar: 'Copiar',
    copiado: 'Copiado',
    copiarCodigo: 'Copiar o código',
    codigo: 'código',
    atajo: 'Enter envia · Shift+Enter quebra a linha',
    pensando: 'Pensando…',
    razonamiento: 'Raciocínio do modelo',
    incompleta: 'A resposta foi interrompida antes de terminar.',
    cortada: 'A resposta foi cortada pelo limite de tamanho do provedor.',
    respondioRespaldo: 'O reserva do combo respondeu.',
    enEsteEquipo: 'Neste computador',
    saleDelEquipo: 'Nuvem: o texto sai do computador',
    adjuntar: 'Anexar imagem',
    sinVision:
      'Este modelo não aceita imagens. Escolha um com visão (etiqueta «visão») para anexá-las.',
    imagenTipo: 'Somente imagens PNG, JPEG, WebP ou GIF são aceitas.',
    imagenTamano: 'A imagem tem mais de {mb} MB.',
    imagenMaximo: 'São aceitas até {n} imagens por mensagem.',
    imagenesMax: 'Até {n} imagens de {mb} (PNG, JPEG, WebP ou GIF).',
    imagenesEnviadas: 'Imagens enviadas: {n} (não são salvas no histórico).',
    quitarImagen: 'Remover imagem',
    secretosTitulo: 'Sua mensagem parece conter chaves ou segredos',
    secretosTexto:
      'O que sai do seu computador não pode ser recuperado. Você pode removê-lo da mensagem antes de enviar ou enviá-lo como está, ciente disso.',
    secretosNota:
      'Pode ser um falso positivo (por exemplo, um identificador longo). O histórico nunca guarda chaves: elas são ocultadas ao salvar.',
    secretoClave: 'Chave ou token',
    secretoRotulado: 'Senha ou valor secreto',
    secretoPrivada: 'Chave privada',
    secretoOpaca: 'Texto longo suspeito',
    secretoLargo: '{n} caracteres',
    quitarYEnviar: 'Remover e enviar',
    enviarAsi: 'Enviar assim',
    nubeTitulo: 'Esta mensagem sairá do seu computador',
    nubeTexto:
      'O que você escrever neste chat (e as imagens) será enviado pela internet para {proveedores}. O provedor pode guardá-lo e o uso pode ter custo conforme o seu plano. Se não quiser isso, escolha um modelo local.',
    nubeNota: 'Perguntamos uma só vez por provedor. Você pode revogar o aviso quando quiser.',
    nubeAceptar: 'Entendi, continuar',
    nubeRevocar: 'Revogar aviso da nuvem',
  },
  grabadora: {
    vista: {
      titulo: 'Gravação concluída',
      recuperada: 'Esta gravação sobrou de uma sessão anterior que foi fechada sem terminar.',
      topeDuracion: 'Parou ao atingir o limite de duração.',
      topeTamano: 'Parou ao atingir o limite de tamanho.',
      cortadaPorError: 'Foi interrompida por um erro; o que foi gravado até ali foi mantido.',
      reproductor: 'Reprodutor da gravação',
      sinVideo: 'Não foi possível carregar o vídeo.',
      duracion: 'Duração',
      tamano: 'Tamanho',
      formato: 'Formato',
      guardadaEn: 'Salva em',
      rutaCopiada: 'Caminho copiado.',
      errorAccion:
        'Não foi possível concluir. Se era salvar, escolha outro nome ou pasta e verifique o espaço livre.',
      confirmarDescartar: 'Descartar a gravação? Ela é apagada e não pode ser recuperada.',
      descartarSi: 'Sim, descartar',
      no: 'Não',
      guardar: 'Salvar como…',
      copiarRuta: 'Copiar o caminho',
      abrirCarpeta: 'Abrir a pasta',
      descartar: 'Descartar',
      cerrar: 'Fechar',
      formatoNota:
        'WebM abre em navegadores e no VLC. Converter para MP4 exige o ffmpeg, que ainda não está no catálogo do WolfCore Dev.',
    },
    titulo: 'Gravação de tela',
    empiezaEn: 'Começa em',
    enPausa: 'Em pausa',
    grabando: 'Gravando',
    guardando: 'Salvando…',
    preparando: 'Preparando…',
    pausar: 'Pausar',
    reanudar: 'Retomar',
    detener: 'Parar',
    cancelar: 'Cancelar',
    atajo: 'Atalho para parar',
    atajoOcupado: 'Outro programa usa o atalho: use Parar',
    cercaDuracion: 'Perto do limite de duração',
    cercaTamano: 'Perto do limite de tamanho',
    audioSistema: 'Áudio do sistema',
    microfono: 'Microfone',
    pantalla: 'Tela',
    ventana: 'Janela',
    area: 'Área',
  },
  iaUso: {
    titulo: 'Histórico de uso de IA',
    descripcion:
      'Cada pedido que o WolfCore Dev faz a um modelo: Zen-Pas, Chat, Telegram, testes e mensagens de commit.',
    privacidad:
      'Guarda-se apenas neste computador e nunca inclui o texto das suas perguntas nem das respostas, nem chaves. Nada sai daqui.',
    periodo: 'Período',
    dias7: '7 dias',
    dias30: '30 dias',
    origen: 'Origem',
    origenTodos: 'Todas as origens',
    origenZenpas: 'Zen-Pas',
    origenChat: 'Chat',
    origenTelegram: 'Telegram',
    origenCombo: 'Teste de combo',
    origenPrueba: 'Teste de fornecedor',
    origenCommit: 'Mensagem de commit',
    actualizar: 'Atualizar',
    exportar: 'Exportar CSV',
    borrar: 'Apagar histórico',
    solicitudes: 'Pedidos',
    conError: 'Com erro: {n}',
    tokens: 'Tokens',
    tokensEntrada: 'Entrada',
    tokensSalida: 'Saída',
    tokensEstimados: 'Estimados (≈ 4 caracteres por token) em {n} pedidos',
    coste: 'Custo',
    costeEstimado: 'estimado',
    sinPrecioN: 'Sem preço na tabela: {n} (não somam)',
    duracion: 'Duração média',
    vacio: 'Ainda não há pedidos neste período.',
    graficaTitulo: 'Tokens por dia',
    graficaAria: 'Gráfico de tokens de entrada e de saída por dia',
    graficaDia: '{dia}: {solicitudes} pedidos, {entrada} de entrada e {salida} de saída',
    tablaTitulo: 'Por fornecedor e modelo',
    colProveedor: 'Fornecedor',
    colModelo: 'Modelo',
    colSolicitudes: 'Pedidos',
    colErrores: 'Erros',
    colEntrada: 'Entrada',
    colSalida: 'Saída',
    colCoste: 'Custo estimado',
    local: 'local',
    sinPrecio: 'sem preço',
    notaPrecios:
      'O custo é uma estimativa com uma tabela de preços incluída na aplicação (data: {fecha}), em dólares por milhão de tokens. Os preços podem variar e a sua conta pode ter outras tarifas: não é uma fatura. Os modelos locais custam 0.',
    retencion: 'Guardam-se {dias} dias; o mais antigo apaga-se sozinho.',
    borrarTitulo: 'Apagar o histórico de uso de IA?',
    borrarTexto: 'Todos os pedidos guardados são apagados. Não se pode desfazer.',
    borrarConfirmar: 'Apagar histórico',
    borrado: 'Histórico apagado',
    exportado: 'Ficheiro CSV guardado',
    errorLeer: 'Não foi possível ler o histórico de uso de IA',
  },
  multimedia: {
    pestana: 'Voz',
    adjuntar: 'Anexar imagem',
    sinVision: 'Este modelo não aceita imagens: escolha um com visão (etiqueta «visão»).',
    imagenesSinVision:
      'O modelo escolhido não aceita imagens: escolha um com visão ou remova-as para perguntar.',
    imagenTipo: 'Esse arquivo não é uma imagem PNG, JPEG, WebP ou GIF.',
    imagenTamano: 'A imagem tem mais de {mb} MB.',
    imagenMaximo: 'São aceitas até {n} imagens por mensagem.',
    imagenPixeles: 'A imagem tem pixels demais (mais de {mp} megapixels).',
    quitarImagen: 'Remover imagem',
    imagenAdjunta: 'Imagem anexada',
    preguntaImagen: 'O que esta imagem mostra e o que significa no WolfCore Dev?',
    dictar: 'Ditar com o microfone',
    dictadoParar: 'Parar e transcrever',
    dictadoCancelar: 'Cancelar o ditado',
    grabando: 'Gravando',
    transcribiendo: 'Transcrevendo…',
    muyCorto: 'A gravação foi curta demais.',
    sinMicrofono:
      'Não foi possível usar o microfone. Verifique se está conectado e se o Windows permite que aplicativos da área de trabalho o usem.',
    configurarVoz: 'Configurar em IA › Voz',
    motivos: {
      desactivado: 'O ditado por voz está desativado em IA › Voz.',
      sinMotor:
        'Falta o programa de transcrição local: instale-o em Ferramentas › Voz para texto ou escolha um provedor em IA › Voz.',
      sinModeloLocal: 'Falta um modelo de transcrição: instale-o em Ferramentas › Voz para texto.',
      sinProveedor: 'Escolha em IA › Voz o provedor que transcreve.',
      proveedorSinAudio: 'O provedor escolhido não oferece transcrição de áudio.',
      sinModelo: 'Informe em IA › Voz o modelo de transcrição do provedor.',
      sinClave: 'O provedor escolhido não tem chave salva: adicione-a em IA › Nuvem.',
      nubeSinAceptar: 'Aceite em IA › Voz que o áudio sai do seu computador para esse provedor.',
      desconocido: 'Não foi possível verificar o ditado por voz.',
    },
    leer: 'Ler em voz alta',
    pausar: 'Pausar',
    seguir: 'Continuar',
    parar: 'Parar',
    bloqueCodigo: 'Bloco de código',
    /** Lo que se dice con la voz de un proveedor en lugar de una ruta o una clave. */
    marcadoresLectura: { ruta: 'um caminho', clave: 'uma chave' },
    ajustes: {
      titulo: 'Voz',
      intro: 'Dite suas perguntas ao Zen-Pas e ao Chat e ouça as respostas. O áudio nunca é salvo.',
      dictadoTitulo: 'Ditado por voz',
      dictadoIntro:
        'Como o que você diz ao microfone vira texto (e as notas de voz do bot do Telegram).',
      viaLocal: 'Neste computador',
      viaProveedor: 'Com um provedor',
      viaNinguna: 'Desativado',
      localExplica: 'O whisper.cpp transcreve no seu computador: o áudio não sai dele.',
      faltaMotor:
        'Falta o programa de transcrição (whisper.cpp). Ele é instalado, com sua impressão digital oficial, em Ferramentas › Voz para texto.',
      faltaModelo: 'Falta um modelo de transcrição. Instale um em Ferramentas › Voz para texto.',
      abrirVozATexto: 'Abrir Voz para texto',
      modeloLocal: 'Modelo',
      automatico: 'Automático (o melhor instalado)',
      proveedorExplica:
        'Um provedor de IA › Nuvem que transcreva áudio (OpenAI, Groq ou outro compatível). Se o endereço dele não for deste computador, o áudio sai dele.',
      sinProveedores:
        'Nenhum provedor transcreve áudio. Adicione um do tipo OpenAI ou compatível (por exemplo, Groq) em IA › Nuvem.',
      proveedor: 'Provedor',
      modelo: 'Modelo de transcrição',
      modeloEjemplo: 'ex.: whisper-1',
      nube: 'nuvem',
      enEsteEquipo: 'neste computador',
      avisoNube:
        'Com {proveedor}, o áudio que você ditar e as notas de voz do bot do Telegram saem do seu computador para esse serviço.',
      aceptoNube: 'Entendo que o áudio sai do meu computador',
      coste:
        'Se o provedor cobrar pela transcrição, cada ditado aparece em IA › Uso como «sem preço»: a tabela do app não tem preços por minuto de áudio.',
      idioma: 'Idioma do ditado',
      idiomaApp: 'Idioma do app ({idioma})',
      idiomaAuto: 'Detectar',
      listo: 'Pronto para ditar com {quien}.',
      guardar: 'Salvar',
      guardado: 'Configurações de voz salvas',
      sinGuardar: 'Há alterações não salvas.',
      lecturaTitulo: 'Leitura em voz alta',
      lecturaIntroNatural:
        'As respostas são lidas com vozes naturais ou do sistema, sem conexão. Blocos de código não são lidos.',
      lecturaIntro:
        'As respostas são lidas com as vozes do Windows, sem conexão. Blocos de código não são lidos.',
      lecturaAuto: 'Ler as respostas automaticamente (Zen-Pas e Chat)',
      voz: 'Voz',
      vocesNaturales: 'Vozes naturais',
      vocesSistema: 'Vozes do sistema',
      descargarNaturales: 'Baixar vozes naturais',
      naturalesAyuda:
        'As vozes naturais são geradas neste computador e soam bem melhor que as do sistema. Se nenhuma estiver instalada, usa-se a do sistema.',
      vozAutomatica: 'Automática (idioma do app)',
      probar: 'Testar a voz',
      muestra: 'Olá, eu sou o Zen-Pas. É assim que as respostas vão soar.',
      sinVoces:
        'O Windows não tem vozes para este idioma: será usada a padrão. Você pode adicionar vozes em Configurações › Hora e idioma › Fala.',
      sinSintesis: 'Este computador não oferece síntese de voz.',
      comoTranscribe: 'Como é transcrito',
      agregarProveedor: 'Adicionar provedor',
      guardarSinProveedor: 'Adicione um provedor para poder salvar.',
      guardarSinModelo: 'Digite o nome do modelo para poder salvar.',
      guardarSinAviso: 'Marque que entende que o áudio sai do seu computador para poder salvar.',
      agregarAyudaDictado:
        'OpenAI e Groq transcrevem com Whisper: em “Adicionar provedor” escolha OpenAI, ou “Compatível” com o modelo do Groq.',
      sinAudioEtiqueta: 'não transcreve áudio',
      sinAudioNota: 'Não transcrevem áudio: {nombres}.',
      nubeLecturaTitulo: 'Voz de um provedor (opcional)',
      modeloVoz: 'Modelo de voz',
      modeloVozEjemplo: 'ex.: gpt-4o-mini-tts',
      vozNube: 'Voz do provedor',
      vozNubeEjemplo: 'ex.: alloy',
      sinVozEtiqueta: 'sem vozes',
      sinVozNota: 'Não oferecem vozes: {nombres}.',
      avisoNubeLectura:
        'Com {proveedor}, o texto das respostas lidas em voz alta sai do seu computador para esse serviço: as do Zen-Pas e do Chat, mesmo quando um modelo local as escreve, incluindo o que tirarem dos documentos anexados. Caminhos e o que parecer uma chave não são enviados.',
      aceptoNubeLectura: 'Entendo que o texto sai do meu computador',
      costeLectura: 'Se o provedor cobrar pelas vozes, cada leitura fica registrada em IA › Uso.',
      guardarVozNube: 'Salvar a voz do provedor',
      quitarVozNube: 'Remover a voz do provedor',
      vozNubeGuardada: 'Voz do provedor salva',
      vozNubeQuitada: 'A voz do provedor foi removida: as respostas são lidas neste computador.',
      vocesNube: 'Voz de um provedor',
      listoLectura: 'Pronta para ler com {quien}.',
      motivosLectura: {
        sinConfigurar: 'Sem voz de provedor: as respostas são lidas neste computador.',
        sinProveedor: 'O provedor escolhido não existe mais.',
        proveedorSinVoz: 'O provedor escolhido não oferece vozes.',
        sinModelo: 'Informe o modelo de voz do provedor.',
        sinVoz: 'Informe a voz do provedor.',
        sinClave: 'O provedor escolhido não tem chave salva: adicione-a em IA › Nuvem.',
        nubeSinAceptar: 'Aceite que o texto sai do seu computador para esse provedor.',
      },
    },
  },
  panelDiagrama: {
    ayuda:
      'Arraste o fundo para se mover e use a roda do mouse para aproximar ou afastar. Clique em uma tabela (ou procure-a) para centralizá-la, destacar suas relações e ver os detalhes à direita.',
    cerrar: 'Fechar o painel',
    clavePrimaria: 'Chave primária',
    claveForanea: (destino: string) => `Chave estrangeira para ${destino}`,
    admiteNulo: 'aceita NULL',
    noNulo: 'NOT NULL',
    porDefecto: (valor: string) => `padrão ${valor}`,
    referenciaA: 'Referencia…',
    laReferencian: 'Referenciada por…',
    ninguna: 'Nenhuma.',
    verEnEsquema: 'Ver no Esquema',
  },
  maquinaPodman: {
    sinMaquinaTitulo: 'O Podman não tem uma máquina',
    sinMaquina:
      'No Windows, o Podman executa os contêineres dentro de uma máquina virtual leve (WSL 2). Este computador ainda não tem nenhuma; por isso o Podman não responde.',
    avisoCrear:
      'É baixada a imagem oficial da máquina do Podman (cerca de 1 GB) e ela é criada com o WSL 2. Se o WSL não estiver instalado, o Podman tentará instalá-lo e o Windows pode pedir permissão de administrador ou reiniciar.',
    crear: 'Criar e ligar a máquina do Podman',
    confirmarCrearTitulo: 'Criar a máquina do Podman?',
    confirmarCrear:
      'Será executado “podman machine init --now” com a configuração padrão do Podman. Pode levar vários minutos e pode ser cancelado.',
    apagadaTitulo: (nombre: string) => `A máquina do Podman “${nombre}” está desligada`,
    apagada: 'Enquanto estiver desligada, o Podman não pode listar nem executar contêineres.',
    encender: 'Ligar máquina',
    encendida: 'Máquina ligada',
    apagar: 'Desligar máquina',
    confirmarApagarTitulo: 'Desligar a máquina do Podman?',
    confirmarApagar: (nombre: string) =>
      `A máquina “${nombre}” será desligada e todos os contêineres que rodam nela serão parados.`,
    encendidaSinRespuesta:
      'A máquina está ligada, mas o Podman ainda não responde. Aguarde alguns segundos e clique em “Atualizar”.',
    desconocidoTitulo: 'Não foi possível ler o estado da máquina do Podman',
    desconocido:
      'O Podman não respondeu a “podman machine list”. Verifique a instalação e tente de novo.',
    reintentar: 'Tentar de novo',
    cancelar: 'Cancelar',
    paciencia: 'Na primeira vez baixa cerca de 1 GB: pode levar vários minutos.',
    operacion: {
      crear: 'Criando a máquina do Podman…',
      encender: 'Ligando a máquina do Podman…',
      apagar: 'Desligando a máquina do Podman…',
    },
    hecho: {
      crear: 'Máquina do Podman criada e ligada.',
      encender: 'Máquina do Podman ligada.',
      apagar: 'Máquina do Podman desligada.',
    },
    cpus: (n: number) => `${n} CPU`,
    memoria: (gb: number) => `${gb} GB de memória`,
    disco: (gb: number) => `${gb} GB de disco`,
  },
  versionesAntiguas: {
    compilacion: {
      ts: 'TS',
      nts: 'NTS',
      ayuda: {
        ts: 'Thread Safe: para carregar o PHP como módulo do Apache. O WolfCore Dev usa o PHP por FastCGI (php-cgi): se não souber qual escolher, instale a NTS. As duas ficam na mesma pasta: instalar uma substitui a outra.',
        nts: 'Non Thread Safe: a que o WolfCore Dev usa (FastCGI com php-cgi). As duas ficam na mesma pasta: instalar uma substitui a outra.',
      },
    },
    notas: {
      php74:
        'O PHP 7.4 deixou de receber correções de segurança em 28-11-2022. Precisa do Visual C++ 2015–2022 de 64 bits (VC15) instalado no Windows. Use-o só para manter um projeto antigo neste computador.',
    },
    mostrar: 'Mostrar versões antigas',
    aviso:
      'As versões sem suporte também são exibidas: elas não recebem mais correções de segurança. Use-as só para testar ou manter um projeto que precise delas, nunca em algo exposto.',
  },
  insigniaCalidad: {
    baja: 'Qualidade baixa',
    media: 'Qualidade média',
    alta: 'Qualidade alta',
  },
  vocesTts: {
    licencias: {
      'public-domain': 'Domínio público',
      'no-card': 'sem ficha publicada',
      'see-card': 'ver a ficha da voz',
      'all-rights-reserved': 'Todos os direitos reservados',
    },
    retirada: 'retirada do catálogo',
    noComercial: 'somente uso não comercial',
    niveles: {
      natural: 'Natural',
      alta: 'Alta',
      media: 'Média',
      basica: 'Básica',
    },
    generos: {
      f: 'Voz feminina',
      m: 'Voz masculina',
    },
    licencia: 'Licença: {licencia}',
    kokoroTitulo: 'Vozes Kokoro',
    masNatural: 'As mais naturais',
    kokoroNombre: 'Pacote de vozes Kokoro',
    kokoroDetalle: '{n} vozes em {idiomas}. Um único download para todas.',
    vocesIncluidas: 'Vozes incluídas',
    piperTitulo: 'Vozes Piper',
    piperAyuda:
      'Um download por voz. A etiqueta colorida indica a qualidade: verde alta, laranja média e vermelho baixa.',
    filtroIdioma: 'Idioma das vozes',
    todos: 'Todos os idiomas',
  },
  exploradorIa: {
    nube: {
      gratis: 'Grátis',
      creditos: 'Com créditos',
      pago: 'Pago',
      urlBase: 'Endereço',
      modelo: 'Modelo',
      crearClave: 'Criar a chave',
      cuenta: 'Substitua ID_DE_CUENTA no endereço pelo identificador da sua conta da Cloudflare.',
      verificado: (fecha: string) => `Endereço conferido na documentação oficial em ${fecha}.`,
      limites: {
        gemini:
          'Camada gratuita no AI Studio, sem cartão, com limites por minuto e por dia que variam conforme o modelo.',
        groq: 'Plano gratuito com limites por minuto e por dia para cada modelo; consulte os atuais no seu console.',
        openrouter:
          'Modelos gratuitos («openrouter/free» escolhe um para você): 20 requisições por minuto e 50 por dia (1000 por dia se comprar pelo menos 10 créditos).',
        mistral:
          'A API não tem mais uso gratuito: a chave só responde com créditos pré-pagos ou com um plano Pro ou Team.',
        cerebras:
          '5 USD de crédito de teste que expiram em 30 dias; antes é preciso adicionar uma forma de pagamento verificada.',
        huggingface:
          'Pago por uso: as contas gratuitas compram créditos; as PRO e de equipe incluem 2 USD por mês.',
        cloudflare:
          '10 000 neurônios grátis por dia (reiniciam às 00:00 UTC); alguns modelos exigem uma forma de pagamento.',
        nvidia:
          'Acesso gratuito para testes e protótipos com o Programa de Desenvolvedores da NVIDIA; consulte os limites atuais em build.nvidia.com.',
      },
    },
    explorador: {
      equipo: 'Seu computador',
      libre: 'Livre para modelos',
      discoModelos: 'Disco dos modelos',
      discoLibre: '{libre} livres',
      queSignifica: 'O que significa cada etiqueta',
      significados: {
        conversar:
          'Modelos com os quais se pode conversar: perguntar, redigir, resumir ou traduzir.',
        codigo: 'Treinados para programar: escrevem, explicam e corrigem código.',
        vision:
          'Além de texto, entendem imagens: fotos, capturas de tela ou documentos digitalizados.',
        herramientas:
          'Podem chamar funções ou programas (buscar, ler arquivos…); os agentes precisam disso.',
        razonamiento:
          'Pensam passo a passo antes de responder: demoram mais, mas acertam mais em problemas difíceis.',
        embeddings:
          'Não conversam: transformam texto em números para buscar por significado (busca semântica, RAG).',
      },
      recomendados: 'Recomendado para o seu computador',
      recomendadosAyuda:
        'Cabem com folga na memória do seu computador: vão rodar fluidos. Uma etiqueta de cada tipo.',
      campoOllama: 'Nome do modelo',
      placeholderOllama: 'Digite um nome, por exemplo llama3.2:3b',
      campoLmStudio: 'Pesquisar no Hugging Face',
      placeholderLmStudio: 'Por exemplo qwen3 ou gemma',
      autores: 'Autores (separados por vírgulas)',
      ordenar: 'Ordenar por',
      orden: {
        popularidad: 'Popularidade',
        tamano: 'Tamanho',
      },
      filtrar: 'Filtrar modelos',
      filtros: {
        conversar: 'Para conversar',
        codigo: 'Código',
        vision: 'Visão',
        herramientas: 'Ferramentas',
        razonamiento: 'Raciocínio',
        embeddings: 'Embeddings',
        cabe: 'Cabe no meu computador',
      },
      veredicto: {
        fluido: 'Roda fluido',
        lento: 'Roda, mas lento',
        no: 'Não recomendado',
        desconocido: 'Sem dados',
      },
      descripcionOriginal: 'Descrição original (inglês)',
      tamanos: (n: number) => (n === 1 ? '1 tamanho' : `${n} tamanhos`),
      sinTamano: 'Tamanho desconhecido',
      aprox: '≈',
      cuantizacion: 'Quantização',
      descargar: 'Baixar',
      confirmarGrande: (tam: string) => `Pesa ${tam}: baixar?`,
      confirmarDisco: (tam: string, libre: string) =>
        `Pesa ${tam} e sobrariam apenas ${libre} livres: baixar?`,
      mostrando: (n: number, total: number) => `Mostrando ${n} de ${total}`,
      sinResultadosTitulo: 'Nenhum resultado encontrado',
      sinResultados: 'Nenhum modelo corresponde aos filtros.',
      mostrarMas: 'Mostrar mais',
      cargando: 'Preparando o catálogo…',
      errorBusqueda:
        'Não foi possível pesquisar no Hugging Face. Verifique a conexão e tente de novo.',
      reintentar: 'Tentar de novo',
      catalogoIncluido: (fecha: string, dias: number) =>
        `Catálogo incluído no aplicativo, consultado em ${fecha} (há ${dias} d).`,
      catalogoActualizado: (fecha: string, dias: number) =>
        `Catálogo atualizado em ${fecha} (há ${dias} d).`,
      actualizarCatalogo: 'Atualizar catálogo',
      catalogoListo: 'Catálogo atualizado.',
      catalogoFallo: 'Não foi possível atualizar o catálogo.',
      archivoDescartado: 'O catálogo salvo não era válido e foi descartado.',
    },
  },
  sugerenciasIa: {
    titulo: 'Sugestões',
    capacidades: 'Capacidades',
    categorias: {
      general: 'Para conversar',
      codigo: 'Para programar',
      vision: 'Entende imagens',
      razonamiento: 'Raciocina passo a passo',
      embeddings: 'Embeddings: buscas e RAG (não conversa)',
    },
    datos: (tam: string, ram: string) => `Download ≈ ${tam} · RAM recomendada ≈ ${ram}`,
    instalado: 'Instalado',
    descargando: 'Baixando…',
    elegir: 'Escolher',
    elegirDe: (n: string) => `Escolher ${n} para baixá-lo`,
    fueraDeLista:
      'Este modelo não está nas sugestões: as capacidades dele serão conhecidas ao baixá-lo.',
  },
  lmStudio: {
    titulo: 'LM Studio',
    encendido: 'Detectado',
    apagado: 'Não detectado',
    local: 'Neste computador',
    comprobar: 'Verificar de novo',
    descripcionEncendido:
      'O servidor local do LM Studio responde em 127.0.0.1:1234. Os modelos dele já podem ser usados no Chat e no Zen-Pas; para usá-los nos combos, adicione-o como provedor local.',
    descripcionApagado: 'O servidor local do LM Studio não responde em 127.0.0.1:1234.',
    sinModelos: 'O LM Studio não tem modelos disponíveis: baixe-os ou carregue-os no LM Studio.',
    modelos: (n: number) => (n === 1 ? '1 modelo do LM Studio' : `${n} modelos do LM Studio`),
    embedding: 'Embeddings',
    usarEnCombos: 'Usar em combos',
    anadido: 'O LM Studio foi adicionado como provedor local: já pode escolhê-lo em Combos.',
    yaEstaba: 'O LM Studio já está entre os seus provedores.',
    irACombos: 'Ir para Combos',
    soloLectura:
      'Os modelos são baixados daqui com a CLI do LM Studio (lms); para carregá-los ou apagá-los, use o LM Studio.',
  },
  reglasIa: {
    explicacion:
      'O WolfCore adiciona ao seu projeto um bloco de instruções para assistentes de IA como Claude ou Cursor; o seu próprio texto não é alterado.',
    estado: 'Estado',
    estados: {
      sin: 'Sem regras',
      alDia: 'Regras em dia',
      nueva: 'Há uma versão nova',
      rotas: 'Marcas quebradas',
    },
    anadir: 'Adicionar regras do WolfCore',
    actualizar: 'Atualizar regras',
    quitar: 'Remover regras do WolfCore',
    abrirEditor: 'Abrir o arquivo no editor',
    cerrarEditor: 'Fechar o editor',
    ayudaAlDia: 'As regras deste arquivo já são as desta versão do WolfCore Dev.',
    ayudaRotas:
      'As marcas do bloco do WolfCore Dev estão incompletas ou repetidas: corrija-as no editor antes de adicionar ou remover regras.',
  },
  terminalRemota: terminalRemotaPt.ui,
  agenda: agendaPt.ui.agenda,
  reloj: agendaPt.ui.reloj,
  editorPdf: editoresPt.pdf,
  editorCodigoExt: editoresPt.codigo,
  instalaciones: instalacionesPt.ui,
  exportarProyecto: exportarProyectoPt.ui,
  piezasTerminal: {
    ui: piezasTerminalPt.ui,
    piezas: piezasTerminalPt.piezas,
    integraciones: piezasTerminalPt.integraciones,
  },
  adjuntos: {
    adjuntar: 'Anexar imagens ou documentos',
    adjuntarDocumentos: 'Anexar documentos (este modelo não aceita imagens)',
    leyendo: 'Lendo o documento…',
    quitar: 'Remover',
    paginasUsadas: 'Foram usadas as primeiras {n} de {total} páginas',
    caracteresUsados: 'Foram usados os primeiros {n} caracteres',
    maximo: 'Você pode anexar até {n} documentos por mensagem.',
    tipoNoAdmitido: '«{nombre}» não pode ser anexado: use PDF, DOCX, XLSX, texto ou código.',
    grande: '«{nombre}» é grande demais: até {tamano}.',
    ayuda: 'Documentos: PDF, DOCX, XLSX, texto ou código (até {n}), lidos neste computador.',
    soltar: 'Solte aqui suas imagens ou documentos',
    enviados: 'Documentos anexados',
    nubeTitulo: 'Enviar documentos para a nuvem',
    nubeUno: 'O conteúdo de «{nombre}» será enviado para {proveedor}.',
    nubeVarios: 'O conteúdo destes documentos será enviado para {proveedor}:',
    nubeNota:
      'O texto foi extraído neste computador. O provedor o receberá e o tratará segundo as próprias condições.',
    recordar: 'Lembrar minha decisão nesta conversa',
    enviar: 'Enviar',
    cancelar: 'Cancelar',
    preguntaDocumento: 'Resuma este documento.',
  },
  p6: {
    grabacion: {
      nombrePantalla: (nombre: string, ancho: number, alto: number, principal: boolean) =>
        `${nombre} · ${ancho}×${alto}${principal ? ' · principal' : ''}`,
      pantallaAyuda:
        'O monitor inteiro é gravado, com tudo o que aparece nele. Com vários monitores, escolha o que quiser pela miniatura.',
      ventanaAyuda:
        'Só a janela escolhida é gravada, sem o resto da área de trabalho. Para gravar um monitor inteiro, escolha a opção de tela inteira.',
      sinMiniatura: 'Sem pré-visualização',
    },
    captura: {
      seleccionar: 'Selecionar',
      seleccionarAyuda:
        'Selecionar: escolha uma anotação para movê-la, redimensioná-la ou apagá-la',
      pincel: 'Pincel',
      pincelAyuda: 'Pincel: desenhe à mão livre',
      resaltarZona: 'Realçar área',
      eliminar: 'Apagar a anotação escolhida (Del)',
      ayudaSeleccion: 'Arraste para mover · alças para redimensionar · Del para apagar',
    },
    wsl: {
      reqHyperV: 'Hyper-V (não é necessário para o WSL 2)',
      reqHipervisor: 'Plataforma do Hipervisor do Windows (não é necessária para o WSL 2)',
      guiaTitulo: 'Primeira instalação do WSL, passo a passo',
      guiaPaso1:
        'Marque «Subsistema do Windows para Linux» e «Plataforma de Máquina Virtual»: o WSL 2 precisa das duas.',
      guiaPaso2:
        'O Hyper-V e a «Plataforma do Hipervisor do Windows» não são necessários para o WSL 2: só servem para o Docker com Hyper-V ou para máquinas virtuais, e o Windows Home não traz o Hyper-V.',
      guiaPaso3: 'Clique em OK e reinicie o computador quando o Windows pedir.',
      guiaUac:
        'Ao abrir essa janela, o Windows pedirá permissão de administrador: é normal e quem a gerencia é o Windows, não o WolfCore Dev.',
    },
    apariencia: {
      forzarTitulo: 'Mostrar animações mesmo que o Windows as tenha desativado',
      forzarAyuda:
        'Por padrão, o Windows é respeitado: com os «Efeitos de animação» desativados (Acessibilidade › Efeitos visuais), a animação de abertura é apenas um esmaecimento breve. É comum em computadores novos e em área de trabalho remota ou AnyDesk. Ative para ver a animação de abertura completa.',
    },
  },
  topologia: topologiaPt,
  q5b: q5bPt,
  q10: q10Pt,
  q8: q8Pt,
  q11: q11Pt,
  qa022: { ...qa022Pt, palabrasClave: { ...qa022Pt.palabrasClave, ...p8Pt.palabrasClave } },
  r11: r11Pt,
  p8: p8Pt,
  r17: r17Pt,
  r18: r18Pt,
  r19: r19Pt,
  r22: r22Pt,
  r23: r23Pt,
  r24: r24Pt,
  r25: r25Pt,
  r26: r26Pt,
  r27: r27Pt,
  r28: r28Pt,
  r29: r29Pt,
  traslado: trasladoPt,
  p10: p10Pt,
  p4voz: p4vozPt,
  p4: p4Pt,
  p5: p5Pt,
  p11a: p11aPt,
  p11d: p11dPt,
  r20: r20Pt,
  r21: r21Pt,
  p11c: p11cPt.ui,
  p2: p2Pt,
  p3: p3Pt,
  prepararIa: p6Pt,
  p7: p7Pt.ui,
  p11b: p11bPt,
  p11e: p11ePt,
  reporte: reportePt,
  telegramPantalla: telegramPantallaPt,
  github: githubPt.ui,

  p12: p12Pt,
};
