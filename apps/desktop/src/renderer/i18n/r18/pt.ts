import type { TextosR18 } from './es';

export const r18Pt: TextosR18 = {
  sinInstalar: {
    ayuda:
      'O que você pode adicionar quando precisar. «Instalar a última» baixa aqui mesmo e mostra o andamento; «Escolher versão» leva à lista completa.',
    ultima: 'Instalar a última',
    elegir: 'Escolher versão',
    buscando: 'Procurando a última versão…',
    hecha: (v: string): string => `Versão ${v} instalada.`,
    sinHuella:
      'Nenhuma versão recente traz uma impressão digital segura: escolha você mesmo a versão na lista.',
  },
  remoto: {
    texto:
      'Receba avisos e controle o WolfCore Dev pelo telefone. Aqui você vê rapidamente se cada canal está conectado; a configuração fica na tela Controle remoto.',
    telegram: 'Avisos e comandos pelo seu chat. Grátis.',
    whatsapp: 'Só avisos, com a conta Meta da sua empresa.',
    waActivo: 'Enviando avisos',
    waApagado: 'Configurado, avisos desligados',
    waSinConfigurar: 'Sem configurar',
    abrirWhatsapp: 'Abrir WhatsApp',
  },
  edicion: {
    comparar: 'Escolha uma edição para comparar o que cada uma inclui.',
    incluyeHome: 'O que o Windows Home inclui',
    teniaHome: 'O que você tinha antes, com o Windows Home',
    si: 'Incluído',
    parte: 'Só em parte',
    no: 'Não incluído',
    home: {
      bitlocker: 'Só a criptografia básica do dispositivo, e não em todos os computadores.',
      hyperv: 'Sem máquinas virtuais próprias do Windows.',
      sandbox: 'Sem o Windows descartável para testes.',
      remoto: 'Você pode entrar em outros computadores, mas ninguém pode entrar neste.',
    },
  },
  temas: {
    ultimo: 'Deve restar pelo menos um favorito',
    ayuda:
      'Marque com a estrela até 5 temas: são os que aparecem no botão de tema, junto de «Seguir o sistema».',
    conteo: (n: number, max: number): string => `Favoritos: ${n} de ${max}`,
  },
  aislado: {
    nombre: 'Máquinas virtuais',
    descripcion: 'Programas para testar algo em um sistema à parte, sem risco para o seu.',
    intro:
      'O Windows Sandbox só existe no Windows. Neste computador você pode fazer o mesmo com uma máquina virtual: um sistema à parte onde testar programas e depois apagar.',
    recomendado: 'Recomendado',
    web: 'Site oficial',
    comando: 'Para instalar, cole este comando no terminal:',
    programas: {
      cajas: 'A opção mais simples no Linux: baixa o sistema e cria a máquina por você.',
      virtManager: 'Gerenciador gráfico do QEMU e do KVM, com mais controle sobre a máquina.',
      virtualbox: 'Gratuito; funciona igual no Linux, macOS e Windows.',
      utm: 'Gratuito e simples; usa o QEMU e a virtualização da Apple.',
      parallels: 'Pago; muito integrado ao macOS.',
      vmware: 'Gratuito; pede uma conta da Broadcom para baixar.',
    },
  },
};
