import type { TextosR27 } from './es';

export const r27Pt: TextosR27 = {
  solucionar: {
    solucionar: 'Resolver',
    todo: (n: number): string => `Resolver tudo (${n})`,
    env: 'Abrir as variáveis (.env)',
    encargo: (x: string): string =>
      `Corrija estes problemas no código do projeto ${x}. Mude só o necessário e diga o que mudou:`,
    encargoRecorrido: (x: string): string =>
      `O percurso «${x}» falha no site. Corrija o código do projeto para que funcione:`,
    queHara:
      'Abre «Editar com IA» com os arquivos exatos: você verá cada mudança antes de salvá-la.',
    claveLocal:
      'Esse arquivo tem uma chave escrita, por isso não é enviado para a internet. Escolha um modelo deste computador e pressione Enviar.',
    envNota:
      '.env é adicionado ao .gitignore. Se o .env já foi enviado ao repositório, retire-o com «git rm --cached .env» e troque suas chaves.',
    historial: 'Correções feitas daqui',
    historialNota: 'Revise novamente para confirmar que já não aparecem.',
    verCambios: 'Ver mudanças',
    pendiente: (n: number): string => `${n} por decidir`,
    aplicado: 'Aplicado',
    resuelto: 'Comprovado: já não aparece',
    sigue: 'Aplicado, mas continua aparecendo',
    sinCambios: 'Sem mudanças',
    volver: 'Revisar novamente',
    vieneDe: (x: string): string => `Corrigindo: ${x}`,
    enCurso: 'Já há uma mudança em andamento neste projeto. Quando terminar, pressione Enviar.',
  },
  permiso: {
    titulo: 'O WolfCore Dev precisa da sua permissão',
    motivos: {
      hosts:
        'Escrever os domínios dos seus projetos no arquivo hosts do computador, para abri-los pelo nome.',
      cortafuegos:
        'Alterar regras do firewall que deixavam entrar conexões em programas do WolfCore Dev.',
      servicio: 'Parar um serviço do sistema.',
      proceso: 'Fechar um processo protegido pelo sistema.',
      memoria: 'Esvaziar a memória que o sistema mantém em espera.',
      variables: 'Alterar as variáveis de ambiente de todo o computador.',
      sistema: 'Instalar ou ativar um componente do sistema.',
      general: 'Fazer no sistema uma alteração que você acabou de pedir.',
    },
    windows:
      'Ao clicar em “Permitir”, o Windows abrirá a janela de segurança dele para confirmar. Ali aparecerá o nome “Windows PowerShell”: é a ferramenta do Windows que o WolfCore Dev usa para fazer a alteração, sem abrir nenhum console. Clique em “Sim”.',
    unix: 'Ao clicar em “Permitir”, o sistema abrirá a própria janela e pedirá a senha. O WolfCore Dev nunca a vê.',
    permitir: 'Permitir',
  },
  comprobado: { resuelto: 'Verificado: já está resolvido', sigue: 'Verificado: continua igual' },
  editorIa: {
    ia: 'IA',
    mostrar: 'Mostrar o painel de IA',
    ocultar: 'Ocultar o painel de IA',
    cambios: 'Alterações da IA',
    abrir: 'Abrir no editor',
    sinGuardar: (x: string): string =>
      `Há alterações não salvas em ${x}. A IA lê o que está salvo: salve-as antes de perguntar sobre elas.`,
    pista:
      'A IA vê o arquivo aberto. Selecione algumas linhas e pressione Ctrl+L para perguntar só sobre elas.',
  },
  conexion: {
    mejoraClasica:
      'Amplia com o método clássico (Lanczos): nítido e no seu computador, sem inventar detalhes.',
    tipo: 'A que você vai se conectar?',
    ssh: 'Linux ou VPS (SSH)',
    rdp: 'Windows (área de trabalho)',
    buscar: 'Buscar servidor…',
    sinResultados: 'Nenhum servidor corresponde.',
    grupo: 'Grupo (opcional)',
    grupoEjemplo: 'Clientes, Produção…',
    guardarYRecordar: 'Salvar este servidor e lembrar a senha (criptografada)',
    pantalla: 'Tela',
    pantallas: {
      completa: 'Tela cheia',
      monitores: 'Todos os monitores',
      ventana: (x: string): string => `Janela de ${x}`,
    },
    administrar: 'Entrar na sessão de administração do servidor',
    rdpAyuda:
      'A Área de Trabalho Remota do seu sistema abre em sua própria janela, com a área de transferência compartilhada. No servidor, a Área de Trabalho Remota precisa estar ativada.',
    abierto: {
      puesta: 'Área de Trabalho Remota aberta: entra com seu usuário e sua senha.',
      sistema:
        'Área de Trabalho Remota aberta: o Windows usa a senha que você já tinha salvo para este servidor. Para mudá-la, abra o Gerenciador de Credenciais do Windows.',
      pedira: 'Área de Trabalho Remota aberta: digite a senha na janela que apareceu.',
    },
    faltan: 'Digite o servidor e o usuário.',
    archivos: {
      motivoSinCarpeta: 'Abra uma pasta primeiro.',
      motivoSinNombre: 'Escreva um nome.',
      motivoSinRuta: 'Escreva o endereço do recurso.',
      boton: 'Arquivos',
      titulo: 'Arquivos do servidor',
      carpeta: 'Pasta do servidor',
      arriba: 'Pasta superior',
      recargar: 'Ler novamente',
      nueva: 'Nova pasta',
      subir: 'Enviar arquivos',
      bajar: 'Baixar',
      renombrar: 'Renomear',
      nombre: 'Nome',
      vacia: 'Esta pasta está vazia.',
      leyendo: 'Lendo a pasta…',
      recortada: (x: number): string => `Há mais arquivos: são mostrados os primeiros ${x}.`,
      subidos: (x: number): string => `Arquivos enviados: ${x}`,
      existe: (x: string): string => `“${x}” já está no servidor. Substituir?`,
      reemplazar: 'Substituir',
      omitir: 'Pular',
      borrarTitulo: (x: string): string => `Excluir “${x}” do servidor`,
      borrarTexto:
        'É excluído do servidor e não pode ser desfeito. Uma pasta só é excluída se estiver vazia.',
      dosPaneles: {
        paneles: 'Dois painéis',
        esteEquipo: 'Este computador',
        servidor: 'Servidor',
        alServidor: 'Copiar para o servidor',
        aqui: 'Copiar aqui',
        copiados: 'Copiados',
        elige: 'Escolha arquivos para copiar.',
        unidades: 'Unidades',
        aPapelera: 'Vai para a lixeira; você pode restaurá-lo de lá.',
        recursoRed: 'Recurso de rede',
        quitar: 'Remover',
        conectar: 'Conectar com o Windows',
        smbPista: 'Digite o endereço do recurso; o sistema pedirá o seu login. Não ative o SMB1.',
      },
    },
  },
  google: {
    agendaVacia: 'Sua agenda ainda não tem eventos próprios para enviar.',
  },
};
