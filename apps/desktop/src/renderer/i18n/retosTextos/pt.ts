import type { TextosRetos } from './tipos';

/** Explicaciones y preguntas de los retos en este idioma, traducidas del inglés. */
export const retosPt: TextosRetos = {
  'js-typeof-null': {
    explicacion:
      'typeof null retorna "object": é um bug histórico do JavaScript mantido por compatibilidade.',
  },
  'js-suma-texto': {
    explicacion:
      'Se um dos operandos de + for uma string, + concatena: 1 vira "1" e o resultado é "12".',
  },
  'js-length': {
    explicacion: 'length é o número de elementos: 3. Os índices vão de 0 a 2.',
  },
  'js-join': {
    explicacion:
      'join transforma os elementos em uma única string com o separador indicado. split faz o contrário (em uma string).',
  },
  'js-const': {
    explicacion:
      'Uma const não pode ser reatribuída: a linha 2 lança um TypeError. Use let se o valor mudar.',
  },
  'js-coma-flotante': {
    explicacion:
      'Os números são de ponto flutuante binário: 0.1 + 0.2 dá 0.30000000000000004, então não é igual a 0.3.',
  },
  'js-sort': {
    explicacion:
      'sort() sem função compara como strings: "10" vem antes de "2". Para números: sort((a, b) => a - b).',
  },
  'js-bloque': {
    explicacion:
      'let tem escopo de bloco: o x dentro das chaves é outra variável. Fora dele, continua valendo 5.',
  },
  'js-filter': {
    explicacion:
      'filter retorna um novo array com os elementos que passam no teste. map transformaria todos; find retorna apenas o primeiro.',
  },
  'js-undefined-prop': {
    explicacion:
      'usuario.direccion é undefined e ler .calle de undefined lança um TypeError. usuario.direccion?.calle evita isso.',
  },
  'js-multiplica-texto': {
    explicacion: 'Diferente de +, o operador * sempre converte para número: "5" * "2" é 10.',
  },
  'js-typeof-nan': {
    explicacion:
      'NaN («not a number») é, curiosamente, um valor do tipo number. Use Number.isNaN() para detectá-lo.',
  },
  'js-var-timeout': {
    explicacion:
      'var não cria uma variável por iteração: quando os timeouts rodam, o laço já terminou e i vale 3. Com let seria impresso 0 1 2.',
  },
  'js-microtarea': {
    explicacion:
      'O then de uma promise resolvida roda como microtarefa, depois que o código atual termina: primeiro a e c, depois b.',
  },
  'js-spread': {
    explicacion:
      'A sintaxe spread (...) copia as propriedades de original; a edad escrita depois a sobrescreve.',
  },
  'js-await': {
    explicacion:
      'Uma função async retorna uma promise: na linha 4 falta await (const valor = await cargar();). Sem ele, é impresso «[object Promise]1».',
  },
  'py-len': {
    explicacion: 'len conta os caracteres: h, o, l, a são 4.',
  },
  'py-division-entera': {
    explicacion: '// é a divisão inteira: 7 // 2 é 3. A divisão normal 7 / 2 daria 3.5.',
  },
  'py-repetir': {
    explicacion: 'Multiplicar uma string por um inteiro a repete: "ab" três vezes.',
  },
  'py-append': {
    explicacion:
      'append adiciona ao final da lista. As listas do Python não têm push; add é dos conjuntos e insert também precisa de uma posição.',
  },
  'py-dos-puntos': {
    explicacion: 'Falta os dois-pontos no final do if (linha 2): if edad >= 18:',
  },
  'py-indice-negativo': {
    explicacion: 'Índices negativos contam a partir do final: -1 é o último elemento.',
  },
  'py-bool-vacio': {
    explicacion: 'Uma string vazia é falsy em Python, assim como 0, None, [] e {}.',
  },
  'py-potencia': {
    explicacion: '** é a exponenciação. Em Python, ^ é o XOR bit a bit, não uma potência.',
  },
  'py-str-int': {
    explicacion:
      'Não é possível somar uma string e um int (TypeError na linha 4). Use f"Total: {total}" ou str(total).',
  },
  'py-flotante': {
    explicacion:
      'Como na maioria das linguagens, 0.1 + 0.2 dá 0.30000000000000004. Use math.isclose() para comparar decimais.',
  },
  'py-comprension-if': {
    explicacion: 'i % 2 é 1 (verdadeiro) para números ímpares: de 0 a 4, sobram 1 e 3.',
  },
  'py-sorted': {
    explicacion:
      'sorted() retorna uma nova lista e não mexe na original. numeros.sort() a alteraria (e retornaria None).',
  },
  'py-defecto-mutable': {
    explicacion:
      'O valor padrão [] é criado uma única vez, quando a função é definida, e compartilhado entre as chamadas. Use lista=None e crie-a dentro da função.',
  },
  'py-referencia': {
    explicacion:
      'b = a não copia a lista: os dois nomes apontam para a mesma. Use a.copy() ou list(a) para copiá-la.',
  },
  'py-items': {
    explicacion:
      'items() fornece pares (chave, valor) que são desempacotados em nombre e edad. entries não existe em Python.',
  },
  'py-global': {
    explicacion:
      'Ao atribuir contador dentro da função, ela passa a ser local, então a linha 3 a lê antes de ter valor (UnboundLocalError). É preciso global contador.',
  },
  'php-strlen': {
    explicacion: 'strlen retorna o comprimento da string: 4.',
  },
  'php-suma-texto': {
    explicacion:
      'Em PHP, + é sempre soma: a string numérica "5" vira 5. Strings são unidas com o ponto (.).',
  },
  'php-interpolacion': {
    explicacion:
      'Entre aspas duplas, o PHP substitui as variáveis. Com aspas simples seria impresso «Hola $nombre».',
  },
  'php-count': {
    explicacion:
      'count() conta os elementos de um array. strlen é para strings; length e size não são funções do PHP.',
  },
  'php-punto-y-coma': {
    explicacion:
      'Falta o ponto e vírgula no final da linha 2. O PHP aponta a linha 3 («unexpected token echo») porque é lá que ele percebe o problema.',
  },
  'php-division': {
    explicacion:
      '/ retorna um float quando a divisão não é exata: 2.5. Use intdiv(10, 4) para divisão inteira.',
  },
  'php-comparacion-8': {
    explicacion:
      'Desde o PHP 8, comparar um número com uma string não numérica compara os dois como strings: "0" não é "a". No PHP 7 dava true.',
  },
  'php-precedencia-punto': {
    explicacion:
      'Desde o PHP 8, + e - têm precedência maior que o ponto: 3 + 2 é calculado primeiro e depois o resultado é concatenado. No PHP 7 era um erro de tipo.',
  },
  'php-array-filter': {
    explicacion:
      '=== compara valor e tipo: os números pares têm resto 0. Um único = seria uma atribuição e aqui é um erro de sintaxe.',
  },
  'php-argumentos': {
    explicacion:
      'doble() precisa de um argumento e a linha 5 a chama sem nenhum: ArgumentCountError.',
  },
  'php-repeat': {
    explicacion:
      'str_repeat repete «ab» duas vezes e strtoupper deixa «c» em maiúscula; o ponto os une.',
  },
  'php-referencia-foreach': {
    explicacion:
      'Depois do primeiro foreach, $v continua sendo uma referência a $a[2]. O segundo foreach grava cada valor em $a[2]: 1, depois 2 e depois ele mesmo (2). Use unset($v) após um foreach por referência.',
  },
  'php-intdiv': {
    explicacion:
      'intdiv(7, 2) é 3 e % tem precedência maior que o ponto: 7 % 3 é 1. Resultado «3 1».',
  },
  'php-null-coalescing': {
    explicacion:
      '?? retorna o valor da esquerda se ele existir e não for null; caso contrário, o da direita.',
  },
  'php-promocion': {
    explicacion:
      'A promoção de propriedades no construtor (PHP 8) declara e atribui $x só de escrever a visibilidade: public int $x.',
  },
  'php-privada': {
    explicacion:
      'A propriedade é private: não pode ser lida fora da classe (linha 6, «Cannot access private property»). Adicione um método getNombre() ou torne-a public.',
  },
  'sql-count': {
    explicacion: 'COUNT(*) conta todas as linhas, inclusive as que têm NULL: 4.',
  },
  'sql-where': {
    explicacion: 'WHERE mantém apenas as linhas de Cali: a do Luis.',
  },
  'sql-count-distinct': {
    explicacion: 'DISTINCT remove as repetidas: Bogotá, Cali e Medellín são 3.',
  },
  'sql-completa-where': {
    explicacion:
      'WHERE filtra linhas. HAVING filtra grupos (depois do GROUP BY); IF e WHEN não vão aí.',
  },
  'sql-order-by': {
    explicacion: 'Falta o BY: o correto é ORDER BY nombre (linha 4).',
  },
  'sql-count-columna': {
    explicacion: 'COUNT(coluna) ignora os NULL: o Juan não tem idade, então dá 3.',
  },
  'sql-group-by': {
    explicacion:
      'GROUP BY cria um grupo por cidade; Bogotá tem 2 clientes e vem primeiro na ordenação decrescente.',
  },
  'sql-igual-null': {
    explicacion:
      'Nada é igual a NULL (nem o próprio NULL): a comparação é desconhecida e nenhuma linha é retornada. Escreva WHERE edad IS NULL.',
  },
  'sql-avg': {
    explicacion: 'AVG ignora os NULL: (30 + 25 + 41) / 3 = 32. Alguns bancos exibem 32.0.',
  },
  'sql-having': {
    explicacion:
      'Para filtrar pelo resultado de uma função de agregação (COUNT) depois do GROUP BY, use HAVING.',
  },
  'sql-coalesce': {
    explicacion:
      'COALESCE retorna o primeiro valor que não é NULL: o Juan tem idade NULL, então o resultado é 0.',
  },
  'sql-join-suma': {
    explicacion:
      'JOIN associa cada pedido ao seu cliente; a Ana tem dois pedidos (100 + 50) e a maior soma.',
  },
  'sql-left-join': {
    explicacion:
      'LEFT JOIN mantém todos os clientes: a Ana aparece duas vezes (dois pedidos) e Luis, Eva e Juan uma vez cada: 5 linhas.',
  },
  'sql-in-subconsulta': {
    explicacion:
      'A subconsulta retorna várias linhas (1, 1, 3): é preciso usar IN. Com = a maioria dos bancos dá erro, pois espera um único valor.',
  },
  'sql-agregado-where': {
    explicacion:
      'Funções de agregação não podem ser usadas no WHERE (linha 3). Use uma subconsulta: WHERE edad > (SELECT AVG(edad) FROM clientes).',
  },
  'sql-group-by-columna': {
    explicacion:
      'nombre não está no GROUP BY nem dentro de uma função de agregação (linha 1): PostgreSQL e MySQL (com ONLY_FULL_GROUP_BY, o padrão) o rejeitam. O SQLite permite, mas o nome que ele escolhe é arbitrário.',
  },
  'git-init': {
    explicacion: 'git init cria a pasta .git com um repositório vazio.',
    pregunta: 'Qual comando cria um novo repositório na pasta atual?',
  },
  'git-status': {
    explicacion:
      'git status resume o estado: alterações não preparadas e preparadas e arquivos novos.',
    pregunta: 'Qual comando mostra quais arquivos mudaram e quais estão preparados para o commit?',
  },
  'git-commit-m': {
    explicacion: '-m (ou --message) informa a mensagem sem abrir o editor.',
    pregunta: 'Fazer um commit com a mensagem na mesma linha:',
  },
  'git-push': {
    explicacion:
      'git push envia seus commits para o remoto. pull e fetch fazem o contrário: baixam.',
    pregunta: 'Qual comando envia seus commits para a branch remota?',
  },
  'git-switch-c': {
    explicacion: 'git switch -c cria a branch e muda para ela. Com checkout era git checkout -b.',
    pregunta: 'Criar uma branch e mudar para ela em um só passo:',
  },
  'git-fetch': {
    explicacion: 'fetch apenas baixa; pull é fetch + merge (ou rebase).',
    pregunta: 'Qual comando baixa as alterações do remoto SEM mesclá-las na sua branch?',
  },
  'git-restore': {
    explicacion:
      'git restore arquivo devolve o arquivo ao estado preparado ou ao último commit. reset --hard descartaria TODO o trabalho.',
    pregunta: 'Descartar as alterações NÃO preparadas em app.js:',
  },
  'git-restore-staged': {
    explicacion:
      '--staged apenas tira o arquivo da área de preparação; as alterações continuam na pasta de trabalho.',
    pregunta: 'Tirar app.js da área de preparação sem perder suas alterações:',
  },
  'git-stash': {
    explicacion: 'git stash as guarda de lado; git stash pop as recupera.',
    pregunta: 'Guardar alterações pela metade para trocar de branch e recuperá-las depois:',
  },
  'git-log-oneline': {
    explicacion:
      '--oneline mostra o id curto e o título de cada commit. -1 mostraria apenas o último.',
    pregunta: 'Ver o histórico com uma linha por commit:',
  },
  'git-reset-soft': {
    explicacion:
      '--soft move a branch um commit para trás e mantém as alterações preparadas. --hard as apagaria; revert criaria outro commit.',
    pregunta: 'Desfazer o último commit (ainda não publicado) mantendo as alterações preparadas:',
  },
  'git-revert': {
    explicacion:
      'revert cria um novo commit com o oposto: o histórico compartilhado não muda, então ninguém perde trabalho.',
    pregunta: 'Desfazer um commit JÁ publicado sem reescrever o histórico:',
  },
  'git-resuelto': {
    explicacion:
      'git add prepara a versão resolvida; depois git commit (ou git merge --continue) conclui o merge.',
    pregunta:
      'Depois de editar um arquivo com conflito durante um merge, o que o marca como resolvido?',
  },
  'git-amend': {
    explicacion: '--amend substitui o último commit; não o use em commits já compartilhados.',
    pregunta: 'Alterar a mensagem do último commit (ainda não publicado):',
  },
  'git-cherry-pick': {
    explicacion: 'cherry-pick aplica as alterações desse commit como um novo commit na sua branch.',
    pregunta: 'Trazer um único commit de outra branch para a atual:',
  },
  'git-diff-staged': {
    explicacion:
      'git diff sozinho compara a pasta de trabalho com o que está preparado; --staged (ou --cached) compara o que está preparado com o último commit.',
    pregunta: 'Ver o que mudou entre o que está preparado e o último commit:',
  },
};
