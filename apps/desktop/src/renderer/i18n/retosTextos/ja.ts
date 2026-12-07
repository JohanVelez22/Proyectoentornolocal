import type { TextosRetos } from './tipos';

/** Explicaciones y preguntas de los retos en este idioma, traducidas del inglés. */
export const retosJa: TextosRetos = {
  'js-typeof-null': {
    explicacion:
      'typeof null は "object" を返します。これは JavaScript の歴史的なバグで、互換性のためにそのまま残されています。',
  },
  'js-suma-texto': {
    explicacion:
      '+ のどちらかのオペランドが文字列なら、+ は連結を行います。1 は "1" に変換され、結果は "12" になります。',
  },
  'js-length': {
    explicacion: 'length は要素の数で、ここでは 3 です。インデックスは 0 から 2 までです。',
  },
  'js-join': {
    explicacion:
      'join は、指定した区切り文字で要素をつなげて 1 つの文字列にします。split はその逆です（文字列に対して使います）。',
  },
  'js-const': {
    explicacion:
      'const は再代入できません。2 行目で TypeError が発生します。値が変わる場合は let を使いましょう。',
  },
  'js-coma-flotante': {
    explicacion:
      '数値は 2 進の浮動小数点数なので、0.1 + 0.2 は 0.30000000000000004 になり、0.3 とは等しくなりません。',
  },
  'js-sort': {
    explicacion:
      '関数なしの sort() は文字列として比較するため、"10" が "2" より前に来ます。数値の場合は sort((a, b) => a - b) を使います。',
  },
  'js-bloque': {
    explicacion:
      'let はブロックスコープです。波括弧の中の x は別の変数なので、外側の x は 5 のままです。',
  },
  'js-filter': {
    explicacion:
      'filter は、条件を満たす要素だけを集めた新しい配列を返します。map はすべての要素を変換し、find は最初の 1 つだけを返します。',
  },
  'js-undefined-prop': {
    explicacion:
      'usuario.direccion は undefined で、undefined から .calle を読むと TypeError になります。usuario.direccion?.calle ならこれを避けられます。',
  },
  'js-multiplica-texto': {
    explicacion: '+ と違い、* 演算子は常に数値に変換します。"5" * "2" は 10 です。',
  },
  'js-typeof-nan': {
    explicacion:
      'NaN（「数値ではない」）は、意外にも number 型の値です。判定には Number.isNaN() を使います。',
  },
  'js-var-timeout': {
    explicacion:
      'var は繰り返しごとに変数を作りません。setTimeout が実行されるころにはループが終わっていて、i は 3 です。let を使えば 0 1 2 と表示されます。',
  },
  'js-microtarea': {
    explicacion:
      '解決済みの Promise の then はマイクロタスクとして、現在のコードが終わった後に実行されます。先に a と c、その後に b です。',
  },
  'js-spread': {
    explicacion:
      'スプレッド構文 (...) は original のプロパティをコピーします。後ろに書いた edad がそれを上書きします。',
  },
  'js-await': {
    explicacion:
      'async 関数は Promise を返します。4 行目に await が足りません（const valor = await cargar();）。これがないと「[object Promise]1」と表示されます。',
  },
  'py-len': {
    explicacion: 'len は文字数を数えます。h、o、l、a で 4 です。',
  },
  'py-division-entera': {
    explicacion: '// は切り捨て除算です。7 // 2 は 3 になります。通常の除算 7 / 2 なら 3.5 です。',
  },
  'py-repetir': {
    explicacion: '文字列に整数を掛けると、その回数だけ繰り返します。"ab" が 3 回です。',
  },
  'py-append': {
    explicacion:
      'append はリストの末尾に追加します。Python のリストに push はありません。add は集合用で、insert は位置も指定する必要があります。',
  },
  'py-dos-puntos': {
    explicacion: 'if の末尾にコロンがありません（2 行目）。if edad >= 18: と書きます。',
  },
  'py-indice-negativo': {
    explicacion: '負のインデックスは末尾から数えます。-1 は最後の要素です。',
  },
  'py-bool-vacio': {
    explicacion: 'Python では、空の文字列は 0、None、[]、{} と同じく「偽」として扱われます。',
  },
  'py-potencia': {
    explicacion:
      '** はべき乗です。Python の ^ はビット単位の XOR（排他的論理和）で、べき乗ではありません。',
  },
  'py-str-int': {
    explicacion:
      '文字列と整数は足せません（4 行目で TypeError）。f"Total: {total}" か str(total) を使いましょう。',
  },
  'py-flotante': {
    explicacion:
      'ほとんどの言語と同じく、0.1 + 0.2 は 0.30000000000000004 になります。小数を比較するには math.isclose() を使います。',
  },
  'py-comprension-if': {
    explicacion: 'i % 2 は奇数のとき 1（真）になります。0 から 4 までだと、残るのは 1 と 3 です。',
  },
  'py-sorted': {
    explicacion:
      'sorted() は新しいリストを返し、元のリストは変更しません。numeros.sort() なら元のリストが変わります（戻り値は None）。',
  },
  'py-defecto-mutable': {
    explicacion:
      'デフォルト値の [] は関数を定義したときに 1 度だけ作られ、呼び出しの間で共有されます。lista=None とし、関数の中で作成しましょう。',
  },
  'py-referencia': {
    explicacion:
      'b = a はリストをコピーしません。両方の名前が同じリストを指します。コピーするには a.copy() または list(a) を使います。',
  },
  'py-items': {
    explicacion:
      'items() は (キー, 値) のペアを返し、nombre と edad に展開されます。entries は Python にはありません。',
  },
  'py-global': {
    explicacion:
      '関数の中で contador に代入すると Python はそれをローカル変数として扱うため、3 行目で値を持つ前に読み取ってしまいます（UnboundLocalError）。global contador が必要です。',
  },
  'php-strlen': {
    explicacion: 'strlen は文字列の長さを返します。ここでは 4 です。',
  },
  'php-suma-texto': {
    explicacion:
      'PHP の + は常に足し算です。数字の文字列 "5" は 5 に変換されます。文字列の連結にはドット (.) を使います。',
  },
  'php-interpolacion': {
    explicacion:
      '二重引用符の中では、PHP は変数を展開します。単一引用符なら「Hola $nombre」と表示されます。',
  },
  'php-count': {
    explicacion:
      'count() は配列の要素数を数えます。strlen は文字列用で、length と size は PHP の関数ではありません。',
  },
  'php-punto-y-coma': {
    explicacion:
      '2 行目の末尾にセミコロンがありません。PHP は問題に気づいた 3 行目で「unexpected token echo」と報告します。',
  },
  'php-division': {
    explicacion:
      '割り切れない場合、/ は小数を返します。ここでは 2.5 です。整数の除算には intdiv(10, 4) を使います。',
  },
  'php-comparacion-8': {
    explicacion:
      'PHP 8 以降、数値と数字でない文字列を比較すると文字列として比較されるため、"0" と "a" は等しくありません。PHP 7 では true でした。',
  },
  'php-precedencia-punto': {
    explicacion:
      'PHP 8 以降、+ と - はドットより優先順位が高くなりました。先に 3 + 2 が計算されてから連結されます。PHP 7 では型エラーでした。',
  },
  'php-array-filter': {
    explicacion:
      '=== は値と型を比較します。偶数は余りが 0 です。= 1 つだと代入になり、ここでは構文エラーです。',
  },
  'php-argumentos': {
    explicacion:
      'doble() は引数を 1 つ必要としますが、5 行目では引数なしで呼び出しています。ArgumentCountError になります。',
  },
  'php-repeat': {
    explicacion:
      'str_repeat は「ab」を 2 回繰り返し、strtoupper は「c」を大文字にします。ドットでそれらをつなぎます。',
  },
  'php-referencia-foreach': {
    explicacion:
      '最初の foreach の後も、$v は $a[2] への参照のままです。2 つ目の foreach は各値を $a[2] に書き込みます。1、次に 2、最後に自分自身（2）です。参照渡しの foreach の後には unset($v) を実行しましょう。',
  },
  'php-intdiv': {
    explicacion:
      'intdiv(7, 2) は 3 で、% はドットより優先順位が高いため 7 % 3 は 1 です。結果は「3 1」になります。',
  },
  'php-null-coalescing': {
    explicacion:
      '?? は、左の値が存在して null でなければそれを返し、そうでなければ右の値を返します。',
  },
  'php-promocion': {
    explicacion:
      'コンストラクタのプロパティ昇格（PHP 8）では、public int $x のように可視性を書くだけで $x の宣言と代入が行われます。',
  },
  'php-privada': {
    explicacion:
      'このプロパティは private なので、クラスの外からは読み取れません（6 行目、「Cannot access private property」）。getNombre() メソッドを追加するか、public にしましょう。',
  },
  'sql-count': {
    explicacion: 'COUNT(*) は NULL を含む行も含めて、すべての行を数えます。結果は 4 です。',
  },
  'sql-where': {
    explicacion: 'WHERE は Cali の行だけを残します。Luis の行です。',
  },
  'sql-count-distinct': {
    explicacion: 'DISTINCT は重複を取り除きます。Bogotá、Cali、Medellín の 3 つです。',
  },
  'sql-completa-where': {
    explicacion:
      'WHERE は行を絞り込みます。HAVING は（GROUP BY の後で）グループを絞り込みます。IF と WHEN はここでは使えません。',
  },
  'sql-order-by': {
    explicacion: 'BY が足りません。ORDER BY nombre と書きます（4 行目）。',
  },
  'sql-count-columna': {
    explicacion: 'COUNT(列) は NULL を数えません。Juan の edad は空なので、結果は 3 です。',
  },
  'sql-group-by': {
    explicacion:
      'GROUP BY は都市ごとに 1 グループを作ります。Bogotá は顧客が 2 人で、降順に並べると先頭になります。',
  },
  'sql-igual-null': {
    explicacion:
      'NULL と等しいものはありません（NULL 自身も同じです）。比較結果は「不明」となり、行は 1 つも返りません。WHERE edad IS NULL と書きます。',
  },
  'sql-avg': {
    explicacion:
      'AVG は NULL を無視します。(30 + 25 + 41) / 3 = 32 です。DBMS によっては 32.0 と表示されます。',
  },
  'sql-having': {
    explicacion: 'GROUP BY の後で集計関数 (COUNT) の結果で絞り込むには、HAVING を使います。',
  },
  'sql-coalesce': {
    explicacion:
      'COALESCE は、最初に見つかった NULL でない値を返します。Juan の edad は NULL なので、結果は 0 です。',
  },
  'sql-join-suma': {
    explicacion:
      'JOIN は各注文を顧客と結び付けます。Ana は 2 件の注文（100 + 50）があり、合計が最大です。',
  },
  'sql-left-join': {
    explicacion:
      'LEFT JOIN はすべての顧客を残します。Ana は 2 回（注文が 2 件）、Luis、Eva、Juan は 1 回ずつ表示され、合計 5 行です。',
  },
  'sql-in-subconsulta': {
    explicacion:
      'サブクエリは複数の行（1、1、3）を返すので、IN が必要です。= では、単一の値を期待するため多くの DBMS でエラーになります。',
  },
  'sql-agregado-where': {
    explicacion:
      '集計関数は WHERE では使えません（3 行目）。サブクエリを使います。WHERE edad > (SELECT AVG(edad) FROM clientes)',
  },
  'sql-group-by-columna': {
    explicacion:
      'nombre は GROUP BY に含まれておらず、集計関数の中にもありません（1 行目）。PostgreSQL と MySQL（デフォルトの ONLY_FULL_GROUP_BY が有効な場合）はこれを拒否します。SQLite は許可しますが、選ばれる名前は任意です。',
  },
  'git-init': {
    explicacion: 'git init は、空のリポジトリを含む .git フォルダーを作成します。',
    pregunta: '現在のフォルダーに新しいリポジトリを作成するコマンドはどれですか？',
  },
  'git-status': {
    explicacion:
      'git status は、ステージしていない変更、ステージ済みの変更、新しいファイルなど、現在の状態をまとめて表示します。',
    pregunta:
      'どのファイルが変更され、どれがコミット用にステージされているかを表示するコマンドはどれですか？',
  },
  'git-commit-m': {
    explicacion: '-m（または --message）を使うと、エディターを開かずにメッセージを指定できます。',
    pregunta: 'メッセージを同じ行に書いてコミットします。',
  },
  'git-push': {
    explicacion:
      'git push は、あなたのコミットをリモートに送ります。pull と fetch はその逆で、取得するコマンドです。',
    pregunta: 'あなたのコミットをリモートブランチにアップロードするコマンドはどれですか？',
  },
  'git-switch-c': {
    explicacion:
      'git switch -c は、ブランチを作成してそのブランチに切り替えます。checkout の場合は git checkout -b でした。',
    pregunta: 'ブランチを作成して、1 ステップでそのブランチに切り替えます。',
  },
  'git-fetch': {
    explicacion: 'fetch はダウンロードだけを行います。pull は fetch + merge（または rebase）です。',
    pregunta: 'リモートの変更を、自分のブランチにマージせずに取得するコマンドはどれですか？',
  },
  'git-restore': {
    explicacion:
      'git restore ファイル は、ファイルをステージ済みの状態、または最後のコミットの状態に戻します。reset --hard はすべての作業を破棄してしまいます。',
    pregunta: 'app.js のステージしていない変更を破棄します。',
  },
  'git-restore-staged': {
    explicacion: '--staged はファイルのステージを解除するだけで、変更は作業フォルダーに残ります。',
    pregunta: '変更を失わずに、app.js をステージから外します。',
  },
  'git-stash': {
    explicacion: 'git stash は変更を脇によけ、git stash pop はそれを元に戻します。',
    pregunta: '作業途中の変更を一時的に退避してブランチを切り替え、後で元に戻します。',
  },
  'git-log-oneline': {
    explicacion:
      '--oneline は、各コミットの短い ID とタイトルを表示します。-1 なら最後の 1 件だけを表示します。',
    pregunta: 'コミットごとに 1 行で履歴を表示します。',
  },
  'git-reset-soft': {
    explicacion:
      '--soft はブランチを 1 つ前のコミットに戻し、変更はステージされた状態のまま残します。--hard は変更を削除し、revert は別のコミットを作成します。',
    pregunta: '最後の（まだ公開していない）コミットを、変更をステージしたまま取り消します。',
  },
  'git-revert': {
    explicacion:
      'revert は、逆の内容を持つ新しいコミットを作成します。共有された履歴は変わらないので、誰も作業を失いません。',
    pregunta: 'すでに公開したコミットを、履歴を書き換えずに取り消します。',
  },
  'git-resuelto': {
    explicacion:
      'git add で解決済みのバージョンをステージし、その後 git commit（または git merge --continue）でマージを完了します。',
    pregunta: 'マージ中に競合したファイルを編集した後、解決済みの印を付けるものはどれですか？',
  },
  'git-amend': {
    explicacion:
      '--amend は直前のコミットを置き換えます。すでに共有したコミットには使わないでください。',
    pregunta: '最後の（まだ公開していない）コミットのメッセージを変更します。',
  },
  'git-cherry-pick': {
    explicacion:
      'cherry-pick は、そのコミットの変更を、現在のブランチ上の新しいコミットとして適用します。',
    pregunta: '別のブランチから 1 つのコミットだけを現在のブランチに取り込みます。',
  },
  'git-diff-staged': {
    explicacion:
      'git diff だけだと、作業フォルダーとステージ済みの変更を比較します。--staged（または --cached）は、ステージ済みの変更と最後のコミットを比較します。',
    pregunta: 'ステージ済みの変更と最後のコミットの間で何が変わったかを確認します。',
  },
};
