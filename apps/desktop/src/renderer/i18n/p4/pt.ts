import type { TextosP4 } from './es';

/** P4b (pt). Misma forma que `es.ts`. */
export const p4Pt: TextosP4 = {
  alarma: {
    titulo: 'Lembrete',
    mas: (n: number) => `+${n} mais`,
    silenciar: 'Silenciar',
    cerrar: 'Fechar',
    cerrarAyuda: 'Fechar a janela (o aviso continua pendente na Agenda)',
    nuevaHora: 'Nova hora',
    aplazar: 'Adiar',
    volver: 'Voltar',
    hecho: 'Concluído',
    posponer: (m: number) => `Adiar ${m} min`,
    otraHora: 'Outra hora',
    fallo: 'Não foi possível. Tente a partir da Agenda.',
    horaInvalida: 'Escolha uma data e hora futuras.',
  },
  historial: {
    titulo: 'Histórico de conversas',
    buscar: 'Procurar no histórico',
    sinResultados: 'Nenhuma conversa corresponde.',
    borrarTitulo: 'Apagar a conversa',
    borrarTexto: (titulo: string) => `Apagar «${titulo}»? Não é possível desfazer.`,
    borrar: 'Apagar',
    cancelar: 'Cancelar',
  },
  temas: {
    marcar: 'Marcar como favorito',
    quitar: 'Remover dos favoritos',
    lleno: 'Já tem 5 favoritos: remova um para marcar outro',
  },
  recordatorio: {
    previoTitulo: 'Lembrete próximo',
    falta: (min: number): string =>
      min >= 1440 ? 'Falta 1 dia' : min >= 60 ? 'Falta 1 hora' : 'Faltam 10 minutos',
    motivo: 'Motivo',
    motivoMarcador: 'Para que serve (opcional)',
    avisosPrevios: 'Avisar antes',
    antes: (min: number): string =>
      min >= 1440 ? '1 dia antes' : min >= 60 ? '1 hora antes' : '10 minutos antes',
    tono: 'Toque',
    probarTono: 'Testar',
  },
  avisos: {
    verEnGit: 'Ver no Git',
    verActualizacion: 'Ver a atualização',
  },
  telegram: {
    accionAgenda: 'Criar, alterar e apagar lembretes da Agenda',
  },
  ajustes: {
    titulo: 'Histórico, repositórios e e-mail',
    descripcion:
      'O que se guarda das suas conversas, se as alterações remotas dos seus repositórios são vigiadas e se os avisos importantes chegam também por e-mail.',
    historialTitulo: 'Histórico de conversas',
    historial: 'Guardar o histórico do Chat e do Zen-Pas',
    historialAyuda:
      'É guardado neste computador, sem chaves nem anexos. Desligado, as conversas novas são esquecidas ao fechar o aplicativo; as já guardadas ficam até que as apague.',
    remotosTitulo: 'Alterações remotas nos repositórios',
    remotos: 'Avisar de commits novos no remoto',
    remotosAyuda:
      'Consulta (git fetch) os projetos que são um repositório com remoto, com as credenciais que o Git já tem neste computador. Não altera os seus arquivos.',
    cada: 'Verificar a cada',
    comprobar: 'Verificar agora',
    nunca: 'Ainda não foi verificado.',
    ultima: (fecha: string) => `Última verificação: ${fecha}.`,
    conCambios: (n: number) => `Projetos com commits novos: ${n}.`,
    sinCambios: 'Sem commits novos.',
    correoTitulo: 'Avisos por e-mail',
    correoAyuda:
      'Opcional. Envia por e-mail a versão nova do WolfCore Dev, as alterações remotas e os lembretes, com um provedor SMTP da tela Correio. A senha fica cifrada nesse provedor.',
    correo: 'Enviar avisos por e-mail',
    pausado: 'Em pausa após várias falhas seguidas. Reveja o provedor e envie um teste.',
    sinProveedores: 'Ainda não há provedores SMTP. Adicione um na tela Correio.',
    abrirCorreo: 'Abrir Correio',
    proveedor: 'Provedor SMTP',
    faltaProveedor: 'Escolha um provedor',
    sinClave: 'O provedor escolhido não tem senha guardada. Guarde-a na tela Correio.',
    faltaPara: 'Escreva e guarde o e-mail que receberá os avisos.',
    para: 'Enviar para',
    paraMarcador: 'voce@exemplo.com',
    paraInvalido: 'Escreva um endereço de e-mail válido.',
    sinCambiosPara: 'Não há alterações para guardar.',
    guardar: 'Guardar',
    guardado: 'Endereço guardado.',
    categorias: {
      alarmas: 'Lembretes e alarmes',
      version: 'Versão nova do WolfCore Dev',
      repos: 'Alterações remotas nos repositórios',
    },
    probar: 'Enviar teste',
    probarTitulo: 'Enviar um e-mail de teste',
    probarTexto: (para: string) =>
      `Será enviado um e-mail de teste para ${para} com o provedor escolhido.`,
    probarEnviar: 'Enviar',
    probarOk: (para: string) => `E-mail de teste enviado para ${para}.`,
    probarFallo: 'Não foi possível enviar o teste',
    errorGuardar: 'Não foi possível guardar',
  },
};
