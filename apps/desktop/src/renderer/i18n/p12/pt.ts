/** Textos del pulido de la 0.3.0 (pt); la forma de referencia es `p12/es.ts`. */
import type { p12Es } from './es';

export const p12Pt: typeof p12Es = {
  codigos: {
    'bd.env_no_confiado':
      'Para que o WolfCore Dev possa alterar o .env, use antes «Confiar neste projeto» no cartão do projeto. Se preferir, altere a porta manualmente.',
    'tuneles.sitio_no_confiable':
      '{dominio} ainda não é de confiança: use «Confiar neste projeto» no cartão do projeto antes de publicá-lo.',
    'proyectos.no_confiado':
      'Use «Confiar neste projeto» no cartão do projeto para executar a receita.',
    'reverb.no_confiado': 'Use «Confiar neste projeto» no cartão do projeto para ligar o Reverb.',
    'tareas.sitio_no_confiado':
      'Use «Confiar neste projeto» no cartão do projeto para executar as tarefas dele.',
    'tareas.receta_cambio':
      'A receita do projeto mudou desde que você confiou nele: revise-a e use «Confiar neste projeto» novamente.',
    'git.config_no_confiable':
      'O repositório traz configuração própria ({clave}) que pode executar programas neste computador. Se confia nele, use «Confiar neste projeto» no cartão do projeto.',
  },
  confianza: {
    tareaNoConfiado:
      'O projeto não está marcado como de confiança: use «Confiar neste projeto» para que ela seja executada.',
    tunel:
      'Este projeto não é de confiança: use «Confiar neste projeto» no cartão dele para poder publicá-lo.',
    pruebas:
      'Este projeto não é de confiança: os testes dele não são executados até que você confie nele.',
    casilla: 'Confiar neste projeto: executar as etapas de instalação dele',
    asistente:
      'Revise a receita e marque «Confiar neste projeto» no assistente para poder executá-la.',
    importados:
      'Nenhum site importado executa receitas até que você use «Confiar neste projeto» no cartão dele.',
  },
  wsl: {
    intro:
      'Instale o Oh My Zsh ou o Oh My Bash dentro de uma distribuição do WSL e escolha o tema. Só é escrito um bloco marcado no seu .zshrc ou .bashrc, com pré-visualização e cópia com data. Se não gostar, «Voltar ao aspecto anterior» deixa como estava.',
    volver: 'Voltar ao aspecto anterior',
    volverTema: 'O tema «{tema}» voltará: o que você tinha antes da última alteração.',
    volverSinTema:
      'O tema colocado pelo WolfCore Dev será removido e o terminal ficará com o aspecto que tinha antes.',
    volverConserva:
      'Só muda o bloco marcado do WolfCore Dev: o que você escreveu depois no arquivo é mantido.',
    volverHecho: 'Pronto: o terminal voltou ao aspecto anterior.',
    volverPista: 'Se não gostar da alteração, use «Voltar ao aspecto anterior».',
  },
  telnet: {
    ecoLocal:
      'Este servidor não devolve o que você digita, por isso o WolfCore Dev mostra na tela. Atenção: se ele pedir uma senha, ela também ficará visível enquanto você digita.',
  },
};
