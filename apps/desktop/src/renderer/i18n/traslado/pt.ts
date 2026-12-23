import type { FormasPlural } from '../../utilidades/plurales';
import type { TextosTraslado } from './es';

/** Cambio de versión de una base de datos (pt). Misma forma que `es.ts`. */
export const trasladoPt: TextosTraslado = {
  tipos: {
    tabla: 'tabela',
    vista: 'view',
    vista_materializada: 'view materializada',
    secuencia: 'sequência',
    indice: 'índice',
    funcion: 'função',
    procedimiento: 'procedimento',
    disparador: 'trigger',
    evento: 'evento',
    tipo: 'tipo',
    restriccion: 'restrição',
    esquema: 'esquema',
    extension: 'extensão',
  },
  objeto: '{tipo} {nombre}',
  objetoEnTabla: '{tipo} {nombre} em {tabla}',
  separador: ', ',
  yMas: {
    one: '{lista} e mais {n}',
    few: '{lista} e mais {n}',
    many: '{lista} e mais {n}',
    other: '{lista} e mais {n}',
  } satisfies FormasPlural,
  conBase: '{base}: {texto}',
  avisos: {
    'traslado.recreados': {
      uno: 'O dump não trouxe corretamente este objeto ({lista}): ele foi criado de novo em {destino} a partir de {origen}. Não é preciso fazer nada.',
      varios:
        'O dump não trouxe corretamente estes objetos ({lista}): eles foram criados de novo em {destino} a partir de {origen}. Não é preciso fazer nada.',
    },
    'traslado.objeto_no_trasladado':
      'Não foi possível transferir {objeto}: continua em {origen}, que não foi alterada. Para recuperá-lo, execute lá {sql} e execute o resultado neste banco de dados de {destino}.',
    'traslado.usuario_no_copiado':
      'Não foi possível copiar o usuário {usuario} para {destino}. Crie-o lá com a mesma senha e conceda suas permissões: {sql}',
    'traslado.definidores_sin_cuenta': {
      uno: 'Há views, rotinas, triggers ou eventos em nome de {lista}, que não existe em {destino}: vão falhar ao serem usados. Crie essa conta lá ou recrie esses objetos com outro DEFINER.',
      varios:
        'Há views, rotinas, triggers ou eventos em nome de {lista}, que não existem em {destino}: vão falhar ao serem usados. Crie essas contas lá ou recrie esses objetos com outro DEFINER.',
    },
    'traslado.pg_objetos_no_trasladados': {
      uno: 'Não foi transferido: {lista}. Continua em {origen}, que não foi alterada: para recuperá-lo, faça lá um backup do banco de dados e restaure-o em {destino}, ou crie manualmente o que falta.',
      varios:
        'Não foram transferidos: {lista}. Continuam em {origen}, que não foi alterada: para recuperá-los, faça lá um backup do banco de dados e restaure-o em {destino}, ou crie manualmente o que falta.',
    },
    'traslado.pg_dueno_no_copiado':
      'Não foi possível copiar o usuário {usuario}, dono do banco de dados, para {destino}: o projeto que o usa não conseguirá entrar. Crie-o lá com a mesma senha e devolva-lhe o banco de dados: {sql} Depois, dentro do banco de dados: {sqlEnBase}',
    'traslado.pg_roles_sin_copiar': {
      uno: 'O banco de dados também era usado pelo usuário {lista}, que não existe em {destino}: só o dono de cada banco de dados é copiado. Para que volte a entrar, crie-o lá com sua senha ({sql}) e conceda de novo suas permissões com GRANT.',
      varios:
        'O banco de dados também era usado pelos usuários {lista}, que não existem em {destino}: só o dono de cada banco de dados é copiado. Para que voltem a entrar, crie-os lá com suas senhas ({sql}) e conceda de novo suas permissões com GRANT.',
    },
    'traslado.sin_comprobar':
      'Não foi possível verificar se o banco de dados chegou completo nem copiar seus usuários para {destino}. No MySQL e no MariaDB, suas rotinas, triggers e eventos também não foram copiados: continuam em {origen}, que não foi alterada. Compare suas tabelas, views e rotinas com as de {origen}, que não foi alterada, e crie em {destino} o usuário que o projeto usa.',
    'traslado.con_definer':
      'Tem views, rotinas ou triggers com DEFINER, e os usuários não são copiados para {destino}: crie-os lá ou mude o DEFINER.',
    'traslado.proyecto_en_origen':
      'O projeto {proyecto} continua conectado a {origen} (porta {puertoOrigen}), que não foi alterada. Para que use {destino}, mude a porta do banco de dados para {puertoDestino} no seu {archivo}: o nome do banco, o usuário e a senha são os mesmos.',
  },
  env: {
    titulo: 'Projetos que continuam na instância anterior',
    ayuda:
      'O banco de dados deles foi copiado corretamente para {destino}, mas a configuração ainda aponta para {origen}, que não foi alterada. É possível apontá-los para a nova instância daqui: antes de gravar, será mostrado o que muda.',
    detalle: 'Banco {base} · porta {puertoOrigen} → {puertoDestino}',
    apuntar: 'Apontar para {destino}',
    leyendo: 'Lendo o .env do projeto…',
    escribiendo: 'Gravando o .env…',
    archivo: 'Arquivo que muda:',
    linea: 'Linha {n}',
    antes: 'Antes',
    despues: 'Depois',
    nota: 'Só essas linhas mudam; o resto do arquivo fica exatamente igual. Antes de gravar, uma cópia do .env atual é salva na pasta de dados do WolfCore Dev.',
    confirmar: 'Gravar a alteração',
    hecho: {
      one: '{proyecto} já aponta para {destino}: {n} linha do seu .env foi alterada.',
      few: '{proyecto} já aponta para {destino}: {n} linhas do seu .env foram alteradas.',
      many: '{proyecto} já aponta para {destino}: {n} linhas do seu .env foram alteradas.',
      other: '{proyecto} já aponta para {destino}: {n} linhas do seu .env foram alteradas.',
    } satisfies FormasPlural,
    copiaGuardada: 'Uma cópia do .env anterior foi salva.',
    cacheLaravel:
      'Este projeto tem a configuração do Laravel em cache (bootstrap/cache/config.php): a alteração só tem efeito depois de executar este comando na pasta do projeto. O WolfCore Dev não o executa por você.',
    falloTitulo: 'Não foi possível alterar o .env',
    falloQueHacer:
      'O arquivo não foi modificado. É possível tentar de novo ou mudar a porta manualmente no .env do projeto.',
    herramienta: 'Mudança de versão de um banco de dados',
    manualTitulo: 'Este precisa ser alterado manualmente',
    manualPasos:
      'Para que use {destino}, abra {archivo} e deixe a porta do banco de dados em {puertoDestino} (por exemplo: {ejemplo}). O nome do banco, o usuário e a senha são os mesmos.',
    motivos: {
      no_confiado:
        'O projeto não está marcado como confiável, por isso o WolfCore Dev não modifica seus arquivos. Confie nele para fazer a alteração daqui, ou faça-a manualmente.',
      wp_config:
        'Este projeto guarda a conexão em wp-config.php, um arquivo que o WolfCore Dev não modifica.',
      sin_env: 'Este projeto não tem um arquivo .env.',
      env_local:
        'O servidor do banco de dados está declarado em .env.local, que tem prioridade sobre .env. O WolfCore Dev não modifica esse arquivo.',
      no_normal:
        'O .env deste projeto é um link ou está fora da pasta dele, e o WolfCore Dev não grava através de links.',
      no_legible:
        'O .env é grande demais ou está em uma codificação que não pode ser editada com segurança.',
      sin_puerto:
        'O .env não declara a porta do banco de dados (usa a padrão do motor), então não há uma linha para alterar.',
      valor_distinto:
        'A porta declarada no .env não é a de {origen} ({puertoOrigen}); talvez já tenha sido alterada.',
    },
  },
};
