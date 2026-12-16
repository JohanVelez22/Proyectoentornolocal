/** Textos de «Reportar un problema» (pt); la forma de referencia es `reporte/es.ts`. */
import type { reporteEs } from './es';

export const reportePt: typeof reporteEs = {
  boton: 'Reportar um problema',
  esteError: 'Reportar este problema',
  titulo: 'Reportar um problema',
  intro:
    'Conte-nos o que aconteceu com as suas palavras. Daqui não é enviado nada: você copia o texto e cola na página de relatos do GitHub.',
  publico:
    'Os relatos são públicos: qualquer pessoa pode lê-los. Não escreva senhas, chaves nem dados dos seus clientes.',
  cuenta: 'Para publicar o relato é preciso uma conta do GitHub (é grátis).',
  hacia: 'O que você estava fazendo?',
  haciaEjemplo: 'Por exemplo: ligava o MySQL em Serviços.',
  esperaba: 'O que esperava que acontecesse?',
  esperabaEjemplo: 'Por exemplo: que o MySQL ficasse ligado.',
  paso: 'O que aconteceu de fato?',
  pasoEjemplo: 'Por exemplo: apareceu um aviso de erro e continuou desligado.',
  incluir: 'Incluir o resumo técnico (recomendado)',
  incluirAyuda:
    'Leva a versão do WolfCore Dev, a do seu sistema, os seus serviços e os últimos erros. Não leva o seu nome de usuário, caminhos, projetos, domínios, endereços IP nem e-mails.',
  vista: 'Isto é tudo o que será copiado',
  vistaAyuda:
    'Leia antes de copiar. O que parecia privado já foi trocado por marcas como [ruta] ou [correo].',
  preparando: 'Preparando o resumo técnico…',
  sinResumen: 'Não foi possível preparar o resumo técnico. Você pode copiar o relato sem ele.',
  copiarAbrir: 'Copiar e abrir o GitHub',
  soloCopiar: 'Só copiar',
  copiado: 'Texto copiado',
  copiadoPegar: 'Cole na página que se abriu (Ctrl+V) e publique lá.',
  faltaTexto: 'Escreva pelo menos o que aconteceu.',
  encabezados: {
    hacia: 'O que eu estava fazendo',
    esperaba: 'O que eu esperava',
    paso: 'O que aconteceu',
    sinRespuesta: '(sem resposta)',
  },
  resumen: {
    titulo: 'Resumo técnico',
    sistema: 'Sistema',
    servicios: 'Serviços',
    sinVersion: 'sem versão',
    encendido: 'ligado',
    apagado: 'desligado',
    iniciando: 'iniciando',
    error: 'com erro',
    externo: 'externo',
    errores: 'Últimos erros desta sessão',
    sinErrores: 'nenhum',
    sinCodigo: 'sem código',
  },
  errorEn: 'Em {herramienta}: {error}',
  guia: {
    boton: 'Guia para iniciantes',
    inicio: 'Prefere ler passo a passo?',
    inicioEnlace: 'Abrir o guia para iniciantes',
  },
};
