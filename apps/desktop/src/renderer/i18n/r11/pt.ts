import type { TextosR11 } from './es';

/** Ronda del 11 de diciembre (pt). Misma forma que `es.ts`. */
export const r11Pt: TextosR11 = {
  pdf: {
    pistaEditar:
      'Clique duas vezes, pressione Enter ou clique uma vez se já estiver selecionado para editar o texto',
    editarTexto: 'Editar texto',
    editarTextoAyuda:
      'Escrever no texto ou na nota selecionados (também com duplo clique ou Enter)',
    cambiadoTitulo: 'O PDF foi alterado fora do editor',
    cambiadoTexto: (nombre: string) =>
      `Outro programa alterou, moveu ou apagou ${nombre} desde que você o abriu aqui. Nada foi salvo ainda: se você o substituir agora, essa alteração será perdida.`,
    cambiadoOpciones:
      'O mais seguro é salvar seu trabalho como uma cópia. «Recarregar» traz o que está agora no disco e descarta o que você editou aqui. «Substituir mesmo assim» salva antes uma cópia do que está agora no disco.',
    cambiadoCopia: 'Salvar como cópia…',
    cambiadoRecargar: 'Recarregar',
    cambiadoReemplazar: 'Substituir mesmo assim',
  },
  redes: {
    tipos: { wifi: 'Wi-Fi', ethernet: 'Cabo', otro: 'Outra rede' },
    recomendada: 'recomendada',
    sinSalida: 'sem acesso à internet',
    elegir: 'Este computador está em várias redes. Escolha aquela em que o telefone também está.',
    consejo:
      'O telefone deve estar na mesma rede Wi-Fi que este computador (não em dados móveis nem na rede de convidados). Os endereços de uma VPN não são oferecidos: o telefone não os alcança.',
  },
  disco: {
    progreso: (hechas: number, total: number) => `${hechas} de ${total} categorias verificadas`,
    encontrado: (x: string) => `Encontrado até agora: ${x}`,
    detenerYVer: 'Parar e ver o que foi encontrado',
    incompleto:
      'Busca incompleta: é exibido o que foi encontrado até agora. “Mais opções de limpeza” verifica tudo.',
  },
  sandbox: {
    intro:
      'O Windows Sandbox é um Windows descartável dentro do seu computador: teste um instalador, um script ou um arquivo duvidoso e, ao fechá-lo, tudo o que aconteceu lá dentro é apagado.',
    comprobar: 'Verificar novamente',
    comprobando: 'Verificando o Windows Sandbox…',
    estados: {
      disponible: 'Pronto para usar',
      'no-activada': 'Não ativado',
      'reinicio-pendiente': 'Falta reiniciar',
      'virtualizacion-apagada': 'Virtualização desligada',
      'edicion-home': 'Não incluído no Windows Home',
      'no-windows': 'Somente no Windows',
    },
    motivos: {
      'no-windows': 'O Windows Sandbox só existe no Windows.',
      'edicion-home':
        'O Windows Sandbox só vem no Windows Pro, Enterprise e Education. Seu computador tem o Windows Home, portanto não é possível ativá-lo aqui.',
      'no-activada':
        'O Windows Sandbox está incluído no seu Windows, mas o recurso não está ativado. Você pode ativá-lo em Ferramentas › Windows Sandbox.',
      'reinicio-pendiente':
        'O Windows Sandbox já está ativado: falta reiniciar o computador para poder usá-lo.',
      'virtualizacion-apagada':
        'A virtualização do processador está desligada na BIOS/UEFI, e o Windows Sandbox precisa dela.',
    },
    irActivar: 'Ativar em Ferramentas',
    homeTitulo: 'O Windows Home não inclui o Windows Sandbox',
    homeTexto:
      'A Microsoft só o inclui no Windows Pro, Enterprise e Education. Não há nada para ativar no Home: para usá-lo, você precisaria migrar para o Windows Pro.',
    verHomeAPro: 'Ver “Home para Pro”',
    activarTitulo: 'Ativar o Windows Sandbox',
    activarIntro:
      'Seu Windows o inclui, mas ele está desligado. O WolfCore Dev o ativa com o DISM, a ferramenta oficial do Windows: o Windows pedirá permissão de administrador uma vez e, depois, será preciso reiniciar.',
    activar: 'Ativar o Windows Sandbox',
    activando: 'Ativando o recurso (pode levar alguns minutos)…',
    dlgTitulo: 'Ativar o Windows Sandbox?',
    dlgOrden: 'Será executado, com permissão de administrador:',
    dlgEfecto:
      'Ele apenas ativa o recurso “Área Restrita do Windows”; não altera mais nada. Para usá-lo é preciso reiniciar o computador, e a reinicialização nunca é automática.',
    dlgEntiendo: 'Entendo que o Windows pedirá permissão de administrador',
    dlgBoton: 'Ativar',
    resActivado: 'O Windows Sandbox foi ativado. Reinicie o computador para começar a usá-lo.',
    resCancelado: 'A permissão de administrador foi cancelada. Nada foi alterado.',
    resTiempo: 'Não houve resposta a tempo à permissão de administrador. Nada foi alterado.',
    resFallo: 'O Windows não conseguiu ativar o recurso. Os passos abaixo mostram o que aconteceu.',
    reinicioTitulo: 'Reiniciar o computador',
    reinicioTexto:
      'O Windows termina de instalar o Windows Sandbox ao reiniciar. Salve seu trabalho antes; depois, volte aqui: ele será detectado automaticamente.',
    reiniciarAhora: 'Reiniciar agora',
    masTarde: 'Mais tarde',
    recordatorio: 'Quando reiniciar, volte a esta ferramenta: o Windows Sandbox estará pronto.',
    programado: 'O computador será reiniciado em um minuto.',
    horaReinicio: 'Hora da reinicialização:',
    cancelarReinicio: 'Cancelar reinicialização',
    reinicioCancelado: 'Reinicialização cancelada.',
    dlgReinicioTitulo: 'Reiniciar o computador agora?',
    dlgReinicioTexto:
      'O computador será reiniciado em 60 segundos. Salve seu trabalho; você pode cancelar daqui antes que isso aconteça.',
    dlgReinicioBoton: 'Reiniciar em 60 s',
    virtTexto:
      'Ative a virtualização na BIOS/UEFI do computador (geralmente chamada de Intel VT-x, AMD-V ou SVM) e verifique novamente.',
    usarTitulo: 'O que você quer abrir?',
    vacio: 'Um Windows vazio',
    vacioAyuda: 'Sem nenhuma pasta sua: para baixar e testar algo do zero.',
    conCarpeta: 'Com uma pasta sua',
    conCarpetaAyuda: 'A pasta fica visível dentro do Sandbox; por padrão, somente leitura.',
    elegirCarpeta: 'Escolher pasta…',
    cambiarCarpeta: 'Alterar…',
    escritura: 'Permitir que o Sandbox modifique a pasta',
    avisoEscritura:
      'Com permissão de escrita, o que você executar lá dentro pode alterar ou apagar arquivos dessa pasta no seu computador. Deixe como somente leitura, a menos que precise.',
    dondeEsta: 'Lá dentro, a pasta aparece na Área de Trabalho como “Carpeta”.',
    abrir: 'Abrir o Windows Sandbox',
    faltaCarpeta: 'Escolha a pasta primeiro.',
    confirmarVacio: 'Será aberto um Windows descartável sem nenhuma pasta sua.',
    confirmarCarpeta: (carpeta: string) =>
      `Será aberto um Windows descartável com a pasta “${carpeta}” em somente leitura.`,
    confirmarCarpetaEscritura: (carpeta: string) =>
      `Será aberto um Windows descartável com a pasta “${carpeta}” COM ESCRITA: o que você executar lá dentro poderá alterá-la.`,
  },
  chat: {
    irAlFinal: 'Ir para o final',
    irAlFinalNuevos: (n: number) =>
      n === 1 ? 'Ir para o final: 1 mensagem nova' : `Ir para o final: ${n} mensagens novas`,
  },
};
