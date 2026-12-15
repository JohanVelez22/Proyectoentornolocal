import type { TextosP7 } from './es';

/** P7 (ja). Misma forma que `es.ts`. */
export const p7Ja: TextosP7 = {
  codigos: {
    'herramientas.juego_solucion_bloqueada':
      '解答は {intentos} 回挑戦した後に表示されます。先にヒントを求めることもできます。',
    'herramientas.juego_sin_confirmar':
      '進捗を削除する前に確認してください。この操作は元に戻せません。',
  },
  ui: {
    modos: {
      editor: 'フリーエディター',
      guiados: 'ガイド付きチャレンジ',
      repaso: 'クイック復習',
    },
    editor: {
      sqlAyuda:
        'SQL はメモリ上の一時的な SQLite データベースで実行され、実際のデータベースには一切触れません。テーブルが必要な場合は「標準入力」で作成してください。',
      goAyuda: 'Go は実行前にコンパイルされます。初回は時間がかかることがあります。',
      compilacion: 'プログラムをコンパイルできませんでした。コンパイラの出力は次のとおりです:',
      instalar: 'インストール',
      faltaSql:
        'SQL は Python に付属する SQLite を使用します。利用するには Python をインストールしてください。',
      faltaBash:
        'Bash は WolfCore Dev からはインストールされません。Git for Windows (git-scm.com) に含まれています。インストールしてからこのツールを開き直してください。',
    },
    intro:
      '入力を読み取り、答えを出力するプログラムを書いてください。このコンピューター上でチャレンジの各テストとともに実行され、出力が期待される結果と比較されます。',
    marcador: {
      aria: 'あなたの進捗',
      puntos: 'ポイント',
      racha: '連続日数',
      mejor: '最高: {n}',
      retos: 'クリアしたチャレンジ',
      de: '{a} / {b}',
      insignias: 'バッジ',
      faltan: '{rango} まであと {n} ポイント',
      rangoMaximo: '最高ランクに到達しました',
    },
    rangos: ['見習い', '実践者', '熟練', '上級', 'マスター'],
    sonido: 'チャレンジをクリアしたときに音を鳴らす',
    reiniciar: {
      boton: '進捗を削除',
      titulo: 'すべての進捗を削除しますか?',
      texto:
        'ポイント、連続記録、バッジ、クリアしたチャレンジが削除されます。この操作は元に戻せません。',
      confirmar: '進捗を削除',
      cancelar: 'キャンセル',
      hecho: '進捗を削除しました。',
      motivo: '削除する進捗はまだありません。',
    },
    mapa: {
      lenguajes: '言語',
      aria: '{lenguaje} のチャレンジ',
      niveles: {
        n1: '基礎',
        n2: '中級',
        n3: '上級',
      },
      estados: {
        superado: 'クリア済み',
        abierto: '挑戦可能',
        bloqueado: 'ロック中',
      },
      nodo: 'チャレンジ {n}: {titulo}。{estado}',
      sinInstalar: '未インストール',
    },
    reto: {
      cabecera: 'チャレンジ {n} · {nivel}',
      puntos: '{n} ポイント',
      enIngles: 'この問題文はまだお使いの言語に翻訳されていません。英語で表示しています。',
      ejemplos: '例',
      datos: 'サンプルデータ',
      entrada: '入力',
      esperado: '期待される出力',
      obtenido: 'あなたの出力',
      sinSalida: '(なし)',
      editorAria: 'チャレンジのコード',
      comprobar: 'チェック',
      comprobando: 'チェック中…',
      detener: '停止',
      restablecer: 'コードをリセット',
      pista: 'ヒントを求める ({n} / {total})',
      sinPistas: 'このチャレンジのヒントはすべて表示済みです。',
      pistaTitulo: 'ヒント {n}',
      pistaCoste: 'ヒント 1 つにつき、チャレンジのポイントが 20% 減ります。',
      verSolucion: '解答を見る',
      solucion: '解答',
      solucionMotivo: '{n} 回挑戦した後に利用できます。',
      solucionCoste: 'クリアする前に解答を見ると、このチャレンジのポイントは 10% だけになります。',
      usarSolucion: 'エディターにコピー',
      vacio: 'チェックする前にコードを書いてください。',
      instaleMotivo: 'このチャレンジをチェックするには {lenguaje} をインストールしてください。',
      atajo: 'Ctrl+Enter でチェック',
      siguiente: '次のチャレンジ',
      bloqueado: 'これを開くには、前のチャレンジのいずれかをクリアしてください。',
    },
    resultado: {
      resumen: '{b} 件中 {a} 件のテストに合格',
      superado: 'チャレンジクリア',
      ganados: '+{n} ポイント',
      yaSuperado: 'このチャレンジはすでにクリア済みです。ポイントは再加算されません。',
      compilacion: 'プログラムをコンパイルできませんでした',
      detenido: 'チェックを停止しました。挑戦回数には数えません。',
      prueba: 'テスト {n}',
      oculta: '非公開',
      estados: {
        pasa: '正解',
        falla: '出力が異なります',
        error: 'エラーで終了',
        plazo: '時間切れ',
        detenido: '停止',
        sin_ejecutar: '未実行',
      },
      error: 'エラー',
      ocultaAyuda: '非公開テストはデータを表示しません。問題文の境界ケースを見直してください。',
      nuevaInsignia: '新しいバッジ: {nombre}',
      subeRango: '新しいランク: {nombre}',
    },
    insignias: {
      titulo: 'バッジ',
      obtenida: '獲得済み',
      pendiente: '未獲得',
      lista: {
        primerReto: {
          nombre: '最初の一歩',
          como: '最初のチャレンジをクリアしてください。',
        },
        sinPistas: {
          nombre: '自力で',
          como: 'ヒントを求めずに 5 つのチャレンジをクリアしてください。',
        },
        alPrimero: {
          nombre: '一発クリア',
          como: '最初の挑戦で 3 つのチャレンジをクリアしてください。',
        },
        dificil: {
          nombre: '大きな挑戦',
          como: '解答を見ずに上級のチャレンジをクリアしてください。',
        },
        poliglota: {
          nombre: 'ポリグロット',
          como: '3 つの異なる言語でチャレンジをクリアしてください。',
        },
        lenguajeCompleto: {
          nombre: 'マップ制覇',
          como: '1 つの言語のチャレンジをすべてクリアしてください。',
        },
        racha3: {
          nombre: '継続',
          como: '3 日連続でチャレンジをクリアしてください。',
        },
        racha7: {
          nombre: '1 週間',
          como: '7 日連続でチャレンジをクリアしてください。',
        },
        puntos100: {
          nombre: '100 ポイント',
          como: '100 ポイントに到達してください。',
        },
        puntos300: {
          nombre: '300 ポイント',
          como: '300 ポイントに到達してください。',
        },
      },
    },
    cargando: 'チャレンジを読み込み中…',
  },
};
