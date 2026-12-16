import type { TextosP3 } from './es';

/** Asistentes paso a paso, P3 (pt). Misma forma que `es.ts`. */
export const p3Pt: TextosP3 = {
  asistente: {
    pasoDe: (n: number, total: number) => `Passo ${n} de ${total}`,
    numero: (n: number) => `Passo ${n}: `,
    hechosDe: (n: number, total: number) => `${n} de ${total} passos concluídos`,
    completo: 'Tudo pronto',
    comprobar: 'Verificar de novo',
    progreso: 'Progresso do guia',
    opcional: 'Opcional',
    estados: {
      pendiente: 'Pendente',
      ahora: 'Agora é este',
      'en-curso': 'Em andamento',
      hecho: 'Concluído',
      error: 'Há um problema',
      reinicio: 'Precisa reiniciar',
    },
    motivoBloqueado: (n: number, titulo: string) => `Antes conclua o passo ${n}: ${titulo}.`,
    necesitaReinicio:
      'Reinicie o computador para terminar este passo. Ao voltar, este guia continua de onde parou.',
    anuncio: (n: number, titulo: string, estado: string) => `Passo ${n}, ${titulo}: ${estado}.`,
    siguiente: (n: number, titulo: string) => `Agora é o passo ${n}: ${titulo}.`,
  },
  wsl: {
    titulo: 'Guia para instalar o WSL',
    activar: {
      titulo: 'Ativar o WSL no Windows',
      explicacion:
        'O WSL é a parte do Windows que permite usar o Linux sem sair dele. É ativado uma única vez, e o Windows pedirá permissão de administrador.',
      hecho: 'O WSL está ativado no Windows.',
      requisitos: 'O que foi verificado no seu computador',
    },
    reiniciar: {
      titulo: 'Reiniciar o computador',
      explicacion:
        'O Windows termina de ativar o WSL ao reiniciar. O computador nunca reinicia sozinho: você decide quando.',
      hecho: 'Não é preciso reiniciar: o WSL já responde.',
    },
    distro: {
      titulo: 'Instalar uma distribuição do Linux',
      explicacion:
        'Uma distribuição é o Linux que você vai usar. Se não souber qual escolher, o Ubuntu é a mais comum.',
      hecho: (distro: string) => `Instalada: ${distro}.`,
      accion: 'Instalar a distribuição…',
      elija: 'Escolha uma distribuição da lista.',
    },
    usuario: {
      titulo: 'Criar seu usuário do Linux',
      explicacion:
        'Na primeira vez em que é aberto, o Linux pede um nome de usuário e uma senha novos. Não precisam ser os do Windows.',
      hecho: (distro: string) => `${distro} já tem seu usuário.`,
      abrir: (distro: string) => `Abrir ${distro} para criar o usuário`,
      pasos:
        'Um terminal será aberto. Digite um nome de usuário em minúsculas, pressione Enter e digite a senha duas vezes: ela não aparece enquanto você digita, é normal. Depois volte aqui e clique em «Verificar de novo».',
      desconocido:
        'Não foi possível verificar se o usuário já existe. Se, ao abrir o terminal, ele não pedir para criar um, este passo já está concluído.',
    },
    comprobar: {
      titulo: 'Verificar se funciona',
      explicacion:
        'Abra um terminal do Linux para confirmar que ele responde. Daqui você pode abri-lo sempre que quiser.',
    },
  },
  sandbox: {
    titulo: 'Guia do Windows Sandbox',
    requisitos: {
      titulo: 'Verificar seu computador',
      explicacion:
        'O Windows Sandbox precisa do Windows Pro, Enterprise ou Education e da virtualização do processador ligada.',
      hecho: 'Seu computador pode usar o Windows Sandbox.',
      hechoProducto: (producto: string) => `${producto} pode usar o Windows Sandbox.`,
    },
    activar: {
      titulo: 'Ativar o recurso',
      explicacion:
        'Ele vem incluído no seu Windows, mas desligado. É ligado uma única vez, e o Windows pedirá permissão de administrador.',
      hecho: 'O recurso está ativado.',
      noActivable:
        'Não foi possível confirmar que sua edição do Windows inclui o Windows Sandbox, por isso não se oferece ativá-lo daqui. Você mesmo pode ativá-lo em «Recursos do Windows», marcando «Área Restrita do Windows».',
    },
    reiniciar: {
      titulo: 'Reiniciar o computador',
      explicacion:
        'O Windows termina de instalar o Windows Sandbox ao reiniciar. O computador nunca reinicia sozinho: você decide quando.',
      hecho: 'Não é preciso reiniciar.',
    },
    abrir: {
      titulo: 'Abrir o Windows Sandbox',
      explicacion:
        'Escolha um Windows vazio ou com uma pasta sua e abra-o. Ao fechá-lo, tudo o que aconteceu dentro é apagado.',
      hecho: 'O Windows Sandbox está pronto para ser aberto.',
    },
  },
  ohMyPosh: {
    titulo: 'Guia para personalizar o terminal',
    politica: {
      titulo: 'Permitir que o PowerShell carregue seu perfil',
      explicacion:
        'O perfil é um arquivo que o PowerShell lê ao abrir; é nele que o tema é ativado. O Windows vem configurado para não lê-lo: é preciso permitir uma vez, só para o seu usuário.',
      hecho: 'O PowerShell já pode carregar seu perfil.',
      desconocido:
        'Não foi possível ler esta configuração. Continue com os outros passos; se no final não vir o tema, volte aqui.',
    },
    programa: {
      titulo: 'Instalar o Oh My Posh',
      explicacion:
        'É o programa que desenha a linha do terminal com cores e ícones. É baixado da página oficial e verificado antes de ser usado.',
    },
    fuente: {
      titulo: 'Instalar uma fonte com ícones',
      explicacion:
        'Os ícones do tema precisam de uma fonte do tipo «Nerd Font». Sem ela aparecem quadrados no lugar dos ícones.',
    },
    perfil: {
      titulo: 'Escolher um tema e aplicá-lo',
      explicacion:
        'Escolha um tema e veja antes a alteração exata que será gravada no seu perfil. Uma cópia é salva caso queira voltar atrás.',
      hecho: (tema: string) => `Tema aplicado no seu perfil: ${tema}.`,
    },
    resultado: {
      titulo: 'Ver o resultado',
      explicacion:
        'Abra um terminal novo para ver o tema. Aqui você também pode ajustar as cores e a fonte.',
      hecho: 'Tudo está aplicado: abra um terminal novo para ver.',
    },
  },
  contenedores: {
    titulo: 'Guia para começar com contêineres',
    abrirGuia: 'Guia de instalação',
    cerrarGuia: 'Ocultar o guia',
    motor: {
      titulo: 'Escolher o motor',
      explicacion: 'O motor é o programa que cria os contêineres e os faz funcionar. Basta um.',
      podmanTexto:
        'Gratuito e de código aberto, também em empresas. É leve e não deixa um programa sempre em execução.',
      dockerTexto:
        'O mais conhecido, com sua própria janela de controle. É gratuito para uso pessoal; as empresas grandes precisam de uma licença paga.',
      recomendado: 'Recomendado',
      yaInstalado: 'Já instalado',
      recomendacionPodman: 'Se você não tem o Docker Desktop, recomendamos o Podman.',
      recomendacionDocker: 'Você já tem o Docker Desktop: o mais simples é continuar com ele.',
      hecho: (motor: string) => `Motor escolhido: ${motor}.`,
      elegir: (motor: string) => `Usar ${motor}`,
    },
    instalar: {
      titulo: (motor: string) => `Instalar ${motor}`,
      tituloSinMotor: 'Instalar o motor',
      explicacion:
        'É instalado com o winget, o instalador oficial do Windows, que verifica a impressão digital SHA-256 do download antes de executá-lo. O Windows pedirá permissão de administrador.',
      hecho: (motor: string) => `${motor} está instalado.`,
      hechoVersion: (motor: string, version: string) => `${motor} ${version} está instalado.`,
      accion: (motor: string) => `Instalar ${motor}`,
      despues:
        'Ao terminar, clique em «Verificar de novo». Se ainda não aparecer, feche o WolfCore Dev e abra-o novamente.',
      paginaOficial: 'Abrir a página oficial',
    },
    maquina: {
      titulo: 'Criar a primeira máquina',
      tituloDocker: 'Ligar o Docker Desktop',
      explicacion:
        'No Windows, os contêineres são programas do Linux. O Podman os faz funcionar dentro de uma «máquina»: um Linux pequeno que vive no seu computador. É criada uma única vez e baixa cerca de 1 GB.',
      explicacionDocker:
        'Abra o Docker Desktop pelo menu Iniciar e espere até ele dizer que está em execução. Na primeira vez, ele pedirá para aceitar seus termos. Depois clique em «Verificar de novo».',
      hecho: 'A máquina do Podman está ligada.',
      hechoDocker: 'O Docker Desktop está em execução.',
    },
    prueba: {
      titulo: 'Testar com um contêiner',
      explicacion:
        'É baixado um contêiner de teste muito pequeno, que cumprimenta e se apaga sozinho. Se ele responder, tudo funciona.',
      accion: 'Executar o contêiner de teste',
      repetir: 'Repetir o teste',
      confirmarTitulo: 'Executar o contêiner de teste?',
      confirmar: (imagen: string) =>
        `A imagem oficial «${imagen}» será baixada e executada uma vez. O contêiner se apaga sozinho ao terminar; a imagem fica no seu computador e ocupa muito pouco.`,
      hecho: 'O contêiner de teste respondeu: tudo funciona.',
      salida: 'Isto foi o que o contêiner disse:',
      fallo:
        'Não foi possível executar o contêiner de teste. Verifique sua conexão com a internet e tente de novo.',
      comando: 'Comando equivalente, caso prefira executá-lo você mesmo:',
    },
  },
};
