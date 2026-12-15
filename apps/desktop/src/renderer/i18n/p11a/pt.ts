import type { TextosP11a } from './es';

/** P11a (pt). Misma forma que `es.ts`. */
export const p11aPt: TextosP11a = {
  buscar: {
    abrirUbicacion: 'Abrir localização',
    mas: 'Mais ações',
    copiarRuta: 'Copiar caminho',
    rutaCopiada: 'Caminho copiado',
    abrirTerminal: 'Abrir terminal aqui',
    comprimir: 'Comprimir…',
    descomprimir: 'Descomprimir…',
    atajos:
      '↑ ↓ para mover; Enter abre o arquivo no editor ou mostra a pasta no explorador; Esc cancela ou volta ao texto.',
    filtrosActivos:
      'Há filtros ativos (somente arquivos ou ignorar também): eles podem estar deixando de fora o que você procura.',
    buscarSinFiltros: 'Buscar sem filtros',
  },
  comprimir: {
    titulo: 'Compactar arquivos e pastas',
    ayuda:
      'O arquivo compactado é sempre novo: nunca se sobrescreve um existente e os links não são seguidos.',
    pasos: {
      origen: 'O que compactar',
      opciones: 'Opções',
      crear: 'Criar',
    },
    zona: 'Solte aqui arquivos ou pastas',
    faltaOrigen: 'Adicione pelo menos um arquivo ou uma pasta.',
    formato: 'Formato',
    noDisponible: 'indisponível neste computador',
    nivel: 'Nível de compactação',
    niveles: {
      sin: 'Sem compactação (apenas empacotar)',
      rapido: 'Rápido',
      normal: 'Normal',
      maximo: 'Máximo (mais lento)',
    },
    contrasena: 'Senha (opcional)',
    repetir: 'Repita a senha',
    noCoinciden: 'As senhas não coincidem.',
    contrasenaAyuda:
      'Criptografia AES-256. A senha não é guardada em lugar nenhum: se você a esquecer, não há como recuperar o conteúdo. Os nomes dos arquivos ficam visíveis.',
    contrasenaSoloZip: 'A senha só está disponível em ZIP.',
    partes: 'Dividir em partes',
    sinDividir: 'Não dividir',
    personalizado: 'Outro tamanho…',
    tamParte: 'Tamanho de cada parte (MB)',
    partesAyuda:
      'São criados arquivos .001, .002… Para abri-los, escolha qualquer um deles em Descompactar: eles são unidos automaticamente.',
    excluir: 'Excluir (opcional)',
    excluirAyuda: 'Nomes ou padrões separados por vírgulas. Exemplo: node_modules, *.log',
    atras: 'Voltar',
    siguiente: 'Avançar',
    crear: 'Compactar…',
    comprimiendo: 'Compactando…',
    cancelar: 'Cancelar',
    resumenElementos: 'Itens',
    resumenContrasena: 'Senha',
    si: 'Sim (AES-256)',
    no: 'Não',
    progreso: '{hechos} de {total} arquivos · {bytes} de {totalBytes}',
    dividiendo: 'Dividindo em partes…',
    listo: 'Arquivo criado: {archivo}',
    listoPartes: 'Criado em {n} partes. A primeira é {archivo}',
    excluidos: 'Excluídos pelos seus padrões: {n}.',
    cancelado: 'Cancelado. Nenhum arquivo foi criado.',
    abrirCarpeta: 'Abrir pasta',
    otro: 'Compactar outra coisa',
  },
  ayuda: {
    errorTitulo: 'Não foi possível concluir',
    pedir: 'Pedir ajuda ao Zen-Pas',
    pregunta:
      'Ao usar “{herramienta}” no WolfCore Dev apareceu este erro: “{error}”. O que significa e como resolvo?',
  },
  descomprimir: {
    ayuda:
      'Escolha um arquivo compactado ou solte-o aqui. Antes de extrair você pode ver o conteúdo, marcar o que tirar e testar se não está danificado. Nada é gravado fora da pasta de destino.',
    formatos:
      'Abre ZIP (também com senha), 7z, RAR, tar, tar.gz, tar.bz2, tar.xz e tar.zst, e arquivos em partes (.001, .002…). Os 7z e RAR com senha não podem ser abertos aqui.',
    pasos: {
      archivo: 'Arquivo',
      contenido: 'Conteúdo e opções',
      extraer: 'Extrair',
    },
    cifradas: 'Há entradas protegidas com senha: digite-a para extrair ou testar.',
    contrasena: 'Senha',
    faltaContrasena: 'Digite a senha do arquivo.',
    conCandado: 'com senha',
    soloMarcado: 'Extrair somente o que está marcado',
    marcados: 'Marcados: {n}',
    marcarTodo: 'Marcar tudo',
    desmarcarTodo: 'Desmarcar tudo',
    faltaSeleccion: 'Marque pelo menos um item.',
    colMarca: 'Extrair',
    probar: 'Testar',
    probando: 'Testando…',
    pruebaOk: 'Sem erros: {archivos} verificados ({bytes}).',
    pruebaMal: 'O arquivo está danificado. Entradas com erros: {n}.',
    pruebaCancelada: 'Teste cancelado.',
    conflictos: 'Se um arquivo já existir',
    politica: {
      preguntar: 'Perguntar antes de sobrescrever',
      sobrescribir: 'Sobrescrever',
      renombrar: 'Manter ambos (renomear o novo)',
      omitir: 'Ignorar os que já existem',
    },
    renombrados: 'Renomeados para não sobrescrever nada: {n}.',
    saltados: 'Ignorados porque já existiam: {n}.',
    abrirCarpeta: 'Abrir pasta',
    nombresTar:
      'Em 7z, RAR e tar, as letras acentuadas podem aparecer erradas nesta lista; ao extrair, os nomes saem corretos.',
  },
  origen: {
    sinMarca:
      'Este arquivo estava marcado como baixado da internet, mas a pasta de destino não aceita essa marca (acontece em unidades FAT, exFAT ou de rede): {n} arquivos ficaram sem ela e o Windows não avisará ao abri-los. Verifique-os antes de abri-los ou executá-los.',
  },
  errores: {
    'herramientas.descomprimir_contrasena': 'A senha não está correta.',
    'herramientas.descomprimir_falta_contrasena':
      'O arquivo está protegido com senha: digite-a para continuar.',
    'herramientas.descomprimir_partes': 'Falta uma parte do arquivo: {nombre}.',
    'herramientas.descomprimir_seleccion': 'Não há nada marcado para extrair.',
    'herramientas.comprimir_formato': 'Este computador não consegue criar arquivos {formato}.',
    'herramientas.comprimir_sin_confirmar': 'Falta confirmar a compactação.',
    'herramientas.comprimir_invalido': 'Alguma opção de compactação não é válida.',
    'herramientas.comprimir_contrasena_formato': 'A senha só é aceita em ZIP.',
    'herramientas.comprimir_partes':
      'Sairiam mais de {maximo} partes: escolha um tamanho de parte maior.',
    'herramientas.comprimir_fallo': 'Não foi possível criar o arquivo compactado: {detalle}',
    'herramientas.comprimir_ocupado': 'Já há uma compactação em andamento.',
  },
};
