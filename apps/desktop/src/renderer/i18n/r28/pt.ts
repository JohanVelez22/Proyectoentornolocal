import type { TextosR28 } from './es';

export const r28Pt: TextosR28 = {
  wireguard: {
    titulo: 'WireGuard (VPN)',
    intro:
      'Crie ou importe um túnel WireGuard e ative-o como serviço do Windows. Serve para se conectar de forma cifrada ao seu servidor ou rede privada.',
    privadaNunca:
      'A chave privada é gerada no seu computador e nunca sai dele: não é mostrada nem enviada para esta tela.',
    guiaTitulo: 'Como o WireGuard funciona aqui',
    guia1:
      'O WireGuard é uma VPN moderna: conecta o seu computador a outro extremo (um servidor ou uma rede) por um túnel cifrado.',
    guia2:
      'Ao CRIAR um túnel, o WolfCore Dev gera o par de chaves no seu computador. A chave privada é guardada protegida e não é mostrada; copie a chave PÚBLICA e entregue-a ao servidor.',
    guia3:
      'Ao IMPORTAR um `.conf`, guarda-se uma cópia limpa. Se o arquivo trouxer ordens do sistema (PostUp/PreUp/PostDown/PreDown), elas são mostradas, mas por segurança NÃO são aplicadas.',
    guia4:
      'ATIVAR um túnel o instala como serviço do Windows e precisa de permissão de administrador. Antes, confirmam-se o nome e o destino (Endpoint).',
    guia5:
      'O programa WireGuard deve estar instalado no computador (a partir do site oficial). O WolfCore Dev verifica a assinatura dele antes de usá-lo.',
    necesitaInstalar:
      'Para ativar túneis você precisa do programa WireGuard instalado no computador.',
    enlaceDescarga: 'Baixar o WireGuard (site oficial)',
    instalarVerificado: 'Instalar o WireGuard (verificado)',
    instaladoOk: 'O WireGuard foi instalado.',
    errorInstalar: 'Não foi possível instalar o WireGuard.',
    yaInstalado: 'O WireGuard já está instalado no computador.',
    instalarNota:
      'O WolfCore Dev baixa a versão oficial fixada (1.1.1), verifica o seu hash e a sua assinatura e o instala com uma permissão de administrador.',

    tusTuneles: 'Seus túneis',
    sinTuneles: 'Ainda não há túneis. Crie um ou importe um arquivo `.conf`.',
    estadoActivo: 'Ativo',
    estadoInactivo: 'Inativo',
    estadoAusente: 'Não instalado',
    activar: 'Ativar',
    desactivar: 'Desativar',
    verDetalle: 'Ver detalhes',

    crearTitulo: 'Criar um túnel',
    importarTitulo: 'Importar um .conf',

    nombre: 'Nome do túnel',
    nombreEjemplo: 'casa, escritório…',
    nombreAyuda: 'Letras, números e «-», «_», «.» (até 32). Será o nome do serviço do Windows.',
    direcciones: 'Endereços (Address)',
    direccionesAyuda: 'Seu IP dentro da VPN, p. ex. 10.0.0.2/32. Separe vários com vírgulas.',
    dns: 'DNS (opcional)',
    dnsAyuda: 'Servidores DNS da VPN, p. ex. 1.1.1.1. Separe vários com vírgulas.',
    listenPort: 'Porta de escuta (opcional)',
    peerTitulo: 'Extremo (Peer)',
    clavePublicaPeer: 'Chave pública do servidor',
    endpoint: 'Endpoint (host:porta)',
    endpointAyuda: 'O endereço público do servidor, p. ex. vpn.exemplo.com:51820.',
    allowedIPs: 'IPs permitidos (AllowedIPs)',
    allowedIpsAyuda: 'Qual tráfego passa pela VPN. 0.0.0.0/0, ::/0 envia tudo.',
    presharedKey: 'Chave pré-compartilhada (opcional)',
    crear: 'Criar túnel',
    creado: 'Túnel criado. Entregue esta chave PÚBLICA ao servidor para concluir a conexão:',
    copiarPublica: 'Copiar a chave pública',
    privadaGuardada:
      'A chave privada ficou guardada e protegida no seu computador; não é mostrada em nenhum momento.',
    listo: 'Pronto',

    pegar: 'Cole aqui o conteúdo do arquivo `.conf`',
    revisar: 'Revisar',
    revisionTitulo: 'Isto será importado:',
    comandosAviso:
      'O arquivo traz ordens do sistema (PostUp/PreUp/PostDown/PreDown). Por segurança elas NÃO serão aplicadas:',
    importarGuardar: 'Importar e salvar',
    importado: 'Túnel importado.',

    detalleTitulo: 'Detalhes do túnel',
    clavePublica: 'Chave pública',
    clavePrivada: 'Chave privada (oculta)',

    borrarConfirma:
      'O túnel guardado será apagado. Isto não desativa um túnel que já esteja ativo; desative-o antes se precisar.',

    activarTitulo: 'Ativar o túnel',
    activarTexto: (nombre: string, endpoint: string): string =>
      `«${nombre}» será ativado, conectando-se a ${endpoint}. O Windows pedirá permissão de administrador.`,
    activarSinEndpoint: (nombre: string): string =>
      `«${nombre}» será ativado. O Windows pedirá permissão de administrador.`,
    activarOk: 'Ativar',
    activado: 'Túnel ativado.',
    desactivado: 'Túnel desativado.',
    errorActivar: 'Não foi possível ativar o túnel.',
    errorDesactivar: 'Não foi possível desativar o túnel.',
    noCopiado: 'Não foi possível copiar.',
  },
  codigos: {
    'archivos.ruta_invalida': 'Esse caminho não é válido.',
    'archivos.nombre_invalido':
      'Esse nome não é válido: não use separadores de pasta nem caracteres especiais.',
    'archivos.no_existe': 'Isso já não está aqui: leia a pasta novamente.',
    'archivos.no_carpeta': 'Isso não é uma pasta.',
    'archivos.sin_permiso': 'Você não tem permissão para isso.',
    'archivos.disco_lleno': 'Não há espaço no disco.',
    'archivos.fallo': 'Não foi possível concluir a operação com os arquivos.',
    'archivos.ya_existe': 'Já existe algo com o nome «{nombre}».',
    'archivos.sin_confirmar': 'Falta confirmar a exclusão.',
    'archivos.no_borrado': 'Não foi possível enviar para a lixeira.',
    'red.ruta_invalida': 'Esse recurso de rede não é válido.',
    'red.nombre_invalido': 'Esse nome não é válido.',
    'red.sin_acceso':
      'O Windows ainda não tem acesso a esse recurso. Use «Conectar com o Windows» para entrar.',
    'red.no_encontrado': 'Esse recurso de rede não foi encontrado.',
    'red.no_carpeta': 'Isso não é uma pasta.',
    'red.fallo': 'Não foi possível ler o recurso de rede.',
    'red.ya_existe': 'Já existe algo com o nome «{nombre}».',
    'red.no_agregado': 'Esse recurso de rede não está na lista. Adicione-o primeiro.',
    'wireguard.ya_existe': 'Já existe um túnel com o nome «{nombre}».',
    'wireguard.sin_confirmacion': 'Falta confirmar a ação.',
    'wireguard.no_borrado': 'Não foi possível enviar o túnel para a lixeira.',
    'wireguard.arch_no_soportada': 'Não há instalador para a arquitetura deste computador.',
    'wireguard.descarga_fallida': 'Não foi possível baixar o instalador do WireGuard.',
    'wireguard.instalador_sha':
      'O instalador baixado não coincide com o hash fixado; não foi instalado.',
    'wireguard.instalador_firma': 'A assinatura do instalador não é válida; não foi instalado.',
    'optimizar.ajuste_desconocido': 'Esse ajuste de otimização não é reconhecido.',
  },
  ficha: {
    nombre: 'WireGuard (VPN)',
    descripcion: 'Criar ou importar túneis WireGuard e ativá-los como serviço do Windows.',
  },
};
