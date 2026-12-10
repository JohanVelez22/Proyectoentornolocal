import type { TextosP2 } from './es';

/** Ronda del 11 de diciembre, P2 (pt). Misma forma que `es.ts`. */
export const p2Pt: TextosP2 = {
  motivos: {
    sinCambios: 'Não há alterações para salvar.',
  },
  agentes: {
    quitarRegistro: 'Remover registro',
    estados: {
      huerfano:
        'O WolfCore Dev ainda está registrado na configuração de uma instalação anterior. Instale-o para usá-lo ou remova o registro.',
      instalable: 'É instalado com npm, usando o Node do WolfCore Dev.',
      winget: 'É instalado com o winget, o instalador oficial do Windows.',
      manual: 'É instalado manualmente: o guia explica como.',
      sinConectar: 'Conecte-o para que use as ferramentas do WolfCore Dev.',
      conectado: 'Conectado: usa as ferramentas do WolfCore Dev.',
    },
  },
  gestor: {
    compatibles:
      'Os bancos SQL abrem no Adminer (MySQL, MariaDB e PostgreSQL). O phpMyAdmin, em Serviços, só abre MySQL e MariaDB.',
    sinGestor:
      'O MongoDB não abre em um gerenciador web: Adminer e phpMyAdmin só lidam com bancos SQL. Use o mongosh ou o MongoDB Compass.',
    instalarAdminer: 'Instalar Adminer',
    instalarPhp: 'Instalar PHP',
    encenderPhp: 'Ligar o PHP',
    encenderMotor: (m: string) => `Ligar o ${m}`,
    motivos: {
      faltaPhp: 'O Adminer funciona com PHP: instale uma versão do PHP para abrir os bancos daqui.',
      noInstalado:
        'Para abrir os bancos daqui, instale o Adminer: é um único arquivo e não exige configuração.',
      phpApagado: 'O Adminer funciona com PHP: ligue-o para abrir os bancos.',
    },
  },
  ftp: {
    redLocalSi:
      'Ativado: outros aparelhos da sua rede podem se conectar enquanto o servidor FTP estiver ligado.',
    redLocalNo: 'Desativado: só este computador pode se conectar (127.0.0.1).',
    porProyecto: 'Cada projeto ativa seu acesso em Projetos.',
  },
  carga: {
    cargando: 'Carregando…',
    tarde: 'Está demorando mais que o normal. Você pode esperar ou cancelar.',
  },
  disco: {
    ocupados: (u: string, p: number) => `${u} ocupados (${p}%)`,
  },
};
