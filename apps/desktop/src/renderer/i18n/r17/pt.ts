import type { TextosR17 } from './es';

export const r17Pt: TextosR17 = {
  zenpas: {
    ayuda:
      'Sou o Zen-Pas, o assistente do WolfCore Dev. Pode conversar comigo sobre o que quiser e pedir-me coisas: «lembra-me de ligar à Ana amanhã às 5», «põe um temporizador de 10 minutos», «anota comprar café». Eu preparo e você confirma com um botão.',
    nota: 'Prepara lembretes, alarmes, notas e serviços; nada é feito sem a sua confirmação.',
    listo: 'Está preparado. Reveja e confirme:',
    grupo: 'Ação proposta pelo Zen-Pas',
    tipos: {
      recordatorio: 'Lembrete',
      evento: 'Evento do calendário',
      alarma: 'Alarme',
      temporizador: 'Temporizador',
      nota: 'Nota',
      herramienta: 'Abrir ferramenta',
      servicio: 'Serviço',
    },
    hacer: {
      recordatorio: 'Criar lembrete',
      evento: 'Criar evento',
      alarma: 'Criar alarme',
      temporizador: 'Iniciar temporizador',
      nota: 'Guardar nota',
      herramienta: 'Abrir',
    },
    operaciones: {
      iniciar: 'Iniciar',
      detener: 'Parar',
      reiniciar: 'Reiniciar',
    },
    repite: {
      diaria: 'Todos os dias',
      semanal: 'Todas as semanas',
      mensual: 'Todos os meses',
    },
    proximaVez: 'Toca uma vez, na próxima vez que for essa hora',
    duracion: (minutos: number) => `${minutos} min`,
    haciendo: 'Um momento…',
    hecho: 'Feito',
    estaEn: 'Está em',
    ver: 'Ver',
    descartar: 'Descartar',
    descartada: 'Descartado: nada foi feito.',
    paso: 'Essa hora já passou. Peça-me outra vez com uma hora futura.',
    servicioAusente: 'Esse serviço não está instalado.',
    instalar: 'Ver o que falta instalar',
  },
  sandbox: {
    windowsTexto:
      'Se preferir ativá-lo você mesmo, abra a janela Funcionalidades do Windows e marque esta opção:',
    guiaTitulo: 'O que marcar, passo a passo',
    guiaMarque:
      'Procure «Área Restrita do Windows» (em inglês, «Windows Sandbox») e marque a caixa. Não é preciso marcar mais nada.',
    guiaSiGris:
      'Se a caixa estiver cinzenta, falta ativar a virtualização na BIOS ou UEFI do computador.',
  },
  ia: {
    configurarPasos: 'Configurar passo a passo',
    ocultarPasos: 'Ocultar os passos',
    pasosOmni: 'Configurar o OmniRoute, passo a passo',
    segunLmStudio: 'Segundo o LM Studio.',
    estimadoNombre: 'Estimado pelo nome do modelo.',
  },
  motores: {
    titulo: 'Motores de contêineres',
    descripcion: {
      docker: 'O mais usado e com mais documentação. O Docker Desktop já inclui o Compose.',
      podman: 'Livre e leve. Não precisa de conta nem de um serviço sempre ligado.',
    },
    enUso: 'É o que está a usar',
    usar: (motor: string) => `Usar ${motor}`,
    instalar: (motor: string) => `Instalar ${motor} passo a passo`,
    ponerEnMarcha: 'Pôr em marcha',
  },
  inicio: {
    pasos: {
      servidor: 'O programa que mostra as suas páginas neste computador.',
      stack: 'A linguagem e a base de dados que os seus projetos usam.',
      https: 'O cadeado dos navegadores, também em local.',
      sitio: 'Uma página própria para verificar que tudo funciona.',
    },
    siguiente: 'Próximo passo',
    pendiente: 'Pendente',
  },
  edicion: {
    titulo: 'Do Windows Home para o Windows Pro',
    actual: 'A que tem agora',
    paraCasa: 'Para uso em casa',
    paraTrabajar: 'Para trabalhar e programar',
    queGana: 'O que o Windows Pro acrescenta',
    yaTiene: 'O que já pode usar com o Windows Pro',
    ventajas: {
      bitlocker: 'Cifra o disco: se roubarem o computador, os seus ficheiros não se leem.',
      hyperv: 'Máquinas virtuais incluídas no Windows.',
      sandbox: 'Um Windows descartável para testar programas sem risco.',
      remoto: 'Entrar neste computador a partir de outro.',
    },
    pasoCambiar: 'Mudar a edição',
    pasoActivar: 'Ativar o Windows Pro',
  },
  telegramAgenda: 'Lembretes, notas e alarmes: criar, alterar e apagar',
};
