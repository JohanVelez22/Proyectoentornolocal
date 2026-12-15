import type { TextosP11c } from './es';

/** Refuerzos de seguridad (pt). Misma forma que `es.ts`. */
export const p11cPt: TextosP11c = {
  codigos: {
    'bd.respaldo_peligroso':
      'O backup traz instruções de que um backup não precisa e que podem ler ou gravar arquivos ou executar programas neste computador ({motivo}). Nada foi restaurado.',
    'git.config_no_confiable':
      'O repositório traz configuração própria ({clave}) que pode executar programas neste computador. Se confiar nele, marque «Confio neste repositório» no projeto.',
    'sitios.carpeta_no_apta':
      'A pasta tem um caractere ({caracter}) que os servidores web não aceitam em um caminho. Use uma pasta sem $ " ; { }.',
    'proyectos.programa_no_encontrado':
      'O programa "{nombre}" não foi encontrado no PATH. Instale-o ou escreva o caminho completo no comando.',
  },
  ui: {
    correo: {
      reintentar: 'Tentar de novo',
      reanudado: 'Avisos por e-mail retomados: o próximo aviso será enviado.',
    },
    respaldo: {
      incompleta: 'Incompleta',
      tituloNube: 'O backup foi salvo, mas está incompleto',
      tituloCopia: 'A última cópia está incompleta',
      intro: 'Nem tudo o que foi pedido entrou. As cópias completas anteriores não foram apagadas.',
      mas: 'E mais {n}.',
      instanciaNoIncluida:
        'As bases de {instancia} não foram incluídas: a instância está desligada ou não responde.',
    },
    mcp: {
      copiarAyuda:
        'Copia o comando para registrar o servidor no Claude Code. Não leva o token: o agente o recebe ao ser aberto pelo WolfCore Dev.',
      tokenCambia:
        'O token muda sempre que o servidor inicia. Um agente aberto antes deixa de conectar: abra-o de novo pelo WolfCore Dev ou reconecte-o.',
      reconectar: 'Reconectar assistentes',
      regenerado: 'Token regenerado. Abra seus agentes de novo pelo WolfCore Dev.',
    },
  },
};
