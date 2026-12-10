import type { TextosP10 } from './es';

/** P10 (pt). Misma forma que `es.ts`. */
export const p10Pt: TextosP10 = {
  dominio: {
    etiqueta: 'Extensão do domínio',
    etiquetas: {
      reservado: 'recomendada, nunca existe na internet',
      loopback: 'sempre abre neste computador',
      mdns: 'rede local (pode demorar)',
      hsts: 'só com HTTPS, encobre o domínio real',
      publico: 'domínio real, encobre o site da internet',
    },
    avisos: {
      loopback:
        'Os navegadores enviam .localhost sempre para este computador: funciona mesmo se o arquivo hosts falhar.',
      mdns: 'O Windows e o macOS perguntam .local primeiro à rede (mDNS/Bonjour): o primeiro carregamento pode levar alguns segundos ou conflitar com outro dispositivo de mesmo nome. Se notar lentidão, use .test.',
      hsts: (dominio: string) =>
        `Os navegadores só abrem esta extensão com HTTPS (lista HSTS pré-carregada). Além disso, ela existe na internet: enquanto o site existir, ${dominio} abrirá a cópia local neste computador.`,
      publico: (dominio: string) =>
        `É um domínio real da internet: enquanto este site existir, ${dominio} abrirá a cópia local neste computador e não o site real. Use-o só se for isso que deseja.`,
      https:
        'Para HTTPS, o WolfCore Dev adiciona este domínio exato (nunca a extensão inteira) à sua autoridade de certificados; o Windows pedirá que você confirme uma vez.',
    },
    confirmarPublico: (dominio: string) =>
      `Entendo que ${dominio} encobrirá o site real neste computador enquanto existir.`,
    ampliarTitulo: (dominio: string) => `Falta preparar o HTTPS para ${dominio}`,
    ampliarTexto:
      'Por segurança, a autoridade de certificados do WolfCore Dev só assina .test, .localhost e os domínios que você aprova um a um. Enquanto isso, o site funciona em HTTP. Ao clicar, é criada uma autoridade nova que inclui este domínio, o Windows pede que você a confirme, os certificados são emitidos de novo e a anterior é removida.',
    ampliar: 'Preparar HTTPS para este domínio',
    caAmpliada: (dominio: string) => `HTTPS pronto para ${dominio}.`,
    problemas: {
      vacio: 'Digite um domínio para o site.',
      largo: 'O domínio é longo demais (máximo de 253 caracteres).',
      etiqueta:
        'Use apenas letras, números, hifens e pontos (sem acentos nem espaços); cada parte entre pontos com 1 a 63 caracteres e sem hífen no início ou no fim.',
      sinSufijo: (dominio: string) => `Falta a extensão, por exemplo ${dominio}.test.`,
      sufijoNumerico: 'A extensão não pode ser só números.',
      reservado: (dominio: string) =>
        `${dominio} é usado pelo próprio computador: escolha outro nome.`,
      confirmarPublico: (dominio: string) =>
        `${dominio} existe na internet: marque a confirmação abaixo da extensão para usá-lo.`,
    },
    ajustes: {
      titulo: 'Extensão dos sites novos',
      ayuda:
        'A que é sugerida ao criar ou importar um projeto. Cada site pode usar outra ao editá-lo. As extensões públicas (.com, .dev…) só são escolhidas site a site, com confirmação.',
      guardado: (sufijo: string) => `Os sites novos usarão .${sufijo}.`,
    },
  },
  base: {
    titulo: 'Banco de dados',
    origen: (archivo: string) => `Segundo o ${archivo} do projeto (a senha não é mostrada).`,
    servidor: (servidor: string, puerto: string) => `${servidor}, porta ${puerto}`,
    tamano: (tamano: string) => `Ocupa ${tamano}`,
    estados: {
      existe: 'Existe',
      noExiste: 'Não existe',
      apagado: 'Servidor desligado',
      externa: 'Em outro computador',
      sinServidor: 'Sem servidor',
    },
    explicaciones: {
      sinBase: 'Este projeto não usa banco de dados: nem o .env nem um wp-config.php declaram um.',
      noExiste: (base: string) =>
        `O projeto aponta para o banco ${base}, mas ele não existe no servidor. Crie-o para que o projeto possa se conectar.`,
      apagado: 'O servidor deste banco está desligado: ligue-o para verificá-lo e usar o projeto.',
      externa: (host: string) =>
        `O banco está em outro computador (${host}): o WolfCore Dev não o administra.`,
      sinServidor: (motor: string) =>
        `Não há um servidor ${motor} do WolfCore Dev onde o projeto o procura. Instale-o em Serviços ou revise a porta do .env.`,
    },
    acciones: {
      abrir: 'Abrir no gerenciador',
      respaldar: 'Fazer backup',
      encender: 'Ligar o servidor',
      crear: 'Criar o banco',
      verEnBases: 'Ver em Bancos de dados',
    },
    creada: (base: string) => `O banco ${base} foi criado.`,
    columnaProyecto: 'Projeto',
    sinProyecto: 'Sem projeto',
    irAlProyecto: (proyecto: string) => `Ir ao projeto ${proyecto}`,
    ayudaColumna: 'Projeto cujo .env ou wp-config.php usa este banco.',
  },
};
