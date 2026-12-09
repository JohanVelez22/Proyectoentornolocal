import type { TextosQ5b } from './es';

/** Ronda Q5b (pt): Agregar un servicio, phpMyAdmin e IA › Local. Misma forma que `es.ts`. */
export const q5bPt: TextosQ5b = {
  agregar: {
    titulo: 'Adicionar um serviço',
    descripcion:
      'Aqui está o que você ainda não instalou. Escolha uma versão e clique em Instalar.',
    otraVersion: 'Outra versão ou trocar a versão?',
    irVersiones: 'Ir para Versões',
    todoInstalado: 'Você já tem todos os serviços disponíveis instalados.',
    paraQue: {
      nginx: 'Mostra seus sites no navegador. É o servidor web recomendado.',
      php: 'Executa projetos feitos em PHP, como Laravel ou WordPress.',
      apache: 'Outro servidor web; útil se o projeto usa arquivos .htaccess.',
      mysql: 'Guarda os dados dos seus projetos; o banco de dados mais usado com PHP.',
      mariadb: 'Alternativa livre ao MySQL; serve para quase os mesmos projetos.',
      postgresql: 'Banco de dados avançado, muito usado com Laravel, Django e Node.',
      redis: 'Memória rápida para cache, sessões e filas de trabalho.',
      mongodb: 'Banco de dados de documentos, para projetos que guardam dados tipo JSON.',
      mongosh: 'Terminal para consultar e administrar o MongoDB.',
      mailpit: 'Recebe os e-mails do projeto sem enviá-los de verdade. Recomendado.',
      smtp4dev: 'Caixa de testes para os e-mails do projeto, com janela própria.',
      inbucket: 'Caixa de testes para os e-mails do projeto, pelo navegador.',
      papercut: 'Caixa de testes para os e-mails do projeto, para Windows.',
      ollama: 'Executa modelos de IA no seu computador, sem internet nem conta.',
      meilisearch: 'Buscador rápido para o projeto (por exemplo, com Laravel Scout).',
      cloudflared: 'Dá ao projeto um endereço público temporário para mostrá-lo a outras pessoas.',
      ngrok: 'O mesmo com a sua conta do ngrok: endereço público para testar ou compartilhar.',
    },
  },
  pma: {
    abrir: 'Abrir o phpMyAdmin',
    encenderMotor: 'Ligue o MySQL ou o MariaDB para abrir o phpMyAdmin.',
    sinProyectos: 'Nenhum projeto usa ainda um banco de dados MySQL ou MariaDB.',
  },
  iaLocal: {
    cualUso: 'Qual uso?',
    cualUsoOllama:
      'O Ollama é o mais simples: funciona em segundo plano e é o recomendado para começar.',
    cualUsoLmStudio:
      'O LM Studio é um aplicativo com janela própria e modelos GGUF do Hugging Face.',
    motores: 'Motor de IA local',
    estados: { encendido: 'Ligado', apagado: 'Desligado', noInstalado: 'Não instalado' },
    irAOllama: 'Ir para IA › Local › Ollama',
    irALmStudio: 'Ir para IA › Local › LM Studio',
  },
};
