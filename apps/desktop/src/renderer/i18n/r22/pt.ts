/* Textos de «Auditar seguridad» (R20). Generado; editar con cuidado. */
import type { TextosR22 } from './es';

export const r22Pt: TextosR22 = {
  auditoria: {
    titulo: 'Auditar segurança',
    intro:
      'Verifica este projeto local em busca de falhas de segurança conhecidas. Só lê: não executa nada nem mexe na base de dados, e nunca sai deste computador.',
    avisoLegal:
      'Apenas para os seus projetos, neste computador. É uma ajuda, não uma garantia: reveja cada achado.',
    elegir: 'Escolha um projeto',
    sinProyectos: 'Ainda não há projetos.',
    opcionSondas: 'Testar também o site em execução',
    opcionSondasAyuda:
      'Pede páginas ao site local (apenas leitura) para ver ficheiros sensíveis à vista, cabeçalhos, cookies e como responde a entradas com «<>» ou aspas. O projeto tem de estar ligado.',
    opcionCapturas: 'Guardar uma captura de evidência',
    opcionCapturasAyuda:
      'Guarda uma imagem da página inicial do site para o relatório. Pode apagá-la depois.',
    auditar: 'Auditar',
    auditando: 'A auditar…',
    cancelar: 'Cancelar',
    faseCodigo: 'A verificar o código…',
    faseSondas: 'A testar o site…',
    faseCapturas: 'A guardar a captura…',
    sinHallazgos: 'Não foram encontradas falhas conhecidas.',
    sinHallazgosNota: 'Isto não garante que seja invulnerável: cobre as falhas mais comuns.',
    estadoSinProyecto: 'Não foi possível ler o projeto.',
    estadoNoAbre: 'O site não respondeu; só se verificou o código.',
    archivosMirados: 'ficheiros verificados',
    conSondas: 'O site em execução foi testado.',
    donde: 'Onde',
    evidencia: 'O que se viu',
    comoArreglar: 'Como corrigir',
    casos: 'casos',
    caso: 'caso',
    copiarInforme: 'Copiar relatório',
    guardarInforme: 'Guardar relatório',
    informeCopiado: 'Relatório copiado.',
    evidenciaTitulo: 'Evidência',
    personalizadosTitulo: 'Auditorias próprias do projeto',
    arregloLabel: 'Como corrigir',
    borrarCapturas: 'Apagar capturas',
    capturasBorradas: 'Capturas apagadas.',
    resumenTitulo: 'Resultado',
    ultima: 'Última auditoria',
    verInforme: 'Ver relatório',
    noLocalAviso: 'O site só é auditado se for local (localhost ou um domínio .test/.localhost).',
    niveles: {
      critico: 'Crítico',
      alto: 'Alto',
      medio: 'Médio',
      bajo: 'Baixo',
    },
    tipos: {
      inyeccion_sql: {
        titulo: 'Injeção de SQL',
        texto:
          'Uma consulta é montada colando dados vindos de fora. Alguém poderia ler ou apagar a base. Use consultas preparadas com parâmetros (? ou :nome); nunca cole texto.',
      },
      inyeccion_comandos: {
        titulo: 'Injeção de comandos',
        texto:
          'Algo é executado no sistema com dados de fora. Poderiam executar comandos na sua máquina. Evite chamar o sistema com dados do utilizador; se for inevitável, valide e escape de forma estrita.',
      },
      secreto_en_codigo: {
        titulo: 'Segredo no código',
        texto:
          'Há uma chave, token ou senha escrita no código. Quem vê o código tem-na. Mova-a para um .env ou o cofre de segredos e troque-a se já vazou.',
      },
      env_versionado: {
        titulo: '.env no repositório',
        texto:
          'O .env não está no .gitignore: os seus segredos podem ir para o repositório. Adicione-o ao .gitignore e troque qualquer chave já enviada.',
      },
      depuracion_activa: {
        titulo: 'Depuração ativada',
        texto:
          'O modo de depuração mostra erros, caminhos e dados internos a qualquer um. Desligue-o em produção (APP_DEBUG=false, DEBUG=False, display_errors=Off).',
      },
      xss_salida: {
        titulo: 'Saída sem escapar (XSS)',
        texto:
          'Imprime-se na página algo vindo de fora sem escapar. Poderiam injetar scripts. Escape sempre a saída (htmlspecialchars, modelos com auto-escape; evite v-html ou innerHTML com dados do utilizador).',
      },
      clave_insegura: {
        titulo: 'Chave da aplicação insegura',
        texto:
          'A chave da aplicação está vazia ou é a de exemplo. Gere uma própria e aleatória (por exemplo, php artisan key:generate).',
      },
      credencial_debil: {
        titulo: 'Credencial fraca',
        texto: 'Há uma senha vazia ou muito comum (root, admin…). Defina uma senha forte e única.',
      },
      cors_abierto: {
        titulo: 'CORS aberto a todos',
        texto:
          'Permite-se acesso a partir de qualquer origem (Access-Control-Allow-Origin: *). Limite às origens realmente necessárias.',
      },
      archivo_expuesto: {
        titulo: 'Ficheiro sensível à vista',
        texto:
          'Um ficheiro privado pode ser descarregado da web (.env, .git, cópias .sql…). Bloqueie-o no servidor ou tire-o da pasta pública.',
      },
      xss_reflejado: {
        titulo: 'XSS refletido',
        texto:
          'O site devolveu uma marca «<>» sem escapar: é vulnerável a scripts injetados pelo endereço. Escape a saída.',
      },
      sql_error: {
        titulo: 'Erro de SQL exposto',
        texto:
          'Ao adicionar uma aspa a um parâmetro, o site devolveu um erro de base de dados: possível injeção de SQL. Use consultas preparadas e não mostre erros.',
      },
      sin_cabeceras: {
        titulo: 'Faltam cabeçalhos de segurança',
        texto:
          'O site não envia cabeçalhos que protegem o navegador (X-Content-Type-Options, X-Frame-Options ou CSP, Referrer-Policy…). Adicione-os no servidor.',
      },
      cookie_insegura: {
        titulo: 'Cookie insegura',
        texto:
          'Uma cookie não tem HttpOnly, Secure ou SameSite, por isso é mais fácil de roubar ou abusar. Adicione esses atributos.',
      },
      listado_directorios: {
        titulo: 'Listagem de pastas aberta',
        texto:
          'O servidor mostra o conteúdo de uma pasta (Index of /). Desligue a listagem de diretórios.',
      },
      revela_version: {
        titulo: 'Versão do servidor à vista',
        texto:
          'O servidor diz a sua versão exata (Server, X-Powered-By), o que ajuda um atacante. Oculte-a.',
      },
    },
  },
};
