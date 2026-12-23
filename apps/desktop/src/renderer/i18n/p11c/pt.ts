import type { TextosP11c } from './es';
import { p12Pt } from '../p12/pt';

/** Refuerzos de seguridad (pt). Misma forma que `es.ts`. */
export const p11cPt: TextosP11c = {
  codigos: {
    'git.submodulos_no_confiable':
      'O repositório tem submódulos, que trazem configuração própria e podem executar programas neste computador. Esta operação não é executada em um projeto não confiável: se conhecer a origem, use “Confiar neste projeto”.',
    'bd.respaldo_peligroso':
      'O backup traz instruções de que um backup não precisa e que podem ler ou gravar arquivos ou executar programas neste computador ({motivo}). Nada foi restaurado.',
    'git.config_no_confiable': p12Pt.codigos['git.config_no_confiable'],
    'sitios.carpeta_no_apta':
      'A pasta tem um caractere ({caracter}) que os servidores web não aceitam em um caminho. Use uma pasta sem $ " ; { }.',
    'proyectos.programa_no_encontrado':
      'O programa "{nombre}" não foi encontrado no PATH. Instale-o ou escreva o caminho completo no comando.',
  },
  ui: {
    portable: {
      avisoHistorial:
        'O histórico completo do git viaja junto: tudo o que já foi confirmado, inclusive o que foi apagado depois. Verifique se não há chaves em commits antigos antes de compartilhar o arquivo.',
      avisoPlantillaEnv:
        '{archivos} viaja como está, sem criptografia: confira se contém apenas valores de exemplo e nenhuma chave real.',
    },
    confianza: {
      gitApagado:
        'Projeto não confiável: os hooks e filtros de git deste repositório estão desligados.',
      remotoApagado:
        'Projeto não confiável: o WolfCore Dev não consulta o remoto por conta própria, por isso não aparecem novidades aqui.',
      confiar: 'Confiar neste projeto',
      titulo: 'Confiar neste projeto?',
      texto:
        'Ao confiar, o git executará os hooks e filtros que este repositório define, e o WolfCore Dev poderá consultar o remoto e executar a receita. Faça isso apenas se conhecer a origem do código.',
      hecho: 'Projeto marcado como confiável.',
    },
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
      sinPreguntar: 'Permitir sem perguntar',
      sinPreguntarAyuda:
        'Desligado, o WolfCore Dev pede sua confirmação sempre que um assistente quer parar um serviço, fechar um túnel, trazer mudanças do git ou criar um evento na sua agenda. Se já estava ligado, agora também vale para criar eventos. Ligue-o só se confiar nos assistentes conectados. Apagar, restaurar, publicar e executar receitas sempre pedem confirmação.',
      avisoAgenda:
        'Os assistentes conectados podem ler sua agenda, inclusive os eventos trazidos do Google Calendar. Conecte só assistentes em que você confia.',
      campoServicio: 'Serviço',
      notaModo:
        'Por padrão, cada assistente se conecta pelo “wolf mcp”: o arquivo dele só leva o comando que o inicia, sem token, e a conexão continua valendo mesmo que o WolfCore Dev reinicie. Um conectado por HTTP só funciona se for aberto pelo WolfCore Dev (IA › Agentes).',
      antiguo: 'Conectado por HTTP: deixa de valer sempre que o WolfCore Dev reinicia.',
      cambiarPuente: 'Mudar para wolf mcp',
      conectarHttp: 'Conectar por HTTP',
      copiarAyudaPuente:
        'Copia o comando que registra o servidor no Claude Code pelo “wolf mcp”: não leva token e continua valendo mesmo que o WolfCore Dev reinicie. Inclui a alternativa por HTTP: o comando dela vale no PowerShell e no bash; no cmd use o bloco JSON.',
      tokenCambiaPuente:
        'O token muda sempre que o servidor inicia. Os assistentes conectados pelo “wolf mcp” não são afetados; um conectado por HTTP deixa de conectar: mude-o em Conectar assistentes.',
      reconectar: 'Reconectar assistentes',
      regenerado: 'Token regenerado. Abra seus agentes de novo pelo WolfCore Dev.',
    },
  },
};
