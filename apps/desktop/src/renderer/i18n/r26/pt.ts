/* Textos de «Recorridos» (R26): pruebas funcionales que se reproducen contra el sitio local. */
import type { TextosR26 } from './es';

export const r26Pt: TextosR26 = {
  recorridos: {
    noMientrasCorre: 'Não é possível apagar enquanto um percurso está em execução.',
    paraguas: {
      titulo: 'Revisar projeto',
      funcionamiento: 'Funcionamento',
      seguridad: 'Segurança',
    },
    titulo: 'Percursos',
    intro:
      'Testes que percorrem o seu site local como uma pessoa faria: cada passo deixa uma captura e, se algo falhar, dizemos em que passo e como corrigir.',
    aviso:
      'Só são executados contra o site local do projeto. As credenciais de teste são guardadas cifradas à parte, nunca dentro do arquivo do percurso.',
    sinRecorridos: 'Este projeto ainda não tem percursos.',
    sinRecorridosNota:
      'Crie um ou descreva-o à IA. São salvos como arquivos .md legíveis dentro de .wolfcore/recorridos, para versioná-los junto com o seu projeto.',
    paso: 'passo',
    pasos: 'passos',
    noSePudoLeer: 'Não foi possível ler este percurso',
    correr: 'Executar',
    correrTodos: 'Executar todos',
    nuevo: 'Novo percurso',
    generarIa: 'Gerar com IA',
    probarIa: 'Testar com IA',
    ia: {
      describe: 'Descreva em linguagem natural o percurso que quer testar',
      marcador:
        'Por exemplo: ir a /login, escrever o e-mail e a palavra-passe, clicar «Entrar» e verificar que aparece «Painel».',
      generar: 'Gerar percurso',
      generado: 'Percurso gerado. Reveja-o e teste-o.',
      errorGenerar: 'Não foi possível gerar um percurso. Tente descrevê-lo com mais detalhe.',
      probar: 'Testar agora',
      probado: 'Percurso testado e salvo. Revise-o.',
      errorProbar: 'Não foi possível concluir o teste. Tente descrevê-lo com mais detalhe.',
      avisoNubePaginas:
        'O conteúdo das suas páginas locais será enviado para {proveedor}. Continuar?',
    },
    informeAgente: 'Feito por «Testar com IA»',
    credenciales: {
      titulo: 'Credenciais de teste do projeto',
      descripcion:
        'Para que «Testar com IA» possa iniciar sessão. Guardadas cifradas no seu equipamento; a IA só as referencia pelo nome, nunca vê o valor.',
      campo: 'Nome (p. ex. utilizador, senha)',
      valor: 'Valor',
      vacias: 'Ainda não há credenciais de teste.',
    },
    detener: 'Parar',
    borrar: 'Excluir',
    confirmarBorrar:
      'Excluir o percurso «{nombre}»? As suas credenciais de teste também serão excluídas.',
    corriendo: 'Reproduzindo «{nombre}»…',
    pasoActual: 'Passo {n}',
    exito: 'Todos os passos passaram.',
    falloEn: 'Falhou no passo {n}.',
    rechazado: 'Não foi possível executar: {motivo}',
    comoArreglar: 'Como corrigir',
    descripcionPaso: {
      ir: 'Ir para {ruta}',
      pulsar: 'Clicar em «{objetivo}»',
      escribir: 'Escrever em «{campo}»',
      escribirSecreto: 'Escrever uma credencial de teste em «{campo}»',
      verTexto: 'Verificar que aparece «{texto}»',
      verEstado: 'Verificar o código de resposta {codigo}',
      esperar: 'Aguardar {ms} ms',
    },
    evidenciaTitulo: 'Capturas',
    borrarCapturas: 'Excluir capturas',
    capturasBorradas: 'Capturas excluídas.',
    copiarInforme: 'Copiar relatório',
    informeCopiado: 'Relatório copiado.',
    nombreNuevo: 'Novo percurso',
    nuevoCreado: 'Percurso criado. Edite-o em .wolfcore/recorridos para adicionar passos.',
    iaProximamente: 'A ajuda com IA para os percursos chega nesta mesma versão.',
  },
};
